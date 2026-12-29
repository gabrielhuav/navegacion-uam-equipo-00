"""Contrasta los polígonos de SV900 con las ventanas de Maps observadas a zoom 21.

El área dentro de la pantalla no prueba la existencia o ausencia de panoramas.
Se usan píxeles CSS con el norte arriba, sin inclinación y sin panel lateral.
"""
import csv
import math
import re
from collections import Counter
from datetime import date


def recorte(puntos, eje, limite, signo):
    """Intersección de un polígono convexo con un semiplano horizontal o vertical."""
    salida = []
    for a, b in zip(puntos[-1:] + puntos[:-1], puntos):
        dentro_a = signo * (a[eje] - limite) >= 0
        dentro_b = signo * (b[eje] - limite) >= 0
        if dentro_a != dentro_b:
            t = (limite - a[eje]) / (b[eje] - a[eje])
            cruce = list(a)
            cruce[eje] = limite
            cruce[1-eje] += t * (b[1-eje] - a[1-eje])
            salida.append(tuple(cruce))
        if dentro_b:
            salida.append(tuple(b))
    return list(dict.fromkeys(salida))


def area(puntos):
    if not puntos:
        return 0
    x, y = puntos[0]
    return abs(sum((a-x)*(d-y) - (c-x)*(b-y)
                   for (a, b), (c, d) in zip(puntos, puntos[1:]))) / 2


def inter(puntos, rect):
    for i, limite in enumerate(rect):
        puntos = recorte(puntos, i % 2, limite, 1 if i < 2 else -1)
    return puntos


def bbox(puntos):
    xs, ys = zip(*puntos)
    return min(xs), min(ys), max(xs), max(ys)


def diferencia(puntos, rect):
    """Resta un rectángulo sin contar dos veces sus esquinas ni las superposiciones."""
    x, y, x2, y2 = bbox(puntos)
    a, b, c, d = rect
    if x >= c or y >= d or x2 <= a or y2 <= b:
        return [puntos]
    if x >= a and y >= b and x2 <= c and y2 <= d:
        return []
    partes = []
    for i, limite in enumerate(rect):
        signo = 1 if i < 2 else -1
        fuera = recorte(puntos, i % 2, limite, -signo)
        if area(fuera) > 0:
            partes.append(fuera)
        puntos = recorte(puntos, i % 2, limite, signo)
        if not puntos:
            break
    return partes


def excluir(partes, rect):
    return [p for parte in partes for p in diferencia(parte, rect)]


def ventana(r):
    """Extremos lon/lat tras retirar márgenes. Inversa de Mercator web."""
    lat, lon = float(r["lat"]), float(r["lon"])
    if not (19.48 < lat < 19.53 and -99.21 < lon < -99.16) or r["zoom"] != "21":
        raise ValueError(f'{r["id"]} · centro fuera de AZC o zoom distinto al del barrido')
    campos = ("ancho", "alto", "izq", "arriba", "der", "abajo")
    ancho, alto, izq, arriba, der, abajo = (int(r[k]) for k in campos)
    if min(izq, arriba, der, abajo) < 0 or izq+der >= ancho or arriba+abajo >= alto:
        raise ValueError(f'{r["id"]} · márgenes incompatibles con el tamaño de la vista')
    paso = 2 * math.pi / (256 * 2 ** int(r["zoom"]))
    centro = math.asinh(math.tan(math.radians(lat)))
    oeste = lon + math.degrees((izq-ancho/2)*paso)
    este = lon + math.degrees((ancho/2-der)*paso)
    sur = math.degrees(math.atan(math.sinh(centro-(alto/2-abajo)*paso)))
    norte = math.degrees(math.atan(math.sinh(centro+(alto/2-arriba)*paso)))
    return oeste, sur, este, norte


def barrido(ruta, unidad, objetivos, proyectar):
    if not objetivos:
        return {}, {}
    vistas, ventanas = {}, {}
    with ruta.open(encoding="utf-8-sig", newline="") as archivo:
        registros = csv.DictReader(archivo)
        campos = ["id", "consulta", "lat", "lon", "zoom", "ancho", "alto", "izq", "arriba", "der", "abajo", "circulos"]
        if registros.fieldnames != campos:
            raise ValueError("Revisar las columnas del barrido de la capa azul")
        for r in registros:
            clave = r["id"]
            if None in r or None in r.values() or not re.fullmatch(r"B[0-9]{3}", clave) or clave in vistas:
                raise ValueError(f"{clave} · revisar columnas y código de encuadre")
            fecha = date.fromisoformat(r["consulta"]).isoformat()
            ventanas[clave] = ventana(r)
            enlace = f'https://www.google.com/maps/@{float(r["lat"])},{float(r["lon"])},{r["zoom"]}z'
            circulos = r["circulos"].split()
            if len(circulos) != len(set(circulos)):
                raise ValueError(f"{clave} · círculo repetido")
            vistas[clave] = dict(consulta=fecha, enlace=enlace, circulos=circulos)

    # El único anillo del predio AZC es convexo. La malla se recorta contra él
    # antes de aplicar la georreferencia afín. Los ejes resultantes son lon, lat.
    sitio = unidad["sitio"]
    anillo = sitio[0][0]
    if len(sitio) != 1 or len(sitio[0]) != 1 or len(anillo) != 5 or anillo[0] != anillo[-1]:
        raise ValueError("Revisar el contorno del predio de AZC antes de calcular el barrido")
    fichas = {}
    for z in unidad["zonas"]:
        if z["id"] not in objetivos:
            continue
        terreno = [proyectar(*p)[::-1] for p in inter(anillo[:-1], z["rect"])]
        total = area(terreno)
        if not total:
            raise ValueError(f'{z["id"]} · polígono vacío')
        partes, apoyos = [terreno], []
        for clave, rect in ventanas.items():
            if any(area(inter(p, rect)) > 0 for p in partes):
                apoyos.append(clave)
                partes = excluir(partes, rect)
                if not partes:
                    break
        if not partes:
            estado, porcentaje = "completa", 100
        else:
            estado = "parcial" if apoyos else "pendiente"
            # Evitar presentar como completo un recorte pequeño tras redondear.
            porcentaje = min(99.99, max(0, round(100*(1-sum(map(area, partes))/total), 2)))
        fichas[z["id"]] = dict(estado=estado, porcentaje=porcentaje, apoyo=apoyos)
    estados = Counter(f["estado"] for f in fichas.values())
    print(f"Barrido z21 · {len(vistas)} encuadres · {estados['completa']} completas · "
          f"{estados['parcial']} parciales · {estados['pendiente']} pendientes")
    return vistas, fichas
