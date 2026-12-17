#!/usr/bin/env python3
"""Referencia aérea de una unidad: datos derivados de Esri World Imagery para la capa de vista.

    python campus/muestreo_aereo.py campus-iztapalapa
    python campus/muestreo_aereo.py campus-iztapalapa --laminas <carpeta fuera del repositorio>

Escribe <unidad>/referencia-aerea.js con el tono de azotea de cada edificio y las manchas de copa
(x, z y radio en decímetros del modelo). Con --laminas guarda además, FUERA del repositorio, pares
«imagen aérea | plano del modelo» por zona con rejilla en metros del modelo, para revisarlos a ojo.

La imagen sólo se consulta: las teselas se guardan en una carpeta temporal (--cache) y nunca en el
repositorio. Equivale a campus/muestreo-aereo.html (Azcapotzalco), pero sin navegador y para las
unidades cuyo plano mide 2 px por metro y cuyos edificios traen `polygons`.
"""
import argparse
import subprocess
import io
import json
import math
import os
import re
import sys
import tempfile
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

Z = 19
T = 256
TESELA = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
FUENTE = 'Esri World Imagery (Esri, Maxar, Earthstar Geographics), z19'
ORIGEN = (895, 390)          # X = px - 895, Z = py - 390 en los cinco visores


def leer_json(ruta):
    return json.loads(Path(ruta).read_text(encoding='utf-8'))


class Unidad:
    def __init__(self, carpeta):
        self.carpeta = Path(carpeta)
        self.datos = leer_json(self.carpeta / 'campus_editado.json')
        self.geo = leer_json(self.carpeta / 'georreferencia.json')
        self.plan = self.datos['unit']['plan']
        self.mpp = self.datos.get('metersPerPixel', 1)
        self.n = 2 ** Z

    def X(self, px):
        return (px - ORIGEN[0]) * self.mpp

    def Zm(self, py):
        return (py - ORIGEN[1]) * self.mpp

    def a_geo(self, x, z):
        """Modelo (x, z) en metros → (lat, lon). x y z pueden ser arreglos."""
        p, g = self.plan, self.geo
        u = (x - p['xMin']) / (p['xMax'] - p['xMin'])
        v = (z - p['zMin']) / (p['zMax'] - p['zMin'])
        ul, ur, ll = g['superiorIzquierda'], g['superiorDerecha'], g['inferiorIzquierda']
        lat = ul[0] + u * (ur[0] - ul[0]) + v * (ll[0] - ul[0])
        lon = ul[1] + u * (ur[1] - ul[1]) + v * (ll[1] - ul[1])
        return lat, lon

    def a_tesela(self, x, z):
        lat, lon = self.a_geo(x, z)
        tx = (lon + 180) / 360 * self.n
        r = np.radians(lat)
        ty = (1 - np.log(np.tan(r) + 1 / np.cos(r)) / math.pi) / 2 * self.n
        return tx, ty

    def norte(self):
        """Vector unitario (x, z) del modelo que apunta al norte geográfico."""
        la0, _ = self.a_geo(0.0, 0.0)
        lax, _ = self.a_geo(1.0, 0.0)
        laz, _ = self.a_geo(0.0, 1.0)
        v = np.array([lax - la0, laz - la0])
        return v / np.linalg.norm(v)

    def poligonos(self, b):
        ox, oz = b.get('offsetX', 0), b.get('offsetZ', 0)
        if b.get('polygons'):
            return [[(self.X(p[0]) + ox, self.Zm(p[1]) + oz) for p in poly] for poly in b['polygons']]
        return [[(self.X(r[0]) + ox, self.Zm(r[1]) + oz), (self.X(r[2]) + ox, self.Zm(r[1]) + oz),
                 (self.X(r[2]) + ox, self.Zm(r[3]) + oz), (self.X(r[0]) + ox, self.Zm(r[3]) + oz)] for r in b.get('rects', [])]

    def predio(self):
        return [(self.X(p[0]), self.Zm(p[1])) for p in self.datos['site']]


def bajar(cache, x, y):
    destino = cache / f'{Z}_{x}_{y}.jpg'
    if not destino.exists() or destino.stat().st_size < 400:
        pedido = urllib.request.Request(TESELA.format(z=Z, x=x, y=y), headers={'User-Agent': 'muestreo-aereo/1.0'})
        with urllib.request.urlopen(pedido, timeout=40) as r:
            destino.write_bytes(r.read())
    return destino


