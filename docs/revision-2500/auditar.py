"""Revisión reproducible de 500 zonas por unidad, sin alterar la cartografía."""
import argparse
import ast
import csv
import io
import json
import re
import subprocess
from collections import defaultdict
from pathlib import Path

from shapely import STRtree, set_precision
from shapely.geometry import LineString, Polygon, box, mapping
from shapely.ops import unary_union

from malla import ROOT, SEDES, carpeta, leer, malla, marco, proyeccion
from contraste import contraste
from modelo import BASE, Indice, anterior, comparar_planos, huella, revisar_glb

DESTINO = Path(__file__).resolve().parent


def huellas_edificios(data):
    px, croquis = proyeccion(data)
    edificios = defaultdict(list)
    if "unit" in data:
        for b in data["buildings"]:
            for poligono in b["polygons"]:
                puntos = [croquis(p, b.get("offsetX", 0), b.get("offsetZ", 0)) for p in poligono]
                edificios[b["id"]].append(Polygon(puntos).buffer(0))
    else:
        # Conserva los pasos abiertos que usa el grafo de Azcapotzalco.
        js = """import {obstacles} from './campus/route-space.js'
        import {readFileSync} from 'node:fs'
        console.log(JSON.stringify(obstacles(JSON.parse(readFileSync('campus/campus_editado.json')))))"""
        for b in json.loads(subprocess.check_output(["node", "--input-type=module", "-e", js], cwd=ROOT)):
            edificios[b["id"]].append(Polygon([px(v["x"], v["z"]) for v in b["poly"]]).buffer(0))
    return {k: unary_union(v) for k, v in edificios.items()}


def referencias(codigo):
    archivo = ROOT / "docs/auditoria-500-zonas/zonas.csv"
    with archivo.open(encoding="utf-8-sig", newline="") as f:
        return [(*json.loads(r["punto"]), r["nombre"]) for r in csv.DictReader(f)
                if r["sede"] == codigo and r["punto"]]


def contornos(poligono):
    geo = mapping(poligono.simplify(.05, preserve_topology=True))
    piezas = geo["coordinates"] if geo["type"] == "MultiPolygon" else [geo["coordinates"]]
    return [[[[round(x, 2), round(y, 2)] for x, y in anillo] for anillo in pieza] for pieza in piezas]


def vialidad_azc(data, calzada, firme, rects, reservas):
    """Separa las mallas de calzada y la parte de los paños que sirve de carril."""
    # El generador de AZC dibuja primero los paños. Si un carril cae sobre ellos
    # no duplica el pavimento. Recorta únicamente Asfalto del GLB con los mismos
    # polígonos de circulación de app.js, sin extrapolar a partir de las rayas.
    fuente = (carpeta("AZC") / "app.js").read_text(encoding="utf-8")

    def literal(nombre):
        patron = rf"\bconst\s+{nombre}\s*=\s*(\[[\d.,\s\[\]]+\])\s*;"
        dato = re.search(patron, fuente)
        if not dato:
            raise ValueError(f"Revisar el trazado de {nombre} en campus/app.js")
        return ast.literal_eval(dato.group(1))

    _, croquis = proyeccion(data)
    ppm = marco(data)["pxPorMetro"]
    franjas = [box(*croquis(r[:2]), *croquis(r[2:]))
               for r in data["driveAisles"] + literal("parkingRoadRects")]
    for nombre in ("llegadaVehicularV1", "llegadaVehicularV2"):
        franjas.extend(Polygon([croquis(p) for p in tramo]) for tramo in literal(nombre))
    secciones = literal("seccionesV3")
    for (x, a, b), (u, c, d) in zip(secciones, secciones[1:]):
        franjas.append(Polygon([croquis(p) for p in ((x,a),(u,c),(u,d),(x,b))]))
    compartido = firme.intersection(unary_union(franjas)).difference(calzada)
    # No contar como carril las bases de casetas, bordillos ni la isleta de V3.
    compartido = compartido.difference(reservas)
    total = calzada.difference(reservas).union(compartido)
    assert calzada.area > 0 and compartido.area > 0 and total.is_valid
    areas, en_pano = {}, {}
    for codigo, limites in rects.items():
        celda = box(*limites)
        areas[codigo] = celda.intersection(total).area / ppm**2
        en_pano[codigo] = round(celda.intersection(compartido).area / ppm**2, 2)
    assert abs(sum(areas.values()) - total.area / ppm**2) < 1e-5
    # El redondeo del dibujo une las costuras de precisión simple del GLB.
    # Las mediciones de arriba conservan la geometría original.
    return dict(contornos=contornos(set_precision(total, .001)),
                m2={k: round(v, 2) for k, v in areas.items()}, en_pano_m2=en_pano)


