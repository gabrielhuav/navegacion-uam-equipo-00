"""Comprueba las observaciones de calle de AZC y prepara el atlas local sin red."""
import argparse
import csv
import io
import json
import math
import re
import sys
from collections import Counter
from datetime import date
from pathlib import Path
from urllib.parse import parse_qs, urlsplit
from streetview_barrido import barrido


BASE = Path(__file__).resolve().parent
GEO = json.loads((BASE.parents[2] / "campus/georreferencia.json").read_text(encoding="utf-8"))
A, B = GEO["superiorIzquierda"]
C, D = GEO["superiorDerecha"]
E, F = GEO["inferiorIzquierda"]
W, H = GEO["ancho"], GEO["alto"]
# Prioridad de la ficha cuando se consultaron distintos rumbos o fuentes.
ESTADOS = ("visible", "parcial", "sin_vista", "sin_trazo", "pendiente")
DETALLE = ("consulta", "captura", "fuente", "sector", "rasgo", "limite", "enlace")


def atlas():
    datos = (BASE.parent / "datos.js").read_text(encoding="utf-8").strip()
    unidad = json.loads(datos.split("=", 1)[1].rstrip(";"))["AZC"]
    if [unidad["ancho"], unidad["alto"]] != [W, H]:
        raise ValueError("El atlas y la georreferencia tienen dimensiones distintas")
    if [z["id"] for z in unidad["zonas"]] != [f"AZC-{i:03d}" for i in range(1, 501)]:
        raise ValueError("Se esperaban AZC-001 a AZC-500, en orden y sin duplicados")
    return unidad


def proyectar(x, y):
    return A + (C-A)*x/W + (E-A)*y/H, B + (D-B)*x/W + (F-B)*y/H


def pixel(lat, lon):
    det = (C-A)*(F-B) - (D-B)*(E-A)
    return (W*((lat-A)*(F-B) - (lon-B)*(E-A))/det,
            H*((lon-B)*(C-A) - (lat-A)*(D-B))/det)


def interior(unidad, x, y):
    anillo = unidad["sitio"][0][0]
    return sum((b > y) != (d > y) and x < a+(y-b)*(c-a)/(d-b)
               for (a, b), (c, d) in zip(anillo, anillo[1:])) % 2


def ubicacion(unidad, x, y):
    if not interior(unidad, x, y):
        return "exterior"
    for z in unidad["zonas"]:
        l, t, r, b = z["rect"]
        if l <= x < r and t <= y < b:
            return z["id"]
    raise ValueError("Punto interior sin zona")


def candidatas(unidad, lat, lon, rumbo=None):
    """Orienta la búsqueda. El rayo horizontal no mide profundidad ni visibilidad."""
    x, y = pixel(lat, lon)
    vecinas = []
    for z in unidad["zonas"]:
        l, t, r, b = z["foco"]
        if math.hypot(max(0, l-x, x-r), max(0, t-y, y-b)) < 12:
            vecinas.append(z["id"])
    eje = {}
    if rumbo is not None:
        if not 0 <= rumbo < 360:
            raise ValueError("El rumbo debe ser de 0 a menos de 360 grados")
        eje = proyeccion(unidad, lat, lon, rumbo)
    return ubicacion(unidad, x, y), vecinas, eje


def proyeccion(unidad, lat, lon, rumbo):
    angulo = math.radians(rumbo)
    puntos = {}
    for m in (5, 10, 15, 20, 30, 40, 60):
        u, v = pixel(lat+m*math.cos(angulo)/110700, lon+m*math.sin(angulo)/(111320*math.cos(math.radians(lat))))
        puntos[m] = ubicacion(unidad, u, v)
    return puntos


