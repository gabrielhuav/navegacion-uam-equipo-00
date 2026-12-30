"""Contrasta el plano, las dos maquetas y los vehículos que genera el visor."""
import csv
import io
import json
import subprocess
import sys
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np
from PIL import Image
from shapely.affinity import rotate
from shapely.geometry import LineString, Polygon, box
from shapely.ops import unary_union as unir

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from malla import ROOT, leer, malla, proyeccion

campus = ROOT / "campus"
modelo = json.loads(subprocess.check_output(["node", HERE / "modelo.mjs"], cwd=ROOT))
configuracion = leer(campus / "campus_editado.json")
px, _ = proyeccion(configuracion)
_, limites = malla("AZC")
zonas = {k: box(i / 2 - 390, j / 2 - 150, u / 2 - 390, v / 2 - 150)
         for k, (i, j, u, v) in limites.items()}


def zona(p):
    x, y = px(p.centroid.x, p.centroid.y)
    return next(k for k, (i, j, u, v) in limites.items() if i <= x < u and j <= y < v)


por_nombre = defaultdict(list)
por_lote = defaultdict(list)
for pieza in modelo["piezas"] + modelo["vehiculos"]:
    nombre, lote = pieza["nombre"], pieza["lado"]
    poligono = Polygon(pieza["puntos"])
    por_nombre[nombre].append(poligono)
    if isinstance(lote, str):
        por_lote[lote].append((nombre, poligono))


def grupo(*prefijos):
    return unir([p for n, piezas in por_nombre.items() if n.startswith(prefijos) for p in piezas])


red = leer(campus / "rutas.json")
nodos = {n["id"]: (n["x"], n["z"]) for n in red["nodos"]}
ejes = [LineString([nodos[t["de"]], nodos[t["a"]]]) for t in red["aristas"]]
firme = grupo("Asfalto", "Carril_vial_conexion", "Carril_estacionamientos_conectados", "Vado_vehicular_V2")
autos = por_nombre["Autos_carroceria"]
ocupados = grupo("Autos_", "Especiales_")
troncos = grupo("Árbol_tronco", "Palmera_tronco", "Troncos_observados")
administrativos = grupo("Guarnicion_amarilla_administrativos")
assert administrativos.area > 0, "Falta la separación física del estacionamiento de administrativos"
assert ocupados.disjoint(administrativos), "Un vehículo del visor cruza la guarnición amarilla"
borde = unir([grupo("Guarnicion_estacionamiento"), administrativos])
obstaculos = grupo("Poste_luz_estacionamiento", "Camellon_estacionamiento", "Caseta_vigilancia")
assert ocupados.difference(firme).area < .001
assert ocupados.intersection(unir([troncos, borde, obstaculos])).area < .001
assert abs(unir(autos).area - sum(a.area for a in autos)) < .001
assert ocupados.distance(unir(ejes)) > 0
print("Vehículos del visor", {k: v for k, v in modelo["cuenta"].items() if k != "arboles"})
print("Distancia mínima al eje peatonal", round(ocupados.distance(unir(ejes)), 2))
print("Tramos con más de 1 cm sobre firme", sum(e.intersection(firme).length > .01 for e in ejes))


def comprobar_isletas_a():
    piezas = por_lote["parking_0"]
    isletas = [p for n, p in piezas if n == "Camellon_estacionamiento"]
    fustes = [p for n, p in piezas if n == "Árbol_tronco"]
    topes = [p for n, p in piezas if n == "Tope_cajon"]
    marcas = [p for n, p in piezas if n == "Cajón"]
    assert len(isletas) == 4 and len(fustes) == 16 and len(marcas) == 136
    assert sum(n == "Luminaria_estacionamiento" for n, _ in piezas) == 1
    for isleta in isletas:
        assert sum(isleta.covers(f) for f in fustes) == 4
        assert all(isleta.disjoint(p) for p in topes + marcas)
    s = configuracion["metersPerPixel"]
    asfalto = unir([p for n, p in piezas if n == "Asfalto"])
    coches = [p for p in autos if asfalto.covers(p.centroid)]
    def por_fila(lista):
        return Counter("isletas" if p.centroid.y < (200-390)*s else
                       "San Pablo" if p.centroid.x < (175-895)*s else "D" for p in lista)
    assert por_fila(topes) == {"isletas": 63, "San Pablo": 40, "D": 20}
    assert por_fila(coches) == {"isletas": 51, "San Pablo": 16, "D": 9}
    # El carril de doble sentido conecta las dos filas enfrentadas.
    carril = box((224-895)*s, (129-390)*s, (246-895)*s, (205-390)*s)
    assert firme.buffer(.001).covers(carril)
    assert carril.disjoint(unir([ocupados, troncos, borde, obstaculos, grupo("Cajón", "Tope_cajon")]))
    cuarta = max(isletas, key=lambda p: p.centroid.x)
    quinta = min((p for n, p in por_lote["parking_1"] if n == "Camellon_estacionamiento"),
                 key=lambda p: p.centroid.x)
    for isla, cantidad in [(cuarta, 9), (quinta, 10)]:
        eje = isla.centroid.x
        for lado in (-1, 1):
            fila = [p for p in autos if 0 < lado * (p.centroid.x - eje) < 6
                    and isla.bounds[1] < p.centroid.y < isla.bounds[3]]
            assert len(fila) == cantidad, "Falta completar una fila junto al carril de Puerta 2"
    z = (333-390)*s - .9
    assert not por_nombre["Franja_enrasada_A"]
    nombre = "Guarnicion_amarilla_A"
    pieza, = [m for m in modelo["piezas"] if m["nombre"] == nombre]
    assert np.allclose(grupo(nombre).bounds, ((60-895)*s, z-.24, (181-895)*s+.12, z+.24), atol=.001)
    assert abs(pieza["max"] - .41) < .001 and grupo(nombre).disjoint(ocupados)
    # El extremo de la cerca de obra entra 5,7 cm en la antigua franja.
    # Comprobar su recorte real en los GLB, ausente en la maqueta simplificada.
    cerca = grupo("Cerca de obra")
    assert not cerca.is_empty and firme.intersection(cerca).area < .001
    for a, b in [(243, 330), (332, 437)]:
        tramo = box((164-895)*s, (a-390)*s, (181-895)*s, (b-390)*s)
        assert tramo.intersection(cerca).area < .011
        assert firme.buffer(.001).covers(tramo.difference(cerca)), "Falta firme al retirar el andador de A"
    print("A · topes y vehículos por fila", dict(por_fila(topes)), dict(por_fila(coches)))


