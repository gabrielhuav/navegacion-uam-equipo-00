"""Comprueba el vado, I3, las isletas, el bicicletero y COSEI. Usa NumPy, Pillow y Node."""
import io
import json
import subprocess
import sys
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np
from PIL import Image

CAMPUS = Path(__file__).resolve().parents[3] / "campus"
sys.path.insert(0, str(CAMPUS / "validacion"))
from auditar_estacionamientos import local_matrix, mesh_bounds, top_triangles

BASE = "aa6065079bc01ce179575882987681cac7f38dd0"
FRANJA = "Franja_vado_Puerta_2"
CABECERA = "Cabezal_amarillo_isleta_HP"
GLOBO = "Difusor_de_farol_peatonal"
POSTE = "Poste_rojo_COSEI"
TAPA = "Tapa_papelera_COSEI"
TECHO = "Cubierta_roja_bicicletero_K_W"
TUBO = "Tubo_rojo_bicicletero_K_W"
ARCO = "Soporte_bicicletero_K_W"
LOSA = "Enlace_losas_I3"
SETO = "Seto_recortado_I3"
FAROL = "Poste_rojo_I3"
BOTE = "Papelera_roja_I3"
TAPA_I3 = "Tapa_blanca_I3"
PINTURA = "Pintura_turquesa_I3"
CUENTAS = {FRANJA: 10, CABECERA: 6, GLOBO: 14, POSTE: 1, TAPA: 2, TECHO: 1, TUBO: 4,
           ARCO: 3, LOSA: 2, SETO: 39, FAROL: 13, BOTE: 3, TAPA_I3: 3, PINTURA: 2}


def anterior(nombre):
    return subprocess.check_output(["git", "show", BASE + ":campus/" + nombre], cwd=CAMPUS.parent)


def detalles(archivo, red):
    with archivo.open("rb") as f:
        cabecera = f.read(20)
        assert cabecera[:4] == b"glTF"
        gltf = json.loads(f.read(int.from_bytes(cabecera[12:16], "little")))
        f.read(8)
        binario = f.read()
    piezas = defaultdict(list)
    isletas = Counter()
    franjas = []
    losas = []

    def visitar(i, padre, farol=False):
        nodo = gltf["nodes"][i]
        nombre = nodo.get("name")
        m = padre @ local_matrix(nodo)
        if nombre in (LOSA, "Andador_Posgrados_concreto", "Andador_losas_H_HP"):
            alto = mesh_bounds(gltf, nodo, m)[1][1]
            losas.extend(top_triangles(gltf, binario, nodo, m, alto))
        if nombre in CUENTAS and (nombre != GLOBO or farol):
            inferior, superior = mesh_bounds(gltf, nodo, m)
            p = gltf["meshes"][nodo["mesh"]]["primitives"][0]
            color = gltf["materials"][p["material"]]["pbrMetallicRoughness"]["baseColorFactor"]
            r, v, a, _ = color
            if nombre == CABECERA:
                isletas[nodo["extras"]["isleta"]] += 1
                assert r > v > .25 and a < .1 and superior[1] > .31
            if nombre == FRANJA:
                franjas.append((inferior[2], r > v > .25 and a < .1, min(r, v, a) > .60))
            if nombre in (POSTE, TAPA, TECHO, TUBO, ARCO, FAROL, BOTE):
                assert r > max(v, a) * 3, (nombre, color)
            if nombre in (GLOBO, TAPA_I3):
                assert min(r, v, a) > .72
            if nombre == PINTURA:
                assert min(v, a) > r * 4
            piezas[nombre].append(np.array([inferior, superior]))
        for hijo in nodo.get("children", []):
            visitar(hijo, m, nombre in ("Farol_rojo_COSEI", "Farol_rojo_I3"))

    for raiz in gltf["scenes"][gltf.get("scene", 0)]["nodes"]:
        visitar(raiz, np.eye(4))
    assert {k: len(v) for k, v in piezas.items()} == CUENTAS, (archivo, "Reexportar GLB")
    assert isletas == {1: 2, 2: 2, 3: 2}
    for i, (_, amarillo, blanco) in enumerate(sorted(franjas)):
        assert (amarillo, blanco) == (i % 2 == 0, i % 2 == 1), ("Color del vado", i)
    comprobar_losas(red, losas)
    assert sum(b[1]-a[1] > 1 for a, b in piezas[SETO]) == 2
    bajo, alto = piezas[TECHO][0][:, [0, 2]]
    for tipo in (TUBO, ARCO):
        for pieza in piezas[tipo]:
            a, b = pieza[:, [0, 2]]
            assert (a > bajo).all() and (b < alto).all(), ("Fuera de la cubierta", tipo)
    return piezas


