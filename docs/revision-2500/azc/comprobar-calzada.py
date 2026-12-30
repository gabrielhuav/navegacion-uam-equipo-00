"""Comprueba la calzada exterior de AZC y sus bordes en las dos maquetas.

Se mide el pavimento exportado en metros de modelo. El control de los vanos
y de la pluma de Puerta 7 se comprueba por separado en verificar-vialidad.py.
"""
import json
import re
import subprocess
from pathlib import Path

from shapely.geometry import LineString, MultiPoint, Point, Polygon, box
from shapely.ops import unary_union

HERE = Path(__file__).resolve().parent
CAMPUS = HERE.parents[2] / "campus"
S = json.loads((CAMPUS / "campus_editado.json").read_text(encoding="utf-8"))["metersPerPixel"]
BORDE = "Guarnicion_amarilla_administrativos"


def metros(x, z):
    return (x - 895) * S, (z - 390) * S


def croquis(figura):
    p = figura.representative_point()
    return round(p.x / S + 895, 1), round(p.y / S + 390, 1)


def corredor():
    fuente = (CAMPUS / "app.js").read_text(encoding="utf-8")
    literal = re.search(r"const\s+seccionesV3\s*=\s*(\[.*?\])\s*;", fuente, re.S)[1]
    tramos = json.loads(re.sub(r",\s*\]", "]", literal))
    assert tramos[0][0] <= 224 and tramos[-1][0] >= 1460, "Falta un extremo de la calzada"
    assert all(a[0] < b[0] for a, b in zip(tramos, tramos[1:]))
    assert all(b - a >= 12 - 1e-6 for x, a, b in tramos if x <= 1460)
    # El estrechamiento comienza después de Villa Miau. Medir la anchura
    # perpendicular al eje en los dos extremos de cada sección y transición.
    frente = [seccion for seccion in tramos if 805 <= seccion[0] <= 1168]
    assert frente == [[805, 165.19, 181.19], [851, 165.25, 179.1], [940.5, 168.05, 182.55],
                      [965, 175.45, 189.95], [1138, 189.35, 204], [1168, 199.75, 215.75]]
    for (x, a, b), (u, c, d) in zip(frente, frente[1:]):
        pendiente = (c+d-a-b)/(2*(u-x))
        anchos = [ancho*S/(1+pendiente**2)**.5 for ancho in (b-a, d-c)]
        assert min(anchos) >= 6, ("Colector insuficiente frente a H, HP o K", x, u, anchos)
        # En el quiebre de HP la sección oblicua conserva 6,15 m libres.
        # La vía se abre de nuevo junto a las isletas cortas de K.
        if x in (851, 940.5, 965):
            assert max(anchos) < 6.5, ("Colector demasiado ancho", x, u, anchos)
        if x in (851, 940.5, 1138):
            assert anchos[0] < 6.2, ("Falta la sección estrecha de HP o K", x, u, anchos)
    eje = LineString([metros(x, (a+b)/2) for x, a, b in tramos])
    # Referencia aproximada de Gabriel en la maqueta. No es una medición de campo.
    rojo = LineString([metros(x, z) for x, z in
                       [(224, 119), (736, 167), (1169, 210), (1304, 220), (1484, 236)]])
    assert eje.hausdorff_distance(rojo) < 15 * S, "El eje se apartó del perímetro"
    area = Polygon([metros(x, a) for x, a, b in tramos] +
                   [metros(x, b) for x, a, b in reversed(tramos)])
    tramo = area.intersection(box(*metros(224, 80), *metros(1460, 260)))
    # La conexión en el otro extremo debe permitir llegar al colector hacia
    # Puerta 2 sin atravesar el estacionamiento de administrativos.
    retorno = box(*metros(229, 120), *metros(241, 202))
    colector = box(*metros(108, 196), *metros(235, 208))
    ramal = box(*metros(1292, 220), *metros(1304, 250))  # entre R y W
    via = unary_union([tramo, retorno, colector, ramal])
    assert via.geom_type == "Polygon" and not via.interiors
    return via, eje


def comprobar_borde_glb(archivo):
    """Las huellas de modelo.mjs no incluyen el material ni los usos."""
    with archivo.open("rb") as f:
        cabecera = f.read(20)
        g = json.loads(f.read(int.from_bytes(cabecera[12:16], "little")))
    partes = [n for n in g["nodes"] if n.get("name", "").startswith(BORDE)]
    assert len(partes) == 12, (archivo.name, "Piezas de guarnición", len(partes))
    linea_w = [n for n in g["nodes"] if n.get("name") == "Linea_amarilla_W"]
    assert len(linea_w) == 1 and linea_w[0]["extras"]["pintura"] is True
    for n in partes:
        assert n["extras"]["peatonal"] is True and n["extras"]["vehicular"] is False
    for n in partes + linea_w:
        for p in g["meshes"][n["mesh"]]["primitives"]:
            material = g["materials"][p["material"]]["pbrMetallicRoughness"]
            r, v, a, _ = material["baseColorFactor"]
            assert r > v > .25 and a < .1, (archivo.name, "Guarnición sin amarillo")