def mosaico(u, cache):
    """Imagen aérea remuestreada al marco del plano del modelo. Devuelve (arreglo RGB, px por metro)."""
    p = u.plan
    esquinas = [u.a_tesela(np.float64(x), np.float64(z)) for x in (p['xMin'], p['xMax']) for z in (p['zMin'], p['zMax'])]
    x0 = int(min(e[0] for e in esquinas)) - 1
    x1 = int(max(e[0] for e in esquinas)) + 1
    y0 = int(min(e[1] for e in esquinas)) - 1
    y1 = int(max(e[1] for e in esquinas)) + 1
    cache.mkdir(parents=True, exist_ok=True)
    pares = [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]
    with ThreadPoolExecutor(8) as hilos:
        rutas = list(hilos.map(lambda q: bajar(cache, *q), pares))
    lienzo = np.zeros(((y1 - y0 + 1) * T, (x1 - x0 + 1) * T, 3), np.uint8)
    for (x, y), ruta in zip(pares, rutas):
        lienzo[(y - y0) * T:(y - y0 + 1) * T, (x - x0) * T:(x - x0 + 1) * T] = np.asarray(Image.open(ruta).convert('RGB'))
    E = 4                                                   # px por metro del remuestreo (la tesela z19 da ~3.5)
    ancho, fondo = int((p['xMax'] - p['xMin']) * E), int((p['zMax'] - p['zMin']) * E)
    xs = p['xMin'] + (np.arange(ancho) + .5) / E
    zs = p['zMin'] + (np.arange(fondo) + .5) / E
    gx, gz = np.meshgrid(xs, zs)
    tx, ty = u.a_tesela(gx, gz)
    fx, fy = (tx - x0) * T - .5, (ty - y0) * T - .5
    ix, iy = np.clip(np.floor(fx).astype(int), 0, lienzo.shape[1] - 2), np.clip(np.floor(fy).astype(int), 0, lienzo.shape[0] - 2)
    ax, ay = (fx - ix)[..., None], (fy - iy)[..., None]
    L = lienzo.astype(np.float32)
    salida = (L[iy, ix] * (1 - ax) * (1 - ay) + L[iy, ix + 1] * ax * (1 - ay) + L[iy + 1, ix] * (1 - ax) * ay + L[iy + 1, ix + 1] * ax * ay)
    return np.clip(salida + .5, 0, 255).astype(np.uint8), E, len(pares)


def mascara(poligonos, plan, E, tam):
    im = Image.new('L', tam, 0)
    d = ImageDraw.Draw(im)
    for poly in poligonos:
        d.polygon([((x - plan['xMin']) * E, (z - plan['zMin']) * E) for x, z in poly], fill=255)
    return np.asarray(im) > 0


def encoger(poly, f=.82):
    cx, cz = sum(p[0] for p in poly) / len(poly), sum(p[1] for p in poly) / len(poly)
    return [(cx + (x - cx) * f, cz + (z - cz) * f) for x, z in poly]


def azoteas(u, aerea, E):
    tam = (aerea.shape[1], aerea.shape[0])
    salida, dudosas = {}, []
    for b in u.datos['buildings']:
        m = mascara([encoger(p) for p in u.poligonos(b)], u.plan, E, tam)
        if m.sum() < 12:
            continue
        px = aerea[m].astype(np.float32)
        r, g, bl = np.median(px, axis=0)
        lum, exg = (r + g + bl) / 3, (2 * g - r - bl) / max(1, r + g + bl)
        rugosa = float(np.std(px.mean(axis=1)))            # las copas tienen mucha textura; una azotea pintada de verde, poca
        if lum < 48 or (exg > .06 and rugosa > 22):         # sombra o copas encima: se deja el tono del modelo
            dudosas.append(b['id'])
            continue
        salida[b['id']] = '#%02x%02x%02x' % (int(r), int(g), int(bl))
    return salida, dudosas