def comprobar_losas(red, losas):
    """Corta los triángulos superiores a lo largo del eje de I3."""
    nodos = {n["id"]: n for n in red["nodos"]}
    x0, x1 = nodos["n24"]["x"], nodos["n30"]["x"]
    z = nodos["n24"]["z"]
    intervalos = []
    for t in losas:
        cruces = [x+(u-x)*(z-y)/(v-y) for (x, y), (u, v) in zip(t, np.roll(t, 1, axis=0))
                  if (y < z) != (v < z)]
        if cruces:
            intervalos.append((min(cruces), max(cruces)))
    fin = x0
    for inicio, extremo in sorted(intervalos):
        assert inicio <= fin + .001, ("Hueco en I3", fin, inicio)
        fin = max(fin, extremo)
    assert fin >= x1 - .001, ("Falta el final del andador", fin, x1)


def comprobar_obstaculos(red, piezas):
    # modelo.mjs compara ambos GLB y ejecuta la colocación de autos del propio visor.
    modelo = json.loads(subprocess.check_output([
        "node", "--experimental-default-type=module", str(Path(__file__).with_name("modelo.mjs"))]))
    nombres = {"Troncos_observados", "Árbol_tronco", "Palmera_tronco", "Cajón", "Tope_cajon"}
    objetos = [p for p in modelo["piezas"] if p["nombre"] in nombres] + modelo["vehiculos"]
    plantas = [np.array(obj["puntos"]) for obj in objetos]
    bajos = np.array([p.min(axis=0) for p in plantas])
    altos = np.array([p.max(axis=0) for p in plantas])

    def libre(tipo, a, b):
        cruces = np.where(((altos > a) & (b > bajos)).all(axis=1))[0]
        assert not len(cruces), (tipo, objetos[cruces[0]]["nombre"], a, b)

    nodos = {n["id"]: n for n in red["nodos"]}
    z = nodos["n24"]["z"]
    libre("Eje I3", [nodos["n24"]["x"], z-1.05], [nodos["n30"]["x"], z+1.05])
    for tipo in (TECHO, SETO, GLOBO, TAPA, TAPA_I3, PINTURA):
        for limites in piezas[tipo]:
            libre(tipo, *limites[:, [0, 2]])
    print("Obstáculos cotejados, incluidos los componentes de los vehículos del visor", len(objetos))


def comprobar_ejes(red, piezas):
    nodos = {n["id"]: [n["x"], n["z"]] for n in red["nodos"]}
    tramos = np.array([[nodos[e["de"]], nodos[e["a"]]] for e in red["aristas"]])
    origen = tramos[:, 0]
    avance = tramos[:, 1] - origen
    longitud2 = np.maximum((avance**2).sum(axis=1), 1e-12)
    for tipo in (CABECERA, POSTE, TAPA, TECHO, SETO, FAROL, GLOBO, TAPA_I3):
        for limites in piezas[tipo]:
            centro = limites.mean(axis=0)[[0, 2]]
            mitad = centro - limites[0, [0, 2]]
            t = ((centro - origen)*avance).sum(axis=1) / longitud2
            cercano = origen + np.clip(t, 0, 1)[:, None]*avance
            distancia = np.linalg.norm(centro - cercano, axis=1)
            assert distancia.min() > 0
            # Distancia al plano de separación perpendicular al vector más corto.
            margen = distancia - np.abs(centro - cercano) @ mitad / distancia
            assert margen.min() > 1.6, (tipo, "Reserva peatonal", margen.min())


