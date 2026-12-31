"""Cotejo geométrico de las 500 zonas de Azcapotzalco, sin conexión a Maps.

Las ventanas registradas emplean píxeles CSS, norte arriba y zoom 21. La
superficie encuadrada no demuestra la visibilidad de un detalle. Consultar
la observación de cada identificador en encuadres-xyz.csv.
"""
import argparse
import csv
import io
import json
import math
import re
from collections import defaultdict
from pathlib import Path

from streetview import H, W, pixel, proyectar
from streetview_barrido import area, bbox, excluir, inter, ventana


BASE = Path(__file__).resolve().parent
VISTAS = BASE / "encuadres-xyz.csv"
SALIDA = BASE / "zonas-xyz.csv"
CAMPUS = BASE.parents[2] / "campus"
CAPAS = {"Mapa": "mapa", "Satélite": "satelite"}
CAMPOS = "id,capa,lat,lon,zoom,ancho,alto,izq,arriba,der,abajo,observacion".split(",")
ZOOM = 21


def coordenadas(png):
    """Longitud, latitud. La transformación afín conserva proporciones de área."""
    return [proyectar(u, v)[::-1] for u, v in png]


def centroide(poligono):
    # Todas las piezas son convexas. Triangular desde un vértice local evita
    # cancelaciones al trabajar con diferencias de milésimas de grado.
    a = poligono[0]
    partes = [(area([a, b, c]), b, c) for b, c in zip(poligono[1:], poligono[2:])]
    total = sum(peso for peso, _, _ in partes)
    return tuple(sum(peso * (a[k]+b[k]+c[k]) for peso, b, c in partes) / (3*total)
                 for k in (0, 1))


def malla():
    datos = json.loads((CAMPUS / "campus_editado.json").read_text(encoding="utf-8"))
    s = datos["metersPerPixel"]
    # El atlas redondea su contorno para representar el mapa. Se recorta la
    # malla de zonas.csv contra los cuatro vértices originales de la maqueta.
    predio = [(780+2*(x-895)*s, 300+2*(z-390)*s) for x, z in datos["site"]]
    if (W, H) != (1560, 640) or len(predio) != 4:
        raise ValueError("Revisar el marco y el predio de Azcapotzalco")
    with (BASE.parent / "zonas.csv").open(encoding="utf-8-sig", newline="") as archivo:
        zonas = [r for r in csv.DictReader(archivo) if r["id"].startswith("AZC-")]
    if [r["id"] for r in zonas] != [f"AZC-{i:03d}" for i in range(1, 501)]:
        raise ValueError("Se esperaban las zonas AZC-001 a AZC-500 en orden")
    for r in zonas:
        rect = [float(v) for v in r["rect"].split("|")]
        p = inter(predio, rect)
        if not area(p) or abs(area(p)/4-float(r["predio_m2"])) > .006:
            raise ValueError(f'{r["id"]} · superficie incompatible con el predio')
        r["png"] = p
    if abs(sum(area(r["png"]) for r in zonas)-area(predio)) > .001:
        raise ValueError("La malla no conserva el área del predio")
    return predio, zonas


def encuadres(ruta):
    vistas = {capa: {} for capa in CAPAS}
    with ruta.open(encoding="utf-8-sig", newline="") as archivo:
        lector = csv.DictReader(archivo)
        if lector.fieldnames != CAMPOS:
            raise ValueError(f"Revisar columnas de {ruta.name}")
        for r in lector:
            clave, capa = r["id"], r["capa"]
            if (None in r or None in r.values() or capa not in CAPAS
                    or not re.fullmatch(capa[0]+r"[0-9]{2,3}", clave)
                    or clave in vistas[capa] or not r["observacion"].strip()):
                raise ValueError(f"{ruta.name} · fila {lector.line_num} incompleta, repetida o incompatible")
            # Los márgenes ya incluyen los ajustes de interfaz de cada captura.
            try:
                vistas[capa][clave] = ventana(r)
            except ValueError as exc:
                raise ValueError(f"{ruta.name} · {clave} · {exc}") from exc
    return vistas


