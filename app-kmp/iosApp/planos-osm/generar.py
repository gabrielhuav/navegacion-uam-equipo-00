#!/usr/bin/env python3
"""Prepara cinco extractos ODbL y vuelve a dibujar los planos iOS fuera de Xcode."""

import argparse
from collections import Counter, defaultdict
from datetime import datetime, timezone
from itertools import chain
import json
import math
from pathlib import Path
import urllib.request
import xml.etree.ElementTree as ET

CARPETA = Path(__file__).resolve().parent
REPOSITORIO = CARPETA.parents[2]
SEDES = {
    "azcapotzalco": ("campus", "33918473", "Azcapotzalco"),
    "cuajimalpa": ("campus-cuajimalpa", "370898699", "Cuajimalpa"),
    "iztapalapa": ("campus-iztapalapa", "970515008", "Iztapalapa"),
    "lerma": ("campus-lerma", "374595630", "Lerma"),
    "xochimilco": ("campus-xochimilco", "317456019", "Xochimilco"),
}
ATRIBUCION = "© OpenStreetMap contributors"
LICENCIA = "https://opendatacommons.org/licenses/odbl/1-0/"
CREDITOS = "https://www.openstreetmap.org/copyright"
SENDEROS = {"footway", "path", "pedestrian", "steps", "cycleway", "corridor"}
VIAS = {
    "primary", "secondary", "tertiary", "unclassified", "residential",
    "service", "living_street", "primary_link", "secondary_link", "tertiary_link",
}
SUPERFICIES = {
    "leisure": {"track", "pitch", "sports_centre", "park", "garden", "playground"},
    "landuse": {"grass", "meadow", "flowerbed"},
    "natural": {"wood", "water", "scrub"},
    "amenity": {"parking"},
}
ETIQUETAS = (
    "name", "ref", "source", "building", "building:levels", "height", "amenity",
    "highway", "leisure", "sport", "landuse", "natural",
)


def leer_georreferencia(carpeta):
    ruta = REPOSITORIO / carpeta / "georreferencia.json"
    return json.loads(ruta.read_text(encoding="utf-8"))


def mercator(lon, lat):
    return math.radians(lon), math.asinh(math.tan(math.radians(lat)))


class Marco:
    def __init__(self, geo):
        self.ancho, self.alto = geo["ancho"], geo["alto"]
        puntos = [geo[clave] for clave in ("superiorIzquierda", "superiorDerecha", "inferiorIzquierda")]
        (self.x, self.y), (x_derecha, y_derecha), (x_abajo, y_abajo) = [
            mercator(lon, lat) for lat, lon in puntos
        ]
        self.ax, self.ay = x_derecha - self.x, y_derecha - self.y
        self.bx, self.by = x_abajo - self.x, y_abajo - self.y
        self.determinante = self.ax * self.by - self.ay * self.bx

    def pixel(self, posicion):
        x, y = mercator(*posicion)
        dx, dy = x - self.x, y - self.y
        return (
            (dx * self.by - dy * self.bx) / self.determinante * self.ancho,
            (dy * self.ax - dx * self.ay) / self.determinante * self.alto,
        )

    def bbox_osm(self):
        esquinas = [
            (self.x, self.y),
            (self.x + self.ax, self.y + self.ay),
            (self.x + self.bx, self.y + self.by),
            (self.x + self.ax + self.bx, self.y + self.ay + self.by),
        ]
        longitud = [math.degrees(x) for x, _ in esquinas]
        latitud = [math.degrees(math.atan(math.sinh(y))) for _, y in esquinas]
        margen = 0.00015
        return tuple(round(v, 7) for v in (
            min(longitud) - margen, min(latitud) - margen,
            max(longitud) + margen, max(latitud) + margen,
        ))


def url_osm(bbox):
    return "https://api.openstreetmap.org/api/0.6/map?bbox=" + ",".join(f"{v:.7f}" for v in bbox)


def bbox_xml(xml):
    limites = xml.find("bounds")
    return tuple(float(limites.get(eje)) for eje in ("minlon", "minlat", "maxlon", "maxlat"))


def etiquetas(elemento):
    return {tag.get("k"): tag.get("v") for tag in elemento.findall("tag")}


def capa(etiquetas_osm, es_predio):
    if es_predio:
        return "predio"
    if etiquetas_osm.get("building") not in (None, "no"):
        return "edificio"
    carretera = etiquetas_osm.get("highway")
    if carretera in VIAS:
        return "via"
    if carretera in SENDEROS:
        return "senda"
    if any(etiquetas_osm.get(clave) in valores for clave, valores in SUPERFICIES.items()):
        return "suelo"
    return None


