"""Comprueba el vado, I3, HP, el bicicletero, COSEI y la fachada de P3 hacia el campo."""
import io
import json
import subprocess
import sys
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np
from PIL import Image
from shapely.geometry import LineString, Polygon, box
from shapely.ops import unary_union as unir

CAMPUS = Path(__file__).resolve().parents[3] / "campus"
sys.path.insert(0, str(CAMPUS / "validacion"))
from auditar_estacionamientos import local_matrix, mesh_bounds, top_triangles

BASE = "aa6065079bc01ce179575882987681cac7f38dd0"
CALLE = "4346aaa1e40f200a58e39174ac36d35367cfb749"
FRANJA = "Franja_vado_Puerta_2"
CABECERA = "Cabezal_amarillo_isleta_HP"
GLOBO = "Difusor_de_farol_peatonal"
POSTE = "Poste_rojo_COSEI"
TAPA = "Tapa_papelera_COSEI"
TECHO = "Cubierta_roja_bicicletero_K_W"
TUBO = "Tubo_rojo_bicicletero_K_W"
ARCO = "Soporte_bicicletero_K_W"
LOSA = "Enlace_losas_I3"
SETO = "Seto_recortado_I3"
FAROL = "Poste_rojo_I3"
BOTE = "Papelera_roja_I3"
TAPA_I3 = "Tapa_blanca_I3"
PINTURA = "Pintura_turquesa_I3"
CUENTAS = {FRANJA: 10, CABECERA: 6, GLOBO: 14, POSTE: 1, TAPA: 2, TECHO: 1, TUBO: 4,
           ARCO: 3, LOSA: 2, SETO: 39, FAROL: 13, BOTE: 3, TAPA_I3: 3, PINTURA: 2}
BORDE = "Guarnicion_amarilla_isleta_HP"
SENAL = "Poste_rojo_isleta_HP"
RAYA = "Franja_paso_HP_K"
PASO = "Paso_enrasado_isleta_HP"
TABIQUE = "P3_tabique_campo"
MARCO = "P3_marco_alto_campo"
ALTA = "P3_ventana_alta_campo"
BAJA = "P3_ventana_baja_campo"
TORRE = "Torre_iluminacion_canchas"
MURO_Q = "Q_muro_gris_campo"
MARQUESINA_Q = "Q_marquesina_translucida"
ISLETAS = {f"Cesped_camellon_H_HP_{j}" for j in (1, 2, 3, 4)}
NUEVAS = {BORDE: 8, SENAL: 3, RAYA: 30, PASO: 1, TABIQUE: 2, MARCO: 4, ALTA: 14, BAJA: 3,
          "P3_bajante_campo": 1, "P3_respiradero_campo": 1, TORRE: 4, MURO_Q: 1, MARQUESINA_Q: 1}
# --hp usa la planta actual. La revisión histórica conserva la isleta
# partida en cuatro laterales y la losa que en aquel momento la atravesaba.
HP_ACTUAL = {CABECERA: 8, BORDE: 8, SENAL: 3, RAYA: 30}
ANDADORES = {"HP": (957.5, 242.75, 962.5, 372.1), "W": (1174, 255.75, 1177.05, 372.1)}
PASILLOS_K = [981.1, 1024.5, 1067.9, 1111.3, 1154.7]


def ejes_cruces_k(escala):
    """Centros de los dos huecos del cordón, a tres módulos del centro de la fila."""
    return [(PASILLOS_K[2]-895)*escala + i*6.1 for i in (-3, 3)]


def anterior(nombre, revision=BASE):
    return subprocess.check_output(["git", "show", revision + ":campus/" + nombre], cwd=CAMPUS.parent)