comprobar_isletas_a()


def autos_por_tope(topes, recinto, sector, cordon=()):
    """Identifica el cajón de cada auto por su posición y el eje de la carrocería."""
    centros = np.array([(p.centroid.x, p.centroid.y) for p in topes])
    ocupacion = {}
    for m in modelo["vehiculos"]:
        if m["nombre"] != "Autos_carroceria":
            continue
        p = Polygon(m["puntos"])
        if not recinto.covers(p.centroid):
            continue
        # vida-vista.js desplaza el centro de cada auto entre 2 y 2,5 m
        # a lo largo de su eje. El tope debe ser único incluso entre filas
        # muy próximas y con coches de distinta longitud.
        dx, dz = m["frente"]
        frente = np.array([dx, dz])/np.hypot(dx, dz)
        delta = [p.centroid.x, p.centroid.y] - centros
        avance = delta @ frente
        lateral = delta @ [-frente[1], frente[0]]
        candidatos = np.flatnonzero((1.999 < avance) & (avance < 2.501) & (abs(lateral) < .001))
        assert len(candidatos) == 1 and recinto.covers(p), ("Auto sin cajón o firme", sector, zona(p))
        i = candidatos[0]
        assert i not in ocupacion, ("Dos autos en el mismo cajón", sector, zona(p))
        lados = np.diff(topes[i].exterior.coords, axis=0)
        largo = lados[np.linalg.norm(lados, axis=1).argmax()]
        assert abs(largo @ frente) < .001, ("Tope no perpendicular al auto", sector, zona(p))
        ocupacion[i] = np.sign(dx)
        angulo = np.degrees(np.arctan2(abs(dz), abs(dx)))
        assert abs(angulo - (0 if i in cordon else 22)) < .01, ("Orientación de auto", sector, zona(p))
    return centros, ocupacion