def agregar_controles(codigo, zonas):
    """Incorpora controles específicos del visor y las comprobaciones de campo pendientes."""
    archivo = {"AZC": "azc/estacionamientos.csv",
               "CUA": "cua-ler/control.csv", "LER": "cua-ler/control.csv",
               "IZT": "izt-xoc/izt.csv", "XOC": "izt-xoc/xoc.csv"}[codigo]
    with (DESTINO / archivo).open(encoding="utf-8-sig", newline="") as f:
        filas = [r for r in csv.DictReader(f) if r["zona"].startswith(codigo + "-")]
    assert [r["zona"] for r in filas] == [z["id"] for z in zonas]
    for z, r in zip(zonas, filas):
        avisos = []
        autos = 0
        if codigo == "AZC":
            if "parking_4" in z["superficies"]:
                avisos.append("Verificar filas y paso junto a Puerta 5")
            if int(r["topes_con_fuste"]):
                avisos.append(f'Topes que coinciden con un tronco en planta: {r["topes_con_fuste"]}')
            if int(r["rayas_cubiertas"]):
                avisos.append(f'Líneas bajo la guarnición: {r["rayas_cubiertas"]}')
        elif codigo in ("CUA", "LER"):
            if int(r["sobre_antes"]):
                avisos.append(f'Troncos en áreas de paso o deportivas antes del ajuste: {r["sobre_antes"]}')
            if int(r["cerca_antes"]):
                avisos.append(f'Troncos a menos de 0.5 m del eje antes del ajuste: {r["cerca_antes"]}')
            largo = float(r["bloque_m_antes"])
            if largo > .001:
                avisos.append(f'Paso antes obstruido por volumen macizo: {largo:.2f} m de modelo')
        else:
            autos = int(r["autos_antes"]) - int(r["autos_despues"])
            rayas = int(r["rayas_antes"]) - int(r["rayas_despues"])
            assert autos >= 0 and rayas >= 0
            if autos:
                avisos.append(f'Autos decorativos retirados del visor: {autos}')
            if rayas:
                avisos.append(f'Líneas de cajón retiradas: {rayas}')
        z["autos_retirados_visor"] = autos if codigo in ("IZT", "XOC") else None
        z["observaciones"] = avisos


def marcas_glb(archivo):
    with archivo.open("rb") as f:
        encabezado = f.read(20)
        gltf = json.loads(f.read(int.from_bytes(encabezado[12:16], "little")))
    return [n["name"] for n in gltf["nodes"] if "copyright" in n.get("name", "").lower()]


