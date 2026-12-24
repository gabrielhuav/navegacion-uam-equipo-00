"""Compara las 100 anclas de cada UAM contra una revisión de Git.

Dependencias: Pillow y NumPy.
Ejemplo: python verificar-auditoria-500-zonas.py --base df8e0e8 --salida docs/auditoria-500-zonas
Sin --salida, comprueba los contratos y escribe el resumen en la terminal.
"""
from __future__ import annotations

import argparse
from collections import Counter, defaultdict
import csv
from functools import lru_cache
from hashlib import sha256
from io import BytesIO
import json
import math
import os
from pathlib import Path
import re
import struct
import subprocess
import sys
from urllib.parse import unquote

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "campus" / "validacion"))
from auditar_estacionamientos import accessor_values, local_matrix, mesh_bounds


SEDES = (
    ("AZC", "Azcapotzalco", "campus"),
    ("CUA", "Cuajimalpa", "campus-cuajimalpa"),
    ("IZT", "Iztapalapa", "campus-iztapalapa"),
    ("LER", "Lerma", "campus-lerma"),
    ("XOC", "Xochimilco", "campus-xochimilco"),
)
INVENTARIO = "CONTRASTE_MAPS_100_ZONAS.md"
ENCUADRE_AZC = {"xMin": -390, "xMax": 390, "zMin": -150, "zMax": 170, "pxPorMetro": 2}
ANCHO_RECORTE = 100
# Los cortes asignados al selector de interiores carecen de una ubicación 2D de la pieza.
CORTES_AZC = {
    54: "incalli", 55: "escalerasC", 56: "libreria", 57: "galeriaDelTiempo", 58: "docenciaD",
    59: "microelectronicaF", 61: "redes", 62: "puenteG", 67: "biblioteca", 70: "cafeteria",
    77: "cyad", 78: "cyad", 82: "atrioW", 90: "gimnasioR", 91: "gimnasioR",
}
INTERIORES_DOC_AZC = {83, 89}
# Alternativas únicamente cuando el inventario describe una pieza con un alias.
NODOS_AZC = {
    69: "Casa_abierta_al_tiempo_escultura",
    86: "P3_anexo_dos_aguas",
}
# Se reutiliza el encuadre histórico del mismo sector cuando la pieza no tiene ancla independiente.
CONTEXTO_AZC = {81: 37, 93: 48, 96: 8, 99: 15, 100: 12}


def git(*args, mode=None):
    return subprocess.check_output(["git", *args], cwd=ROOT, text=mode == "text")


def inventario(texto, clave):
    filas = {}
    referencias = dict(re.findall(r"^\[([^\]]+)\]:\s*(https?://\S+)", texto, re.M))
    for linea, texto_fila in enumerate(texto.splitlines(), start=1):
        if not re.match(r"^\| \d+ \|", texto_fila):
            continue
        numero, nombre, ancla, campo4, campo5 = (s.strip() for s in texto_fila.strip("|").split("|"))
        numero = int(numero)
        if numero in filas:
            raise ValueError(f"Zona duplicada: {numero}")
        mapa, evidencia = (campo5, campo4) if clave == "IZT" else (campo4, campo5)
        url = re.search(r"\((https?://[^)]+)\)", mapa)
        if url:
            url = url[1]
        else:
            alias = re.search(r"\[([^\]]+)\]$", mapa)
            url = referencias.get(alias[1], "") if alias else ""
        if not url:
            raise ValueError(f"Falta la URL de referencia en {clave}-{numero:03}")
        filas[numero] = dict(nombre=nombre, ancla=ancla.strip("`"), mapa=url, evidencia=evidencia, linea=linea)
    if list(filas) != list(range(1, 101)):
        raise ValueError(f"El inventario debe conservar los 100 ordinales: {list(filas)}")
    return filas


def world_sketch(x, z, escala):
    return (x - 895) * escala, (z - 390) * escala


def world_geo(latlon, geo):
    ajuste = geo["calibracion"]
    r = 6378137
    lat, lon = map(math.radians, latlon)
    origen_x, origen_y = ajuste["referenciaMercator"]
    cos_latitud = ajuste["cosLatitud"]
    este = (r * lon - origen_x) * cos_latitud
    norte = (r * math.log(math.tan(math.pi / 4 + lat / 2)) - origen_y) * cos_latitud
    eje_x, eje_z, origen = ajuste["matrizAfinEsteNorte"]
    return np.linalg.solve(np.array([eje_x, eje_z]).T, np.array([este, norte]) - origen)


