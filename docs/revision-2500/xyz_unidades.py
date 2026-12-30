"""Cotejo XYZ de Cuajimalpa, Iztapalapa, Lerma y Xochimilco, sin conexión a Maps.

Aplica a cada unidad el procedimiento de azc/cotejo_xyz.py con su propio origen, escala y giro: la georreferencia de campus-<unidad>
convierte latitud y longitud en X/Z del modelo, en píxeles del plano y en la tesela XYZ de la vista.

    python -B docs/revision-2500/xyz_unidades.py plan lerma --zoom 20       centros de cámara que cubren el predio
    python -B docs/revision-2500/xyz_unidades.py punto lerma 19.29 -99.49   un punto en todos los sistemas
    python -B docs/revision-2500/xyz_unidades.py cotejo lerma [--escribir]  zonas cubiertas por los encuadres registrados
"""
import argparse, csv, json, math
from pathlib import Path

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parents[1]
PREFIJO = {"cuajimalpa": "CUA", "iztapalapa": "IZT", "lerma": "LER", "xochimilco": "XOC"}
CAMPOS = "id,capa,lat,lon,zoom,ancho,alto,izq,arriba,der,abajo,observacion".split(",")


def mercator(lat, lon, zoom):
    n = 256 * 2 ** zoom
    return (lon + 180) / 360 * n, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n


def de_mercator(x, y, zoom):
    n = 256 * 2 ** zoom
    return math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * y / n)))), x / n * 360 - 180


class Unidad:
    def __init__(self, nombre):
        carpeta = RAIZ / f"campus-{nombre}"
        self.nombre, self.g = nombre, json.loads((carpeta / "georreferencia.json").read_text(encoding="utf-8"))
        self.datos = json.loads((carpeta / "campus_editado.json").read_text(encoding="utf-8"))
        self.p, self.s = self.datos["unit"]["plan"], self.datos["metersPerPixel"]
        self.o, sd, ii = (self.g[k] for k in ("superiorIzquierda", "superiorDerecha", "inferiorIzquierda"))
        self.u, self.v = [sd[i] - self.o[i] for i in (0, 1)], [ii[i] - self.o[i] for i in (0, 1)]
        self.det = self.u[0] * self.v[1] - self.u[1] * self.v[0]

    def geo(self, px, py):
        """Píxel del plano a latitud y longitud."""
        a, b = px / self.g["ancho"], py / self.g["alto"]
        return tuple(self.o[i] + a * self.u[i] + b * self.v[i] for i in (0, 1))

    def png(self, lat, lon):
        a, b = lat - self.o[0], lon - self.o[1]
        return ((a * self.v[1] - b * self.v[0]) / self.det * self.g["ancho"], (self.u[0] * b - self.u[1] * a) / self.det * self.g["alto"])

    def modelo(self, px, py):
        k = self.p["pxPorMetro"]
        return self.p["xMin"] + px / k, self.p["zMin"] + py / k

    def de_modelo(self, x, z):
        k = self.p["pxPorMetro"]
        return (x - self.p["xMin"]) * k, (z - self.p["zMin"]) * k

    def predio(self):
        """El croquis de cada unidad tiene su origen en (895, 390), como el de Azcapotzalco."""
        return [self.de_modelo((x - 895) * self.s, (z - 390) * self.s) for x, z in self.datos["site"]]

    def giro(self):
        """Grados que hay que girar el eje X del modelo, en sentido horario, desde el este."""
        lat, lon = self.geo(0, 0)
        la, lo = self.geo(self.g["ancho"], 0)
        return -math.degrees(math.atan2(la - lat, (lo - lon) * math.cos(math.radians(lat))))


def recorte(poligono, x0, y0, x1, y1):
    """Sutherland-Hodgman contra un rectángulo."""
    for eje, limite, signo in ((0, x0, 1), (0, x1, -1), (1, y0, 1), (1, y1, -1)):
        salida = []
        for a, b in zip(poligono, poligono[1:] + poligono[:1]):
            da, db = signo * (a[eje] - limite), signo * (b[eje] - limite)
            if da >= 0:
                salida.append(a)
            if (da >= 0) != (db >= 0):
                t = da / (da - db)
                salida.append(tuple(a[i] + (b[i] - a[i]) * t for i in (0, 1)))
        poligono = salida
        if not poligono:
            return []
    return poligono


def area(p):
    return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1]))) / 2 if len(p) > 2 else 0


def zonas(u):
    with (AQUI / "zonas.csv").open(encoding="utf-8-sig", newline="") as f:
        for r in csv.DictReader(f):
            if r["id"].startswith(PREFIJO[u.nombre]):
                x0, y0, x1, y1 = (float(v) for v in r["rect"].split("|"))
                p = recorte(u.predio(), x0, y0, x1, y1)
                yield r, p


def ventana(r):
    """Límites útiles de una vista, en píxeles globales de zoom 21."""
    z = int(r["zoom"])
    cx, cy = mercator(float(r["lat"]), float(r["lon"]), z)
    k, w, h = 2 ** (21 - z), float(r["ancho"]) / 2, float(r["alto"]) / 2
    return ((cx - w + float(r["izq"])) * k, (cy - h + float(r["arriba"])) * k, (cx + w - float(r["der"])) * k, (cy + h - float(r["abajo"])) * k)