def detalles(archivo, red, datos, historico=False, solo_hp=False):
    with io.BytesIO(anterior(archivo.name, CALLE)) if historico else archivo.open("rb") as f:
        cabecera = f.read(20)
        assert cabecera[:4] == b"glTF"
        gltf = json.loads(f.read(int.from_bytes(cabecera[12:16], "little")))
        f.read(8)
        binario = f.read()
    piezas = defaultdict(list)
    isletas = Counter()
    franjas = []
    losas = []
    plantas = defaultdict(list)
    laterales = []
    cuentas = CUENTAS if historico else CUENTAS | NUEVAS
    if solo_hp:
        cuentas = HP_ACTUAL
    x_campo = (1430-895)*datos["metersPerPixel"]

    def visitar(i, padre, farol=False, en_p3=False):
        nodo = gltf["nodes"][i]
        nombre = nodo.get("name", "")
        en_p3 |= nombre == "P3_volumen_0"
        m = padre @ local_matrix(nodo)
        if solo_hp and nombre in ("Superficie", "Andador_lateral_W"):
            # HP ya cuenta con un tramo de paths. Identificarlo por planta
            # para no contar como acera las demás superficies del campus.
            a, b = mesh_bounds(gltf, nodo, m)
            if nombre == "Andador_lateral_W" or abs((a[0]+b[0])/2-(960-895)*datos["metersPerPixel"]) < .001:
                clave = "W" if nombre == "Andador_lateral_W" else "HP"
                plantas[clave].extend(Polygon(t) for t in top_triangles(gltf, binario, nodo, m, b[1]))
        if nombre in (LOSA, "Andador_Posgrados_concreto", "Andador_losas_H_HP"):
            alto = mesh_bounds(gltf, nodo, m)[1][1]
            losas.extend(top_triangles(gltf, binario, nodo, m, alto))
        if not historico and en_p3 and nombre.startswith("Ventana_lateral_nivel_"):
            laterales.append(mesh_bounds(gltf, nodo, m))
        if not historico and (nombre in (CABECERA, BORDE, PASO, SENAL, RAYA) or nombre in ISLETAS):
            y = mesh_bounds(gltf, nodo, m)[1][1]
            triangulos = top_triangles(gltf, binario, nodo, m, y)
            assert triangulos, nombre
            clave = "cesped" if nombre.startswith("Cesped") else nombre
            plantas[clave].extend(Polygon(t) for t in triangulos)
        if nombre in cuentas and (nombre != GLOBO or farol):
            inferior, superior = mesh_bounds(gltf, nodo, m)
            p = gltf["meshes"][nodo["mesh"]]["primitives"][0]
            color = gltf["materials"][p["material"]]["pbrMetallicRoughness"]["baseColorFactor"]
            r, v, a, _ = color
            if nombre == CABECERA:
                isletas[nodo["extras"]["isleta"]] += 1
                assert r > v > .25 and a < .1 and superior[1] > .31
            if nombre == FRANJA:
                franjas.append((inferior[2], r > v > .25 and a < .1, min(r, v, a) > .60))
            if nombre in (POSTE, TAPA, TECHO, TUBO, ARCO, FAROL, BOTE):
                assert r > max(v, a) * 3, (nombre, color)
            if nombre in (GLOBO, TAPA_I3):
                assert min(r, v, a) > .72
            if nombre == PINTURA:
                assert min(v, a) > r * 4
            if nombre in (BORDE, RAYA):
                assert r > v > .40 and a < .18, (nombre, color)
            if nombre == RAYA:
                assert .306 <= inferior[1] < superior[1] <= .32, (nombre, inferior, superior)
            if nombre == PASO:
                assert abs(superior[1]-.306) < .0001
            if nombre in (TABIQUE, SENAL):
                assert r > 3*max(v, a), (nombre, color)
            if nombre == TORRE:
                assert (r > 3*max(v, a)) == (inferior[0] < x_campo+10), (nombre, inferior, color)
            if nombre in NUEVAS and nombre.startswith("P3_"):
                assert en_p3 and x_campo-.001 < inferior[0] < superior[0] < x_campo+.126
            piezas[nombre].append(np.array([inferior, superior]))
        for hijo in nodo.get("children", []):
            visitar(hijo, m, nombre in ("Farol_rojo_COSEI", "Farol_rojo_I3"), en_p3)

    for raiz in gltf["scenes"][gltf.get("scene", 0)]["nodes"]:
        visitar(raiz, np.eye(4))
    assert {k: len(v) for k, v in piezas.items()} == cuentas, (archivo, "Reexportar GLB")
    assert isletas == {i: 2 for i in range(1, 5 if solo_hp else 4)}
    if solo_hp:
        assert PASO not in plantas, "Queda la losa que cortaba la isleta central"
        s = datos["metersPerPixel"]
        esperado = [[eje+i*.37, (352-390)*s] for eje in ejes_cruces_k(s) for i in range(-7, 8)]
        np.testing.assert_allclose(np.mean(piezas[RAYA], axis=1)[:, [0, 2]], esperado, atol=.001)
        return piezas, {k: unir(v) for k, v in plantas.items()}
    for i, (_, amarillo, blanco) in enumerate(sorted(franjas)):
        assert (amarillo, blanco) == (i % 2 == 0, i % 2 == 1), ("Color del vado", i)
    comprobar_losas(red, losas)
    assert sum(b[1]-a[1] > 1 for a, b in piezas[SETO]) == 2
    bajo, alto = piezas[TECHO][0][:, [0, 2]]
    for tipo in (TUBO, ARCO):
        for pieza in piezas[tipo]:
            a, b = pieza[:, [0, 2]]
            assert (a > bajo).all() and (b < alto).all(), ("Fuera de la cubierta", tipo)
    if not historico:
        comprobar_p3(datos, piezas, laterales)
        esperado = [[(x-895)*datos["metersPerPixel"]+i*.79, (357.8-390)*datos["metersPerPixel"]]
                    for x in (1043.5, 1114.5) for i in range(-7, 8)]
        np.testing.assert_allclose(np.mean(piezas[RAYA], axis=1)[:, [0, 2]], esperado, atol=.001)
    return piezas, {k: unir(v) for k, v in plantas.items()}