def comprobar_bicicletero(datos, piezas):
    bajo, alto = piezas[TECHO][0][:, [0, 2]]
    for tipo in ("parking", "paths", "driveAisles"):
        for rect in datos[tipo]:
            a, b = (np.array(rect).reshape(2, 2) - [895, 390])*datos["metersPerPixel"]
            assert (b < bajo).any() or (a > alto).any(), ("Bicicletero", tipo, rect)


def cambios_png(nombre, piezas):
    antes = np.asarray(Image.open(io.BytesIO(anterior(nombre))).convert("RGBA"))
    ahora = np.asarray(Image.open(CAMPUS / nombre).convert("RGBA"))
    assert ahora.shape == antes.shape == (640, 1560, 4)
    assert np.array_equal(antes[:, :, 3], ahora[:, :, 3]), (nombre, "Alfa")
    delta = np.abs(ahora.astype(np.int16) - antes).max(axis=2)
    cambio = delta >= 12
    cubierto = np.zeros_like(cambio)
    visibles = Counter()
    for tipo, minimo in ((FRANJA, 7), (CABECERA, 6), (GLOBO, 12), (TAPA, 2), (TECHO, 1),
                         (LOSA, 2), (SETO, 32), (TAPA_I3, 3), (PINTURA, 2)):
        for limites in piezas[tipo]:
            xy = 2*limites[:, [0, 2]] + [780, 300]
            x, y = np.floor(xy[0]).astype(int)
            u, v = np.ceil(xy[1]).astype(int)
            cubierto[y-1:v+1, x-1:u+1] = True
            if cambio[y:v, x:u].any():
                visibles[tipo] += 1
        # El dintel, las copas y la marca pueden ocultar parte de una pieza.
        assert visibles[tipo] >= minimo, (nombre, "Contraste insuficiente", tipo, visibles[tipo])
    assert not delta[~cubierto].any(), (nombre, "Cambio fuera de las envolventes con margen de 1 px")
    print(nombre, "píxeles modificados", np.count_nonzero(delta), "con contraste ≥12", cambio.sum())
    return dict(visibles)


def comprobar():
    for nombre in ("georreferencia.json", "campus_editado.json", "rutas.json"):
        assert json.loads((CAMPUS / nombre).read_bytes()) == json.loads(anterior(nombre)), nombre
    red = json.loads((CAMPUS / "rutas.json").read_bytes())
    datos = json.loads((CAMPUS / "campus_editado.json").read_bytes())
    focos = json.loads((CAMPUS / "entorno-movil.json").read_bytes())["lamparas"]
    referencia = None
    for sufijo in ("", "_sin_marca"):
        piezas = detalles(CAMPUS / f"UAM_Azcapotzalco{sufijo}.glb", red)
        if referencia:
            for tipo in CUENTAS:
                np.testing.assert_allclose(piezas[tipo], referencia[tipo], rtol=0, atol=.001)
        referencia = piezas
        comprobar_ejes(red, piezas)
        comprobar_bicicletero(datos, piezas)
        for limites in piezas[GLOBO]:
            globo = limites.mean(axis=0)
            assert np.linalg.norm(focos - globo, axis=1).min() < .001, "Regenerar entorno-movil.json"
        por_z = sorted(piezas[FRANJA], key=lambda p: p[0, 2])
        for i, (_, alto) in enumerate(por_z):
            assert (.3615 if i < 5 else .306) < alto[1] < .38, ("Franja", i, alto)
        png = f"plano_2d{sufijo}.png"
        print(png, "piezas con contraste local frente a aa60650", cambios_png(png, piezas))
    comprobar_obstaculos(red, referencia)
    print("Los GLB coinciden en los detalles. I3 tiene pavimento continuo y los 14 faroles figuran en el entorno móvil.")


if __name__ == "__main__":
    comprobar()
