"""Dibuja el extracto OSM como plano esquemático y ofrece sus datos bajo ODbL."""

import json
import math
from pathlib import Path
import re
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

from PIL import Image, ImageDraw, ImageFont, PngImagePlugin

from generar import ATRIBUCION, CARPETA, CREDITOS, LICENCIA, Marco, REPOSITORIO, SEDES, contiene, leer_georreferencia

FACTOR = 2
TIPOGRAFIA = Path("/System/Library/Fonts/Supplemental/Arial Bold.ttf")
CAPAS = ("predio", "suelo", "via", "senda", "edificio")


def poligonos(geometria, proyectar):
    def anillos_locales(anillos):
        return [[proyectar(punto) for punto in anillo] for anillo in anillos]

    if geometria["type"] == "Polygon":
        return [anillos_locales(geometria["coordinates"])]
    if geometria["type"] == "MultiPolygon":
        return [anillos_locales(anillos) for anillos in geometria["coordinates"]]
    return []


def limite(puntos):
    x, y = zip(*puntos)
    return min(x), min(y), max(x), max(y)


def poligono(imagen, anillos, relleno, contorno, grosor):
    izquierda, arriba, derecha, abajo = limite(anillos[0])
    x0, y0 = max(0, math.floor(izquierda)), max(0, math.floor(arriba))
    x1, y1 = min(imagen.width, math.ceil(derecha) + 1), min(imagen.height, math.ceil(abajo) + 1)
    if x0 >= x1 or y0 >= y1:
        return
    mascara = Image.new("L", (x1 - x0, y1 - y0), 0)
    dibujar_mascara = ImageDraw.Draw(mascara)
    for indice, anillo in enumerate(anillos):
        dibujar_mascara.polygon([(x - x0, y - y0) for x, y in anillo], fill=0 if indice else 255)
    imagen.paste(relleno, (x0, y0, x1, y1), mascara)
    if contorno:
        dibujo = ImageDraw.Draw(imagen)
        for anillo in anillos:
            dibujo.line(anillo, fill=contorno, width=max(FACTOR, round(grosor * FACTOR)), joint="curve")


def area_anillo(anillo):
    return abs(sum(ax * by - bx * ay for (ax, ay), (bx, by) in zip(anillo, anillo[1:]))) / 2


def punto_interior(anillos):
    """Busca un ancla de etiqueta dentro de la huella y fuera de sus patios."""
    x0, y0, x1, y1 = limite(anillos[0])
    for u, v in ((.5, .5), (.4, .5), (.6, .5), (.5, .4), (.5, .6), (.3, .3), (.7, .7)):
        punto = x0 + (x1 - x0) * u, y0 + (y1 - y0) * v
        if en_poligono(punto, anillos):
            return punto
    return None


def en_poligono(punto, anillos):
    return contiene(punto, anillos[0]) and not any(contiene(punto, hueco) for hueco in anillos[1:])


def texto_edificio(tags):
    if tags.get("ref") and len(tags["ref"]) <= 6:
        return tags["ref"]
    nombre = tags.get("name", "")
    codigo = re.match(r"Ed[ií]?f[ií]?c[ií]?o\s+([A-ZÁÉÍÓÚÑ0-9]{1,4})(?:\b|$)", nombre)
    if codigo:
        return codigo.group(1)
    for titulo in ("Biblioteca", "Cafetería", "Gimnasio", "Torre", "Posgrado"):
        if nombre.startswith(titulo):
            return nombre if len(nombre) < 20 else titulo
    return ""


def orientacion(marco):
    x_norte = -marco.bx / marco.alto / marco.determinante
    y_norte = marco.ax / marco.ancho / marco.determinante
    return math.degrees(math.atan2(-x_norte, -y_norte))


def tipografia(tamano):
    return ImageFont.truetype(str(TIPOGRAFIA), round(tamano * FACTOR))


def etiqueta(texto, fuente, giro, color, fondo=None, contorno=0):
    x0, y0, x1, y1 = fuente.getbbox(texto, stroke_width=contorno)
    relleno = 8 * FACTOR if fondo else 2 * FACTOR
    lienzo = Image.new("RGBA", (x1 - x0 + 2 * relleno, y1 - y0 + 2 * relleno))
    dibujo = ImageDraw.Draw(lienzo)
    if fondo:
        dibujo.rounded_rectangle((0, 0, lienzo.width - 1, lienzo.height - 1), radius=5 * FACTOR, fill=fondo)
    dibujo.text((relleno - x0, relleno - y0), texto, font=fuente, fill=color,
                stroke_width=contorno, stroke_fill="#f8faf8")
    return lienzo.rotate(giro, resample=Image.Resampling.BICUBIC, expand=True)


def se_solapan(a, b):
    return a[0] <= b[2] and a[2] >= b[0] and a[1] <= b[3] and a[3] >= b[1]


def dibujar_etiquetas(imagen, candidatos, giro, ocupado):
    fuente = tipografia(16 if imagen.width < 2400 else 20)
    for _, punto, texto in sorted(candidatos, reverse=True):
        rotulo = etiqueta(texto, fuente, giro, "#253745", contorno=FACTOR)
        x = round(punto[0] - rotulo.width / 2)
        y = round(punto[1] - rotulo.height / 2)
        marco = (x, y, x + rotulo.width, y + rotulo.height)
        if x < 0 or y < 0 or marco[2] > imagen.width or marco[3] > imagen.height:
            continue
        if any(se_solapan(marco, otro) for otro in ocupado):
            continue
        imagen.alpha_composite(rotulo, (x, y))
        ocupado.append(marco)