def comprobar_losas(red, losas):
    """Corta los triángulos superiores a lo largo del eje de I3."""
    nodos = {n["id"]: n for n in red["nodos"]}
    x0, x1 = nodos["n24"]["x"], nodos["n30"]["x"]
    z = nodos["n24"]["z"]
    intervalos = []
    for t in losas:
        cruces = [x+(u-x)*(z-y)/(v-y) for (x, y), (u, v) in zip(t, np.roll(t, 1, axis=0))
                  if (y < z) != (v < z)]
        if cruces:
            intervalos.append((min(cruces), max(cruces)))
    fin = x0
    for inicio, extremo in sorted(intervalos):
        assert inicio <= fin + .001, ("Hueco en I3", fin, inicio)
        fin = max(fin, extremo)
    assert fin >= x1 - .001, ("Falta el final del andador", fin, x1)


def comprobar_p3(datos, piezas, laterales):
    """Comprobar los dos planos de ladrillo, la orientación y las dos bandas opuestas."""
    escala = datos["metersPerPixel"]
    edificio = next(b for b in datos["buildings"] if b["id"] == "P3")
    assert edificio["rects"] == [[1390, 409, 1430, 568]]
    x_medio = (1410-895)*escala
    inicio, quiebre, fin = (np.array([500.5, 543, 568])-390)*escala
    assert len(laterales) == 4
    assert sum(a[0] > x_medio for a, _ in laterales) == 2
    for a, b in laterales:
        assert abs(a[2]-((409-390)*escala+.5)) < .001
        assert abs(b[2]-(inicio if a[0] > x_medio else fin-.5)) < .001
    sur, norte = sorted(piezas[TABIQUE], key=lambda p: p[0, 2])
    assert sur[1, 0] < norte[1, 0]
    for muro, origen, extremo in [(sur, inicio, quiebre), (norte, quiebre, fin)]:
        np.testing.assert_allclose(muro[:, 2], [origen, extremo], atol=.001)
        assert muro[0, 1] < .10 and muro[1, 1] > 5.7
    grupos = sorted(piezas[MARCO], key=lambda p: -p[0, 2])
    for i, (a, b) in enumerate(grupos):
        assert a[1] > 4 and b[1] < sur[1, 1]
        assert a[0] >= (norte if i == 0 else sur)[1, 0]-.001
        if i:
            assert b[2] < grupos[i-1][0, 2]
        luces = [(c, d) for c, d in piezas[ALTA] if a[2] < c[2] < d[2] < b[2]]
        assert len(luces) == [4, 3, 3, 4][i]
        assert all(d[0] > b[0] and a[1] < c[1] < d[1] < b[1] for c, d in luces)
    for a, b in piezas[BAJA]:
        assert b[1] < 2.5 and grupos[1][0, 2] < a[2] < b[2] < grupos[1][1, 2]
    centros = np.mean(piezas[TORRE], axis=1)[:, [0, 2]]
    for z in (445, 575):
        assert np.linalg.norm(centros - np.array([1450-895, z-390])*escala, axis=1).min() < .001
    # SV100 mira en la dirección opuesta a SV102, hacia el lado -X de Q.
    a, b = piezas[MURO_Q][0]
    c, d = piezas[MARQUESINA_Q][0]
    assert a[0] < (1577-895)*escala < b[0]
    assert c[0] < a[0] < d[0] < b[0] and a[2] < c[2] < d[2] < b[2]