def plan(u, zoom, ancho, alto, solape=.08):
    p = [mercator(*u.geo(*q), zoom) for q in u.predio()]
    x0, x1, y0, y1 = min(q[0] for q in p), max(q[0] for q in p), min(q[1] for q in p), max(q[1] for q in p)
    h = alto * (1 - solape); filas = max(1, math.ceil((y1 - y0) / h)); fuera = []
    for i in range(filas):
        a = y0 + (y1 - y0) * i / filas; b = y0 + (y1 - y0) * (i + 1) / filas
        franja = recorte(p, x0, a, x1, b)
        if not franja:
            continue
        fx0, fx1 = min(q[0] for q in franja), max(q[0] for q in franja); n = max(1, math.ceil((fx1 - fx0) / (ancho * (1 - solape))))
        for j in range(n):
            c0, c1 = fx0 + (fx1 - fx0) * j / n, fx0 + (fx1 - fx0) * (j + 1) / n
            if area(recorte(p, c0, a, c1, b)) > 50:
                fuera.append(de_mercator((c0 + c1) / 2, (a + b) / 2, zoom))
    return fuera


def cotejo(u, escribir):
    carpeta = AQUI / "xyz" / u.nombre
    with (carpeta / "encuadres-xyz.csv").open(encoding="utf-8-sig", newline="") as f:
        vistas = list(csv.DictReader(f))
    fichas = []
    for r, p in zonas(u):
        m = [mercator(*u.geo(*q), 21) for q in p]; total = area(m)
        cx, cy = (sum(q[i] for q in p) / len(p) for i in (0, 1)); lat, lon = u.geo(cx, cy); x, z = u.modelo(cx, cy); tx, ty = mercator(lat, lon, 21)
        f = dict(zona=r["id"], x=f"{x:.2f}", y=0, z=f"{z:.2f}", png_x=f"{cx:.2f}", png_y=f"{cy:.2f}", lat=f"{lat:.7f}", lon=f"{lon:.7f}", tesela_z=21, tesela_x=int(tx // 256), tesela_y=int(ty // 256))
        for capa, k in (("Mapa", "mapa"), ("Satélite", "satelite")):
            partes = [m]; ids = []
            for v in vistas:
                if v["capa"] != capa:
                    continue
                w = ventana(v)
                if area(recorte(m, *w)) > 0:
                    ids.append(v["id"])
                nuevas = []
                for q in partes:   # lo que queda fuera de la ventana, en cuatro franjas
                    for lim in ((-1e18, -1e18, w[0], 1e18), (w[2], -1e18, 1e18, 1e18), (w[0], -1e18, w[2], w[1]), (w[0], w[3], w[2], 1e18)):
                        c = recorte(q, *lim)
                        if area(c) > total * 1e-6:
                            nuevas.append(c)
                partes = nuevas
            f[k + "_encuadres"] = " ".join(ids); f[k + "_porcentaje"] = f"{100 * (1 - sum(map(area, partes)) / total) if total else 0:.2f}"
        fichas.append(f)
    for k in ("mapa", "satelite"):
        llenas = sum(float(f[k + "_porcentaje"]) >= 99.99 for f in fichas); nada = sum(not f[k + "_encuadres"] for f in fichas)
        print(f"{u.nombre} · {k} · {llenas} completas · {len(fichas) - llenas - nada} parciales · {nada} pendientes")
    if escribir:
        with (carpeta / "zonas-xyz.csv").open("w", encoding="utf-8", newline="") as f:
            w = csv.DictWriter(f, fieldnames=fichas[0], lineterminator="\n"); w.writeheader(); w.writerows(fichas)
    return fichas


if __name__ == "__main__":
    a = argparse.ArgumentParser(); a.add_argument("orden", choices=["plan", "punto", "cotejo"]); a.add_argument("unidad", choices=PREFIJO); a.add_argument("coords", nargs="*", type=float)
    a.add_argument("--zoom", type=int, default=20); a.add_argument("--ancho", type=int, default=1760); a.add_argument("--alto", type=int, default=900); a.add_argument("--escribir", action="store_true"); n = a.parse_args(); u = Unidad(n.unidad)
    if n.orden == "plan":
        for i, (lat, lon) in enumerate(plan(u, n.zoom, n.ancho, n.alto), 1):
            print(f"{i:02d} {lat:.7f} {lon:.7f}")
    elif n.orden == "punto":
        lat, lon = n.coords[:2]; px, py = u.png(lat, lon); x, z = u.modelo(px, py); tx, ty = mercator(lat, lon, n.zoom)
        print(json.dumps(dict(unidad=u.nombre, giro=round(u.giro(), 3), modelo=dict(x=round(x, 2), y=n.coords[2] if len(n.coords) > 2 else 0, z=round(z, 2)), png=dict(x=round(px, 1), y=round(py, 1)), tesela=dict(z=n.zoom, x=int(tx // 256), y=int(ty // 256))), ensure_ascii=False))
    else:
        cotejo(u, n.escribir)