def comprobar_calzada_h():
    s = configuracion["metersPerPixel"]
    # El último par de baterías está en el paño de HP, después de la junta
    # de asfalto en x=901. Los otros cuatro pertenecen a H.
    hp = [(n, p) for n, p in por_lote["parking_2"]
          if p.centroid.x < (950-895)*s and p.centroid.y < (220-390)*s]
    piezas = por_lote["parking_6"] + hp
    verde = box((740-895)*s, (180.5-390)*s, (944-895)*s, (215-390)*s)
    for nombre, cantidad in [("Camellon_estacionamiento", 5), ("Árbol_tronco", 10), ("Tope_cajon", 40),
                             ("Aleta_amarilla_isleta_H", 10), ("Flecha_pasillo_H", 5), ("Cajón", 50)]:
        huellas = [p for n, p in piezas if n == nombre]
        assert len(huellas) == cantidad and all(verde.covers(p) for p in huellas)
        assert all(p.disjoint(administrativos) for p in huellas)
    isletas = sorted((p for n, p in piezas if n == "Camellon_estacionamiento"), key=lambda p: p.centroid.x)
    topes = [p for n, p in piezas if n == "Tope_cajon"]
    topes_hp = [p for n, p in hp if n == "Tope_cajon"]
    marcas = [p for n, p in piezas if n == "Cajón"]
    assert len(topes_hp) == 8, "La última isla de H debe aportar ocho cajones a parking_2"
    coches = [p for p in autos if verde.covers(p)]
    centros, ocupacion = autos_por_tope(topes, verde.intersection(firme.buffer(.001)), "H y HP")
    assert len(coches) == len(ocupacion) == 40, ("Autos frente a H y HP", len(coches), len(ocupacion))
    assert unir(coches).disjoint(grupo("Aleta_amarilla_isleta_H"))
    assert unir(marcas).disjoint(ocupados), "Algún vehículo invade la pintura de H o HP"
    for i, isleta in enumerate(isletas):
        x, z, u, v = isleta.bounds
        assert abs(u-x-2.12) < .001 and abs(v-((214.8 if i else 211.82)-390)*s) < .001
        assert abs(isleta.centroid.x-([764, 804.6, 845.2, 884.4, 925][i]-895)*s) < .001
        assert abs(z-([184.19, 188.05, 186.26, 187.29, 188.85][i]-390)*s) < .005
        assert sum(isleta.covers(p) for n, p in piezas if n == "Árbol_tronco") == 2
        for lado in (-1, 1):
            fila = [j for j, (cx, _) in enumerate(centros) if 0 < lado*(cx-isleta.centroid.x) < 2]
            rayas = [p for p in marcas if 0 < lado*(p.centroid.x-isleta.centroid.x) < 5]
            assert len(fila) == 4 and len(rayas) == 5, ("Cajones por cara en H o HP", i+1, lado)
            assert all((topes[j] in topes_hp) == (i == 4) for j in fila), ("Paño equivocado", i+1, lado)
            assert all(ocupacion[j] == lado for j in fila), ("Auto invertido frente a H o HP", i+1, lado)
            for valores in (centros[fila, 1], [p.centroid.y for p in rayas]):
                separacion = np.diff(np.sort(valores))
                assert np.allclose(separacion*np.cos(np.radians(22)), 2.30, atol=.001), (
                    "Ancho de los cajones de H o HP", i+1, lado)
    # El lado largo de cada coche sigue la diagonal de 22°; su tope es perpendicular.
    for p in coches + topes:
        lados = np.diff(p.exterior.coords, axis=0)
        largo = lados[np.linalg.norm(lados, axis=1).argmax()]
        angulo = np.degrees(np.arctan2(abs(largo[1]), abs(largo[0])))
        assert abs(angulo - (22 if p in coches else 68)) < .01, ("Diagonal de H", zona(p))
    # Comprobar el ancho en el giro hacia HP y en el arranque, a partir
    # del extremo interior de las plumas y sin incluir sus brazos cerrados.
    eje = [((x-895)*s, (z-390)*s) for x, z in
           [(596, 216.37), (636, 221), (760, 221), (783, 222.4), (943, 222.4),
            (949, 228.5), (961.5, 228.85), (966, 232), (1006, 236), (1047, 239),
            (1087, 242.5), (1121, 246.5), (1136, 248), (1153, 251), (1159, 252)]]
    eje_k = LineString(eje[4:])
    # El doble sentido de H termina al llegar a K. La franja de 3,50 m
    # incluye las esquinas exteriores en los giros de la entrada.
    paso = unir([LineString(eje[:4]).buffer(3.5, cap_style=2),
                 LineString(eje[3:5]).buffer(3.1, cap_style=2),
                 LineString(eje[3:]).buffer(1.75, cap_style=2, join_style=2)])
    barreras = unir([ocupados, troncos, borde, obstaculos,
                     grupo("Cajón", "Tope_cajon", "Linea_cabecera_bateria", "Aleta_amarilla_isleta_",
                           "Base_pluma_", "Plinto_caseta_")])
    assert firme.buffer(.001).covers(paso) and paso.disjoint(barreras), "Se interrumpe la calzada de E al retorno de W"
    # n30–n31 atraviesa a nivel el carril de K. Dejar libre de pintura la
    # franja peatonal de 1,8 m y el eje discontinuo solo en el doble sentido.
    peatonal = LineString([nodos["n30"], nodos["n31"]]).buffer(.9, cap_style=2)
    assert eje_k.crosses(peatonal) and paso.intersection(peatonal).area > 3.5 * 1.8
    rayas = por_nombre["Eje_calzada_administrativos"]
    assert len(rayas) >= 15 and (900-895)*s < max(p.bounds[2] for p in rayas) <= eje[4][0]
    flechas = [p.centroid for p in por_nombre["Trazo_flecha_administrativos"]]
    puntas = [p.centroid for p in por_nombre["Punta_flecha_administrativos"]]
    assert len(flechas) == 6 and len(puntas) == 12
    # El trazo central de cada flecha está desfasado 8 cm respecto a la
    # referencia de planta. Las dos de K van centradas y apuntan hacia H.
    for x, z, margen in [(670, 221, 1.83), (806, 222.4, 1.55), (978, None, 0), (1126, None, 0)]:
        for sentido in (-1, 1) if margen else (-1,):
            candidatas = [p for p in flechas if abs(p.x - (x-895)*s) < .09]
            if margen:
                candidatas = [p for p in candidatas if abs(p.y - (z-390)*s - sentido*margen) < .001]
            else:
                candidatas = [p for p in candidatas if eje_k.distance(p) < .001]
            assert len(candidatas) == 1, ("Flecha descentrada o ausente", x, sentido)
            centro = candidatas[0]
            alas = [p for p in puntas if p.distance(centro) < 1.5]
            assert len(alas) == 2 and all(sentido * (p.x - centro.x) > 1 for p in alas), ("Sentido de flecha", x)
    for nombre in ("Eje_calzada_administrativos", "Trazo_flecha_administrativos", "Punta_flecha_administrativos"):
        assert firme.buffer(.001).covers(grupo(nombre))
        assert grupo(nombre).disjoint(peatonal)
        assert all(paso.buffer(.001).covers(p) for p in por_nombre[nombre] if p.centroid.x > (977-895)*s)
    print("Calzada E–H–HP–K · 7 m libres hasta H, 6,2 m frente a HP y un carril de 3,5 m frente a K,",
          len(topes), "cajones diagonales y", len(coches), "autos frente a H y HP")


comprobar_calzada_h()