def comprobar_hp(red, plantas, modelo, escala=None):
    por_nombre = defaultdict(list)
    topes, rayas, cortas, rayas_cortas, cordon, marcas_cordon = [], [], [], [], [], []
    for p in modelo["piezas"] + modelo["vehiculos"]:
        poligono = Polygon(p["puntos"])
        por_nombre[p["nombre"]].append(poligono)
        if p["lado"] != "parking_2" or p["nombre"] not in ("Tope_cajon", "Cajón"):
            continue
        if escala:
            if poligono.centroid.x < (945.5-895)*escala:
                continue  # La última isleta de H comparte el paño de HP.
            if poligono.centroid.y >= (355-390)*escala:
                if p["nombre"] == "Tope_cajon":
                    cordon.append(poligono)
                else:
                    marcas_cordon.append(poligono)
                continue
            if p["nombre"] == "Tope_cajon" and poligono.centroid.y < (240-390)*escala:
                cortas.append(poligono)
                continue
            if p["nombre"] == "Cajón" and poligono.centroid.y <= (245-390)*escala:
                # Las dos plazas del remate comparten X con las filas largas.
                rayas_cortas.append(poligono)
                continue
        if p["nombre"] == "Tope_cajon":
            topes.append(poligono)
        else:
            rayas.append(poligono)

    def grupo(*prefijos):
        return unir([p for n, partes in por_nombre.items() if n.startswith(prefijos) for p in partes])

    nodos = {n["id"]: (n["x"], n["z"]) for n in red["nodos"]}
    ejes = unir([LineString([nodos[t["de"]], nodos[t["a"]]]) for t in red["aristas"]])
    paso = LineString([nodos["n30"], nodos["n31"]])
    fijo = unir([plantas[t] for t in (CABECERA, BORDE, SENAL)])
    assert fijo.distance(ejes) >= 1.6
    assert fijo.difference(plantas["cesped"]).area < .0001
    if escala:
        # Las dos cabeceras y los dos laterales forman un anillo por isla.
        # Absorber únicamente la tolerancia de los vértices Float32 del GLB.
        anillos = unir([plantas[CABECERA], plantas[BORDE]]).buffer(.0001)
        assert anillos.geom_type == "MultiPolygon" and len(anillos.geoms) == 4
        assert all(len(p.interiors) == 1 for p in anillos.geoms), "Hay una guarnición de HP abierta"
        cesped = sorted(plantas["cesped"].geoms, key=lambda p: p.centroid.x)
        assert len(cesped) == 4
        for i, isla in enumerate(cesped):
            assert abs(isla.centroid.x-(1002.8+43.4*i-895)*escala) < .5
            assert sum(isla.covers(p.representative_point()) for p in anillos.geoms) == 1
            arboles = [t for t in por_nombre["Árbol_tronco"] if isla.covers(t)]
            assert len(arboles) == 5, ("Árboles fuera de la isleta de K", isla.bounds)
            assert abs(unir(arboles).area-sum(t.area for t in arboles)) < .0001, "Troncos superpuestos"
        zona = box((1070-895)*escala, (235.5-390)*escala, (1088-895)*escala, (244.5-390)*escala)
        asfaltos = [p for p in modelo["piezas"] if p["nombre"] == "Asfalto" and p["lado"] == "parking_2"]
        plano = unir([Polygon(p["puntos"]) for p in asfaltos if max(abs(p[k]-.306) for k in ("min", "max")) < .0001])
        assert plano.buffer(.0001).covers(zona), "Hueco o desnivel en la antigua cabecera de HP"
        assert zona.disjoint(unir([fijo, plantas["cesped"]]))
        assert PASO not in plantas
    else:
        assert plantas[PASO].intersection(paso).length > 6
        assert plantas[PASO].intersection(fijo).area < .0001
    assert plantas[RAYA].difference(grupo("Asfalto")).area < .0001
    assert plantas[RAYA].distance(ejes) > 1.6
    troncos = grupo("Árbol_tronco", "Palmera_tronco", "Troncos_observados")
    assert sum(plantas["cesped"].covers(t) for t in por_nombre["Árbol_tronco"]) == (20 if escala else 15)
    ocupados = grupo("Autos_", "Especiales_", "Cajón", "Linea_cabecera_bateria", "Tope_cajon")
    protegido = unir([fijo, plantas[RAYA], zona if escala else plantas[PASO]])
    assert protegido.intersection(unir([troncos, ocupados])).area < .0001, "Obstáculo en los bordes o pasos de K"
    assert troncos.intersection(unir(topes+cortas+cordon)).area < .0001
    filas = Counter(round(p.centroid.x, 2) for p in topes)
    if escala:
        assert plantas["cesped"].intersection(grupo("Troncos_observados")).area < .0001, "Árbol ambiental sobre una isleta"
        caras = Counter(round(p.centroid.x, 2) for p in cortas)
        assert [caras[x] for x in sorted(caras)] == [4]*10+[2], ("Isletas cortas de K", caras)
        assert (1155-895)*escala < max(caras) < (1161-895)*escala, "La última pareja abre a la izquierda"
        remate = [p for p in rayas_cortas if p.centroid.x > (1140-895)*escala]
        entre_pasos = box((1140-895)*escala, (222-390)*escala, (1161-895)*escala, (238-390)*escala)
        assert len(remate) == 3 and entre_pasos.covers(unir(remate)), "Rayas del remate fuera de su cara o sobre el paso"
        assert len(filas) == 10 and min(filas.values()) > 1, filas
        assert len(cordon) == len(marcas_cordon) == 13
        assert all(abs(p.centroid.y-((365-390)*escala-2.075)) < .001 for p in cordon)
        assert plano.buffer(.001).covers(unir(topes+cordon+rayas+marcas_cordon)), "Cajón de K fuera del asfalto"
        enlaces = [p for p in modelo["piezas"] if p["nombre"] == "Enlace_cebra_andador_K"]
        assert len(enlaces) == 2 and all(abs(p["max"]-.305) < .001 for p in enlaces)
        bajadas = unir([Polygon(p["puntos"]) for p in enlaces])
        obstaculos = unir([troncos, ocupados, plantas["cesped"], grupo("Guarnicion_estacionamiento")])
        for eje in ejes_cruces_k(escala):
            paso_cordon = box(eje-1.5, (352-390)*escala, eje+1.5, (364-390)*escala)
            assert paso_cordon.disjoint(ocupados), ("Cordón cerrado frente al paso peatonal", eje)
            # Cotejar los 2,20 m libres hasta la banqueta, incluida la
            # apertura del bordillo y los fustes del arbolado ambiental.
            bajada = box(eje-1.1, (365-390)*escala, eje+1.1, (372.1-390)*escala)
            assert bajadas.buffer(.001).covers(bajada), ("Falta la bajada al andador de K", eje)
            cruce = box(eje-1.099, (352-390)*escala, eje+1.099, (372.1-390)*escala)
            assert cruce.disjoint(obstaculos), ("Bordillo, árbol o vehículo en cruce de K", eje)
            assert unir([plano, bajadas]).buffer(.001).covers(cruce), ("Paso sin pavimento en K", eje)
        for nombre, extremos in ANDADORES.items():
            acera = box(*((np.array(extremos)-[895,390,895,390])*escala))
            assert plantas[nombre].buffer(.001).covers(acera), ("Andador interrumpido", nombre)
            assert acera.intersection(unir([troncos, ocupados, fijo])).area < .0001, ("Andador ocupado", nombre)
        # La franja completa importa, también donde el visor deja cajones vacíos.
        for i, x in enumerate(PASILLOS_K):
            eje = (x-895)*escala
            assert sorted(filas)[2*i] < eje < sorted(filas)[2*i+1]
            carril = box(eje-2.3, (270-390)*escala, eje+2.3, (346-390)*escala)
            assert plano.buffer(.001).covers(carril), ("Hueco de pavimento en K", x)
            assert carril.intersection(obstaculos).area < .0001, ("Pasillo de K ocupado", x)
        print("K, cajones por cara de isleta corta", [caras[x] for x in sorted(caras)])
        print("K, plazas en cordón", len(cordon), "y cinco pasillos libres de 4,60 m")
        for piezas, angulo in [(topes+cortas, 68), (rayas+rayas_cortas, 22), (cordon, 90), (marcas_cordon, 0)]:
            for p in piezas:
                lados = np.diff(p.exterior.coords, axis=0)
                dx, dz = np.abs(lados[np.linalg.norm(lados, axis=1).argmax()])
                assert abs(np.degrees(np.arctan2(dz, dx)) - angulo) < .01, ("Diagonal de K", p.centroid)
    else:
        assert [filas[x] for x in sorted(filas)] == [16, 16, 15, 15, 16, 16], filas
    print("HP, topes por hilera", [filas[x] for x in sorted(filas)], "margen mínimo al eje", round(fijo.distance(ejes), 3))
    recinto = unir(rayas).envelope
    autos = [p for p in por_nombre["Autos_carroceria"] if recinto.covers(p.centroid)]
    for nombre, superficies in (("rayas", rayas), ("carrocerías", autos)):
        hileras = defaultdict(list)
        for p in superficies:
            x = p.centroid.x
            cercana = min(filas, key=lambda f: abs(x-f))
            hileras[cercana].append(p)
        franjas = [unir(hileras[x]) for x in sorted(filas)]
        distancias = [a.distance(b) for a, b in zip(franjas[::2], franjas[1::2])]
        assert all(d >= (4.6 if escala else 5.4) for d in distancias), (nombre, distancias)
        print("HP, distancias mínimas en metros entre", nombre, len(superficies), np.round(distancias, 2))


