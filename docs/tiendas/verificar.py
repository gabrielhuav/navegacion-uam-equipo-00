"""Contrasta las galerías de Salones UAM con sus inventarios y, opcionalmente, las tiendas."""
import argparse
import csv
import hashlib
import json
import struct
import sys
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from pathlib import Path
from urllib.request import urlopen

PUBLICACION = Path(__file__).resolve().parents[1] / "publicacion"
APPLE_061 = PUBLICACION / "0.6.1/app-store"
ENVIO = PUBLICACION / "0.6.2"
PLAY = ENVIO / "google-play"
URL_PLAY = "https://play.google.com/store/apps/details?id=ovh.gabrielhuav.salones&hl=es_MX&gl=MX"
FORMATOS_PLAY = (("telefono", 8), ("tablet-7", 4), ("tablet-10", 4))
ANDROID = ENVIO / "android-prueba"
DISPOSITIVOS = {"iPhone 17": "iPhone", "iPhone 17 Pro Max": "iPhone-Pro-Max", "iPad Pro 13": "iPad"}


def comprobar(condicion, mensaje):
    if not condicion:
        raise ValueError(mensaje)


def inventario(carpeta):
    with (carpeta / "capturas-es-MX.csv").open(encoding="utf-8", newline="") as archivo:
        return list(csv.DictReader(archivo))


def galeria(carpeta, cantidades):
    filas = inventario(carpeta)
    orden = Counter()
    rutas = set()
    for fila in filas:
        nombre = fila["Dispositivo"]
        orden[nombre] += 1
        comprobar(int(fila["Orden"]) == orden[nombre], f"Orden incorrecto en {nombre}")
        base = carpeta / "app-store" / DISPOSITIVOS[nombre] if carpeta == ENVIO else carpeta
        ruta = base / fila["Archivo"]
        comprobar(ruta not in rutas, f"Imagen repetida en el inventario de {carpeta}")
        rutas.add(ruta)
        datos = ruta.read_bytes()
        comprobar(len(datos) == int(fila["Bytes"]), f"Tamaño incorrecto en {ruta}")
        comprobar(hashlib.sha256(datos).hexdigest() == fila["SHA256"], f"SHA-256 distinto en {ruta}")
        if carpeta == ANDROID or carpeta.parent == ENVIO / "google-play":
            comprobar(datos[24:26] == bytes([8, 2]), f"Play requiere PNG RGB de 24 bits en {ruta}")
        if ruta.suffix == ".png":
            medidas = (int(fila["Ancho"]), int(fila["Alto"]))
            comprobar(datos[:8] == b"\x89PNG\r\n\x1a\n" and
                      struct.unpack(">II", datos[16:24]) == medidas, f"Dimensiones incorrectas en {ruta}")
    comprobar(orden == cantidades, f"Faltan capturas o hay capturas de más en {carpeta}")
    raiz = carpeta / "app-store" if carpeta == ENVIO else carpeta
    imagenes = {p for p in raiz.rglob("*") if p.suffix.lower() in {".png", ".jpg"}}
    comprobar(rutas == imagenes, f"Revisar imágenes sin inventariar en {raiz}")
    print(f"{len(filas)} imágenes verificadas en {raiz.relative_to(PUBLICACION)}")


def leer(url):
    with urlopen(url, timeout=20) as respuesta:
        return respuesta.read().decode("utf-8")


def comprobar_apple():
    ficha = json.loads((APPLE_061 / "ficha-es-MX.json").read_text(encoding="utf-8"))
    resultados = json.loads(leer("https://itunes.apple.com/lookup?id=6851437845&country=mx"))["results"]
    comprobar(len(resultados) == 1, "Apple no devolvió una ficha única")
    actual = resultados[0]
    for campo in ("trackId", "bundleId", "trackName"):
        comprobar(ficha[campo] == actual[campo], f"App Store cambió el campo {campo}")
    comprobar(actual["version"] == ENVIO.name, f"Apple muestra la versión {actual['version']}")
    for campo, archivo in (("description", "descripcion-es-MX.txt"), ("releaseNotes", "novedades-es-MX.txt")):
        texto = (ENVIO / archivo).read_text(encoding="utf-8").strip()
        comprobar(actual[campo].strip() == texto, f"App Store cambió el campo {campo}")
    pagina = leer(ficha["url"])
    filas = inventario(ENVIO)
    for dispositivo, campo in [("iPhone 17 Pro Max", "screenshotUrls"), ("iPad Pro 13", "ipadScreenshotUrls")]:
        esperadas = [f["Archivo"] for f in filas if f["Dispositivo"] == dispositivo]
        # Apple ajusta la resolución y la compresión al dispositivo de consulta.
        recibidas = [url.rsplit("/", 2)[-2] for url in actual[campo]]
        comprobar(esperadas == recibidas, f"Revisar capturas públicas de {dispositivo}")
    posiciones = [pagina.find(f["Archivo"]) for f in filas if f["Dispositivo"] == "iPhone 17"]
    comprobar(min(posiciones) >= 0 and posiciones == sorted(posiciones), "Revisar galería pública de iPhone")
    print("App Store México", actual["version"], "coincide en textos y nombres de las capturas de iPhone y iPad")