def comprobar_coches_k():
    """Asigna los autos simulados a las dos caras de cada pasillo y al cordón."""
    s = configuracion["metersPerPixel"]
    # La última isla de H comparte el paño. La vía interior separa en K
    # las baterías cortas de las dos laterales y las ocho filas interiores.
    limite_x, limite_z = (945.5-895)*s, (240-390)*s
    piezas = por_lote["parking_2"]
    asfalto = unir([p for n, p in piezas if n == "Asfalto"]).buffer(.001)
    topes = [p for n, p in piezas if n == "Tope_cajon" and p.centroid.x > limite_x]
    cortas, largas, cordon = defaultdict(list), defaultdict(list), []
    for i, p in enumerate(topes):
        if p.envelope.area - p.area < .001:
            cordon.append(i)
        else:
            filas = cortas if p.centroid.y < limite_z else largas
            filas[round(p.centroid.x, 3)].append(i)
    assert sum(n == "Camellon_estacionamiento" and p.centroid.x > limite_x for n, p in piezas) == 6
    assert [len(cortas[x]) for x in sorted(cortas)] == [4]*10 + [2]
    assert len(largas) == 10 and len(cordon) == 13, ("Filas largas y cajones en cordón de K", len(largas), len(cordon))
    _, z, u, v = asfalto.bounds
    centros, ocupacion = autos_por_tope(topes, asfalto.intersection(box(limite_x, z, u, v)), "K", cordon)
    for filas, signo in ((cortas, -1), (largas, 1)):
        for x, indices in sorted(filas.items()):
            sentidos = {ocupacion[i] for i in indices if i in ocupacion}
            assert sentidos == {signo}, ("Fila vacía o auto invertido en K", x)
            signo *= -1
    # El visor llena ambas laterales, las seis isletas cortas y el cordón.
    # En las ocho filas de las cuatro islas interiores la ocupación varía.
    for x in (min(largas), max(largas)):
        separacion = np.diff(np.sort(centros[largas[x], 1]))
        assert len(separacion) and np.allclose(separacion, 2.62/np.cos(np.radians(22)), atol=.001)
        assert all(i in ocupacion for i in largas[x]), ("Hueco en la fila lateral de K", x)
    assert all(i in ocupacion for fila in cortas.values() for i in fila)
    assert np.ptp(centros[cordon, 1]) < .001 and min(centros[cordon, 1]) > (346-390)*s
    huecos = np.sort(np.diff(np.sort(centros[cordon, 0])))
    assert np.allclose(huecos, [6.1]*10 + [12.2]*2, atol=.001), "Faltan las dos aberturas del cordón de K"
    assert all(ocupacion.get(i) == 1 for i in cordon), "Cordón de K incompleto o con autos invertidos"
    for x in (1024.5, 1111.3):
        # Del extremo de las cebras al andador se pasa entre dos coches.
        eje = (x-895)*s
        paso = box(eje-.90, (352-390)*s, eje+.90, (365-390)*s)
        assert paso.disjoint(ocupados) and all(paso.disjoint(topes[i]) for i in cordon), (
            "Cordón de K sobre paso peatonal", x)
    print("K · Topes por fila larga", [len(largas[x]) for x in sorted(largas)],
          "· Autos en cordón", len(cordon), "· Total de autos en K", len(ocupacion))


comprobar_coches_k()


def comprobar_cordon_d(lado, piezas, coches, cantidad, sentido):
    """Comparar las dos filas en su marco local, con el eje X a lo largo de los cajones."""
    fila = sorted((p for n, p in piezas if n == "Tope_cajon"), key=lambda p: p.centroid.x)
    assert len(fila) == cantidad and coches, ("Falta la fila de cordón o sus autos", lado)
    # El vuelo del coche puede variar en X. Los centros deben compartir
    # una misma alineación en Z y el lado largo de cada auto ser paralelo a X.
    eje = fila[0].centroid.y
    for p in fila + coches:
        assert abs(p.centroid.y - eje) < .001, ("Fuera de la alineación en D", lado)
        assert p.envelope.area - p.area < .001, ("Giro inesperado en D", lado)
    # Dos cajones contiguos comparten una marca de extremo. Las medidas
    # de 6,10 × 2,55 m se toman de eje a eje de los trazos exportados.
    extremos = sorted(p.centroid.x for n, p in piezas if n == "Linea_cabecera_bateria")
    rayas = sorted((p for n, p in piezas if n == "Cajón"),
                   key=lambda p: p.centroid.x)
    # La acera de E sustituye una plaza. Se conservan las dos cabeceras
    # porque cada una también cierra un cajón vecino de la misma fila.
    libres = [p for n, p in piezas if n == "Paso_peatonal_E"]
    assert len(libres) == (1 if lado == "andador" else 0)
    if lado == "barda":
        # El cordón junto al jardín se ocupa sin pintura. Verificar cada
        # posición respecto al tope y el paso hasta el siguiente auto.
        assert not rayas and not extremos
        extremos = [p.centroid.x - .68 for p in fila]
        extremos.append(extremos[-1] + 6.10)
    else:
        assert len(rayas) == len(fila) == len(extremos) - 1 - len(libres)
    assert np.allclose(np.diff(extremos), 6.1, atol=.001)
    indices = list(range(len(extremos)-1))
    for paso in libres:
        x, z, u, v = paso.bounds
        escala = configuracion["metersPerPixel"]
        assert abs(paso.centroid.x - (559.5-895)*escala) < .001 and abs(v - (233-390)*escala) < .001
        assert u - x >= 2.999 and v - z >= 3.449 and firme.buffer(.001).covers(paso)
        assert paso.intersection(borde).area < .0001  # los extremos de la guarnición tocan la losa
        assert paso.disjoint(unir([ocupados, grupo("Cajón", "Tope_cajon", "Linea_cabecera_bateria")]))
        libre = np.searchsorted(extremos, x) - 1
        assert libre in indices and u < extremos[libre+1]
        indices.remove(libre)
    for ordinal, (i, p) in enumerate(zip(indices, fila, strict=True)):
        x, z, u, v = p.bounds
        assert abs(u-x-.23) < .001 and abs(v-z-1.4) < .001
        if rayas:
            raya = rayas[ordinal].centroid
            assert abs(raya.x - (extremos[i] + extremos[i+1]) / 2) < .001
            assert abs(2 * (raya.y - eje) - sentido * 2.55) < .001
        assert extremos[i] < x < u < extremos[i+1]
    usados = set()
    for p in coches:
        x, z, u, v = p.bounds
        assert u - x > v - z, ("Auto perpendicular al cordón de D", lado)
        i = np.searchsorted(extremos, x) - 1
        assert i in indices and i not in usados and u < extremos[i+1]
        usados.add(i)
    print("Cordón en D", lado, len(fila), "topes y", len(coches), "autos paralelos")