def comprobar_obstaculos(red, piezas, isletas):
    # modelo.mjs compara ambos GLB y ejecuta la colocación de autos del propio visor.
    modelo = json.loads(subprocess.check_output([
        "node", "--experimental-default-type=module", str(Path(__file__).with_name("modelo.mjs"))]))
    comprobar_hp(red, isletas, modelo)
    nombres = {"Troncos_observados", "Árbol_tronco", "Palmera_tronco", "Cajón", "Tope_cajon"}
    objetos = [p for p in modelo["piezas"] if p["nombre"] in nombres] + modelo["vehiculos"]
    plantas = [np.array(obj["puntos"]) for obj in objetos]
    bajos = np.array([p.min(axis=0) for p in plantas])
    altos = np.array([p.max(axis=0) for p in plantas])

    def libre(tipo, a, b):
        cruces = np.where(((altos > a) & (b > bajos)).all(axis=1))[0]
        assert not len(cruces), (tipo, objetos[cruces[0]]["nombre"], a, b)

    nodos = {n["id"]: n for n in red["nodos"]}
    z = nodos["n24"]["z"]
    libre("Eje I3", [nodos["n24"]["x"], z-1.05], [nodos["n30"]["x"], z+1.05])
    for tipo in (TECHO, SETO, GLOBO, TAPA, TAPA_I3, PINTURA):
        for limites in piezas[tipo]:
            libre(tipo, *limites[:, [0, 2]])
    print("Obstáculos cotejados, incluidos los componentes de los vehículos del visor", len(objetos))


