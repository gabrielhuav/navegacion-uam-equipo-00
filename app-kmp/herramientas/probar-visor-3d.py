"""Recrea el visor abierto de Salones UAM Prueba en un emulador Android."""

import argparse
import re
import subprocess
import time
from xml.etree import ElementTree

PAQUETE = "ovh.gabrielhuav.salones.prueba"


def probar(serie):
    def adb(*args):
        return subprocess.check_output(["adb", "-s", serie, *args], timeout=40).decode("utf-8").strip()

    if not re.fullmatch(r"emulator-\d+", serie) or adb("shell", "getprop", "ro.kernel.qemu") != "1":
        raise SystemExit("Usa un emulador de Android Studio, por ejemplo emulator-5554.")

    def proceso():
        return adb("shell", "pidof", PAQUETE)

    pid = proceso()

    def esperar_controles(*esperados):
        limite = time.monotonic() + 60
        while time.monotonic() < limite:
            if proceso() != pid:
                raise RuntimeError("Cambió el proceso de Salones UAM Prueba.")
            datos = adb("exec-out", "uiautomator", "dump", "/dev/tty")
            if "</hierarchy>" not in datos:
                continue  # Todavía se está creando la ventana.
            xml = datos[datos.index("<hierarchy"):datos.index("</hierarchy>") + len("</hierarchy>")]
            botones = {n.get("text"): n.get("bounds") for n in ElementTree.fromstring(xml).iter("node")
                       if n.get("package") == PAQUETE}
            if "3D" in botones and "2D" in botones and any(b in botones for b in esperados):
                return botones
        raise RuntimeError(f"No se abrió la vista esperada con {esperados}.")

    def pulsar(botones, texto):
        x1, y1, x2, y2 = map(int, re.findall(r"-?\d+", botones[texto]))
        adb("shell", "input", "tap", str((x1 + x2) // 2), str((y1 + y2) // 2))

    def densidad():
        salida = adb("shell", "wm", "density")
        fisica = re.search(r"Physical density: (\d+)", salida)
        ajuste = re.search(r"Override density: (\d+)", salida)
        if not fisica:
            raise RuntimeError(f"Densidad desconocida. {salida}")
        return (ajuste.group(1), ajuste.group(1)) if ajuste else (fisica.group(1), "reset")

    visor = ("Inclinar", "Desde arriba")
    esperar_controles(*visor)
    original, restaurar = densidad()
    try:
        for dpi in (["420", "300"] if original == "300" else ["300", "420"]):
            adb("shell", "wm", "density", dpi)
            botones = esperar_controles(*visor)
            if densidad()[0] != dpi:
                raise RuntimeError(f"No se aplicaron los {dpi} dpi.")
            pulsar(botones, "2D")
            pulsar(esperar_controles("Ubicarme"), "3D")
            esperar_controles(*visor)
            print(f"{dpi} dpi · 3D → 2D → 3D · mismo proceso {pid}")
    finally:
        adb("shell", "wm", "density", restaurar)
    esperar_controles(*visor)
    if densidad() != (original, restaurar) or proceso() != pid:
        raise RuntimeError("Revisa la densidad y el proceso al terminar.")
    print(f"Visor activo con la densidad original de {original} dpi.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("emulador", help="Identificador de adb devices, por ejemplo emulator-5554")
    probar(parser.parse_args().emulador)
