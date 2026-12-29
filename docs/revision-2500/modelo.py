"""Lectura del GLB y de los dos planos para la revisión espacial. No escribe originales."""
import hashlib
import io
import json
import struct
import subprocess
import sys
from collections import defaultdict

import numpy as np
from PIL import Image
from shapely.geometry import Polygon
from shapely.ops import unary_union

from malla import ROOT, marco

sys.path.insert(0, str(ROOT / "campus/validacion"))
from auditar_estacionamientos import accessor_values, local_matrix

BASE = "49b030d48c3054dd788e819d9f6f8b8c2d3e61ff"
CALZADA_AZC = frozenset(("Carril_vial_conexion", "Carril_vial_conexion_V1",
                          "Carril_estacionamientos_conectados", "Vado_vehicular_V2",
                          "Continuidad_vehicular_Puerta_7"))
# Las superficies quedan bajo estas piezas fijas en la maqueta. Se separan
# para descontarlas una sola vez después de incorporar el firme compartido.
RESERVAS_AZC = frozenset(("Isleta_central_V3", "Guarnicion_amarilla_V3", "Plinto_caseta_V3",
                          "Plinto_caseta_Puerta_2", "Guarnicion_empalme_sur",
                          "Retorno_guarnicion_empalme_sur", "Guarnicion_amarilla_administrativos"))


def anterior(path):
    return subprocess.check_output(["git", "show", BASE + ":" + path.relative_to(ROOT).as_posix()], cwd=ROOT)


def huella(contenido):
    return hashlib.sha256(contenido).hexdigest()


class Indice:
    """Índice exacto de puntos. Los bordes internos pertenecen al rectángulo derecho o inferior."""
    def __init__(self, limites):
        rects = np.array(list(limites.values()))
        self.x = np.unique(rects[:, [0, 2]])
        self.y = np.unique(rects[:, [1, 3]])
        self.mapa = np.full((len(self.y) - 1, len(self.x) - 1), -1, dtype=np.int32)
        for i, (x, y, u, v) in enumerate(rects):
            sub = self.mapa[self.y.searchsorted(y):self.y.searchsorted(v),
                            self.x.searchsorted(x):self.x.searchsorted(u)]
            assert np.all(sub == -1)
            sub[:] = i
        assert np.all(self.mapa >= 0)

    def __call__(self, x, y):
        i = np.clip(self.x.searchsorted(x, side="right") - 1, 0, len(self.x) - 2)
        j = np.clip(self.y.searchsorted(y, side="right") - 1, 0, len(self.y) - 2)
        return np.where((x < 0) | (y < 0) | (x > self.x[-1]) | (y > self.y[-1]), -1, self.mapa[j, i])

    def puntos(self, lista):
        if not lista:
            return []
        p = np.asarray([f[:2] for f in lista])
        ids = self(p[:, 0], p[:, 1])
        assert min(ids) >= 0
        return ids.tolist()


def comparar_planos(path, ids):
    archivo = path.read_bytes()
    base = anterior(path)
    a = np.asarray(Image.open(io.BytesIO(archivo)).convert("RGBA"))
    b = a if archivo == base else np.asarray(Image.open(io.BytesIO(base)).convert("RGBA"))
    h, w, _ = a.shape
    assert a.shape == b.shape and (w, h) == (ids.x[-1], ids.y[-1])
    # Se cuenta una sola vez cada píxel por la coordenada de su centro.
    p = ids(np.arange(w)[None, :] + .5, np.arange(h)[:, None] + .5)
    assert p.min() >= 0 and np.bincount(p.ravel()).sum() == w * h
    ocupados = np.bincount(p[a[:, :, 3] > 0], minlength=500)
    delta = np.max(np.abs(a.astype(np.int16) - b), axis=2)
    cambios = np.bincount(p[delta > 0], minlength=500)
    visibles = np.bincount(p[delta >= 12], minlength=500)
    # Umbral descriptivo para distinguir ruido de render. Se publican ambos valores.
    return dict(antes=huella(base), actual=huella(archivo), pixeles=int(cambios.sum()),
                contraste=int(visibles.sum()), alfa=int((a[:, :, 3] != b[:, :, 3]).sum())), ocupados, cambios, visibles