def mapa_latlon(url):
    coincidencia = re.search(r"[?&](?:query|q)=(-?\d+\.\d+),(-?\d+\.\d+)", unquote(url))
    if coincidencia is None:
        raise ValueError(f"Falta el ancla del inventario en {url}")
    return tuple(map(float, coincidencia.groups()))


def a_pixel(punto, marco):
    x, z = punto
    return [(x - marco["xMin"]) * marco["pxPorMetro"], (z - marco["zMin"]) * marco["pxPorMetro"]]


class Modelo:
    def __init__(self, raw):
        magic, version, length, njson, kind = struct.unpack_from("<4sIII4s", raw)
        if (magic, version, length, kind) != (b"glTF", 2, len(raw), b"JSON"):
            raise ValueError("GLB inválido")
        self.gltf = json.loads(raw[20:20 + njson])
        self.binario = memoryview(raw)[28 + njson:]
        self.nodos = self.gltf["nodes"]
        self.nombres = defaultdict(list)
        self.matrices = {}

        def registrar(indice, matriz):
            nodo = self.nodos[indice]
            matriz = matriz @ local_matrix(nodo)
            self.matrices[indice] = matriz
            if nodo.get("name"):
                self.nombres[nodo["name"]].append(indice)
            editable = nodo.get("extras", {}).get("editableId")
            if editable and editable != nodo.get("name"):
                self.nombres[editable].append(indice)
            for hijo in nodo.get("children", []):
                registrar(hijo, matriz)

        for raiz in self.gltf["scenes"][self.gltf["scene"]]["nodes"]:
            registrar(raiz, np.eye(4))

    def seleccionar(self, nombre):
        if nombre.endswith("_") and nombre.startswith("Zona50_"):
            return [i for etiqueta, nodos in self.nombres.items() if etiqueta.startswith(nombre) for i in nodos]
        nodo_indexado = re.fullmatch(r"(.+?)\s*\[(\d+)\]", nombre)
        if nodo_indexado:
            etiqueta, ordinal = nodo_indexado.groups()
            # El inventario de Xochimilco numera las instancias desde 1.
            if ordinal == "0":
                return []
            i = int(ordinal) - 1
            return self.nombres[etiqueta][i:i + 1]
        indices = self.nombres.get(nombre, [])
        return indices if len(indices) == 1 else []

    def descendientes(self, indices):
        for indice in indices:
            yield indice
            yield from self.descendientes(self.nodos[indice].get("children", []))

    def centro(self, indices):
        limites = []
        for i in self.descendientes(indices):
            bounds = mesh_bounds(self.gltf, self.nodos[i], self.matrices[i])
            if bounds is not None:
                limites.append(bounds)
        if limites:
            inferior = np.min([b[0] for b in limites], axis=0)
            superior = np.max([b[1] for b in limites], axis=0)
            return (inferior + superior) / 2
        return None

    @lru_cache(maxsize=4096)
    def geometria_malla(self, indice):
        resultado = sha256()
        for prim in self.gltf["meshes"][indice]["primitives"]:
            posicion = accessor_values(self.gltf, self.binario, prim["attributes"]["POSITION"])
            resultado.update(posicion.astype("<f4").tobytes())
            if "indices" in prim:
                indices = accessor_values(self.gltf, self.binario, prim["indices"])
                resultado.update(indices.astype("<u4").tobytes())
            resultado.update(bytes([prim.get("mode", 4)]))
        return resultado.digest()

    def huella(self, indices):
        mallas = []
        for i in set(self.descendientes(indices)):
            nodo = self.nodos[i]
            if "mesh" in nodo:
                matriz = np.round(self.matrices[i], 9).astype("<f8")
                matriz[matriz == 0] = 0
                mallas.append(matriz.tobytes() + self.geometria_malla(nodo["mesh"]))
        return sha256(b"".join(sorted(mallas))).hexdigest() if mallas else None


def azc_referencias(ficheros):
    zonas = json.loads(re.search(r"export const zonasAzc = (\[[\s\S]+?\]);", ficheros("zonas-azc.js").decode())[1].replace(",\n]", "\n]"))
    app = ficheros("app.js").decode()
    sector_js = app.split("const sectorViews={", 1)[1].split("};", 1)[0]
    sector = {
        id_: list(map(float, objetivo.split(",")))
        for id_, objetivo in re.findall(r"(\w+):\{target:\[([^\]]+)\]", sector_js)
    }
    rutas = {n["id"]: n for n in json.loads(ficheros("rutas.json"))["nodos"]}
    puertas = {p["id"]: p for p in json.loads(ficheros("campus_editado.json"))["gates"]}
    return zonas, sector, rutas, puertas