def anillos(tramos):
    """Une ways de una relación por los IDs compartidos de sus extremos."""
    cerrados = []
    pendientes = list(tramos)
    while pendientes:
        anillo = pendientes.pop(0)
        while anillo[0] != anillo[-1]:
            for i, tramo in enumerate(pendientes):
                if anillo[-1] == tramo[0]:
                    anillo = anillo + tramo[1:]
                elif anillo[-1] == tramo[-1]:
                    anillo = anillo + tramo[-2::-1]
                else:
                    continue
                pendientes.pop(i)
                break
            else:
                raise ValueError("anillo abierto")
        if len(anillo) < 4:
            raise ValueError("anillo con menos de tres vértices")
        cerrados.append(anillo)
    return cerrados


def contiene(punto, anillo):
    x, y = punto
    dentro = False
    for (ax, ay), (bx, by) in zip(anillo, anillo[1:]):
        if (ay > y) != (by > y) and x < ax + (bx - ax) * (y - ay) / (by - ay):
            dentro = not dentro
    return dentro


def area_firmada(anillo):
    origen_x, origen_y = anillo[0]
    return sum(
        (ax - origen_x) * (by - origen_y) - (bx - origen_x) * (ay - origen_y)
        for (ax, ay), (bx, by) in zip(anillo, anillo[1:])
    ) / 2


def orientar(anillo, exterior):
    return anillo if (area_firmada(anillo) > 0) == exterior else anillo[::-1]


def poligonos(relacion, nodos, vias):
    por_rol = defaultdict(list)
    miembros = set()
    for miembro in relacion.findall("member"):
        rol = miembro.get("role") or "outer"
        if miembro.get("type") != "way" or rol not in ("inner", "outer"):
            raise ValueError("miembro de multipolígono no soportado")
        id_via = miembro.get("ref")
        por_rol[rol].append(vias[id_via])
        miembros.add(id_via)
    exteriores = [
        [orientar([nodos[id_nodo] for id_nodo in anillo], exterior=True)]
        for anillo in anillos(por_rol["outer"])
    ]
    if not exteriores:
        raise ValueError("sin anillo exterior")
    for anillo in anillos(por_rol["inner"]):
        hueco = [nodos[id_nodo] for id_nodo in anillo]
        candidatos = [poligono for poligono in exteriores if contiene(hueco[0], poligono[0])]
        if not candidatos:
            raise ValueError("hueco sin exterior")
        min(candidatos, key=lambda p: abs(area_firmada(p[0]))).append(orientar(hueco, exterior=False))
    if len(exteriores) == 1:
        return {"type": "Polygon", "coordinates": exteriores[0]}, miembros
    return {"type": "MultiPolygon", "coordinates": exteriores}, miembros


def no_cruza_marco(geometria, marco):
    tipo, coordenadas = geometria["type"], geometria["coordinates"]
    if tipo == "Polygon":
        coordenadas = chain.from_iterable(coordenadas)
    elif tipo == "MultiPolygon":
        coordenadas = chain.from_iterable(chain.from_iterable(coordenadas))
    x, y = zip(*(marco.pixel(punto) for punto in coordenadas))
    return max(x) < 0 or max(y) < 0 or min(x) > marco.ancho or min(y) > marco.alto