def comprobar_filas_d(piezas, isletas):
    limite = max(p.bounds[3] for p in isletas)
    lote = unir([p for n, p in piezas if n == "Asfalto"])
    coches = [p for p in autos if lote.covers(p.centroid)]
    andador = [(n, p) for n, p in piezas if p.centroid.y > limite]
    comprobar_cordon_d("andador", andador, [p for p in coches if p.centroid.y > limite], 23, 1)
    escala = configuracion["metersPerPixel"]
    naranja = box((584-895)*escala, (221-390)*escala, (740-895)*escala, (235-390)*escala)
    assert naranja.disjoint(unir([ocupados, grupo("Cajón", "Tope_cajon", "Linea_cabecera_bateria")]))

    # Tramo del plano de edición entre x=246 y 740. El lado exterior de
    # la calzada sube de z=112 a 159. Deshacer sólo ese giro para medir.
    origen = ((246-895)*escala, (112-390)*escala)
    angulo = -np.arctan2(47, 494)

    def local(p):
        return rotate(p, angulo, origin=origen, use_radians=True)

    barda = [(m["nombre"], local(Polygon(m["puntos"]))) for m in modelo["piezas"]
             if m["lado"] == "parking_1" and m.get("fila") == "barda_D"]
    al_exterior = [p for p in map(local, coches) if p.centroid.y < origen[1]]
    assert all(p.bounds[3] < origen[1] for _, p in barda), "Marca de la barda en la calzada"
    comprobar_cordon_d("barda", barda, al_exterior, 34, -1)
    # Los topes oblicuos conservan el ángulo de 22° entre las dos filas.
    diagonales = [p for n, p in piezas if n == "Tope_cajon"
                  and p.centroid.y < limite and local(p).centroid.y > origen[1]]
    assert len(diagonales) == 152, "Cambió el número de topes de las baterías oblicuas"
    for p in diagonales:
        lados = np.diff(p.exterior.coords, axis=0)
        largo = lados[np.linalg.norm(lados, axis=1).argmax()]
        assert abs(np.degrees(np.arctan2(*np.abs(largo))) - 22) < .01, ("Ángulo de tope", zona(p))

    # El tramo arranca a mitad del pasillo anterior al control de E. Quedan
    # fuera tanto el cordón junto a la barda como el andador del otro lado.
    tramo = box((574-895)*escala, (160-390)*escala, (740-895)*escala, (215-390)*escala)
    topes = [p for p in diagonales if tramo.covers(p)]
    marcas = [p for n, p in piezas if n == "Cajón" and tramo.covers(p)]
    assert len(topes) == 34 and len(marcas) == 42 and unir(marcas).disjoint(ocupados)
    centros, ocupacion = autos_por_tope(topes, tramo.intersection(lote.buffer(.001)), "E a H")
    cantidades = []
    for x, isla in zip((594.55, 635.18, 675.80, 716.42), isletas[-4:], strict=True):
        assert abs(isla.centroid.x - (x-895)*escala) < .005, ("Eje de isleta de E a H", x)
        plazas = 5 if x == 594.55 else 4
        for lado in (-1, 1):
            fila = [j for j, (cx, _) in enumerate(centros) if 0 < lado*(cx-isla.centroid.x) < 2]
            rayas = [p for p in marcas if 0 < lado*(p.centroid.x-isla.centroid.x) < 5]
            assert len(fila) == plazas and len(rayas) == plazas+1, ("Cajones", x, lado)
            sentidos = [ocupacion[j] for j in fila if j in ocupacion]
            assert len(sentidos) >= 4 and set(sentidos) == {lado}, ("Autos por cara de E a H", x, lado)
            cantidades.append(len(sentidos))
    print("E a H · Autos por cara en la divisoria de E", cantidades[:2],
          "· En las tres isletas siguientes", cantidades[2:])


def comprobar_pasillos_d():
    """Busca una misma franja recta en toda la longitud común de cada par de isletas."""
    piezas = por_lote["parking_1"]
    isletas = sorted((p for n, p in piezas if n == "Camellon_estacionamiento"),
                     key=lambda p: p.centroid.x)
    assert len(isletas) >= 2
    comprobar_filas_d(piezas, isletas)
    escala = configuracion["metersPerPixel"]
    puesto = grupo("Techo_caseta_Isleta_D")
    cabina = grupo("Techo_caseta_Egresados")
    plumas = por_nombre["Pluma_vehicular_Egresados"]
    assert len(plumas) == 2 and any(p.covers(puesto) for p in isletas)
    assert abs(puesto.centroid.x - (391.45-895)*escala) < .01 and abs(puesto.centroid.y - (175.1-390)*escala) < .001
    assert abs(cabina.centroid.x - (594.55-895)*escala) < .001
    assert abs(cabina.centroid.y - (228.6-390)*escala) < .001
    assert max(p.bounds[3] for p in plumas) < cabina.bounds[1] < cabina.bounds[3] < (233-390)*escala
    assert all(abs(p.centroid.x-cabina.centroid.x) < .001 for p in plumas)
    control = unir([puesto, cabina, *plumas])
    assert control.disjoint(unir([ocupados, troncos, grupo("Tope_cajon", "Poste_luz_estacionamiento", "Cajón")]))
    rayas = unir([p for n, p in piezas if n == "Cajón"])
    aletas = grupo("Aleta_amarilla_isleta_D")
    assert ocupados.disjoint(unir([rayas, aletas, grupo("Flecha_pasillo_D", "Flecha_punta_D")]))
    limites_pasillo = unir([rayas, aletas, ocupados, obstaculos, borde, troncos, grupo("Tope_cajon")])
    pavimento = firme.buffer(.001)
    anchos = []
    for izq, der in zip(isletas, isletas[1:]):
        x0, x1 = izq.centroid.x, der.centroid.x
        z0, z1 = max(izq.bounds[1], der.bounds[1]), min(izq.bounds[3], der.bounds[3])
        assert x0 < x1 and z0 < z1
        tramo = box(x0, z0, x1, z1)
        centro = (x0 + x1) / 2

        def franja(obstaculos):
            # Proyectar cada lado al eje transversal. Los dos salientes
            # limitantes pueden estar en secciones distintas del pasillo.
            partes = obstaculos.intersection(tramo)
            assert partes.disjoint(LineString([(centro, z0), (centro, z1)]))
            a = partes.intersection(box(x0, z0, centro, z1)).bounds[2]
            b = partes.intersection(box(centro, z0, x1, z1)).bounds[0]
            assert a < b and pavimento.covers(box(a, z0, b, z1))
            return b - a

        anchos.append((franja(rayas), franja(limites_pasillo)))
    print("Pasillos interiores de D", len(anchos), "mínimos entre rayas y con autos en metros",
          np.min(anchos, axis=0).round(2).tolist())