def arbolado(u, aerea, E, exg_min=.045, lum_max=105, lum_min=28):
    """Misma regla que muestreo-aereo.html: celdas de 2 m con verde oscuro; árboles en rejilla triangular de ~5 m."""
    p = u.plan
    tam = (aerea.shape[1], aerea.shape[0])
    dentro = mascara([u.predio()], p, E, tam)
    edif = mascara([q for b in u.datos['buildings'] for q in u.poligonos(b)], p, E, tam)
    f = aerea.astype(np.float32)
    paso = 2
    k = paso * E
    alto, ancho = (f.shape[0] // k) * k, (f.shape[1] // k) * k
    bloques = f[:alto, :ancho].reshape(alto // k, k, ancho // k, k, 3).mean(axis=(1, 3))
    lum = bloques.mean(axis=2)
    exg = (2 * bloques[..., 1] - bloques[..., 0] - bloques[..., 2]) / np.maximum(1, bloques.sum(axis=2))
    libre = (dentro & ~edif)[:alto, :ancho].reshape(alto // k, k, ancho // k, k).mean(axis=(1, 3)) > .6
    copa = (exg > exg_min) & (lum < lum_max) & (lum > lum_min) & libre
    semilla = 1151055

    def azar():
        nonlocal semilla
        semilla = (semilla * 1664525 + 1013904223) & 0xFFFFFFFF
        return semilla / 4294967296

    puntos, fila = [], 0
    z = p['zMin'] + 2
    while z <= p['zMax'] - 2:
        x = p['xMin'] + 2 + (2.65 if fila % 2 else 0)
        while x <= p['xMax'] - 2:
            px, pz = x + (azar() - .5) * 2.6, z + (azar() - .5) * 2.6
            r3 = azar()
            i, j = int((px - p['xMin']) / paso), int((pz - p['zMin']) / paso)
            if 2 <= i < copa.shape[1] - 2 and 2 <= j < copa.shape[0] - 2 and copa[j, i]:
                frac = copa[j - 2:j + 3, i - 2:i + 3].mean()
                if frac > .5:
                    puntos.append((round(px * 10), round(pz * 10), round((2.6 + frac * 2.6 + r3 * 1.2) * 10)))
            x += 5.3
        z += 4.6
        fila += 1
    return puntos, int(copa.sum())


def suelos_observados(u):
    """SUELOS de los referencia-zona-N.js, en el mismo orden en que referencia-aerea.js los junta. Necesita node."""
    zonas = sorted(str(f) for f in u.carpeta.glob('referencia-zona-*.js'))
    if not zonas:
        return []
    guion = ("import {pathToFileURL} from 'node:url';const s=[];"
             "for(const f of process.argv.slice(1))s.push(...((await import(pathToFileURL(f).href)).SUELOS||[]));"
             "console.log(JSON.stringify(s));")
    try:
        r = subprocess.run(['node', '--input-type=module', '-e', guion, '--', *zonas], capture_output=True, text=True, encoding='utf-8', check=True)
        return json.loads(r.stdout)
    except (OSError, subprocess.CalledProcessError, ValueError) as e:
        print('aviso: no se pudieron leer los suelos observados (%s); las huellas quedan sin tono' % type(e).__name__, file=sys.stderr)
        return []


def tonos_huella(u, aerea, E):
    """Un tono de cubierta por cada SUELO de tipo «huella» (construcción visible que el modelo no tiene), en su orden."""
    tam = (aerea.shape[1], aerea.shape[0])
    salida = []
    for s in suelos_observados(u):
        if s.get('tipo') != 'huella':
            continue
        m = mascara([encoger([tuple(q) for q in s['puntos']], .85)], u.plan, E, tam)
        if m.sum() < 8:
            salida.append(None)
            continue
        r, g, bl = np.median(aerea[m].astype(np.float32), axis=0)
        salida.append(None if (r + g + bl) / 3 < 48 else '#%02x%02x%02x' % (int(r), int(g), int(bl)))
    return salida


def escribir(u, tonos, dudosas, puntos, celdas, fecha, huellas=()):
    plano = ',\n  '.join(','.join(str(v) for p in puntos[i:i + 40] for v in p) for i in range(0, len(puntos), 40))
    zonas = sorted(f.stem for f in u.carpeta.glob('referencia-zona-*.js'))
    importes = ''.join(f"import * as Z{i + 1} from '{z}';\n" for i, z in enumerate(zonas))
    def junta(nombre):
        return '[' + ', '.join(f'...Z{i + 1}.{nombre}' for i in range(len(zonas))) + ']'
    texto = f"""// referencia-aerea.js · Datos derivados de la imagen aérea para la capa de vista de {u.datos['unit']['name']}.
// Generado con `python campus/muestreo_aereo.py {u.carpeta.name}`. Sólo son observaciones resumidas (un tono por azotea y manchas
// de copa); la imagen no se guarda ni se redistribuye. No es un inventario de árboles: da densidad y distribución.
// Las listas observadas a mano zona por zona viven en referencia-zona-N.js.
{importes}export const FUENTE_AEREA = '{FUENTE}, consulta del {fecha}';
// Edificios sin tono (sombra o copas encima al muestrear): {', '.join(dudosas) or 'ninguno'}.
export const AZOTEAS = {json.dumps(tonos, ensure_ascii=False)};
// {len(puntos)} manchas de copa (x, z, radio) en decímetros del modelo; {celdas} celdas de 2 m clasificadas como copa.
export const ARBOLADO = new Int16Array([
  {plano}
]);
export const HILERAS = {junta('HILERAS')};
export const ARBOLES = {junta('ARBOLES')};
export const CLAROS = {junta('CLAROS')};
export const SETOS = {junta('SETOS')};
export const SUELOS = {junta('SUELOS')};
// Tono de cubierta de cada SUELO de tipo «huella», en el orden en que aparecen en SUELOS (null: en sombra).
export const TONOS_HUELLA = {json.dumps(list(huellas))};
"""
    (u.carpeta / 'referencia-aerea.js').write_text(texto, encoding='utf-8', newline='\n')


def fuente(tam):
    for nombre in ('arialbd.ttf', 'arial.ttf', 'DejaVuSans-Bold.ttf'):
        try:
            return ImageFont.truetype(nombre, tam)
        except OSError:
            pass
    return ImageFont.load_default()


def laminas(u, aerea, E, carpeta, lado=220, traslape=20, puntos=()):
    """Pares «aérea | plano» por zona con rejilla cada 20 m y huellas. Sólo para revisión local."""
    carpeta = Path(carpeta)
    carpeta.mkdir(parents=True, exist_ok=True)
    p = u.plan
    plano = Image.open(u.carpeta / 'plano_2d_sin_marca.png' if (u.carpeta / 'plano_2d_sin_marca.png').exists() else u.carpeta / 'plano_2d.png').convert('RGBA')
    fondo = Image.new('RGBA', plano.size, (236, 238, 232, 255))
    plano = Image.alpha_composite(fondo, plano).convert('RGB').resize((aerea.shape[1], aerea.shape[0]), Image.LANCZOS)
    aer = Image.fromarray(aerea)
    predio = u.predio()
    xs = [q[0] for q in predio]
    zs = [q[1] for q in predio]
    x0, x1, z0, z1 = max(p['xMin'], min(xs) - 15), min(p['xMax'], max(xs) + 15), max(p['zMin'], min(zs) - 15), min(p['zMax'], max(zs) + 15)
    nx, nz = max(1, math.ceil((x1 - x0) / lado)), max(1, math.ceil((z1 - z0) / lado))
    dx, dz = (x1 - x0) / nx, (z1 - z0) / nz
    f1, f2 = fuente(15), fuente(19)
    norte = u.norte()
    indice = []
    K = 4 / E if E != 4 else 1
    for j in range(nz):
        for i in range(nx):
            ax, bx = x0 + i * dx - traslape, x0 + (i + 1) * dx + traslape
            az, bz = z0 + j * dz - traslape, z0 + (j + 1) * dz + traslape
            caja = (int((ax - p['xMin']) * E), int((az - p['zMin']) * E), int((bx - p['xMin']) * E), int((bz - p['zMin']) * E))
            nombre = f'zona_{j + 1}{chr(65 + i)}'
            par = []
            for base, con_puntos in ((aer, False), (plano, False), (aer, True)):
                im = base.crop(caja).copy()
                d = ImageDraw.Draw(im, 'RGBA')
                a_px = lambda x, z: ((x - ax) * E, (z - az) * E)
                gx = math.ceil(ax / 20) * 20
                while gx < bx:
                    d.line([a_px(gx, az), a_px(gx, bz)], fill=(255, 255, 255, 90), width=1)
                    d.text((a_px(gx, az)[0] + 3, 3), f'x{gx:g}', fill=(255, 255, 0, 255), font=f1, stroke_width=2, stroke_fill=(0, 0, 0, 255))
                    gx += 20
                gz = math.ceil(az / 20) * 20
                while gz < bz:
                    d.line([a_px(ax, gz), a_px(bx, gz)], fill=(255, 255, 255, 90), width=1)
                    d.text((3, a_px(ax, gz)[1] + 2), f'z{gz:g}', fill=(255, 255, 0, 255), font=f1, stroke_width=2, stroke_fill=(0, 0, 0, 255))
                    gz += 20
                d.line([a_px(*q) for q in predio + predio[:1]], fill=(255, 230, 0, 255), width=3)
                for b in u.datos['buildings']:
                    for poly in u.poligonos(b):
                        d.line([a_px(*q) for q in poly + poly[:1]], fill=(0, 255, 255, 255), width=2)
                        cx, cz = sum(q[0] for q in poly) / len(poly), sum(q[1] for q in poly) / len(poly)
                        d.text(a_px(cx, cz), b['id'], fill=(255, 255, 255, 255), font=f2, anchor='mm', stroke_width=3, stroke_fill=(0, 0, 0, 255))
                for r in u.datos.get('parking', []):
                    if isinstance(r, list) and len(r) >= 4:
                        d.rectangle([a_px(u.X(r[0]), u.Zm(r[1])), a_px(u.X(r[2]), u.Zm(r[3]))], outline=(255, 60, 60, 255), width=2)
                if con_puntos:
                    for qx, qz, qr in puntos:
                        cx, cz = a_px(qx / 10, qz / 10)
                        rr = qr / 10 * E * .55
                        d.ellipse([cx - rr, cz - rr, cx + rr, cz + rr], outline=(255, 0, 255, 255), width=2)
                # Flecha del norte.
                c = (im.width - 46, 46)
                d.ellipse([c[0] - 30, c[1] - 30, c[0] + 30, c[1] + 30], fill=(0, 0, 0, 150))
                d.line([c, (c[0] + norte[0] * 24, c[1] + norte[1] * 24)], fill=(255, 80, 80, 255), width=4)
                d.text((c[0] + norte[0] * 24, c[1] + norte[1] * 24), 'N', fill=(255, 255, 255, 255), font=f1, anchor='mm', stroke_width=2, stroke_fill=(0, 0, 0, 255))
                par.append(im)
            hoja = Image.new('RGB', (par[0].width * 2 + 12, par[0].height + 30), (20, 20, 20))
            hoja.paste(par[0], (0, 30))
            hoja.paste(par[1], (par[0].width + 12, 30))
            d = ImageDraw.Draw(hoja)
            d.text((6, 4), f'{u.datos["unit"]["name"]} · {nombre} · x {ax:.0f}…{bx:.0f}, z {az:.0f}…{bz:.0f} · izquierda: imagen aérea · derecha: plano del modelo · rejilla 20 m', fill=(255, 255, 255), font=f1)
            hoja.save(carpeta / f'{nombre}.jpg', quality=88)
            par[2].save(carpeta / f'{nombre}_copas.jpg', quality=85)
            indice.append({'zona': nombre, 'x': [round(ax), round(bx)], 'z': [round(az), round(bz)]})
    # Vista general reducida.
    general = Image.new('RGB', (aer.width // 4 * 2 + 12, aer.height // 4), (20, 20, 20))
    general.paste(aer.resize((aer.width // 4, aer.height // 4), Image.LANCZOS), (0, 0))
    general.paste(plano.resize((aer.width // 4, aer.height // 4), Image.LANCZOS), (aer.width // 4 + 12, 0))
    general.save(carpeta / 'general.jpg', quality=88)
    (carpeta / 'indice.json').write_text(json.dumps({'unidad': u.datos['unit']['name'], 'norte_xz': [round(float(v), 3) for v in norte], 'zonas': indice}, ensure_ascii=False, indent=1), encoding='utf-8')
    return indice


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('unidad', help='carpeta de la unidad, p. ej. campus-iztapalapa')
    ap.add_argument('--cache', default=os.path.join(tempfile.gettempdir(), 'muestreo-aereo-teselas'), help='carpeta temporal de teselas (fuera del repositorio)')
    ap.add_argument('--laminas', help='carpeta (fuera del repositorio) donde guardar los pares de revisión por zona')
    ap.add_argument('--lado', type=float, default=220, help='lado aproximado de cada zona de revisión, en metros')
    ap.add_argument('--fecha', default='16 de diciembre de 2026')
    ap.add_argument('--no-escribir', action='store_true', help='no reescribir referencia-aerea.js')
    a = ap.parse_args()
    u = Unidad(a.unidad)
    aerea, E, n = mosaico(u, Path(a.cache))
    tonos, dudosas = azoteas(u, aerea, E)
    puntos, celdas = arbolado(u, aerea, E)
    if not a.no_escribir:
        escribir(u, tonos, dudosas, puntos, celdas, a.fecha, tonos_huella(u, aerea, E))
    resumen = {'unidad': u.datos['unit']['name'], 'teselas': n, 'azoteas': len(tonos), 'sin_tono': dudosas, 'copas': len(puntos), 'norte_xz': [round(float(v), 3) for v in u.norte()]}
    if a.laminas:
        raiz = Path(a.laminas).resolve()
        if Path(__file__).resolve().parents[1] in raiz.parents or raiz == Path(__file__).resolve().parents[1]:
            sys.exit('Las láminas llevan imagen aérea: elige una carpeta fuera del repositorio.')
        resumen['laminas'] = len(laminas(u, aerea, E, raiz, a.lado, puntos=puntos))
    print(json.dumps(resumen, ensure_ascii=False))


if __name__ == '__main__':
    main()