def auditar(codigo, nombre):
    ruta = carpeta(codigo)
    data = leer(ruta / "campus_editado.json")
    geo = leer(ruta / "georreferencia.json")
    red = leer(ruta / "rutas.json")
    if codigo == "AZC":
        from azc.verificar_edificios import verificar_datos
        verificar_datos()
    else:
        for f in ("georreferencia.json", "rutas.json", "campus_editado.json"):
            assert leer(ruta / f) == json.loads(anterior(ruta / f)), (codigo, f)
    px, _ = proyeccion(data)
    ppm = marco(data)["pxPorMetro"]
    sitio, rects = malla(codigo)
    ids = Indice(rects)
    celdas = [box(*r) for r in rects.values()]
    arbol = STRtree(celdas)
    recortes = [c.intersection(sitio) for c in celdas]
    assert max(abs(c.area * 500 / sitio.area - 1) for c in recortes) < .001
    png, opacos, pix, contraste = comparar_planos(ruta / "plano_2d_sin_marca.png", ids)
    web, _, _, _ = comparar_planos(ruta / "plano_2d.png", ids)
    glb, modelo, prev, dif = revisar_glb(ruta / f"UAM_{nombre}_sin_marca.glb", data, ids)
    assert glb["fuera"] == png["alfa"] == web["alfa"] == 0
    assert not marcas_glb(ruta / f"UAM_{nombre}_sin_marca.glb")
    marcas_web = marcas_glb(ruta / f"UAM_{nombre}.glb")
    assert "Marca_copyright_modelo" in marcas_web and data["showCopyright"]
    assert web["actual"] != png["actual"]
    zonas = [dict(id=k, rect=r, foco=[round(v, 3) for v in recortes[i].bounds],
                  predio_m2=round(recortes[i].area / ppm**2, 2), pixeles_con_alfa=int(opacos[i]),
                  cambio_px=int(pix[i]), contraste_px=int(contraste[i]), caras=int(modelo["caras"][i]),
                  caras_base=int(prev[i]), cambio_3d=bool(dif[i]), edificios=[], superficies=[],
                  asfalto_m2=0, observado_m2=0, topes=0, lineas=0, motos=0, nodos=0, tramos=0,
                  ruta_m=0., ruta_sobre_firme_m=0., destinos=[], referencias=[])
             for i, (k, r) in enumerate(rects.items())]
    edificios = huellas_edificios(data)
    superficies = modelo["parking"]
    firme = unary_union([s for k, s in superficies.items() if k != "observado"])
    if codigo == "AZC":
        # Es un volumen de la maqueta sin acceso confirmado en la red.
        # Usar su cubierta exportada evita asignarle la huella del gimnasio R.
        cardio = modelo["cardio"]
        assert cardio.geom_type == "Polygon" and sitio.covers(cardio)
        assert cardio.disjoint(edificios["R"]) and cardio.disjoint(firme)
        edificios["Gimnasio de Cardio"] = cardio
    for objetos, campo in ((edificios, "edificios"), (superficies, "superficies")):
        for k, forma in objetos.items():
            for i in arbol.query(forma, predicate="intersects"):
                if celdas[i].intersection(forma).area > .01 * ppm**2:
                    zonas[i][campo].append(k)
    for c, z in zip(celdas, zonas):
        z["asfalto_m2"] = round(c.intersection(firme).area / ppm**2, 2)
        if "observado" in superficies:
            z["observado_m2"] = round(c.intersection(superficies["observado"]).area / ppm**2, 2)
    tipos = {"Cajón": "lineas", "Cajon_moto": "motos", "Tope_cajon": "topes"}
    marcas = modelo["marcas"]
    for i, p in zip(ids.puntos(marcas), marcas):
        zonas[i][tipos[p[2]]] += 1
    anclas = referencias(codigo)
    for i, p in zip(ids.puntos(anclas), anclas):
        zonas[i]["referencias"].append(p[2])
    puntos = {p["id"]: px(p["x"], p["z"]) for p in red["nodos"]}
    for i in ids.puntos(list(puntos.values())):
        zonas[i]["nodos"] += 1
    destinos = [[*puntos[d["nodo"]], d["nombre"]] for d in red["destinos"]]
    for i, p in zip(ids.puntos(destinos), destinos):
        zonas[i]["destinos"].append(p[2])
    segmentos = []
    for t in red["aristas"]:
        a, b = puntos[t["de"]], puntos[t["a"]]
        segmentos.append([*a, *b])
        tramo = LineString([a, b])
        assert tramo.length > 0
        if codigo == "AZC":
            assert tramo.disjoint(cardio), ("Tramo sobre el gimnasio de Cardio", t)
        total = 0
        for i in arbol.query(tramo, predicate="intersects"):
            parte = tramo.intersection(celdas[i])
            if parte.length < 1e-8:
                continue
            medio = parte.centroid
            if int(ids(medio.x, medio.y)) != i:
                continue
            total += parte.length
            zonas[i]["tramos"] += 1
            zonas[i]["ruta_m"] += t["metros"] * parte.length / tramo.length
            zonas[i]["ruta_sobre_firme_m"] += t["metros"] * parte.intersection(firme).length / tramo.length
        assert abs(total - tramo.length) < 1e-6, (codigo, t, total)
    for z in zonas:
        for k in ("ruta_m", "ruta_sobre_firme_m"):
            z[k] = round(z[k], 3)
    assert sum(z["caras"] for z in zonas) == glb["triangulos"]
    assert sum(len(z["destinos"]) for z in zonas) == len(destinos)
    agregar_controles(codigo, zonas)
    resumen = dict(unidad=nombre, zonas_con_observaciones=sum(bool(z["observaciones"]) for z in zonas),
                   zonas_autos_visor=sum(bool(z["autos_retirados_visor"]) for z in zonas), zonas=len(zonas), ancho=geo["ancho"], alto=geo["alto"],
                   predio_m2_modelo=round(sitio.area/ppm**2, 1), referencias=len(anclas),
                   destinos=len(destinos), tramos=len(segmentos), nodos=len(puntos),
                   longitud_m=round(sum(a["metros"] for a in red["aristas"]), 2),
                   superficies_m2_modelo={k: round(f.area/ppm**2, 2) for k, f in superficies.items()},
                   zonas_con_firme=sum(z["asfalto_m2"] > .01 for z in zonas),
                   zonas_con_ruta=sum(z["tramos"] > 0 for z in zonas),
                   zonas_con_referencia=sum(bool(z["referencias"]) for z in zonas),
                   zonas_con_cambio_2d=sum(z["contraste_px"] > 0 for z in zonas),
                   zonas_con_cambio_2d_o_3d=sum(z["contraste_px"] > 0 or z["cambio_3d"] for z in zonas),
                   png=png, png_web=web, glb=glb)
    print(codigo, len(zonas), "zonas,", len(destinos), "destinos,", len(anclas), "referencias,",
          resumen["zonas_con_cambio_2d_o_3d"], "con diferencias")
    atlas = dict(nombre=nombre, ancho=geo["ancho"], alto=geo["alto"],
                 plano=f"../../{ruta.name}/plano_2d.png", sitio=contornos(sitio),
                 edificios={k: contornos(p) for k, p in edificios.items()},
                 superficies={k: contornos(p) for k, p in superficies.items()},
                 red=segmentos, destinos=destinos, marcas=marcas, zonas=zonas)
    if codigo == "AZC":
        atlas["vialidad"] = vialidad_azc(data, modelo["vialidad"], firme, rects, modelo["reservas_viales"])
        assert not modelo["borde_admin"].is_empty
        atlas["vialidad"]["guarnicion"] = contornos(modelo["borde_admin"])
    return resumen, atlas