comprobar_pasillos_d()


def comprobar_jardin_d():
    """Comprobar la reserva original frente a D con las mallas de ambos GLB."""
    cesped, remate = grupo("Cesped_barda_D"), grupo("Borde_jardin_barda_D")
    assert cesped.geom_type == remate.geom_type == "Polygon" and cesped.distance(remate) < .001
    jardin = cesped.union(remate)
    escala = configuracion["metersPerPixel"]
    (x0, z0), (x1, z1) = configuracion["site"][:2]

    def punto(x, retiro):
        z = z0 + (x-x0)*(z1-z0)/(x1-x0) + retiro
        return (x-895)*escala, (z-390)*escala

    reserva = Polygon([punto(x, d) for x, d in [(515, .65), (740, .65), (740, 7.4), (515, 7.4)]])
    assert reserva.buffer(.001).covers(jardin) and jardin.area > reserva.area * .99
    assert jardin.intersection(firme).area < .001, "Asfalto bajo el jardín de la barda"
    assert jardin.disjoint(unir([ocupados, grupo("Cajón", "Tope_cajon", "Linea_cabecera_bateria")]))
    # Un árbol observado, con eje en x=514,7 del croquis, precede al jardín.
    # Asignar por eje y comprobar después la huella completa de los cuatro.
    fustes = [p for n, piezas in por_nombre.items() if n in ("Árbol_tronco", "Troncos_observados", "Palmera_tronco")
              for p in piezas if reserva.covers(p.centroid)]
    assert len(fustes) == 4 and all(cesped.covers(p) for p in fustes)
    ejes = sorted((p.centroid for p in fustes), key=lambda p: p.x)
    distancias = [a.distance(b) for a, b in zip(ejes, ejes[1:])]
    # Radio horizontal máximo del árbol de escala 1,01 en tree().
    assert min(distancias) > 2 * 2.9 * 1.01, "Las copas del jardín deben quedar separadas"
    print("Jardín de D con borde (m²)", round(jardin.area, 2), "· Distancia entre ejes (m)",
          [round(d, 2) for d in distancias])


comprobar_jardin_d()

# La marca puede ocultar trazos en su variante. La prueba geométrica usa el plano limpio.
plano = np.array(Image.open(campus / "plano_2d_sin_marca.png").convert("RGBA"))
marcado = np.array(Image.open(campus / "plano_2d.png").convert("RGBA"))
assert plano.shape == marcado.shape == (640, 1560, 4)
assert np.any(marcado != plano)
if "--contrastar" in sys.argv:
    def anterior(revision, archivo):
        datos = subprocess.check_output(["git", "show", revision + ":campus/" + archivo], cwd=ROOT)
        return np.array(Image.open(io.BytesIO(datos)).convert("RGBA"))

    def verificar_cambio(revision, etiqueta, areas, salidas, *, bajo_marca=False):
        originales = [anterior(revision, nombre) for nombre in ("plano_2d_sin_marca.png", "plano_2d.png")]
        marca = np.any(originales[0] != originales[1], axis=2)
        if bajo_marca:
            # El bicicletero se proyecta entero bajo un panel semitransparente.
            # Solo cambia el fondo. La marca ocupa los mismos píxeles que antes.
            assert np.array_equal(np.any(salidas[0] != salidas[1], axis=2), marca)
            intacto = np.all(salidas[0] == originales[0], axis=2)
            assert np.array_equal(salidas[1][intacto], originales[1][intacto])
        else:
            assert np.array_equal(salidas[1][marca], originales[1][marca])
        for antes, ahora in zip(originales, salidas):
            assert np.array_equal(antes[:, :, 3], ahora[:, :, 3])
            cambio = np.any(antes != ahora, axis=2)
            totales = [int(cambio[y:v, x:u].sum()) for x, y, u, v in areas]
            fuera = cambio.copy()
            for x, y, u, v in areas:
                fuera[y:v, x:u] = False
            if fuera.any():
                yy, xx = np.nonzero(fuera)
                raise AssertionError((etiqueta, "Píxeles fuera del ajuste", len(xx),
                                      (xx.min(), yy.min(), xx.max(), yy.max())))
            assert min(totales) > 0 and sum(totales) == cambio.sum(), (etiqueta, totales)
            print("Píxeles cambiados en", etiqueta, totales, sum(totales))
        return originales

    # Ventanas disjuntas del PNG, con límites superiores exclusivos. Cada etapa
    # se contrasta con su propia referencia antes de pasar a la anterior.
    antes_jardin = verificar_cambio("d92852d", "Jardín junto a la barda de D / papelera de Plaza Roja",
                                   [(441, 61, 645, 92), (505, 437, 506, 438)], (plano, marcado), bajo_marca=True)
    filas = verificar_cambio("1d595c8", "Cordón de la barda de D / filas enfrentadas de W",
                             [(203, 45, 645, 99), (1026, 145, 1130, 182)], antes_jardin, bajo_marca=True)
    # La pintura de W mide menos de un píxel de ancho. Proyectar el eje
    # largo desde el GLB y comprobar el color en cada columna completa.
    vertices = sorted(px(x, z) for x, z in grupo("Linea_amarilla_W").exterior.coords[:-1])
    assert len(vertices) == 4
    extremos = np.mean(np.reshape(vertices, (2, 2, 2)), axis=1)
    columnas = np.arange(np.ceil(extremos[0, 0]), np.floor(extremos[1, 0]), dtype=int)
    centros = np.interp(columnas+.5, extremos[:, 0], extremos[:, 1]).astype(int)
    vecinos = centros[:, None] + np.arange(-1, 2)
    assert len(columnas) >= 100
    for antes, actual in zip(filas, (plano, marcado)):
        colores = actual[vecinos, columnas[:, None], :3].astype(int)
        cambio = np.max(abs(colores-antes[vecinos, columnas[:, None], :3]), axis=2)
        r, g, b = colores.transpose(2, 0, 1)
        visible = np.any((r > g) & (g-b > 10) & (cambio >= 12), axis=1)
        assert visible.all(), ("Línea amarilla de W interrumpida", columnas[~visible])
        print("Columnas con separación amarilla de W", int(visible.sum()), "de", len(columnas))
    cordon = verificar_cambio("d9db794", "Fila en cordón junto a D",
                              [(208, 150, 638, 160)], filas, bajo_marca=True)
    estacionamientos = verificar_cambio("4346aaa", "D / H / HP / W",
                                       [(113, 74, 643, 150), (660, 141, 768, 161),
                                        (842, 153, 1005, 275), (1085, 154, 1103, 165)],
                                       cordon, bajo_marca=True)
    calle = verificar_cambio("aa60650", "Puerta 2 / andador HP–San Pablo / isletas / bicicletero / COSEI",
                             [(39, 141, 45, 156), (190, 157, 746, 175), (875, 152, 1005, 268),
                              (939, 276, 952, 285), (748, 380, 755, 393)],
                             estacionamientos, bajo_marca=True)
    piloto = verificar_cambio("80ea8b1", "Calzada y estacionamientos / Cardio y palmas / J, L y T",
                              [(171, 35, 1324, 193), (1254, 193, 1320, 248),
                               (714, 315, 997, 552)], calle)
    previos = verificar_cambio("21e52d0", "Puerta 7 (vialidad y vanos)",
                               [(1009, 139, 1293, 169), (1296, 145, 1322, 164)], piloto)
    verificar_cambio("49b030d", "las tres reservas",
                     [(54, 251, 133, 298), (54, 304, 82, 335), (136, 467, 204, 478)], previos)