def camara(unidad, lat, lon, rumbo=None):
    pin, vecinas, eje = candidatas(unidad, lat, lon, rumbo)
    referencias = {z["id"]: " · ".join(z["referencias"] + z["edificios"] + z["superficies"])
                   for z in unidad["zonas"]}
    x, y = pixel(lat, lon)
    print(f"{lat}, {lon} -> PNG ({x:.2f}, {y:.2f}) · cámara aproximada {pin}")
    print("Candidatas por foco a unos 6 m de la cámara. Comprobar los límites.")
    for zona in vecinas:
        print("*" if zona == pin else " ", zona, referencias[zona])
    if eje:
        print(f"Rumbo {rumbo}°. Eje aproximado sobre el suelo, sin comprobar obstáculos.")
        for m, zona in eje.items():
            print(f"{m:2d} m", zona, referencias.get(zona, ""))


def lote(unidad, ruta):
    with ruta.open(encoding="utf-8-sig", newline="") as archivo:
        salida = csv.writer(sys.stdout, lineterminator="\n")
        salida.writerow(["fila", "lugar", "pin_aproximado", "candidatas", "eje_aproximado"])
        for i, r in enumerate(csv.DictReader(archivo), 1):
            pin, vecinas, eje = candidatas(unidad, float(r["lat"]), float(r["lon"]), float(r["rumbo"]))
            salida.writerow([i, r.get("lugar", ""), pin, " ".join(vecinas),
                             " ".join(f"{m}m={z}" for m, z in eje.items())])


def pendientes():
    """Sugiere dónde volver a mirar. No modifica estados ni consulta Maps."""
    with (BASE / "streetview-vistas.csv").open(encoding="utf-8-sig", newline="") as archivo:
        camaras = [r for r in csv.DictReader(archivo) if r["latitud"] and r["captura"]]
    with (BASE / "streetview.csv").open(encoding="utf-8", newline="") as archivo:
        salida = csv.writer(sys.stdout, lineterminator="\n")
        salida.writerow(["zona", "lat_foco", "lon_foco", "buscar", "vista_cercana", "distancia_aprox_m",
                         "rumbo_sugerido", "girar", "limite_de_la_vista"])
        for f in csv.DictReader(archivo):
            if f["estado"] != "pendiente":
                continue
            buscar = f["busqueda_aproximada"]
            lat, lon = map(float, parse_qs(urlsplit(buscar).query)["viewpoint"][0].split(","))
            opciones = []
            for r in camaras:
                norte = (lat - float(r["latitud"])) * 110700
                este = (lon - float(r["longitud"])) * 111320 * math.cos(math.radians(lat))
                rumbo = round(math.degrees(math.atan2(este, norte))) % 360
                girar = re.sub(r"heading=[^&]+", f"heading={rumbo}", r["enlace"])
                girar = re.sub(r",[0-9.]+h,", f",{rumbo}h,", girar)
                opciones.append((math.hypot(este, norte), r["vista"], rumbo, girar, r["limite"]))
            fila = [f["zona"], lat, lon, buscar]
            if opciones:
                distancia, vista, rumbo, girar, limite = min(opciones)
                fila.extend([vista, round(distancia, 1), rumbo, girar, limite])
            else:
                fila.extend([""]*5)
            salida.writerow(fila)


