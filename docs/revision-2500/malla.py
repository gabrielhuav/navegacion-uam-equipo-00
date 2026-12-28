"""Malla de igual superficie de predio. Coordenadas del PNG, origen superior izquierdo."""
import json
from pathlib import Path
from shapely.geometry import Polygon, box
from shapely.ops import unary_union

ROOT = Path(__file__).resolve().parents[2]
SEDES = dict(AZC="Azcapotzalco", CUA="Cuajimalpa", IZT="Iztapalapa", LER="Lerma", XOC="Xochimilco")


def carpeta(codigo):
    return ROOT / ("campus" if codigo == "AZC" else "campus-" + SEDES[codigo].lower())


def leer(path):
    return json.loads(path.read_text(encoding="utf-8"))


def marco(data):
    return data.get("unit", {}).get("plan", dict(xMin=-390, zMin=-150, xMax=390, zMax=170, pxPorMetro=2))


def proyeccion(data):
    m = marco(data)
    escala = data["metersPerPixel"]

    def px(x, z):
        return ((x - m["xMin"]) * m["pxPorMetro"], (z - m["zMin"]) * m["pxPorMetro"])

    def croquis(p, dx=0, dz=0):
        return px((p[0] - 895) * escala + dx, (p[1] - 390) * escala + dz)

    return px, croquis


def dividir(predio, limites, n=500):
    """Corta por el eje largo, según el área ocupada y no la del rectángulo."""
    if n == 1:
        yield limites
        return
    p = predio.bounds
    eje = 0 if p[2] - p[0] > p[3] - p[1] else 1
    inferior, superior = p[eje], p[eje + 2]
    objetivo = predio.area * (n // 2) / n
    a, b = list(limites), list(limites)
    for _ in range(24):
        corte = (inferior + superior) / 2
        a[eje + 2] = corte
        if predio.intersection(box(*a)).area < objetivo:
            inferior = corte
        else:
            superior = corte
    a[eje + 2] = b[eje] = round((inferior + superior) / 2, 3)
    for rect, cantidad in ((a, n // 2), (b, n - n // 2)):
        yield from dividir(predio.intersection(box(*rect)), rect, cantidad)


def malla(codigo):
    ruta = carpeta(codigo)
    data = leer(ruta / "campus_editado.json")
    geo = leer(ruta / "georreferencia.json")
    _, plano = proyeccion(data)
    sitio = Polygon(list(map(plano, data["site"])))
    marco_png = box(0, 0, geo["ancho"], geo["alto"])
    assert sitio.is_valid and marco_png.covers(sitio)
    rects = list(dividir(sitio, list(marco_png.bounds)))
    assert len(rects) == 500 and unary_union([box(*r) for r in rects]).equals(marco_png)
    return sitio, {f"{codigo}-{i:03d}": r for i, r in enumerate(rects, 1)}


if __name__ == "__main__":
    print(json.dumps({k: malla(k)[1] for k in SEDES}, separators=(",", ":")))