def comprobar_acceso_e(firme, piezas, obstaculos):
    """Conectividad sobre pavimento real, sin imponer por dónde circulan los vehículos."""
    # Sin autos ni topes, el cierre debe bastar por sí solo. La pintura no
    # corta el firme. Los brazos se retiran al abrir, las bases permanecen.
    fijos = ("Guarnicion_", "Camellon_", "Plinto_caseta_", "Base_pluma_")
    brazos = ("Pluma_vehicular_Egresados", "Banda_pluma_Egresados")
    barreras = unary_union([p for m, p in piezas if m["nombre"].startswith(fijos + brazos)])
    ocupacion = unary_union([p for m, p in piezas if m["nombre"].startswith(obstaculos)
                             and not m["nombre"].startswith(brazos + ("Cajón", "Linea_cabecera_bateria"))])
    asfalto = firme.buffer(.001)  # Juntas de exportación, sin rellenar ningún vano.
    # Las cuatro islas largas dejan cinco pasillos. La misma componente
    # del firme debe alcanzar cada pasillo de extremo a extremo desde E.
    centros = (981.1, 1024.5, 1067.9, 1111.3, 1154.7)
    pasillos = [LineString([metros(x, 270), metros(x, 346)]) for x in centros]
    for a, b in zip(centros, centros[1:]):
        # El jardín debe recortar el firme y mantener separadas las dos
        # hileras interiores. Un parche de césped sobre asfalto no basta.
        jardin = box(*metros(a, 270), *metros(b, 344)).difference(asfalto)
        assert jardin.geom_type == "Polygon" and jardin.buffer(.001).covers(
            LineString([metros((a+b)/2, z) for z in (270, 344)])), ("Isla incompleta en K", a, b)
    transversal = LineString([metros(centros[0], 352), metros(centros[-1], 352)])
    interior = unary_union([Point(metros(600, 216.2)), Point(metros(823, 222.4)),
                            Point(metros(1136, 248)), *pasillos, transversal])
    exterior = MultiPoint([metros(x, z) for x, z in
                           [(580, 216.2), (700, 160), (1000, 185), (1180, 239), (1297, 240)]])
    paso = LineString([metros(580, 216.2), metros(600, 216.2)])

    def componente(libre, x, z):
        partes = [libre] if libre.geom_type == "Polygon" else libre.geoms
        punto = Point(metros(x, z))
        return next((p for p in partes if p.covers(punto)), Polygon())

    # Erosión del firme para el centro de un gálibo circular. Se prueba
    # anchura disponible, no radios de giro. Si no pasa una moto de 60 cm
    # con el lote vacío, tampoco pasa un auto. Al abrir exigimos 1,88 m
    # libres incluso con los vehículos estacionados por el visor.
    cerrado = asfalto.difference(barreras).buffer(-.30)
    dentro = componente(cerrado, 823, 222.4)
    fuera = componente(cerrado, 580, 216.2)
    assert dentro.covers(interior), "Administrativos desconectado entre E, H y K"
    assert fuera.covers(exterior), "Falta continuidad exterior de E a la barda o a W"
    assert dentro.disjoint(fuera), "Con las plumas cerradas hay un acceso alternativo de 60 cm"
    disponible = asfalto.difference(ocupacion)
    for eje in pasillos:
        assert disponible.covers(eje.buffer(2.30, cap_style=2)), ("Pasillo de K menor de 4,60 m", croquis(eje))
    abierto = disponible.buffer(-.94)
    entrada = componente(abierto, 823, 222.4)
    assert entrada.covers(paso), "Falta el paso de 1,88 m por las plumas de E abiertas"
    assert entrada.covers(interior) and entrada.covers(exterior), "Falta acceso de E a H, K o la vía exterior"