def glb(raw, data, ids, recoger):
    assert raw[:4] == b"glTF" and struct.unpack_from("<I", raw, 8)[0] == len(raw)
    fin = 20 + struct.unpack_from("<I", raw, 12)[0]
    g = json.loads(raw[20:fin])
    binario = memoryview(raw)[fin + 8:]
    assert raw[fin+4:fin+8] == b"BIN\x00"
    m = marco(data)
    # Se preservan las instancias por separado, aplicando toda la cadena de transformaciones.
    caras = {}
    puntos, capa = [], defaultdict(list)
    marcas, vialidad, reservas, cardio, borde_admin = [], [], [], [], []
    calzada = CALZADA_AZC if "unit" not in data else frozenset()
    piezas_fijas = RESERVAS_AZC if "unit" not in data else frozenset()

    def visita(i, padre, sector):
        nodo = g["nodes"][i]
        nombre = nodo.get("name", "")
        world = padre @ local_matrix(nodo)
        if nombre.startswith("Estacionamiento_editable_"):
            sector = nombre.removeprefix("Estacionamiento_editable_")
        if nombre == "Firme_estacionamiento_tras_auxiliar":
            sector = "patio_norte"
        if "mesh" in nodo:
            mesh = nodo["mesh"]
            if mesh not in caras:
                piezas = []
                for pr in g["meshes"][mesh]["primitives"]:
                    if pr.get("mode", 4) != 4:
                        continue
                    v = accessor_values(g, binario, pr["attributes"]["POSITION"]).astype(float)
                    t = accessor_values(g, binario, pr["indices"]).ravel() if "indices" in pr else np.arange(len(v))
                    piezas.append(v[t.reshape(-1, 3)])
                caras[mesh] = [(t.mean(axis=1), t) for t in piezas]
            for centros, triangles in caras[mesh]:
                xyz = centros @ world[:3, :3].T + world[:3, 3]
                puntos.append(xyz)
                if not recoger:
                    continue
                suelo = nombre == "Suelo_observado_estacionamiento"
                firme = (nombre == "Asfalto" and sector) or (
                    sector == "patio_norte" and nombre in ("Patio_norte_concreto", "Pano_norte_este", "Pano_norte_sur_auxiliar"))
                cubierta_cardio = nombre == "Cardio_cubierta_clara" and "unit" not in data
                if suelo or firme or nombre in calzada or nombre in piezas_fijas or cubierta_cardio:
                    if cubierta_cardio:
                        destino = cardio
                    elif nombre in calzada:
                        destino = vialidad
                    elif nombre in piezas_fijas:
                        destino = reservas
                    else:
                        destino = capa["observado" if suelo else sector]
                    p = triangles @ world[:3, :3].T + world[:3, 3]
                    p = (p[:, :, [0, 2]] - [m["xMin"], m["zMin"]]) * m["pxPorMetro"]
                    for t in p:
                        poly = Polygon(t)
                        if poly.area > 1e-5:
                            destino.append(poly)
                            if nombre == "Guarnicion_amarilla_administrativos":
                                borde_admin.append(poly)
                if nombre in ("Cajón", "Cajon_moto", "Tope_cajon"):
                    x, z = (xyz.min(axis=0) + xyz.max(axis=0))[[0, 2]] / 2
                    marcas.append([round((x-m["xMin"])*m["pxPorMetro"], 3),
                                   round((z-m["zMin"])*m["pxPorMetro"], 3), nombre])
        for c in nodo.get("children", []):
            visita(c, world, sector)

    for i in g["scenes"][g.get("scene", 0)]["nodes"]:
        visita(i, np.eye(4), None)
    v = np.concatenate(puntos)
    assert np.isfinite(v).all()
    k = ids((v[:, 0]-m["xMin"])*m["pxPorMetro"], (v[:, 2]-m["zMin"])*m["pxPorMetro"])
    # Orden lexicográfico por zona y centro en centímetros de modelo. Ignora colores y orden de exportación.
    cm = np.rint(v * 100).astype("<i4")
    orden = np.lexsort((cm[:, 2], cm[:, 1], cm[:, 0], k))
    orden = orden[k[orden] >= 0]
    contados = np.bincount(k[orden], minlength=500)
    huellas = [huella(parte.tobytes()) for parte in np.split(cm[orden], contados.cumsum()[:-1])]
    return dict(caras=contados, firmas=huellas, fuera=int((k < 0).sum()), marcas=marcas,
                parking={clave: unary_union(polys) for clave, polys in capa.items()},
                vialidad=unary_union(vialidad), reservas_viales=unary_union(reservas),
                cardio=unary_union(cardio), borde_admin=unary_union(borde_admin))


def revisar_glb(path, data, ids):
    archivo = path.read_bytes()
    base = anterior(path)
    actual = glb(archivo, data, ids, True)
    previa = actual if base == archivo else glb(base, data, ids, False)
    diferencia = np.not_equal(actual["firmas"], previa["firmas"])
    info = dict(antes=huella(base), actual=huella(archivo), zonas=int(diferencia.sum()),
                triangulos=int(sum(actual["caras"])), fuera=actual["fuera"])
    return info, actual, previa["caras"], diferencia