def comprobar_ejes(red, piezas):
    nodos = {n["id"]: [n["x"], n["z"]] for n in red["nodos"]}
    tramos = np.array([[nodos[e["de"]], nodos[e["a"]]] for e in red["aristas"]])
    origen = tramos[:, 0]
    avance = tramos[:, 1] - origen
    longitud2 = np.maximum((avance**2).sum(axis=1), 1e-12)
    for tipo in (CABECERA, POSTE, TAPA, TECHO, SETO, FAROL, GLOBO, TAPA_I3, TABIQUE):
        for limites in piezas[tipo]:
            centro = limites.mean(axis=0)[[0, 2]]
            mitad = centro - limites[0, [0, 2]]
            t = ((centro - origen)*avance).sum(axis=1) / longitud2
            cercano = origen + np.clip(t, 0, 1)[:, None]*avance
            distancia = np.linalg.norm(centro - cercano, axis=1)
            assert distancia.min() > 0
            # Distancia al plano de separación perpendicular al vector más corto.
            margen = distancia - np.abs(centro - cercano) @ mitad / distancia
            assert margen.min() > 1.6, (tipo, "Reserva peatonal", margen.min())


def comprobar_bicicletero(datos, piezas):
    bajo, alto = piezas[TECHO][0][:, [0, 2]]
    for tipo in ("parking", "paths", "driveAisles"):
        for rect in datos[tipo]:
            a, b = (np.array(rect).reshape(2, 2) - [895, 390])*datos["metersPerPixel"]
            assert (b < bajo).any() or (a > alto).any(), ("Bicicletero", tipo, rect)