def comprobar():
    via, eje = corredor()
    # La sección de ocho píxeles de croquis sigue las bocas de las dos
    # filas de W. El pasillo se desplaza junto a los anexos y la rampa.
    centro_w = LineString([metros(x, z) for x, z in [(1180, 239), (1206.5, 239), (1215.5, 241.8),
                           (1228.2, 244), (1260, 244), (1274, 239), (1296, 239)]])
    maniobra = centro_w.buffer(4*S, cap_style=2)
    recorrido = via.union(maniobra)
    assert recorrido.geom_type == "Polygon"
    # El extractor compara el orden, la geometría y los vehículos de ambos
    # GLB. Ejecuta el mismo generador de autos que usan la web y el iPhone.
    modelo = json.loads(subprocess.check_output(["node", HERE / "modelo.mjs"], cwd=CAMPUS.parent))
    piezas = [(m, Polygon(m["puntos"])) for m in modelo["piezas"] + modelo["vehiculos"]]

    def grupo(*nombres):
        return unary_union([p for m, p in piezas if m["nombre"].startswith(nombres)])

    # Tolerancia de 1 mm para las juntas del asfalto exportado en Float32.
    firme = unary_union([p for m, p in piezas if m["nombre"].startswith(("Asfalto", "Carril_"))
                         and abs(m["min"] - .306) < .001 and abs(m["max"] - .306) < .001])
    hueco = recorrido.difference(firme.buffer(.001))
    assert hueco.is_empty, ("Falta asfalto", croquis(hueco), hueco.area)
    obstaculos = ("Guarnicion_", "Cajón", "Linea_cabecera_bateria", "Tope_cajon", "Camellon_", "Plinto_caseta_",
                  "Poste_luz_", "Base_luminaria_", "Base_pluma_", "Pluma_vehicular_",
                  "Árbol_tronco", "Palmera_tronco", "Troncos_observados", "Autos_", "Especiales_",
                  "Cesped_barda_D", "Borde_jardin_barda_D")
    interior = recorrido.buffer(-.001)
    for m, p in piezas:
        if m["nombre"].startswith(obstaculos):
            assert not interior.intersects(p), ("Ocupación de calzada", m["nombre"], croquis(p))
    # Comprobar también la tangencia al borde exterior tras el quiebre de HP.
    frente_h = via.intersection(box(*metros(740, 150), *metros(965, 190)))
    margen_h = frente_h.distance(grupo("Árbol_tronco", "Palmera_tronco", "Troncos_observados"))
    assert margen_h > 0, "Un tronco toca el colector de H o HP"
    # No contar como borde los encuentros entre mallas con origen distinto.
    paso_w = 2*min(centro_w.distance(grupo(*obstaculos)),
                   centro_w.distance(firme.buffer(.001).boundary)-.001)
    assert paso_w >= 8*S-.002, ("Paso de W demasiado estrecho", paso_w)
    # Debe haber eje discontinuo tanto junto a W como al otro lado de la
    # guarnición. No se presupone pintura en cruces o pasos peatonales.
    marcas = [p.centroid for m, p in piezas if m["nombre"] == "Linea_carril_vial"
              and eje.distance(p.centroid) < .1]
    for a, b in [(246, 740), (740, 851), (851, 940.5), (940.5, 965),
                 (965, 1138), (1138, 1168), (1168, 1298), (1298, 1460)]:
        assert any(metros(a, 0)[0] < p.x < metros(b, 0)[0] for p in marcas), ("Falta eje", a, b)

    comprobar_acceso_e(firme, piezas, obstaculos)
    # Dos remates en E y tres en W. El resalto se puede cruzar a pie.
    for archivo in ("UAM_Azcapotzalco.glb", "UAM_Azcapotzalco_sin_marca.glb"):
        comprobar_borde_glb(CAMPUS / archivo)
    bordes = [p for m, p in piezas if m["nombre"].startswith(BORDE)]
    assert all(m["min"] <= .307 and .35 < m["max"] < .60
               for m, _ in piezas if m["nombre"].startswith(BORDE))
    # El remate corto de la isleta de E puede ser más ancho que largo.
    paños = [p for p in bordes if p.bounds[2]-p.bounds[0] > 10]
    retornos = [p for p in bordes if p not in paños]
    largo = unary_union(paños)
    assert len(paños) == 7 and largo.geom_type == "Polygon" and not largo.interiors
    # El separador amarillo acompaña a V3 tres píxeles de croquis hacia
    # las baterías. Comprobar también el cambio de pendiente en el GLB.
    borde_h_k = LineString([metros(740, 178), metros(805, 184.19), metros(851, 182.1),
                            metros(940.5, 185.55), metros(965, 192.95), metros(1138, 207),
                            metros(1168, 218.75)])
    assert largo.buffer(.001).covers(borde_h_k), "La guarnición de H, HP y K no sigue la sección de V3"
    izq, der = largo.bounds[0], largo.bounds[2]
    assert der - izq > 570 * S
    assert sum(abs(p.centroid.x - izq) < 3 for p in retornos) == 2
    remates_w = [p for p in retornos if abs(p.centroid.x - der) < 3]
    assert len(remates_w) == 3
    assert sum(p.distance(largo) < .01 for p in retornos) == 3
    cierre = unary_union(remates_w)
    trazado = LineString([metros(1174.35, 217.82), metros(1168, 218.75),
                          metros(1168, 267), metros(1173.46, 267)])
    assert cierre.geom_type == "Polygon" and cierre.buffer(.001).covers(trazado), "Remate abierto en W"
    assert cierre.intersects(grupo("Guarnicion_estacionamiento")), "Falta unión al bordillo en W"
    assert cierre.intersects(grupo("Linea_amarilla_W")), "Falta unión a la pintura en W"
    borde = unary_union(bordes)
    plumas = grupo("Pluma_vehicular_Egresados")
    assert not plumas.is_empty and not borde.intersects(plumas)
    autos = grupo("Autos_carroceria", "Especiales_carroceria")
    assert not autos.is_empty and not autos.intersects(borde)
    red = json.loads((CAMPUS / "rutas.json").read_text(encoding="utf-8"))
    nodos = {n["id"]: (n["x"], n["z"]) for n in red["nodos"]}
    conexiones = {frozenset((a["de"], a["a"])) for a in red["aristas"]}
    for a, b in [("n31", "n32"), ("n48", "n49")]:
        paso = LineString([nodos[a], nodos[b]])
        assert frozenset((a, b)) in conexiones and paso.crosses(borde), (a, b)
        assert paso.disjoint(autos), ("Auto sobre paso peatonal", a, b)
    # La vía y los paños pueden compartir una sola superficie de asfalto.
    # El estacionamiento útil de W excluye la franja de circulación.
    paño = unary_union([p for m, p in piezas if m["lado"] == "parking_7"
                       and m["nombre"] == "Asfalto"]).difference(via)
    assert not paño.is_empty and box(*metros(1160, 200), *metros(1308, 260)).covers(paño)
    fachada = grupo("W_volumen_bajo", "W_rampa_servicio", "W_muro_ala", "W_cuerpo_concreto")
    assert not fachada.is_empty and grupo("W_rampa_servicio").area > 5
    assert paño.disjoint(fachada) and paño.disjoint(grupo("Troncos_observados"))
    assert paño.disjoint(box(*metros(1210.01, 249.01), *metros(1273.99, 259)))
    # Amarillo paralelo al tramo de calzada. A diferencia de la guarnición
    # de administrativos, esta pieza es pintura que se cruza a nivel.
    linea = grupo("Linea_amarilla_W")
    assert linea.geom_type == "Polygon" and paño.covers(linea)
    assert all(.305 < m["min"] < m["max"] <= .33 for m, _ in piezas if m["nombre"] == "Linea_amarilla_W")
    assert linea.disjoint(unary_union([grupo("Cajón", "Tope_cajon", "Linea_cabecera_bateria"), autos]))
    borde_w = LineString([metros(1168, 215.75), metros(1298, 228)])
    assert linea.bounds[2]-linea.bounds[0] > 50 and .40 < linea.distance(borde_w) < .46
    assert borde_w.buffer(.9).covers(linea)
    assert LineString([nodos["n48"], nodos["n49"]]).crosses(linea)
    topes = [p for m, p in piezas if m["lado"] == "parking_7" and m["nombre"] == "Tope_cajon"]
    assert topes and all(paño.buffer(.001).covers(p) for p in topes)
    estacionados = sum(paño.covers(p) for m, p in piezas if m["nombre"] == "Autos_carroceria")
    assert 0 < estacionados <= len(topes)
    print("Ambos GLB · Calzada, ramal R–W y enlace al colector de Puerta 2 comprobados")
    print("H y HP · Distancia mínima entre el colector y los troncos (m)", round(margen_h, 3))
    print("Administrativos · Sin paso de 0,60 m al cerrar las plumas de E · Paso de 1,88 m al abrir")
    print("K · Cinco pasillos de 4,60 m conectados al acceso de E")
    print("Separación mínima auto–guarnición (m)", round(autos.distance(borde), 3))
    print("W · Área pavimentada (m²)", round(paño.area, 1), "· Topes de maqueta", len(topes),
          "· Autos simulados", estacionados)
    print("Ancho libre de una franja continua entre W y el ramal de R (m)", round(paso_w, 2))


if __name__ == "__main__":
    comprobar()