def evidencia_azc(numero, fila, referencias, escala, modelo):
    zonas, sector, rutas, puertas = referencias
    ancla = fila["ancla"]
    if numero <= 50:
        encuadre = zonas[numero - 1]
        x, _, z = encuadre["target"]
        return world_sketch(x, z, escala), "Objetivo de la cámara histórica", ancla
    if numero in CORTES_AZC:
        return None, "Corte del visor", None
    if numero in INTERIORES_DOC_AZC:
        return None, "Referencia de interior", None
    if ancla in sector:
        x, _, z = sector[ancla]
        return world_sketch(x, z, escala), "Objetivo de la cámara del sector", None
    if numero in CONTEXTO_AZC:
        x, _, z = zonas[CONTEXTO_AZC[numero] - 1]["target"]
        return world_sketch(x, z, escala), "Contexto del sector", None
    if numero == 85:
        nodo = rutas["n98"]
        return (nodo["x"], nodo["z"]), "Llegada n98 de la red de AZC", None
    if numero == 95:
        puerta = puertas[ancla]
        return world_sketch(puerta["x"], puerta["y"], escala), "Centro del vano V2 del croquis", "Vado_vehicular_V2"
    centro = modelo.centro(modelo.seleccionar(NODOS_AZC.get(numero, ancla)))
    if centro is not None:
        return (centro[0], centro[2]), "Centro del objeto del GLB", NODOS_AZC.get(numero, ancla)
    return None, "Ancla documental sin punto comprobado", None


def rectangulo(punto, tamano):
    margen = ANCHO_RECORTE // 2
    x, y = map(round, punto)
    ancho, alto = tamano
    izquierda, arriba = max(0, x - margen), max(0, y - margen)
    derecha, abajo = min(ancho, x + margen), min(alto, y + margen)
    return [izquierda, arriba, derecha, abajo] if izquierda < derecha and arriba < abajo else None


def mismos_json(a, b, clave):
    if json.loads(a) != json.loads(b):
        raise ValueError(f"Cambió el contrato de {clave}")