class PaginaPlay(HTMLParser):
    def __init__(self):
        super().__init__()
        self.capturas = []
        self.texto = []
        self.breve = None

    def handle_starttag(self, tag, attrs):
        atributos = dict(attrs)
        if tag == "img" and atributos.get("alt", "").startswith("Captura de pantalla"):
            self.capturas.append(atributos["src"].split("=")[0])
        if tag == "meta" and atributos.get("name") == "description":
            self.breve = atributos.get("content")

    def handle_data(self, data):
        if self.lasttag not in ("script", "style"):
            self.texto.append(data)


def comprobar_captura_play(par):
    fila, url = par
    comprobar(url.startswith("https://play-lh.googleusercontent.com/"), "Revisar servidor de capturas de Play")
    # El CDN sirve el original con =s0. Se contrasta en memoria sin guardar otra copia.
    with urlopen(url + "=s0", timeout=30) as respuesta:
        datos = respuesta.read(int(fila["Bytes"]) + 1)
    comprobar(hashlib.sha256(datos).hexdigest() == fila["SHA256"],
              f"Revisar imagen, orden o recompresión en Play para {fila['Archivo']}")


def comprobar_play():
    ficha = json.loads((PLAY / "ficha-es-MX.json").read_text(encoding="utf-8"))
    html = leer(URL_PLAY)
    pagina = PaginaPlay()
    pagina.feed(html)
    comprobar(pagina.breve == ficha["descripcion_breve"], "Revisar la descripción breve de Google Play")
    texto = " ".join(" ".join(pagina.texto).split())
    for campo in ("nombre", "descripcion", "novedades"):
        comprobar(" ".join(ficha[campo].split()) in texto, f"Revisar {campo} en Google Play")
    comprobar("27 dic 2026" in texto, "Revisar fecha de actualización de Google Play")
    # La versión es un metadato de la ficha web. Si cambia el formato, solicitar revisión.
    version = ficha["version"]
    comprobar(f'"141":[[["{version}"]]' in html, "Comprobar la versión o el formato de Google Play")
    esperadas = [f for formato, _ in FORMATOS_PLAY for f in inventario(PLAY / formato)]
    comprobar(len(pagina.capturas) == len(esperadas), "Revisar el número de capturas públicas de Google Play")
    with ThreadPoolExecutor(max_workers=4) as pool:
        list(pool.map(comprobar_captura_play, zip(esperadas, pagina.capturas)))
    print("Google Play México", version, "coincide en textos y SHA-256 de las", len(esperadas), "capturas")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--en-linea", action="store_true", help="consultar Apple y Google en México")
    args = parser.parse_args()
    galeria(APPLE_061, dict.fromkeys(DISPOSITIVOS, 3))
    galeria(ENVIO, dict.fromkeys(DISPOSITIVOS, 8))
    galeria(ANDROID, {"Android": 8})
    for formato, cantidad in FORMATOS_PLAY:
        directorio = PLAY / formato
        galeria(directorio, {"Android": cantidad})
        for fila in inventario(directorio):
            ancho, alto = int(fila["Ancho"]), int(fila["Alto"])
            comprobar(9 * max(ancho, alto) == 16 * min(ancho, alto), f"Revisar proporción en {formato}")
            comprobar(1080 <= min(ancho, alto) and max(ancho, alto) <= 3840, f"Revisar resolución en {formato}")
            comprobar(int(fila["Bytes"]) < 8_000_000, f"PNG demasiado grande en {formato}")
    for archivo, medidas, limite in (("icono.png", (512, 512), 1_000_000),
                                      ("destacado.png", (1024, 500), 15_000_000)):
        datos = (PLAY / archivo).read_bytes()
        comprobar(datos.startswith(b"\x89PNG\r\n\x1a\n") and struct.unpack(">II", datos[16:24]) == medidas
                  and len(datos) < limite, f"Revisar recurso {archivo}")
    ficha = json.loads((PLAY / "ficha-es-MX.json").read_text(encoding="utf-8"))
    comprobar(ficha["version"] == ENVIO.name and ficha["versionCode"] == 14,
              "Revisar la versión o la compilación local de Android")
    for campo, limite in (("nombre", 30), ("descripcion_breve", 80), ("descripcion", 4000), ("novedades", 500)):
        comprobar(0 < len(ficha[campo]) <= limite, f"Revisar longitud de {campo}")
    comprobar(all(sede in ficha["descripcion"] for sede in
                  ("Azcapotzalco", "Cuajimalpa", "Iztapalapa", "Lerma", "Xochimilco")),
              "La descripción de Android debe incluir las cinco unidades")
    print("Textos, icono y destacado de Google Play verificados")
    if args.en_linea:
        errores = []
        for tienda, verificar in (("App Store", comprobar_apple), ("Google Play", comprobar_play)):
            try:
                verificar()
            except (OSError, ValueError, KeyError, IndexError) as error:
                errores.append(f"{tienda} · {error}")
        comprobar(not errores, "\n".join(errores))


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, KeyError, struct.error) as error:
        sys.exit(f"No se pudo confirmar la coincidencia. {error}")