def tabla(zonas):
    resultado = io.StringIO()
    escritor = csv.DictWriter(resultado, fieldnames=zonas[0].keys(), lineterminator="\n")
    escritor.writeheader()
    for zona in zonas:
        escritor.writerow({k: " | ".join(map(str, v)) if isinstance(v, list) else v for k, v in zona.items()})
    return resultado.getvalue()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--escribir", action="store_true", help="actualizar los resultados de la revisión")
    args = parser.parse_args()
    resumen, atlas = {}, {}
    for k, nombre in SEDES.items():
        resumen[k], atlas[k] = auditar(k, nombre)
    zonas = [z for sede in atlas.values() for z in sede["zonas"]]
    assert len(set(z["id"] for z in zonas)) == 2500
    atlas["AZC"]["maps"], fichas = contraste(leer(carpeta("AZC") / "georreferencia.json"),
                                             malla("AZC")[0], atlas["AZC"]["zonas"])
    salidas = {
        "azc/maps.csv": tabla(fichas),
        "zonas.csv": tabla(zonas),
        "datos.js": "window.REVISION=" + json.dumps(atlas, ensure_ascii=False, separators=(",", ":")) + ";\n",
        "resumen.json": json.dumps(dict(base=BASE, unidades=resumen), ensure_ascii=False, indent=2) + "\n",
    }
    for f, contenido in salidas.items():
        if args.escribir:
            (DESTINO / f).write_text(contenido, encoding="utf-8", newline="\n")
        elif (DESTINO / f).read_text(encoding="utf-8") != contenido:
            raise SystemExit(f"{f} ha cambiado. Revisa las diferencias antes de usar --escribir.")


if __name__ == "__main__":
    main()
