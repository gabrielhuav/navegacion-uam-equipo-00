"""Comprueba los recursos publicados de Salones UAM dentro de un APK o AAB."""

import argparse
import re
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parent
CAMPUS = {
    "azcapotzalco": ("campus", "UAM_Azcapotzalco"),
    "cuajimalpa": ("campus-cuajimalpa", "UAM_Cuajimalpa"),
    "iztapalapa": ("campus-iztapalapa", "UAM_Iztapalapa"),
    "lerma": ("campus-lerma", "UAM_Lerma"),
    "xochimilco": ("campus-xochimilco", "UAM_Xochimilco"),
}
EXTRACTOR = "assets/reconocimiento/escom_embeddings.tflite"
VISORES = "assets/visores/"
CASILLA = re.compile(r'<label class="toggle"><input id="copyrightToggle"[^>]*>[^<]*</label>')
EXTRACTOR_SHA256 = "d01e31483ac10fc887e5b4e7d47ee0e7a93cc196c56286312329401e219474bd"
GALERIAS = {
    "assets/reconocimiento/uam_azcapotzalco_galeria.json",
    "assets/reconocimiento/corpus/maestro/uam_azcapotzalco.json",
    "assets/reconocimiento/corpus/combinado/uam_azcapotzalco.json",
}


def visor_android(origen):
    """Aplica el bloqueo de sitio-web/construir.mjs sin los enlaces de navegación web."""
    html = origen.read_bytes().decode("utf-8").replace("\r\n", "\n")
    etiqueta = '<html lang="es">'
    assert html.count(etiqueta) == 1, f"{origen}: se esperaba una etiqueta html"
    html = html.replace(etiqueta, '<html lang="es" data-copyright="fijo">')
    html, cambios = CASILLA.subn("", html)
    assert cambios == 1 and 'id="copyrightToggle"' not in html, f"{origen}: revisar la casilla de copyright"
    html = html.replace('<option value="real">Tiempo real</option>', "")
    html = html.replace("antialias:true,preserveDrawingBuffer:true", "antialias:false,preserveDrawingBuffer:false")
    html = html.replace("Math.min(devicePixelRatio,2)", "Math.min(devicePixelRatio,1)")
    for tamano in (4096, 2048):
        html = html.replace(f"mapSize.set({tamano},{tamano})", "mapSize.set(1024,1024)")
    html = html.replace('value="automatica" selected', 'value="automatica"')
    html = html.replace('value="ligera">Ligera', 'value="ligera" selected>Ligera')
    for marca in ('id="nivelTrafico"', 'function copyrightLocked()', '<div id="watermark">copyright @gabrielhuav</div>'):
        assert marca in html, f"{origen}: falta {marca}"
    return html.encode("utf-8")


def comprobar(apk_file, plataforma):
    raiz = "base/" if Path(apk_file).suffix.lower() == ".aab" else ""
    prefijo = (
        "assets/campus/" if plataforma == "kmp"
        else "assets/flutter_assets/assets/campus/"
    )
    esperados = {}
    for sede, (carpeta, glb) in CAMPUS.items():
        nombres = {
            "modelo.glb": f"{glb}.glb",
            "modelo_sin_marca.glb": f"{glb}_sin_marca.glb",
            "plano_2d.png": "plano_2d.png",
            "plano_2d_sin_marca.png": "plano_2d_sin_marca.png",
            "georreferencia.json": "georreferencia.json",
            "rutas.json": "rutas.json",
        }
        if plataforma == "kmp":
            nombres["entorno-movil.json"] = "entorno-movil.json"
            visor = f"{VISORES}{sede}/"
            esperados[visor + "index.html"] = ROOT / carpeta / "Visor_UAM_autonomo.html"
            for datos in ("rutas.json", "georreferencia.json"):
                esperados[visor + datos] = ROOT / carpeta / datos
            if sede == "azcapotzalco":
                nombres["recorrido-azc.json"] = "recorrido-azc.json"
                nombres["interiores-azc.glb"] = "interiores-azc.glb"
        esperados.update({
            f"{prefijo}{sede}/{asset}": ROOT / carpeta / origen
            for asset, origen in nombres.items()
        })

    with ZipFile(apk_file) as apk:
        archivos = {
            entrada.filename[len(raiz):] for entrada in apk.infolist()
            if not entrada.is_dir() and entrada.filename.startswith(raiz)
        }
        prefijos = (prefijo, VISORES) if plataforma == "kmp" else (prefijo,)
        mapas = {n for n in archivos if n.startswith(prefijos)}
        # Flutter también puede empacar los archivos de orientación de las cinco carpetas.
        if plataforma == "flutter":
            mapas -= {f"{prefijo}{sede}/LEEME.md" for sede in CAMPUS}
            mapas.discard(f"{prefijo}LEEME.md")
        extras = mapas - esperados.keys()
        faltantes = esperados.keys() - mapas
        assert not (extras or faltantes), f"Recursos extra: {sorted(extras)}. Faltan: {sorted(faltantes)}"
        for asset, origen in esperados.items():
            contenido = visor_android(origen) if origen.suffix == ".html" else origen.read_bytes()
            assert apk.read(raiz + asset) == contenido, raiz + asset

        exclusivos_ipn = {
            n for n in archivos if n.startswith(("assets/reconocimiento/", prefijo))
            and any(fragmento in n.lower() for fragmento in ("escom", "burrito", "esime", "upiicsa", "upiita", "upibi"))
        } - {EXTRACTOR}
        assert not exclusivos_ipn, sorted(exclusivos_ipn)
        if plataforma == "kmp":
            assert not any("uamito" in n.lower() for n in apk.namelist()), "Ilustraciones sin permiso en el paquete"
            assert GALERIAS <= archivos, sorted(GALERIAS - archivos)
            assert sha256(apk.read(raiz + EXTRACTOR)).hexdigest() == EXTRACTOR_SHA256, EXTRACTOR
    print(f"{plataforma}: 5 sedes UAM, {len(esperados)} recursos idénticos y sin datos exclusivos del IPN.")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("plataforma", choices=("kmp", "flutter"))
    cli.add_argument("apk", type=Path, metavar="APK_O_AAB")
    args = cli.parse_args()
    comprobar(args.apk, args.plataforma)