for nombre, cantidad in [("Cajon_moto", 93), ("Bahia_camion_foraneo", 6), ("Bahia_autobuses_UAM", 4)]:
    piezas = por_nombre[nombre]
    assert len(piezas) == cantidad
    for p in piezas:
        # Muestra el píxel central de cada trazo y contrástalo con el asfalto.
        x, y = px(p.centroid.x, p.centroid.y)
        rojo, verde, azul, alfa = map(int, plano[int(y), int(x)])
        assert rojo > 185 and verde > 175 and alfa == 255, (nombre, zona(p), x, y)
    print(nombre, cantidad, sorted({zona(p) for p in piezas}))

topes = por_nombre["Tope_cajon"]
cruces = [p for p in topes if p.intersection(troncos).area > .001]
cubiertas = [p for p in por_nombre["Cajón"] if p.difference(borde).area < .001]
print("Topes bajo fustes", Counter(map(zona, cruces)))
assert not cruces, "Un fuste vuelve a solaparse con un tope de auto"
print("Rayas bajo guarnición", Counter(map(zona, cubiertas)))
asfaltos = {}
for lote, objetos in sorted(por_lote.items()):
    a = asfaltos[lote] = unir([p for n, p in objetos if n == "Asfalto"])
    print(lote, round(a.area, 1), sum(n == "Tope_cajon" for n, p in objetos),
          sum(a.contains(p.centroid) for p in autos))
assert asfaltos["parking_7"].area > 0, "Falta el estacionamiento de W"


def comprobar_filas_w():
    """Cruzar la orientación del vehículo, el sentido de la batería y el tope que lo genera."""
    lote = asfaltos["parking_7"]
    umbral = (240-390)*configuracion["metersPerPixel"]
    giros = LineString([nodos[n] for n in ("n31", "n32", "n47")])
    marcas = unir([p for n, p in por_lote["parking_7"] if n in ("Cajón", "Linea_cabecera_bateria")])
    assert marcas.disjoint(ocupados) and marcas.disjoint(troncos)
    usados = set()
    for lado, sentido, cantidad in (("calzada", 1, 13), ("fachada", -1, 7)):
        def en_fila(p):
            return lote.covers(p.centroid) and (umbral-p.centroid.y)*sentido > 0

        fila = [p for n, p in por_lote["parking_7"] if n == "Tope_cajon" and en_fila(p)]
        assert len(fila) == cantidad and unir(fila).disjoint(troncos)
        asignados = set()
        for m in modelo["vehiculos"]:
            if m["nombre"] != "Autos_carroceria":
                continue
            p = Polygon(m["puntos"])
            if not en_fila(p):
                continue
            dx, dz = m["frente"]
            assert abs(dx) < .001 and 3.899 < sentido*dz < 4.701, ("Giro de auto en W", lado, zona(p))
            i = min(range(cantidad), key=lambda j: fila[j].centroid.distance(p.centroid))
            t = fila[i].centroid
            assert abs(t.x-p.centroid.x) < .001 and 1.999 < (p.centroid.y-t.y)*sentido < 2.501
            assert i not in asignados and lote.covers(p)
            assert p.distance(giros) > .9, ("Auto en el giro peatonal de W", zona(p))
            asignados.add(i)
            usados.add(m["lado"])
        assert asignados, ("Faltan autos en W", lado)
        print("W", lado, len(fila), "topes y", len(asignados), "autos")
    assert len(usados) == sum(lote.covers(p.centroid) for p in autos)


comprobar_filas_w()

campos = ["zona", "firme_m2", "panos", "topes", "autos", "marcas_moto", "marcas_bus",
          "eje_sobre_firme_m", "topes_con_fuste", "rayas_cubiertas"]
grupos = [topes, autos, por_nombre["Cajon_moto"],
          por_nombre["Bahia_camion_foraneo"] + por_nombre["Bahia_autobuses_UAM"], cruces, cubiertas]
