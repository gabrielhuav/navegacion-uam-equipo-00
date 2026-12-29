"""Comprueba los recursos publicados de Salones UAM dentro de un APK."""

import argparse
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
EXTRACTOR_SHA256 = "d01e31483ac10fc887e5b4e7d47ee0e7a93cc196c56286312329401e219474bd"
GALERIAS = {
    "assets/reconocimiento/uam_azcapotzalco_galeria.json",
    "assets/reconocimiento/corpus/maestro/uam_azcapotzalco.json",
    "assets/reconocimiento/corpus/combinado/uam_azcapotzalco.json",
}


def comprobar(apk_file, plataforma):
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
            if sede == "azcapotzalco":
                nombres["recorrido-azc.json"] = "recorrido-azc.json"
                nombres["interiores-azc.glb"] = "interiores-azc.glb"
        esperados.update({
            f"{prefijo}{sede}/{asset}": ROOT / carpeta / origen
            for asset, origen in nombres.items()
        })

    with ZipFile(apk_file) as apk:
        archivos = {entrada.filename for entrada in apk.infolist() if not entrada.is_dir()}
        mapas = {n for n in archivos if n.startswith(prefijo)}
        # Flutter también puede empacar los archivos de orientación de las cinco carpetas.
        if plataforma == "flutter":
            mapas -= {f"{prefijo}{sede}/LEEME.md" for sede in CAMPUS}
            mapas.discard(f"{prefijo}LEEME.md")
        extras = mapas - esperados.keys()
        faltantes = esperados.keys() - mapas
        assert not (extras or faltantes), f"Recursos extra: {sorted(extras)}. Faltan: {sorted(faltantes)}"
        for asset, origen in esperados.items():
            assert apk.read(asset) == origen.read_bytes(), asset

        exclusivos_ipn = {
            n for n in archivos if n.startswith(("assets/reconocimiento/", prefijo))
            and any(fragmento in n.lower() for fragmento in ("escom", "burrito", "esime", "upiicsa", "upiita", "upibi"))
        } - {EXTRACTOR}
        assert not exclusivos_ipn, sorted(exclusivos_ipn)
        if plataforma == "kmp":
            assert not any("uamito" in n.lower() for n in archivos), "Ilustraciones sin permiso en el APK"
            assert GALERIAS <= archivos, sorted(GALERIAS - archivos)
            assert sha256(apk.read(EXTRACTOR)).hexdigest() == EXTRACTOR_SHA256, EXTRACTOR
    print(f"{plataforma}: 5 sedes UAM, {len(esperados)} recursos idénticos y sin datos exclusivos del IPN.")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("plataforma", choices=("kmp", "flutter"))
    cli.add_argument("apk", type=Path)
    args = cli.parse_args()
    comprobar(args.apk, args.plataforma)
