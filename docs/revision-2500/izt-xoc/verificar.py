"""Contrasta las áreas de las 1 000 celdas y las piezas del visor y ambos GLB."""
import csv
import json
import sys
from collections import Counter
from pathlib import Path

import numpy as np
from shapely.geometry import LineString, Polygon, box
from shapely.ops import unary_union

BASE = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE.parent))
from malla import carpeta, leer, malla, marco, proyeccion
from modelo import Indice, anterior, local_matrix


def rayas_glb(datos):
    """En estas dos unidades cada raya es un cubo de lado 1 con su transformación."""
    g = json.loads(datos[20:20+int.from_bytes(datos[12:16], 'little')])
    rayas = []

    def visita(i, padre):
        nodo = g['nodes'][i]
        matriz = padre @ local_matrix(nodo)
        if nodo.get('name') == 'Cajón':
            for p in g['meshes'][nodo['mesh']]['primitives']:
                pos = g['accessors'][p['attributes']['POSITION']]
                assert pos['min'] == [-.5]*3 and pos['max'] == [.5]*3
            rayas.append(matriz.T.ravel())
        for hijo in nodo.get('children', []):
            visita(hijo, matriz)

    for i in g['scenes'][g.get('scene', 0)]['nodes']:
        visita(i, np.eye(4))
    return rayas


def planta(m):
    return Polygon([(m[12]+x*m[0]+z*m[8], m[14]+x*m[2]+z*m[10])
                    for x, z in [(-.5,-.5), (-.5,.5), (.5,.5), (.5,-.5)]])


def comparar(cod, medicion):
    d = carpeta(cod)
    data, red = leer(d/'campus_editado.json'), leer(d/'rutas.json')
    for archivo in ['campus_editado.json', 'georreferencia.json', 'rutas.json']:
        assert leer(d/archivo) == json.loads(anterior(d/archivo))
    sitio, celdas = malla(cod)
    plano, _ = proyeccion(data)
    indice = Indice(celdas)
    m = marco(data)
    esc = m['pxPorMetro']
    assert data['metersPerPixel'] == 1 and not data.get('elementEdits')
    areas = [sitio.intersection(box(*r)) for r in celdas.values()]
    filas = [{'zona': k} for k in celdas]

    def rect(r):
        return box(r[0]-895, r[1]-390, r[2]-895, r[3]-390)

    def superficie(nombre, geom):
        # Se recorta a la parte de predio que cae en cada rectángulo.
        huella = unary_union([Polygon([plano(x,z) for x,z in p.exterior.coords]) for p in geom])
        valores = [a.intersection(huella).area / esc**2 for a in areas]
        assert abs(sum(valores) - sitio.intersection(huella).area / esc**2) < .001
        for fila, val in zip(filas, valores):
            fila[nombre] = round(val, 3)
        print(cod, nombre, round(sum(valores), 2), 'm² en', sum(v > .01 for v in valores), 'zonas')

    def contar(nombre, piezas):
        ids = indice.puntos([plano(p.centroid.x, p.centroid.y) for p in piezas])
        cantidades = Counter(ids)
        for i, fila in enumerate(filas):
            fila[nombre] = cantidades[i]
        print(cod, nombre, len(piezas), 'en', len(cantidades), 'zonas')

    suelos = medicion['suelos']
    huellas = [Polygon([(x-895+b.get('offsetX', 0), z-390+b.get('offsetZ', 0)) for x,z in p])
               for b in data['buildings'] for p in b['polygons']]
    contexto = [Polygon(s['puntos']) for s in suelos if s['tipo'] == 'huella']
    observados = [Polygon(s['puntos']) for s in suelos if s['tipo'] == 'estacionamiento']
    editables = list(map(rect, data['parking']))
    nodos = {n['id']: (n['x'], n['z']) for n in red['nodos']}
    ejes = [LineString([nodos[a['de']], nodos[a['a']]]) for a in red['aristas']]
    superficie('observado_m2', observados)
    superficie('editable_m2', editables)
    superficie('contexto_m2', contexto)
    obstaculos = {'edificio': unary_union(huellas), 'volumen': unary_union(contexto),
                  'andador': unary_union(list(map(rect, data['paths']))), 'eje': unary_union(ejes)}
    for tipo in ['autos', 'rayas']:
        antes, despues = (medicion[k][tipo] for k in ['antes', 'despues'])
        if tipo == 'rayas':
            for sufijo in ['', '_sin_marca']:
                archivo = d / data['unit']['glb'].replace('.glb', sufijo+'.glb')
                for raw, esperado in [(anterior(archivo), antes), (archivo.read_bytes(), despues)]:
                    np.testing.assert_allclose(rayas_glb(raw), esperado, atol=1e-6, rtol=0)
        originales = list(map(planta, antes))
        causas = [[k for k, geom in obstaculos.items() if geom.intersects(p)] for p in originales]
        # Misma matriz para cada pieza que quedó libre. Se exige el mismo orden.
        assert despues == [v for v, conflictos in zip(antes, causas) if not conflictos]
        contar(tipo+'_antes', originales)
        contar(tipo+'_despues', list(map(planta, despues)))
        for motivo in obstaculos:
            contar(tipo+'_'+motivo, [p for p, c in zip(originales, causas) if motivo in c])
        print('Combinaciones', Counter(tuple(c) for c in causas))
    return filas


if __name__ == '__main__':
    mediciones = leer(Path(sys.argv[1]))
    for codigo in ['IZT', 'XOC']:
        filas = comparar(codigo, mediciones[codigo])
        assert len(filas) == 500
        destino = BASE / (codigo.lower()+'.csv')
        if '--csv' in sys.argv:
            with destino.open('w', encoding='utf8', newline='') as f:
                w = csv.DictWriter(f, fieldnames=filas[0], lineterminator='\n')
                w.writeheader()
                w.writerows(filas)
        else:
            with destino.open(encoding='utf8') as f:
                assert list(csv.DictReader(f)) == [{k: str(v) for k,v in fila.items()} for fila in filas]
