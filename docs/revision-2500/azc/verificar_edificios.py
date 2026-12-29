"""Contrasta los cambios de AZC con 80ea8b1. Las medidas son de maqueta, no de campo."""
import io
import json
import math
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image

CAMPUS = Path(__file__).resolve().parents[3] / "campus"
sys.path.insert(0, str(CAMPUS / "validacion"))
from auditar_estacionamientos import local_matrix, mesh_bounds

BASE = "80ea8b1ec5ca7db965b1d1e6040dbe081f865229"
HUELLAS = {"J": [[905, 440, 968, 535]], "L": [[1022, 430, 1113, 612]],
           "T": [[918, 619, 1015, 655], [985, 553, 1015, 619]]}
CARDIO = [1457, 272, 1492, 317]
NODOS = {"n77": (933, 421), "n78": (982, 421), "n79": (933, 440),
         "n80": (982, 520), "n82": (1022, 520)}


def anterior(nombre):
    return subprocess.check_output(["git", "show", BASE + ":campus/" + nombre], cwd=CAMPUS.parent)


def verificar_datos():
    """Reconstruye los únicos cambios permitidos y compara todos los campos, incluidos IDs y orden."""
    geo, datos, red = [json.loads(anterior(n)) for n in ("georreferencia.json", "campus_editado.json", "rutas.json")]
    for edificio in datos["buildings"]:
        if edificio["id"] in HUELLAS:
            edificio["rects"] = HUELLAS[edificio["id"]]
    datos["paths"][4:6] = [[895, 418, 905, 612], [968, 418, 984.75, 613]]
    s = datos["metersPerPixel"]
    nodos = {n["id"]: n for n in red["nodos"]}
    for clave, (x, z) in NODOS.items():
        x, z = round((x - 895) * s, 4), round((z - 390) * s, 4)
        u, v = (x + 390) / 780, (z + 150) / 320
        lat, lon = [round(a + u*(b-a) + v*(c-a), 8) for a, b, c in zip(
            geo["superiorIzquierda"], geo["superiorDerecha"], geo["inferiorIzquierda"])]
        nodos[clave].update(x=x, z=z, lat=lat, lon=lon)
    for e in red["aristas"]:
        if e["de"] in NODOS or e["a"] in NODOS:
            a, b = nodos[e["de"]], nodos[e["a"]]
            lat = math.radians((a["lat"] + b["lat"]) / 2)
            e["metros"] = round(6371008.8 * math.radians(math.hypot(
                (b["lon"]-a["lon"])*math.cos(lat), b["lat"]-a["lat"])), 2)
    for nombre, esperado in (("georreferencia", geo), ("campus_editado", datos), ("rutas", red)):
        assert json.loads((CAMPUS / (nombre + ".json")).read_bytes()) == esperado, nombre
    return {"huellas": HUELLAS, "nodos": list(NODOS), "georreferencia": "sin cambios"}


def cubiertas(archivo):
    """Límites XZ en metros del modelo, incluidas las transformaciones de los padres."""
    with archivo.open("rb") as f:
        cabecera = f.read(20)
        assert cabecera[:4] == b"glTF", archivo
        gltf = json.loads(f.read(int.from_bytes(cabecera[12:16], "little")))
    grupos = {"Edificio_T": "T", "Edificio_J": "J", "Edificio_L": "L", "Gimnasio_de_Cardio": "Cardio"}
    piezas = {("T", "T_azotea"): "T", ("T", "T_azotea_ala_norte"): "ala",
              ("T", "T_ala_norte_colonnade"): "cuerpo_ala",
              ("J", "Azotea"): "J", ("L", "Azotea"): "L", ("Cardio", "Cardio_cubierta_clara"): "Cardio"}
    resultado = {}

    def recorrer(i, matriz, grupo=None):
        nodo = gltf["nodes"][i]
        nombre = nodo.get("name")
        if nombre in grupos:
            grupo = grupos[nombre]
            assert nodo["extras"]["approximate"] is True, grupo
        m = matriz @ local_matrix(nodo)
        clave = piezas.get((grupo, nombre))
        if clave:
            bajo, alto = mesh_bounds(gltf, nodo, m)
            assert clave not in resultado and alto[1] > bajo[1] > 2, (archivo, clave)
            resultado[clave] = np.array([bajo[0], bajo[2], alto[0], alto[2]])
        for hijo in nodo.get("children", []):
            recorrer(hijo, m, grupo)

    for raiz in gltf["scenes"][gltf.get("scene", 0)]["nodes"]:
        recorrer(raiz, np.eye(4))
    assert set(resultado) == set(piezas.values()), (archivo, resultado.keys())
    return resultado


def verificar_modelos():
    s = json.loads((CAMPUS / "campus_editado.json").read_bytes())["metersPerPixel"]
    croquis = {k: v[0] for k, v in HUELLAS.items()} | {"ala": HUELLAS["T"][1], "Cardio": CARDIO}
    huellas = {k: (np.array(r) - [895, 390, 895, 390]) * s for k, r in croquis.items()}
    for sufijo in ("", "_sin_marca"):
        techos = cubiertas(CAMPUS / f"UAM_Azcapotzalco{sufijo}.glb")
        assert np.allclose(techos["cuerpo_ala"], huellas["ala"], atol=.001, rtol=0)
        png = f"plano_2d{sufijo}.png"
        actual = np.asarray(Image.open(CAMPUS / png).convert("RGBA"))
        antes = np.asarray(Image.open(io.BytesIO(anterior(png))).convert("RGBA"))
        assert actual.shape == antes.shape == (640, 1560, 4)
        for clave, huella in huellas.items():
            # Los aleros sobresalen hasta 16 cm respecto al cuerpo de referencia.
            assert np.allclose(techos[clave], huella, atol=.161, rtol=0), (clave, techos[clave])
            # T conserva el acabado de su cuerpo original. Medir el extremo
            # liberado hacia M, además de verificar el ala antes oculta por L.
            recorte = huella
            if clave == "T":
                recorte = (np.array([1017, 620, 1033, 654]) - [895, 390, 895, 390]) * s
            x, z, u, v = np.rint(recorte*2 + [780, 300, 780, 300]).astype(int)
            zona = actual[z:v, x:u]
            assert zona[:, :, 3].min() == 255, (png, clave)
            delta = np.abs(zona.astype(int)-antes[z:v, x:u])
            assert (delta.max(axis=2) >= 12).mean() > .1, (png, clave, "sin contraste con 80ea8b1")
            rojo, verde, azul, _ = np.median(zona, axis=(0, 1))
            if clave == "Cardio":
                assert min(rojo, verde, azul) > 180, (png, "Cubierta clara de Cardio")
            if clave == "J":
                assert rojo > max(verde, azul) + 30, (png, "Cubierta terracota de J")
        assert abs(techos["ala"][3] - techos["T"][1]) < .001, "Ala de T separada del cuerpo principal"
        paso = techos["L"][0] - techos["ala"][2]
        assert paso > 0, "La cubierta de L invade T"
    return {"huellas_croquis": croquis, "separacion_cubiertas_T_L_m": round(float(paso), 3),
            "alcance": "Dimensiones aproximadas de la maqueta. Sin levantamiento en sitio."}


if __name__ == "__main__":
    print(json.dumps([verificar_datos(), verificar_modelos()], indent=2, ensure_ascii=False))