def auditar(base, salida, plano_controlado):
    informes = []
    todas = []
    for clave, nombre, carpeta in SEDES:
        def antes(archivo):
            return git("show", f"{base}:{carpeta}/{archivo}")

        def despues(archivo):
            return (ROOT / carpeta / archivo).read_bytes()

        filas = inventario(despues(INVENTARIO).decode(), clave)
        base_filas = inventario(antes(INVENTARIO).decode(), clave)
        if {k: v["nombre"] for k, v in filas.items()} != {k: v["nombre"] for k, v in base_filas.items()}:
            raise ValueError(f"Cambiaron los ordinales o los nombres de {nombre}")
        geo_raw = despues("georreferencia.json")
        mismos_json(antes("georreferencia.json"), geo_raw, f"{nombre}/georreferencia.json")
        geo = json.loads(geo_raw)
        datos = json.loads(despues("campus_editado.json"))
        datos_antes = json.loads(antes("campus_editado.json"))
        marco = datos.get("unit", {}).get("plan", ENCUADRE_AZC)
        if marco != datos_antes.get("unit", {}).get("plan", ENCUADRE_AZC):
            raise ValueError(f"Cambió el encuadre de {nombre}")
        edificios = [(b["id"], b["rects"], b.get("polygons")) for b in datos["buildings"]]
        if edificios != [(b["id"], b["rects"], b.get("polygons")) for b in datos_antes["buildings"]]:
            raise ValueError(f"Cambiaron los ID o las huellas base de {nombre}")
        if clave == "AZC":
            mismos_json(antes("rutas.json"), despues("rutas.json"), "la red de AZC")
        resumen = dict(sede=clave, nombre=nombre, carpeta=carpeta, tamano=[geo["ancho"], geo["alto"]], archivos={})
        para_comparar = [
            "georreferencia.json", "plano_2d.png", "plano_2d_sin_marca.png", f"UAM_{nombre}.glb",
            f"UAM_{nombre}_sin_marca.glb", "Visor_UAM_autonomo.html",
        ]
        activos = [(archivo, antes(archivo), despues(archivo)) for archivo in para_comparar]
        for archivo, inicial, final in activos:
            resumen["archivos"][archivo] = {
                "antes": sha256(inicial).hexdigest(), "despues": sha256(final).hexdigest(), "identico": inicial == final
            }
        ruta_png, png_antes, png_despues = activos[2]
        png_git = png_antes
        control = clave == "AZC" and plano_controlado
        if control:
            png_antes = plano_controlado.read_bytes()
        plano_a = Image.open(BytesIO(png_antes))
        plano_b = Image.open(BytesIO(png_despues))
        if plano_a.mode != "RGBA" or list(plano_a.size) != resumen["tamano"]:
            raise ValueError(f"El PNG de referencia de {nombre} incumple el encuadre")
        for archivo, inicial, final in activos[1:3]:
            for raw in (inicial, final):
                with Image.open(BytesIO(raw)) as imagen:
                    if imagen.mode != "RGBA" or list(imagen.size) != resumen["tamano"]:
                        raise ValueError(f"Cambió el modo o tamaño de {nombre}/{archivo}")
        a, b = np.asarray(plano_a), np.asarray(plano_b)
        diferencia = np.any(a != b, axis=2)
        resumen["pixeles_rgba_distintos"] = int(np.count_nonzero(diferencia))
        resumen["pixeles_alfa_distintos"] = int(np.count_nonzero(a[:, :, 3] != b[:, :, 3]))
        if control:
            git_a = np.asarray(Image.open(BytesIO(png_git)))
            resumen["plano_antes_controlado"] = {
                "sha256": sha256(png_antes).hexdigest(), "fuente": "Reexportación de la revisión base en Chromium",
                "pixeles_rgba_distintos_entre_base_git_y_final": int(np.count_nonzero(np.any(git_a != b, axis=2))),
                "pixeles_rgba_distintos_entre_base_git_y_reexportada": int(np.count_nonzero(np.any(git_a != a, axis=2))),
            }
        archivo_glb, modelo_a, modelo_b = activos[4]
        glb_a = Modelo(modelo_a)
        identico = modelo_a == modelo_b
        glb_b = glb_a if identico else Modelo(modelo_b)
        ids_modelo = {f"Edificio_{id_}" for id_, _, _ in edificios}
        if not ids_modelo <= glb_a.nombres.keys() or not ids_modelo <= glb_b.nombres.keys():
            raise ValueError(f"Faltan grupos de edificios en {nombre}/{archivo_glb}")
        if clave == "AZC":
            referencias_azc = azc_referencias(antes)
        zonas = []
        for numero, fila in filas.items():
            objeto = fila["ancla"]
            if clave == "AZC":
                punto, tipo, objeto = evidencia_azc(numero, fila, referencias_azc, datos["metersPerPixel"], glb_a)
            elif clave == "LER":
                x, z = map(float, objeto.split(","))
                punto = world_sketch(x, z, datos["metersPerPixel"])
                objetivo = world_geo(mapa_latlon(fila["mapa"]), geo)
                if math.dist(punto, objetivo) > .2:
                    raise ValueError(f"El croquis y la coordenada de LER-{numero:03} difieren")
                tipo, objeto = "Punto del croquis calibrado", None
                if etiqueta := re.match(r"^([A-Z][0-9]?) · ", fila["nombre"]):
                    objeto = f"Edificio_{etiqueta[1]}"
            else:
                punto, tipo = world_geo(mapa_latlon(fila["mapa"]), geo), "Punto geográfico del inventario"
                if edificio := re.match(r"buildings(?:\[id=([^\]]+)\]|/([^ /]+))", objeto):
                    objeto = f"Edificio_{edificio[1] or edificio[2]}" if "arista" not in objeto else None
                if clave != "XOC" and objeto and re.search(r"\[\d+\]$", objeto):
                    objeto = None  # El registro no especifica cómo enumerar instancias.
            glb_estado = "Archivo GLB idéntico" if identico else "Sin objeto 3D inequívoco"
            if objeto:
                nodos_a, nodos_b = glb_a.seleccionar(objeto), glb_b.seleccionar(objeto)
                if nodos_a and nodos_b:
                    firma_a = glb_a.huella(nodos_a)
                    firma_b = firma_a if identico else glb_b.huella(nodos_b)
                    if firma_a and firma_b:
                        glb_estado = "Geometría del objeto igual" if firma_a == firma_b else "Geometría del objeto distinta"
                elif nodos_a or nodos_b:
                    glb_estado = "Objeto localizado en una sola versión"
            pixel = a_pixel(punto, marco) if punto is not None else None
            rect = rectangulo(pixel, plano_a.size) if pixel is not None else None
            if pixel is not None:
                pixel = [round(v, 2) for v in pixel]
            cambio = None
            if rect is not None:
                x1, y1, x2, y2 = rect
                cambio = int(np.count_nonzero(diferencia[y1:y2, x1:x2]))
            zonas.append({
                "id": f"{clave}-{numero:03}", "sede": clave, **fila, "ubicacion": tipo, "punto": pixel,
                "recorte": rect, "pixeles_distintos": cambio, "objeto_glb": objeto or "", "prueba_glb": glb_estado,
                "corte_visor": CORTES_AZC.get(numero, "") if clave == "AZC" else "",
            })
        resumen["zonas"] = len(zonas)
        resumen["recortes_identicos"] = sum(f["pixeles_distintos"] == 0 for f in zonas)
        resumen["recortes_distintos"] = sum((f["pixeles_distintos"] or 0) > 0 for f in zonas)
        resumen["sin_recorte"] = sum(f["recorte"] is None for f in zonas)
        resumen["prueba_glb"] = dict(Counter(f["prueba_glb"] for f in zonas))
        if salida:
            png_actual = (ROOT / carpeta / ruta_png).relative_to(ROOT)
            resumen["imagen_despues"] = os.path.relpath(ROOT / png_actual, salida)
            resumen["inventario_url"] = os.path.relpath(ROOT / carpeta / INVENTARIO, salida)
            resumen["imagen_antes"] = resumen["imagen_despues"]
            if png_antes != png_despues:
                archivo = salida / f"{clave.lower()}-antes.png"
                archivo.write_bytes(png_antes)
                resumen["imagen_antes"] = archivo.name
        informes.append(resumen)
        todas.extend(zonas)
        Modelo.geometria_malla.cache_clear()
    resultado = {"base": base, "ancho_maximo_recorte_px": ANCHO_RECORTE, "zonas": len(todas), "sedes": informes}
    return resultado, todas


