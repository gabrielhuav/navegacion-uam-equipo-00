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
from shapely.geometry import LineString, Polygon, box
from shapely.ops import unary_union as unir

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from malla import ROOT, leer, malla, proyeccion

campus = ROOT / "campus"
modelo = json.loads(subprocess.check_output(["node", HERE / "modelo.mjs"], cwd=ROOT))
px, _ = proyeccion(leer(campus / "campus_editado.json"))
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


def comprobar_cordon_d(piezas, isletas):
    """La fila del andador sigue el eje X. Las otras baterías son oblicuas."""
    limite = max(p.bounds[3] for p in isletas)
    lote = unir([p for n, p in piezas if n == "Asfalto"])
    topes = [p for n, p in piezas if n == "Tope_cajon"]
    fila = sorted((p for p in topes if p.centroid.y > limite), key=lambda p: p.centroid.x)
    coches = [p for p in autos if p.centroid.y > limite and lote.covers(p.centroid)]
    assert len(fila) == 35 and coches, "Falta la fila de cordón frente a D o sus autos"
    assert len(topes) - len(fila) == 148, "Cambió el número de topes de las baterías oblicuas"
    # El vuelo del coche puede variar en X. Los centros deben compartir
    # una misma alineación en Z y el lado largo de cada auto ser paralelo a X.
    eje = fila[0].centroid.y
    for p in fila + coches:
        assert abs(p.centroid.y - eje) < .001, ("Fuera de la alineación en D", zona(p))
        assert p.envelope.area - p.area < .001, ("Giro inesperado en D", zona(p))
    # Dos cajones contiguos comparten una marca de extremo. Las medidas
    # de 6,10 × 2,55 m se toman de eje a eje de los trazos exportados.
    extremos = sorted((p.centroid.x for n, p in piezas if n == "Linea_cabecera_bateria"
                       and p.centroid.y > limite))
    rayas = sorted((p for n, p in piezas if n == "Cajón" and p.centroid.y > limite),
                   key=lambda p: p.centroid.x)
    assert len(rayas) == len(fila) == len(extremos) - 1
    assert np.allclose(np.diff(extremos), 6.1, atol=.001)
    for i, p in enumerate(fila):
        x, z, u, v = p.bounds
        assert abs(u-x-.23) < .001 and abs(v-z-1.4) < .001
        raya = rayas[i].centroid
        assert abs(raya.x - (extremos[i] + extremos[i+1]) / 2) < .001
        assert abs(2 * (raya.y - eje) - 2.55) < .001
        assert extremos[i] < x < u < extremos[i+1]
    usados = set()
    for p in coches:
        x, z, u, v = p.bounds
        assert u - x > v - z, ("Auto perpendicular al andador de D", zona(p))
        i = np.searchsorted(extremos, x) - 1
        assert 0 <= i < len(fila) and i not in usados and u < extremos[i+1]
        usados.add(i)
    print("Cordón en D", len(fila), "topes y", len(coches), "autos paralelos al andador")


def comprobar_pasillos_d():
    """Busca una misma franja recta en toda la longitud común de cada par de isletas."""
    piezas = por_lote["parking_1"]
    isletas = sorted((p for n, p in piezas if n == "Camellon_estacionamiento"),
                     key=lambda p: p.centroid.x)
    assert len(isletas) >= 2
    comprobar_cordon_d(piezas, isletas)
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
    cordon = verificar_cambio("d9db794", "Fila en cordón junto a D",
                              [(208, 150, 638, 160)], (plano, marcado), bajo_marca=True)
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
w = asfaltos["parking_7"]
frente = max(p.bounds[3] for p in autos if w.covers(p.centroid))
paso_w = w.bounds[3] - frente
assert paso_w > 0 and w.buffer(.001).covers(box(w.bounds[0], frente, w.bounds[2], w.bounds[3]))
print("Paso frente a W en metros con los autos del visor", round(paso_w, 2))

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
        ("03   Caseta de Egresados", (542, 90, 790, 211)),
        ("04   Puerta 5 y autobuses UAM", (29, 439, 329, 561)),
        ("05   parking_4 sin cajones", (315, 451, 568, 569)),
        ("06   Franjas frente a K", (814, 109, 1008, 270)),
    ]
    estilos = [
        (firme, "#405463"), (borde, "#97a9b0"), (administrativos, "#ffdc35"),
        (grupo("Camellon_estacionamiento"), "#97b487"),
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