def revisar_vista(r):
    clave = r["vista"]
    if not re.fullmatch(r"SV[0-9]{3}", clave) or None in r or None in r.values():
        raise ValueError(f"{clave} · revisar identificador y columnas")
    if not all(r[k].strip() for k in DETALLE if k != "captura"):
        raise ValueError(f"{clave} · falta fuente, enlace, rasgo o límite")
    fecha = date.fromisoformat(r["consulta"])
    captura = r["captura"]
    if captura and captura != "s/f":
        if not re.fullmatch(r"[0-9]{4}-[0-9]{2}", captura) or date.fromisoformat(captura+"-01") > fecha:
            raise ValueError(f"{clave} · captura incompatible con la consulta")
    url = urlsplit(r["enlace"])
    if url.scheme != "https" or url.netloc != "www.google.com" or not url.path.startswith("/maps/"):
        raise ValueError(f"{clave} · se esperaba un enlace público de Google Maps")
    q = parse_qs(url.query, keep_blank_values=True)
    # Las esferas de colaboradores necesitan el enlace público completo de Maps.
    esfera = re.fullmatch(r"/maps/@([0-9.]+),(-[0-9.]+),3a,75y,([0-9.]+)h,90t/data=!3m4!1e1!3m2!1s([A-Za-z0-9_-]+)!2e10", url.path)
    if esfera:
        lat, lon, rumbo, pano = esfera.groups()
        if lat != r["latitud"] or lon != r["longitud"] or q:
            raise ValueError(f"{clave} · el enlace no corresponde al pin")
        q = {"api": ["1"], "map_action": ["pano"], "pano": [pano], "heading": [rumbo]}
    if "pano" in q:
        if (q.get("api") != ["1"] or q.get("map_action") != ["pano"]
                or len(q["pano"]) != 1 or not re.fullmatch(r"[A-Za-z0-9_-]+", q["pano"][0])
                or len(q.get("heading", [])) != 1 or not 0 <= float(q["heading"][0]) < 360
                or ("pitch" in q and (len(q["pitch"]) != 1 or not -90 <= float(q["pitch"][0]) <= 90))
                or not captura or r["sin_trazo"]):
            raise ValueError(f"{clave} · revisar panorama, rumbo, inclinación, captura y estado")
    elif r["visible"] or r["parcial"] or captura:
        raise ValueError(f"{clave} · una búsqueda sin panorama no acredita rasgos ni captura")
    if r["latitud"] or r["longitud"]:
        x, y = pixel(float(r["latitud"]), float(r["longitud"]))
        if not (-250 < x < W+250 and -250 < y < H+250):
            raise ValueError(f"{clave} · cámara alejada de AZC")
    vista = {k: r[k] for k in DETALLE}
    if "pano" in q:
        vista["rumbo"] = q["heading"][0]
        if "pitch" in q:
            vista["inclinacion"] = q["pitch"][0]
    return vista, q.get("pano", [""])[0], vista.get("rumbo")