def extraer(xml, sede, id_predio, marco, fecha):
    nodos = {e.get("id"): (float(e.get("lon")), float(e.get("lat"))) for e in xml.findall("node")}
    vias = {e.get("id"): [n.get("ref") for n in e.findall("nd")] for e in xml.findall("way")}
    descartes = []
    features = []
    miembros_por_capa = defaultdict(set)
    for e in chain(xml.findall("relation"), xml.findall("way")):
        id_osm = e.get("id")
        id_feature = f"{e.tag}/{id_osm}"
        tags = etiquetas(e)
        clase = capa(tags, es_predio=e.tag == "way" and id_osm == id_predio)
        if not clase or id_osm in miembros_por_capa[clase]:
            continue
        try:
            if e.tag == "relation":
                if tags.get("type") != "multipolygon":
                    continue
                geometria, miembros = poligonos(e, nodos, vias)
                miembros_por_capa[clase].update(miembros)
            else:
                puntos = [nodos[nodo] for nodo in vias[id_osm]]
                if clase in ("edificio", "predio", "suelo"):
                    if len(puntos) < 4 or puntos[0] != puntos[-1]:
                        raise ValueError("polígono abierto")
                    geometria = {"type": "Polygon", "coordinates": [orientar(puntos, exterior=True)]}
                else:
                    geometria = {"type": "LineString", "coordinates": puntos}
            if no_cruza_marco(geometria, marco):
                continue
        except (KeyError, ValueError) as error:
            descartes.append({"id": id_feature, "motivo": str(error)})
            continue
        propiedades = {"capa": clase, "version": int(e.get("version"))}
        propiedades.update({k: tags[k] for k in ETIQUETAS if k in tags})
        features.append({
            "type": "Feature", "id": id_feature, "properties": propiedades, "geometry": geometria,
        })
    features.sort(key=lambda f: (f["properties"]["capa"], f["id"]))
    conteo = Counter(f["properties"]["capa"] for f in features)
    if conteo["predio"] != 1 or not conteo["edificio"]:
        raise ValueError(f"El extracto de {sede} carece de predio o huellas")
    bbox = bbox_xml(xml)
    return {
        "type": "FeatureCollection", "sede": sede,
        "fuente": {"url": url_osm(bbox), "bbox": bbox, "consultaUTC": fecha},
        "atribucion": ATRIBUCION, "licencia": LICENCIA,
        "omisiones": descartes, "features": features,
    }


def escribir_extracto(sede, contenido):
    directorio = CARPETA / "datos"
    directorio.mkdir(exist_ok=True)
    ruta = directorio / f"{sede}.geojson"
    campos = {k: v for k, v in contenido.items() if k != "features"}
    lineas = json.dumps(campos, ensure_ascii=False, indent=2).splitlines()[:-1]
    lineas[-1] += ","
    lineas.append('  "features": [')
    lineas.append(",\n".join("    " + json.dumps(f, ensure_ascii=False) for f in contenido["features"]))
    lineas.extend(("  ]", "}", ""))
    ruta.write_text("\n".join(lineas), encoding="utf-8")


def actualizar(fuentes_locales, fecha):
    resultados = {}
    for sede, (carpeta, id_predio, _) in SEDES.items():
        marco = Marco(leer_georreferencia(carpeta))
        bbox = marco.bbox_osm()
        if fuentes_locales:
            xml = ET.parse(fuentes_locales / f"{sede}.osm").getroot()
        else:
            solicitud = urllib.request.Request(
                url_osm(bbox),
                headers={"User-Agent": "SalonesUAM-planos/0.6.1 (+https://github.com/gabrielhuav/navegacion-uam-equipo-00)"},
            )
            with urllib.request.urlopen(solicitud, timeout=30) as respuesta:
                xml = ET.fromstring(respuesta.read())
        if bbox_xml(xml) != bbox:
            raise ValueError(f"La consulta de {sede} no abarca el marco esperado")
        resultados[sede] = extraer(xml, sede, id_predio, marco, fecha)
    for sede, datos in resultados.items():
        escribir_extracto(sede, datos)
        conteo = Counter(f["properties"]["capa"] for f in datos["features"])
        print(sede, dict(conteo), "omisiones:", len(datos["omisiones"]))


def argumentos():
    parser = argparse.ArgumentParser(description=__doc__)
    origen = parser.add_mutually_exclusive_group()
    origen.add_argument("--actualizar", action="store_true", help="solicita cinco extractos pequeños a la API OSM")
    origen.add_argument("--xml", type=Path, help="lee cinco respuestas OSM locales con nombre de sede")
    parser.add_argument("--consulta-utc", help="fecha de descarga del XML, ISO 8601 UTC")
    parser.add_argument("--solo-datos", action="store_true", help="actualiza datos sin dibujar PNG ni generar ZIP")
    args = parser.parse_args()
    if bool(args.xml) != bool(args.consulta_utc):
        parser.error("--xml requiere --consulta-utc y viceversa")
    if args.consulta_utc:
        try:
            fecha = datetime.fromisoformat(args.consulta_utc.replace("Z", "+00:00"))
        except ValueError:
            parser.error("--consulta-utc debe tener formato ISO 8601")
        if fecha.utcoffset() != timezone.utc.utcoffset(None):
            parser.error("--consulta-utc debe tener zona horaria UTC")
    return args


def main():
    args = argumentos()
    if args.actualizar or args.xml:
        fecha = args.consulta_utc or datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        actualizar(args.xml, fecha)
    if not args.solo_datos:
        from renderizar import exportar
        exportar()


if __name__ == "__main__":
    main()