def comparar_cortes(antes, despues, salida):
    reporte = {}
    imagenes = salida / "cortes"
    imagenes.mkdir(exist_ok=True)
    for corte in dict.fromkeys(CORTES_AZC.values()):
        nombre = f"{corte}.png"
        inicial, final = (antes / nombre).read_bytes(), (despues / nombre).read_bytes()
        img_a = Image.open(BytesIO(inicial)).convert("RGBA")
        img_b = Image.open(BytesIO(final)).convert("RGBA")
        if img_a.size != img_b.size:
            raise ValueError(f"El corte {corte} cambió de resolución")
        diferencia = np.any(np.asarray(img_a) != np.asarray(img_b), axis=2)
        pixeles = int(np.count_nonzero(diferencia))
        a = f"cortes/{corte}-antes.webp"
        b = f"cortes/{corte}-despues.webp" if pixeles else a
        img_a.save(salida / a, lossless=True, method=4)
        if pixeles:
            img_b.save(salida / b, lossless=True, method=4)
        reporte[corte] = {
            "antes": a, "despues": b, "tamano": img_a.size, "pixeles_distintos": pixeles,
            "sha256_png_antes": sha256(inicial).hexdigest(), "sha256_png_despues": sha256(final).hexdigest(),
        }
    return reporte


def escribir(salida, datos, filas):
    (salida / "resumen.json").write_text(json.dumps(datos, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    with (salida / "zonas.csv").open("w", encoding="utf-8", newline="") as archivo:
        w = csv.DictWriter(archivo, fieldnames=filas[0].keys(), lineterminator="\n")
        w.writeheader()
        w.writerows(filas)
    plantilla = (ROOT / "docs" / "plantilla-auditoria-500-zonas.html").read_text(encoding="utf-8")
    contenido = json.dumps({**datos, "inventario": filas}, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    (salida / "index.html").write_text(plantilla.replace("DATOS_DE_AUDITORIA", contenido), encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", default="df8e0e8")
    parser.add_argument("--salida", type=Path)
    parser.add_argument("--plano-azc-antes-controlado", type=Path)
    parser.add_argument("--cortes-antes", type=Path)
    parser.add_argument("--cortes-despues", type=Path)
    args = parser.parse_args()
    if (args.cortes_antes or args.cortes_despues) and not (args.cortes_antes and args.cortes_despues and args.salida):
        parser.error("La comparación de cortes requiere ambas carpetas de capturas y --salida")
    base = git("rev-parse", f"{args.base}^{{commit}}", mode="text").strip()
    salida = args.salida.resolve() if args.salida else None
    if salida:
        salida.mkdir(parents=True, exist_ok=True)
    datos, filas = auditar(base, salida, args.plano_azc_antes_controlado)
    if args.cortes_antes:
        datos["cortes"] = comparar_cortes(args.cortes_antes, args.cortes_despues, salida)
    if salida:
        escribir(salida, datos, filas)
    print(json.dumps(datos, ensure_ascii=False, indent=2))
