"""Cotejo sin red de las anotaciones satelitales de AZC. Conserva la malla del atlas."""
import csv
import math
from collections import Counter
from pathlib import Path

from shapely.geometry import box, Polygon
from shapely.ops import unary_union

BASE = Path(__file__).resolve().parent
FECHA = "2026-12-28"
# Grados sobre el centro de cámara. Se descartan los controles y las orillas.
DX, DY, DX_PANEL = .000488, .000219, .000245
RASGOS = {
    "A": "Arbolado que oculta parte del suelo",
    "S": "Sombra o cubierta que oculta el paso",
    "C": "Cubierta o borde de edificio",
    "J": "Jardín, pasto o separación verde",
    "D": "Superficie deportiva",
    "V": "Calzada o borde vial",
    "P": "Área pavimentada o de estacionamiento",
    "M": "Marcas sobre el pavimento",
    "I": "Isleta o separador entre hileras",
    "F": "Fila de cajones o pasillo",
    "T": "Andador, patio o explanada",
    "G": "Entorno de acceso",
    "X": "Calle exterior en el punto proyectado",
    "U": "Límite de predio o de imagen incierto",
}
ESTADOS = {"A": "Parcial", "S": "Parcial", "U": "Reubicar", "X": "Reubicar"}
# Solo donde hubo un contraste independiente. Los demás IDs no heredan el hallazgo.
HALLAZGOS = {
    "AZC-439": "Dos portones y paso central señalizado en las vistas de 2024 y 2026. Sin ruta peatonal nueva.",
    "AZC-385": "Se recuperó el ancho de la calzada frente a R. Verificar el giro junto a la caseta.",
    "AZC-378": "La franja amarilla entre R y W es una referencia. Comprobar la posición del cruce n49–n50.",
    "AZC-376": "El recorrido n31–n32 discurre sobre firme. Verificar la separación peatonal frente a W.",
    "AZC-283": "La calzada enlaza con los pasillos. No trasladar el doble sentido a todos los ramales.",
    "AZC-043": "Hileras oblicuas y pasillos con sentidos alternados en la franja de D. Falta verificar el reparto.",
    "AZC-006": "El exterior de San Pablo y el paso interior tienen tomas de fechas distintas. Revisar la unión.",
    "AZC-215": "Se ven autos e isletas en la franja de F. Falta comprobar el reparto de filas en el paño 4.",
    "AZC-023": "Las marcas tenues y la sombra no permiten verificar la distribución de motos.",
}

def proyectar(geo, u, v):
    a, b, c = [geo[k] for k in ("superiorIzquierda", "superiorDerecha", "inferiorIzquierda")]
    return tuple(i + (j-i)*u/geo["ancho"] + (k-i)*v/geo["alto"] for i,j,k in zip(a,b,c))


def contraste(geo, sitio, zonas):
    vistas, fichas, limites, anotaciones = {}, {}, {}, {}
    with (BASE / "azc/vistas.csv").open(encoding="utf-8-sig", newline="") as f:
        for r in csv.DictReader(f):
            clave = r["vista"]
            assert clave not in vistas and r["observación"].strip()
            lat, lon = float(r["latitud"]), float(r["longitud"])
            izquierda = DX_PANEL if int(r["panel_izquierdo"]) else DX
            limites[clave] = box(lon-izquierda, lat-DY, lon+DX, lat+DY)
            vistas[clave] = dict(lat=lat, lon=lon, nota=r["observación"],
                                 url=f"https://www.google.com/maps/@{lat},{lon},61m/data=!3m1!1e3")
            for marca in r["zonas"].split():
                codigo, rasgo = "AZC-"+marca[:3], marca[3:]
                assert codigo not in anotaciones and rasgo in RASGOS, marca
                anotaciones[codigo] = (clave, rasgo)
    assert len(set((v["lat"],v["lon"]) for v in vistas.values())) == len(vistas)
    assert len(zonas) == 500 and set(anotaciones) == {z["id"] for z in zonas}
    union = unary_union(list(limites.values()))
    filas = []
    for z in zonas:
        codigo = z["id"]
        clave, rasgo = anotaciones[codigo]
        vista = vistas[clave]
        celda = sitio.intersection(box(*z["rect"]))
        terreno = Polygon([proyectar(geo, *p)[::-1] for p in celda.exterior.coords])
        centro = terreno.centroid
        # Comprobar el ancla elegida y, aparte, la unión de todas las vistas.
        assert limites[clave].covers(centro), (codigo, clave)
        assert union.covers(terreno), f"{codigo} tiene una franja sin vista"
        entera = limites[clave].covers(terreno)
        resto, apoyo = terreno.difference(limites[clave]), []
        while not resto.is_empty:
            mejor = max(limites, key=lambda k: limites[k].intersection(resto).area)
            assert mejor not in apoyo and limites[mejor].intersects(resto), codigo
            apoyo.append(mejor)
            resto = resto.difference(limites[mejor])
        x = (centro.x-vista["lon"])/DX
        y = (centro.y-vista["lat"])/DY
        donde = (("N" if y > .28 else "S" if y < -.28 else "") +
                 ("E" if x > .28 else "O" if x < -.28 else "")) or "centro"
        estado = ESTADOS.get(rasgo, "Visible")
        ficha = dict(vista=clave, posicion=donde, estado=estado, rasgo=RASGOS[rasgo],
                     cabe_en_vista=entera, apoyo=" ".join(apoyo), detalle=HALLAZGOS.get(codigo, ""))
        fichas[codigo] = ficha
        filas.append(dict(zona=codigo, consulta=FECHA, **ficha, sector=vista["nota"], enlace=vista["url"]))
    print("AZC · vistas", len(vistas), "· estados", dict(Counter(f["estado"] for f in filas)),
          "· completas en vista principal", sum(f["cabe_en_vista"] for f in filas))
    y,x = geo["superiorIzquierda"]
    y2,x2 = geo["superiorDerecha"]
    angulo = math.atan2(y-y2, (x2-x)*math.cos(math.radians(y)))
    return dict(vistas=vistas, fichas=fichas, fecha=FECHA, angulo=angulo), filas
