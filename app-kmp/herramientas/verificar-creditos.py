"""Comprueba los créditos de las tres vistas de la app de prueba en un emulador Android.

Usar con la variante salonesPrueba, en primer plano, sin diálogos y con OSM.
No cambia permisos, ubicación ni preferencias del emulador. Deja abierta la vista inicial.
"""
import argparse
import re
import subprocess
import time
import xml.etree.ElementTree as ET

APP = "ovh.gabrielhuav.salones.prueba"
VISTAS = ("Mapa", "2D", "3D")
FUENTE = "© OpenStreetMap contributors"
AUTOR = "copyright @gabrielhuav"


def adb(serial, *args):
    return subprocess.check_output(["adb", "-s", serial, *args], timeout=30)


def limites(nodo):
    return tuple(map(int, re.findall(r"-?\d+", nodo.get("bounds"))))


def leer(serial):
    raw = adb(serial, "exec-out", "uiautomator", "dump", "/dev/tty")
    xml, fin, _ = raw.partition(b"</hierarchy>")
    raiz = ET.fromstring(xml + fin)
    nodos = [n for n in raiz.iter("node") if n.get("package") == APP]
    assert nodos, "Abre Salones UAM de prueba y cierra los diálogos antes de continuar"
    return nodos


def vistas(nodos):
    resultado = {}
    for nodo in nodos:
        for hijo in nodo.iter("node"):
            nombre = hijo.get("text")
            if nombre in VISTAS and (nodo.get("clickable") == "true" or nodo.get("checked") == "true"):
                resultado[nombre] = nodo
    assert resultado.keys() == set(VISTAS), "No se encontró el selector de vista completo"
    return resultado


def seleccionar(serial, nombre):
    control = vistas(leer(serial))[nombre]
    x, y, u, v = limites(control)
    adb(serial, "shell", "input", "tap", str((x + u)//2), str((y + v)//2))
    time.sleep(1.5)


def comprobar(serial, nombre):
    seleccionar(serial, nombre)
    nodos = leer(serial)
    assert vistas(nodos)[nombre].get("checked") == "true", nombre
    textos = [n.get("text") for n in nodos]
    assert textos.count(FUENTE) == 1, "Selecciona el fondo OpenStreetMap"
    assert textos.count(AUTOR) == sum("@gabrielhuav" in t for t in textos) == 1, nombre
    fuente = nodos[textos.index(FUENTE)]
    assert any(n.get("clickable") == "true" and fuente in n.iter("node") for n in nodos)
    x, y, u, v = limites(fuente)
    a, b, c, d = limites(nodos[textos.index(AUTOR)])
    assert x < u and y < v and a < c and b < d and (a >= u or b >= v), nombre
    print(nombre, "· un crédito, enlace OSM y autor sin superposición")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("serial", help="Ejemplo: emulator-5554")
    serial = parser.parse_args().serial
    assert re.fullmatch(r"emulator-\d+", serial), "Usa el emulador de prueba"
    inicial = next(k for k, v in vistas(leer(serial)).items() if v.get("checked") == "true")
    try:
        for nombre in VISTAS:
            comprobar(serial, nombre)
    finally:
        seleccionar(serial, inicial)


if __name__ == "__main__":
    main()