def cambios_png(nombre, piezas, historico=False):
    antes = np.asarray(Image.open(io.BytesIO(anterior(nombre))).convert("RGBA"))
    archivo = io.BytesIO(anterior(nombre, CALLE)) if historico else CAMPUS / nombre
    ahora = np.asarray(Image.open(archivo).convert("RGBA"))
    assert ahora.shape == antes.shape == (640, 1560, 4)
    assert np.array_equal(antes[:, :, 3], ahora[:, :, 3]), (nombre, "Alfa")
    delta = np.abs(ahora.astype(np.int16) - antes).max(axis=2)
    cambio = delta >= 12
    cubierto = np.zeros_like(cambio)
    visibles = Counter()
    controles = [(FRANJA, 7), (CABECERA, 6), (GLOBO, 12), (TAPA, 2), (TECHO, 1),
                 (LOSA, 2), (SETO, 32), (TAPA_I3, 3), (PINTURA, 2)]
    if not historico:
        previo = np.asarray(Image.open(io.BytesIO(anterior(nombre, CALLE))).convert("RGBA"))
        nuevo = np.abs(ahora.astype(np.int16) - previo).max(axis=2) >= 12
        controles.extend([(BORDE, 8), (RAYA, 30 if "sin_marca" in nombre else 28)])
    for tipo, minimo in controles:
        contraste = nuevo if tipo in (BORDE, RAYA) else cambio
        for limites in piezas[tipo]:
            xy = 2*limites[:, [0, 2]] + [780, 300]
            x, y = np.floor(xy[0]).astype(int)
            u, v = np.ceil(xy[1]).astype(int)
            cubierto[y-1:v+1, x-1:u+1] = True
            if contraste[y:v, x:u].any():
                visibles[tipo] += 1
        # El dintel, las copas y la marca pueden ocultar parte de una pieza.
        assert visibles[tipo] >= minimo, (nombre, "Contraste insuficiente", tipo, visibles[tipo])
    # La revisión de I3 se comprueba completa, incluida su máscara de
    # píxeles. revisar.py --contrastar controla el exterior de la siguiente.
    if historico:
        assert not delta[~cubierto].any(), (nombre, "Cambio fuera de las envolventes con margen de 1 px")
    print(nombre, "píxeles modificados", np.count_nonzero(delta), "con contraste ≥12", cambio.sum())
    return dict(visibles)