cuentas = [Counter(map(zona, g)) for g in grupos]
filas = []
for k, rect in zonas.items():
    recorte = firme.intersection(rect)
    lotes = " ".join(l for l, a in asfaltos.items() if a.intersection(rect).area > .01)
    conteos = [c[k] for c in cuentas]
    longitud = sum(e.intersection(recorte).length for e in ejes if e.intersects(rect))
    filas.append([k, round(recorte.area, 3), lotes, *conteos[:4], round(longitud, 3), *conteos[4:]])
print("Zonas con más de 0,01 m² de firme", sum(f[1] > .01 for f in filas))
print("Zonas con topes", len(cuentas[0]))
if "--csv" in sys.argv:
    with (HERE / "estacionamientos.csv").open("w", newline="", encoding="utf-8") as salida:
        csv.writer(salida, lineterminator="\n").writerows([campos, *filas])


def diagrama():
    """Seis acercamientos a escala uniforme dentro de cada ventana, en el giro del PNG."""
    out = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1350 768" width="1350" height="768">',
           '<rect width="1350" height="768" fill="#f1f4f7"/>',
           '<g font-family="Arial,sans-serif" fill="#152a3b">',
           '<text x="25" y="37" font-size="26" font-weight="bold">Azcapotzalco · estacionamientos del modelo</text>',
           '<text x="1320" y="36" text-anchor="end" font-size="17">© @gabrielhuav</text>']
    paneles = [
        ("01   Motos y camiones frente a A", (47, 242, 150, 345)),
        ("02   Puerta 2 y los dos paños", (32, 40, 217, 228)),
        ("03   Casetas de D y calzada de E a H", (315, 39, 800, 240)),
        ("04   Puerta 5 y autobuses UAM", (29, 439, 329, 561)),
        ("05   parking_4 sin cajones", (315, 451, 568, 569)),
        ("06   Franjas frente a K", (814, 109, 1008, 270)),
    ]
    estilos = [
        (firme, "#405463"), (borde, "#97a9b0"), (administrativos, "#ffdc35"),
        (grupo("Guarnicion_amarilla_A", "Aleta_amarilla_isleta_", "Eje_calzada_administrativos"), "#ffdc35"),
        (grupo("Trazo_flecha_administrativos", "Punta_flecha_administrativos", "Flecha_pasillo_", "Flecha_punta_"), "#ffffff"),
        (grupo("Camellon_estacionamiento", "Cesped_barda_D"), "#97b487"),
        (grupo("Borde_jardin_barda_D", "Paso_peatonal_E"), "#bfb9a5"),
        (grupo("Cajón", "Linea_cabecera_bateria", "Cajon_moto"), "#ffffff"),
        (grupo("Bahia_"), "#ffd15b"), (grupo("Caseta_vigilancia", "Pluma_vehicular"), "#eb8754"),
        (grupo("Autos_carroceria"), "#93b6ce"), (grupo("Especiales_carroceria"), "#ffcc5d"),
        (troncos, "#4c9c68"), (unir(ejes).buffer(.38), "#00e1ee"),
    ]
    for i, (titulo, (x0, y0, x1, y1)) in enumerate(paneles):
        x, y = 20 + (i % 3) * 440, 58 + (i // 3) * 317
        escala = min(402 / (x1 - x0), 234 / (y1 - y0))
        rx = x + 215 - (x0 + x1) * escala / 2
        ry = y + 172 - (y0 + y1) * escala / 2
        out.extend([f'<rect x="{x}" y="{y}" width="430" height="306" rx="9" fill="white"/>',
                    f'<text x="{x+15}" y="{y+29}" font-size="18" font-weight="bold">{titulo}</text>',
                    f'<g transform="translate({rx:.3f} {ry:.3f}) scale({escala:.5f})">'])
        recorte = box(x0 / 2 - 390, y0 / 2 - 150, x1 / 2 - 390, y1 / 2 - 150)

        def trazos(g):
            if g.geom_type == "Polygon" and not g.is_empty:
                for anillo in (g.exterior, *g.interiors):
                    yield "M" + " ".join("%.2f,%.2f" % px(a, b) for a, b in anillo.coords) + "Z"
            elif hasattr(g, "geoms"):
                for sub in g.geoms:
                    yield from trazos(sub)

        for capa, color in estilos:
            d = "".join(trazos(capa.intersection(recorte)))
            if d:
                out.append(f'<path fill="{color}" fill-rule="evenodd" d="{d}"/>')
        for grupo_p, color in [(cruces, "#ff659e"), (cubiertas, "#ffac00")]:
            for p in grupo_p:
                if recorte.contains(p.centroid):
                    cx, cy = px(p.centroid.x, p.centroid.y)
                    out.append(f'<circle cx="{cx:.2f}" cy="{cy:.2f}" r="3.1" fill="none" '
                               f'stroke="{color}" stroke-width="1.5"><title>{zona(p)}</title></circle>')
        out.append("</g>")
    out.extend(['<text x="24" y="718" font-size="17">Azul grisáceo · autos del visor　　Amarillo · motos y autobuses　　Turquesa · ejes peatonales　　Verde · troncos</text>',
                '<circle cx="32" cy="745" r="6" fill="none" stroke="#ff659e" stroke-width="3"/>',
                '<text x="48" y="751" font-size="17">Tope y fuste</text>',
                '<circle cx="187" cy="745" r="6" fill="none" stroke="#ffac00" stroke-width="3"/>',
                '<text x="203" y="751" font-size="17">Línea bajo guarnición</text>',
                '<text x="1320" y="751" text-anchor="end" font-size="16">Cada recuadro tiene su propia escala. Orientación del PNG.</text>',
                '</g></svg>'])
    (HERE / "estacionamientos.svg").write_text("\n".join(out) + "\n", encoding="utf-8")


if "--svg" in sys.argv:
    diagrama()