def punto(r, terreno):
    u, v = centroide(r["png"])
    lat, lon = proyectar(u, v)
    if math.dist(pixel(lat, lon), (u, v)) > 1e-6:
        raise ValueError(f'{r["id"]} · proyección incoherente')
    n = 2**ZOOM
    tx = (180+lon)/360*n
    ty = (1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n
    oeste, sur, este, norte = bbox(terreno)
    # Y=0 es la referencia del modelo, sin inferir una cota de terreno.
    return dict(zona=r["id"], x=f"{u/2-390:.5f}", y=0, z=f"{v/2-150:.5f}",
                png_x=f"{u:.5f}", png_y=f"{v:.5f}", lat=f"{lat:.10f}", lon=f"{lon:.10f}",
                tesela_z=ZOOM, tesela_x=int(tx), tesela_y=int(ty),
                lat_min=f"{sur:.10f}", lat_max=f"{norte:.10f}",
                lon_min=f"{oeste:.10f}", lon_max=f"{este:.10f}",
                edificios=r["edificios"], destinos=r["destinos"])


def porcentaje(resto, total):
    # Un hueco pequeño sigue siendo parcial aunque redondee a 100.
    return 100 if not resto else min(99.9999, max(0, 100*(1-resto/total)))


def cubrir(poligono, vistas):
    partes = [poligono]
    cruces = {}
    for clave, limites in vistas.items():
        medida = area(inter(poligono, limites))
        if medida > 0:
            cruces[clave] = medida
            partes = excluir(partes, limites)
    # Referencia a la observación del encuadre con mayor superficie común.
    principal = max(cruces, key=cruces.get, default="")
    falta = sum(map(area, partes))
    return cruces, principal, falta


def huecos(partes):
    """Reunir los fragmentos contiguos que dejan los cortes rectangulares."""
    grupos = list(range(len(partes)))
    lados = defaultdict(list)
    for i, p in enumerate(partes):
        for a, b in zip(p, p[1:]+p[:1]):
            for k in (0, 1):
                if a[k] == b[k]:
                    inicio, fin = sorted((a[1-k], b[1-k]))
                    lados[k, a[k]].append((inicio, fin, i))

    def raiz(i):
        while grupos[i] != i:
            i = grupos[i]
        return i

    for tramos in lados.values():
        fin = -math.inf
        for inicio, extremo, i in sorted(tramos):
            if inicio < fin:
                grupos[raiz(i)] = raiz(previo)
            if extremo > fin:
                fin, previo = extremo, i
    unidos = defaultdict(list)
    for i, p in enumerate(partes):
        unidos[raiz(i)].append(p)
    return sorted(unidos.values(), key=lambda g: sum(map(area, g)), reverse=True)


def avance(partes, escala):
    for i, grupo in enumerate(huecos(partes), 1):
        oeste, sur, este, norte = bbox([p for poligono in grupo for p in poligono])
        pendiente = sum(map(area, grupo))*escala
        # El centro de la envolvente puede quedar en una zona ya cubierta.
        lon, lat = centroide(max(grupo, key=area))
        print(f"  Hueco {i} · {pendiente:.3f} m² de maqueta · lat {sur:.9f} a {norte:.9f} · "
              f"lon {oeste:.9f} a {este:.9f} · centro de la caja {(norte+sur)/2:.9f}, "
              f"{(oeste+este)/2:.9f} · punto interior {lat:.9f}, {lon:.9f}")


def calcular(predio, zonas, vistas, con_avance=False):
    fichas = []
    terreno = coordenadas(predio)
    total = area(terreno)
    for r in zonas:
        p = coordenadas(r["png"])
        ficha = punto(r, p)
        for capa, sufijo in CAPAS.items():
            ids, principal, falta = cubrir(p, vistas[capa])
            ficha[sufijo+"_encuadres"] = " ".join(ids)
            ficha[sufijo+"_principal"] = principal
            ficha[sufijo+"_porcentaje"] = f"{porcentaje(falta, area(p)):.4f}"
        fichas.append(ficha)
    for capa, sufijo in CAPAS.items():
        faltan = [terreno]
        for limites in vistas[capa].values():
            faltan = excluir(faltan, limites)
        resto = sum(map(area, faltan))
        completas = sum(r[sufijo+"_porcentaje"] == "100.0000" for r in fichas)
        parciales = sum(bool(r[sufijo+"_encuadres"]) for r in fichas)-completas
        print(f"{capa} · {len(vistas[capa])} encuadres · {completas} completas · "
              f"{parciales} parciales · {500-completas-parciales} pendientes · "
              f"{porcentaje(resto, total):.4f} % del predio")
        if con_avance:
            avance(faltan, area(predio)/(4*total))
    return fichas


def tabla(fichas):
    salida = io.StringIO()
    escritor = csv.DictWriter(salida, fieldnames=fichas[0], lineterminator="\n")
    escritor.writeheader()
    escritor.writerows(fichas)
    return salida.getvalue()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    modo = parser.add_mutually_exclusive_group()
    modo.add_argument("--escribir", action="store_true", help="regenerar zonas-xyz.csv")
    modo.add_argument("--avance", action="store_true", help="informar huecos sin escribir ni comparar el CSV")
    args = parser.parse_args()
    try:
        predio, zonas = malla()
        if args.avance and not VISTAS.exists():
            vistas = {capa: {} for capa in CAPAS}
        else:
            vistas = encuadres(VISTAS)
        fichas = calcular(predio, zonas, vistas, args.avance)
    except (OSError, ValueError, csv.Error) as exc:
        parser.error(str(exc))
    if args.avance:
        return
    texto = tabla(fichas)
    if args.escribir:
        SALIDA.write_text(texto, encoding="utf-8", newline="")
    elif not SALIDA.exists() or SALIDA.read_text(encoding="utf-8") != texto:
        raise SystemExit("Revisa el cotejo y regenera zonas-xyz.csv con --escribir.")


if __name__ == "__main__":
    main()