def comprobar():
    for nombre in ("georreferencia.json", "campus_editado.json", "rutas.json"):
        assert json.loads((CAMPUS / nombre).read_bytes()) == json.loads(anterior(nombre)), nombre
    red = json.loads((CAMPUS / "rutas.json").read_bytes())
    datos = json.loads((CAMPUS / "campus_editado.json").read_bytes())
    focos = json.loads((CAMPUS / "entorno-movil.json").read_bytes())["lamparas"]
    referencia = None
    for sufijo in ("", "_sin_marca"):
        glb = CAMPUS / f"UAM_Azcapotzalco{sufijo}.glb"
        png = f"plano_2d{sufijo}.png"
        historicas, _ = detalles(glb, red, datos, historico=True)
        print("4346aaa", cambios_png(png, historicas, historico=True))
        piezas, plantas = detalles(glb, red, datos)
        if referencia:
            for tipo in CUENTAS | NUEVAS:
                np.testing.assert_allclose(piezas[tipo], referencia[tipo], rtol=0, atol=.001)
            for tipo in plantas:
                assert plantas[tipo].symmetric_difference(previas[tipo]).area < .0001
        referencia = piezas
        previas = plantas
        comprobar_ejes(red, piezas)
        comprobar_bicicletero(datos, piezas)
        for limites in piezas[GLOBO]:
            globo = limites.mean(axis=0)
            assert np.linalg.norm(focos - globo, axis=1).min() < .001, "Regenerar entorno-movil.json"
        por_z = sorted(piezas[FRANJA], key=lambda p: p[0, 2])
        for i, (_, alto) in enumerate(por_z):
            assert (.3615 if i < 5 else .306) < alto[1] < .38, ("Franja", i, alto)
        print(png, "contraste local de I3 frente a aa60650 y de HP frente a 4346aaa", cambios_png(png, piezas))
    comprobar_obstaculos(red, referencia, previas)
    print("Los GLB coinciden, incluida la fachada de P3. I3 tiene pavimento continuo y los 14 faroles figuran en el entorno móvil.")


def comprobar_hp_actual():
    """Revisa los dos GLB canónicos sin exigir las rutas históricas de aa60650."""
    red = json.loads((CAMPUS / "rutas.json").read_bytes())
    datos = json.loads((CAMPUS / "campus_editado.json").read_bytes())
    referencia = None
    for sufijo in ("", "_sin_marca"):
        _, plantas = detalles(CAMPUS / f"UAM_Azcapotzalco{sufijo}.glb", red, datos, solo_hp=True)
        if referencia is not None:
            assert plantas.keys() == referencia.keys()
            for tipo in plantas:
                assert plantas[tipo].symmetric_difference(referencia[tipo]).area < .0001
        referencia = plantas
    modelo = json.loads(subprocess.check_output(["node", str(Path(__file__).with_name("modelo.mjs"))]))
    comprobar_hp(red, referencia, modelo, datos["metersPerPixel"])
    print("Ambos GLB · cuatro jardines con guarnición continua, veinte árboles y asfalto enrasado")


if __name__ == "__main__":
    if "--hp" in sys.argv:
        comprobar_hp_actual()
    else:
        comprobar()
