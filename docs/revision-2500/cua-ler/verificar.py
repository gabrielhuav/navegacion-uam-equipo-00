"""Cruza los fustes y volúmenes de contexto del GLB con las zonas y las rutas."""
import csv
import json
from pathlib import Path
import struct
import sys

import numpy as np
import shapely as sh

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from malla import carpeta, leer, malla, marco
from modelo import Indice, accessor_values, anterior, local_matrix


def extraer(glb, marca):
    """Transforma los vértices de cada instancia al marco del modelo."""
    fin = 20 + struct.unpack_from("<I", glb, 12)[0]
    g = json.loads(glb[20:fin])
    assert any(n.get("name") == "Marca_copyright_modelo" for n in g["nodes"]) == marca
    binario = memoryview(glb)[fin + 8:]
    fustes, piezas, volumenes, rayas = [], {}, {}, []

    def visita(i, padre):
        n = g["nodes"][i]
        m = padre @ local_matrix(n)
        for hijo in n.get("children", ()):
            visita(hijo, m)
        nombre = n.get("name", "")
        if "mesh" not in n or not nombre.startswith((
            "Troncos_observados", "Construccion_observada_", "Cajón",
            "Pasto_sintetico", "Losa_concreto_cancha", "Asiento_grada", "Base_grada",
            "Andador_", "Muro_contencion", "Descanso_superior_escalera", "Camino_vehicular",
            "Base_existente_del_camino", "Atrio_exterior_Torre_III", "Sendero_interpretativo_",
        )):
            return
        for p in g["meshes"][n["mesh"]]["primitives"]:
            v = accessor_values(g, binario, p["attributes"]["POSITION"])
            xyz = v @ m[:3, :3].T + m[:3, 3]
            if nombre.startswith("Troncos_observados"):
                # Cuatro parejas de vértices base y cima por fuste en vida-vista.js.
                troncos = xyz.reshape(-1, 4, 2, 3)
                assert (troncos[:, :, 1, 1] > troncos[:, :, 0, 1]).all()
                fustes.extend(troncos[:, :, 0, :].mean(axis=1)[:, [0, 2]])
                continue
            ix = accessor_values(g, binario, p["indices"]) if "indices" in p else np.arange(len(v))
            caras = sh.polygons(xyz[ix.reshape(-1, 3)][:, :, [0, 2]])
            planta = sh.union_all(caras[sh.area(caras) > 1e-7])
            if planta.is_empty:
                continue
            if nombre == "Cajón":
                rayas.append(planta)
            elif nombre.startswith("Construccion_observada_"):
                volumenes[int(nombre.rsplit("_", 1)[1])] = (planta, xyz[:, 1].min(), xyz[:, 1].max())
            else:
                piezas.setdefault(nombre, []).append(planta)

    for raiz in g["scenes"][g.get("scene", 0)]["nodes"]:
        visita(raiz, np.eye(4))
    return np.array(fustes), {k: sh.union_all(v) for k, v in piezas.items()}, volumenes, rayas


def revisar(codigo, nombre):
    ruta = carpeta(codigo)
    datos, red = (leer(ruta / f) for f in ("campus_editado.json", "rutas.json"))
    plano = marco(datos)
    limites = malla(codigo)[1]
    indice = Indice(limites)
    origen = np.array([plano["xMin"], plano["zMin"]])
    escala = plano["pxPorMetro"]
    zonas = sh.box(*(np.array(list(limites.values())) / escala + np.tile(origen, 2)).T)
    filas = [dict(zona=clave) for clave in limites]
    nodos = {n["id"]: [n["x"], n["z"]] for n in red["nodos"]}
    red_xz = sh.union_all([sh.LineString([nodos[a["de"]], nodos[a["a"]]]) for a in red["aristas"]])
    previa = None
    for etapa, carga in (("antes", anterior), ("ahora", Path.read_bytes)):
        glb = ruta / f"UAM_{nombre}.glb"
        fustes, piezas, volumenes, rayas = extraer(carga(glb), True)
        alterna = extraer(carga(ruta / f"UAM_{nombre}_sin_marca.glb"), False)
        assert np.allclose(fustes, alterna[0]) and piezas == alterna[1]
        assert volumenes == alterna[2] and rayas == alterna[3]
        if previa is not None:
            assert previa.keys() == volumenes.keys()
            for k, (poly, base, alto) in volumenes.items():
                assert poly.equals(previa[k][0]) and abs(alto - previa[k][2]) < 1e-5
                if codigo == "LER" and k in (1, 4, 5):
                    assert abs(base - 3.35) < 1e-5
                else:
                    assert abs(base - previa[k][1]) < 1e-5
        previa = volumenes
        assert len(volumenes) == (6 if codigo == "CUA" else 22)
        focos = sh.points(fustes)
        vetos = sh.union_all(list(piezas.values()))
        sobre = sh.intersects(vetos, focos)
        cerca = sh.distance(red_xz, focos) < .5
        en_red = [p for p in rayas if p.intersects(red_xz)]
        bajo_techo = sh.union_all([p for p, _, _ in volumenes.values()]).intersection(red_xz)
        bloqueo = sh.union_all([p for p, a, b in volumenes.values() if a < 1.8 < b]).intersection(red_xz)
        print(nombre, etapa, "fustes", len(fustes), "en superficies reservadas", sobre.sum(),
              "a <0,5 m del eje", cerca.sum(), "rayas que cruzan", len(en_red), "de", len(rayas),
              "m de eje bajo techo", round(bajo_techo.length, 3), "m dentro de bloque", round(bloqueo.length, 3))
        xy = (fustes - origen) * escala
        ids = indice(xy[:, 0], xy[:, 1])
        assert ids.min() >= 0
        for clave, mask in (("fustes", np.ones(len(fustes), bool)), ("sobre", sobre), ("cerca", cerca)):
            for fila, total in zip(filas, np.bincount(ids[mask], minlength=500)):
                fila[clave + "_" + etapa] = int(total)
        for clave, geom in (("techo", bajo_techo), ("bloque", bloqueo)):
            longitudes = sh.length(sh.intersection(zonas, geom))
            assert abs(longitudes.sum() - geom.length) < 1e-5
            for fila, largo in zip(filas, longitudes):
                fila[clave + "_m_" + etapa] = round(largo, 4)
        if etapa == "ahora":
            assert not sobre.any() and not cerca.any() and not en_red and bloqueo.length < .001
        if "--detalle" in sys.argv:
            for pieza, poligono in piezas.items():
                afectados = ids[sh.intersects(poligono, focos)]
                if len(afectados):
                    print(pieza, len(afectados), sorted({filas[k]["zona"] for k in afectados}))
            for k, (p, _, _) in sorted(volumenes.items()):
                if p.intersects(red_xz):
                    print("Construcción", k, round(p.intersection(red_xz).length, 3), "m")
    return filas


if __name__ == "__main__":
    filas = revisar("CUA", "Cuajimalpa") + revisar("LER", "Lerma")
    assert len(filas) == 1000
    if "--csv" in sys.argv:
        with Path(__file__).with_name("control.csv").open("w", encoding="utf-8", newline="") as f:
            escritor = csv.DictWriter(f, fieldnames=list(filas[0]), lineterminator="\n")
            escritor.writeheader()
            escritor.writerows(filas)