def registro(unidad):
    vistas, panoramas, encuadres = {}, {}, set()
    por_zona = {z["id"]: {} for z in unidad["zonas"]}
    with (BASE / "streetview-vistas.csv").open(encoding="utf-8-sig", newline="") as archivo:
        for r in csv.DictReader(archivo):
            clave = r["vista"]
            vista, pano, rumbo = revisar_vista(r)
            encuentro = ((r["consulta"], pano, float(rumbo), float(vista.get("inclinacion", 0)))
                         if pano else (r["consulta"], r["enlace"]))
            if clave in vistas or encuentro in encuadres:
                raise ValueError(f"{clave} · identificador o consulta repetida")
            if r["latitud"]:
                vista["camara"] = ubicacion(unidad, *pixel(float(r["latitud"]), float(r["longitud"])))
            vistas[clave] = vista
            encuadres.add(encuentro)
            if pano:
                panoramas[clave] = pano
            if not any(r[e].strip() for e in ESTADOS[:-1]):
                raise ValueError(f"{clave} · falta asignación explícita por zona")
            for estado in ESTADOS[:-1]:
                for zona in r[estado].split():
                    if zona not in por_zona or clave in por_zona[zona]:
                        raise ValueError(f"{clave} · zona desconocida o repetida {zona}")
                    por_zona[zona][clave] = estado

    # La selección inicial de SV900 se conserva al añadir observaciones posteriores.
    objetivos = {k for k, d in por_zona.items() if d.get("SV900") == "sin_trazo"}
    if "SV900" in vistas and len(objetivos) != 335:
        raise ValueError("SV900 debe conservar las 335 zonas del barrido original")
    centros, revision = barrido(BASE / "streetview-barrido.csv", unidad, objetivos, proyectar)
    # Un círculo observado se enlaza a todos los giros del mismo ID de panorama.
    # La proximidad de un pin a la ventana nunca basta para añadir un círculo.
    circulos = {}
    for centro, encuadre in centros.items():
        for clave in encuadre["circulos"]:
            if clave not in panoramas:
                raise ValueError(f"{centro} · falta el panorama de referencia de {clave}")
            apoyos = circulos.setdefault(panoramas[clave], [])
            if centro in apoyos:
                raise ValueError(f"{centro} · panorama duplicado en los círculos")
            apoyos.append(centro)
    for clave, pano in panoramas.items():
        if pano in circulos:
            vistas[clave]["circulo"] = circulos[pano]
    fichas, filas = {}, []
    for z in unidad["zonas"]:
        zona = z["id"]
        hallazgos = por_zona[zona]
        orden = sorted(hallazgos, key=lambda k: (vistas[k]["consulta"], vistas[k]["captura"], k), reverse=True)
        orden.sort(key=lambda k: ESTADOS.index(hallazgos[k]))
        clave = orden[0] if orden else ""
        estado = hallazgos.get(clave, "pendiente")
        # El foco sólo orienta una búsqueda futura. No asigna una cámara al ID.
        l, t, r, b = z["foco"]
        lat, lon = proyectar((l+r)/2, (t+b)/2)
        x, y = pixel(round(lat, 6), round(lon, 6))
        if not (interior(unidad, x, y) and l <= x < r and t <= y < b):
            raise ValueError(f"{zona} · la búsqueda quedó fuera del foco del predio")
        busqueda = f"https://www.google.com/maps/@?api=1&map_action=pano&viewpoint={lat:.6f},{lon:.6f}"
        fichas[zona] = dict(estado=estado, vistas={k: hallazgos[k] for k in orden}, busqueda=busqueda)
        detalle = revision.get(zona, {})
        if detalle:
            fichas[zona]["barrido"] = detalle
        filas.append(dict(zona=zona, estado=estado, principal=clave,
                          **{k: vistas.get(clave, {}).get(k, "") for k in DETALLE},
                          camara_aproximada=vistas.get(clave, {}).get("camara", ""),
                          **{e: " ".join(k for k in orden if hallazgos[k] == e) for e in ESTADOS[:-1]},
                          busqueda_aproximada=busqueda,
                          barrido_z21=detalle.get("estado", ""),
                          porcentaje_en_pantalla=detalle.get("porcentaje", ""),
                          encuadres_z21=" ".join(detalle.get("apoyo", []))))
    totales = Counter(f["estado"] for f in filas)
    print(f"AZC · {len(set(panoramas.values()))} panoramas distintos · {len(vistas)} registros · {len(filas)} zonas")
    print(" · ".join(f"{e} {totales[e]}" for e in ESTADOS))
    resultado = io.StringIO()
    escritor = csv.DictWriter(resultado, fieldnames=filas[0].keys(), lineterminator="\n")
    escritor.writeheader()
    escritor.writerows(filas)
    datos = json.dumps(dict(vistas=vistas, fichas=fichas, totales=totales, centros=centros),
                       ensure_ascii=False, separators=(",", ":"))
    return {"streetview.csv": resultado.getvalue(), "streetview.js": "window.REVISION.AZC.calle="+datos+";\n"}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    grupo = parser.add_mutually_exclusive_group()
    grupo.add_argument("--camara", type=float, nargs="+", action="append", metavar="N",
                       help="latitud longitud [rumbo en grados] para identificar candidatas")
    grupo.add_argument("--lote", type=Path, help="muestra candidatas sin asignar a partir de un CSV con lat,lon,rumbo")
    grupo.add_argument("--pendientes", action="store_true",
                       help="lista búsquedas y giros sugeridos hacia el foco, sujetos al error de unos 6 m")
    grupo.add_argument("--escribir", action="store_true", help="regenera streetview.csv y streetview.js")
    args = parser.parse_args()
    if args.pendientes:
        pendientes()
        return
    unidad = atlas()
    if args.lote:
        lote(unidad, args.lote)
        return
    if args.camara:
        for coordenadas in args.camara:
            if len(coordenadas) not in (2, 3):
                parser.error("--camara requiere latitud longitud [rumbo]")
            camara(unidad, *coordenadas)
        return
    for nombre, contenido in registro(unidad).items():
        destino = BASE / nombre
        if args.escribir:
            with destino.open("w", encoding="utf-8", newline="") as archivo:
                archivo.write(contenido)
        elif not destino.is_file() or destino.read_text(encoding="utf-8") != contenido:
            raise SystemExit(f"{nombre} ha cambiado. Revisa las diferencias antes de usar --escribir.")


if __name__ == "__main__":
    main()