def dibujar_nota(imagen, texto, giro):
    nota = etiqueta(texto, tipografia(17), giro, "#2d3b40", fondo="#fffef4")
    margen = 9 * FACTOR
    if abs(giro) > 90:
        origen = (margen, margen)
    else:
        origen = (imagen.width - nota.width - margen, imagen.height - nota.height - margen)
    imagen.alpha_composite(nota, origen)
    return (*origen, origen[0] + nota.width, origen[1] + nota.height)


def dibujar_formas(datos, marco):
    imagen = Image.new("RGBA", (marco.ancho * FACTOR, marco.alto * FACTOR))
    dibujo = ImageDraw.Draw(imagen)
    candidatos = []
    terrenos = []

    def proyectar(punto):
        return tuple(p * FACTOR for p in marco.pixel(punto))

    for capa in CAPAS:
        for feature in datos["features"]:
            tags = feature["properties"]
            if tags["capa"] != capa:
                continue
            geometria = feature["geometry"]
            if geometria["type"] == "LineString":
                puntos = [proyectar(p) for p in geometria["coordinates"]]
                if capa == "via":
                    local = tags["highway"] in ("service", "residential", "living_street")
                    dibujo.line(puntos, fill="#d3d9dc" if local else "#c3ccd0",
                                width=(5 if local else 8) * FACTOR, joint="curve")
                    dibujo.line(puntos, fill="#f9fafb", width=(3 if local else 6) * FACTOR, joint="curve")
                elif capa == "senda":
                    dibujo.line(puntos, fill="#b4ab9a", width=3 * FACTOR, joint="curve")
                    dibujo.line(puntos, fill="#f8f5ef", width=FACTOR, joint="curve")
                continue
            for anillos in poligonos(geometria, proyectar):
                if capa == "predio":
                    terrenos.append(anillos)
                    poligono(imagen, anillos, "#edf2e9", "#7b9789", 3)
                elif capa == "suelo":
                    estacionamiento = tags.get("amenity") == "parking"
                    color = "#e1e7e7" if estacionamiento else "#d9e7d1"
                    if tags.get("natural") == "water":
                        color = "#d1e6ee"
                    poligono(imagen, anillos, color, "#c3d0c8", 1)
                elif capa == "edificio":
                    punto = punto_interior(anillos)
                    interno = punto and any(en_poligono(punto, terreno) for terreno in terrenos)
                    contorno = "#6c8592" if interno else "#c5cfd3"
                    poligono(imagen, anillos, "#beccd3" if interno else "#e8ecee", contorno, 1.6)
                    texto = texto_edificio(tags)
                    if interno and texto and area_anillo(anillos[0]) >= 160 * FACTOR ** 2:
                        candidatos.append((area_anillo(anillos[0]), punto, texto))
    return imagen, candidatos


def dibujar_png(datos, marco, nombre, destino, estacionamiento=None):
    imagen, candidatos = dibujar_formas(datos, marco)
    if estacionamiento:
        dibujo = ImageDraw.Draw(imagen)

        def punto(x, z):
            return (x + 390) * 2 * FACTOR, (z + 150) * 2 * FACTOR

        vado = estacionamiento["vado"]
        for i in range(0, len(vado), 9):
            dibujo.polygon([punto(vado[j], vado[j + 2]) for j in range(i, i + 9, 3)], fill="#b6bec0")
        for x0, z0, x1, z1 in estacionamiento["marcasMotos"]:
            dibujo.rectangle([punto(x0, z0), punto(x1, z1)], fill="#696054")
    giro = orientacion(marco)
    destino.mkdir(parents=True, exist_ok=True)
    metadatos = PngImagePlugin.PngInfo()
    metadatos.add_text("Attribution", ATRIBUCION)
    metadatos.add_text("Source", datos["fuente"]["url"])
    metadatos.add_text("Data license", LICENCIA)
    for archivo, marca in (("plano_2d.png", True), ("plano_2d_sin_marca.png", False)):
        plano = imagen.copy()
        leyenda = f"UAM {nombre} · {ATRIBUCION}" if marca else ATRIBUCION
        nota = dibujar_nota(plano, leyenda, giro)
        dibujar_etiquetas(plano, candidatos, giro, [nota])
        plano = plano.resize((marco.ancho, marco.alto), Image.Resampling.LANCZOS)
        plano.save(destino / archivo, optimize=True, pnginfo=metadatos)


def empaquetar_datos(recursos):
    rutas = [CARPETA / "FUENTES.md"] + sorted((CARPETA / "datos").glob("*.geojson"))
    with ZipFile(recursos / "cartografia-openstreetmap.zip", "w") as archivo:
        for ruta in rutas:
            entrada = ZipInfo(ruta.name)
            entrada.compress_type = ZIP_DEFLATED
            archivo.writestr(entrada, ruta.read_bytes())


def exportar():
    recursos = CARPETA / "recursos"
    for sede, (carpeta, _, nombre) in SEDES.items():
        datos = json.loads((CARPETA / "datos" / f"{sede}.geojson").read_text(encoding="utf-8"))
        marco = Marco(leer_georreferencia(carpeta))
        estacionamiento = None
        if sede == "azcapotzalco":
            entorno = REPOSITORIO / carpeta / "entorno-movil.json"
            estacionamiento = json.loads(entorno.read_text(encoding="utf-8"))["estacionamiento"]
        dibujar_png(datos, marco, nombre, recursos / sede, estacionamiento)
    empaquetar_datos(recursos)


if __name__ == "__main__":
    exportar()
