"""Comprueba que la separación conserva las cinco maquetas UAM de main.

Requiere Pillow. Ejecutar desde cualquier directorio con Python 3:
    python verificar-revision-sedes.py [--base be57da2] [--sede azcapotzalco]

Para repetir la comparación visual previa a la separación, indicar la base
histórica con --base y añadir --revision-historica.
"""
from collections import Counter
import argparse
from io import BytesIO
import json
from pathlib import Path
import struct
import subprocess

from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parent
SEDES = {
    "azcapotzalco": ("campus", "UAM_Azcapotzalco", 26, (1560, 640)),
    "cuajimalpa": ("campus-cuajimalpa", "UAM_Cuajimalpa", 2, (1040, 1000)),
    "iztapalapa": ("campus-iztapalapa", "UAM_Iztapalapa", 18, (1920, 2000)),
    "lerma": ("campus-lerma", "UAM_Lerma", 20, (1800, 1240)),
    "xochimilco": ("campus-xochimilco", "UAM_Xochimilco", 37, (800, 2120)),
}
REDES = {"azcapotzalco": (129, 136, 109)}
BASE = "be57da299208cd365de152937f0089ee619a7092"


def gltf(content):
    magic, version, length, size, kind = struct.unpack_from("<4sIII4s", content)
    assert (magic, version, length, kind) == (b"glTF", 2, len(content), b"JSON")
    info = json.loads(content[20:20 + size])
    assert all(not b.get("uri") for b in info["buffers"]), "GLB con buffer externo"
    assert all(not i.get("uri") for i in info.get("images", ())), "GLB con textura externa"
    return info


def editables(info):
    return Counter(
        (n["name"], json.dumps(n["extras"], sort_keys=True))
        for n in info["nodes"]
        if n.get("extras", {}).get("editableId")
        or (n.get("name", "").startswith("Edificio_") and n.get("extras", {}).get("floors"))
    )


def checks(slug, base, revision_historica=False):
    directory, prefix, count, size = SEDES[slug]
    root = ROOT / directory

    def baseline(file):
        return subprocess.check_output(["git", "show", f"{base}:{directory}/{file}"], cwd=ROOT)

    def unchanged(file):
        value = (root / file).read_bytes()
        # Git puede convertir LF a CRLF al descargar los JSON de texto.
        assert value.replace(b"\r\n", b"\n") == baseline(file).replace(b"\r\n", b"\n"), (slug, file)
        return json.loads(value)

    data = unchanged("campus_editado.json")
    unchanged("campus_base.json")
    geo = unchanged("georreferencia.json")
    assert (geo["ancho"], geo["alto"]) == size
    buildings = {"Edificio_" + b["id"] for b in data["buildings"]}
    assert len(buildings) == len(data["buildings"]) == count
    stats = {"sede": slug, "plano": size, "edificios": count}
    if slug in REDES:
        network = unchanged("rutas.json")
        stats["red"] = tuple(len(network[key]) for key in ("nodos", "aristas", "destinos"))
        assert stats["red"] == REDES[slug]
    stats["pixelesCambiados"] = {}
    stats["nodos"] = {}
    counts = []
    for suffix in ("", "_sin_marca"):
        variant = "sinMarca" if suffix else "conMarca"
        png = f"plano_2d{suffix}.png"
        now_png, old_png = (root / png).read_bytes(), baseline(png)
        if not revision_historica:
            assert now_png == old_png, (slug, png)
        with Image.open(BytesIO(now_png)) as after, Image.open(BytesIO(old_png)) as before:
            assert after.mode == before.mode == "RGBA"
            assert after.size == before.size == size
            assert ImageChops.difference(after.getchannel("A"), before.getchannel("A")).getbbox() is None
            difference = ImageChops.difference(after.convert("RGB"), before.convert("RGB"))
            changed = difference.split()
            mask = ImageChops.lighter(ImageChops.lighter(changed[0], changed[1]), changed[2])
            pixels = size[0] * size[1] - mask.histogram()[0]
            if revision_historica:
                assert pixels, f"Plano sin cambios: {slug} ({variant})"
            stats["pixelesCambiados"][variant] = pixels
        model = f"{prefix}{suffix}.glb"
        now = (root / model).read_bytes()
        old = baseline(model)
        assert (now != old) == revision_historica, f"Modelo fuera del contrato: {slug} ({variant})"
        after, before = gltf(now), gltf(old)
        names = {n.get("name", "") for n in after["nodes"]}
        assert buildings <= names, (slug, buildings - names)
        assert ("Marca_copyright_modelo" in names) == (suffix == "")
        assert not any(n.startswith(("Editor_red", "Vista_previa_estacionamiento")) for n in names)
        assert editables(after) == editables(before), f"Identidad editable alterada: {slug}"
        stats["nodos"][variant] = len(after["nodes"])
        marks = sum(n.get("name", "").startswith("Copyright_integrado_") for n in after["nodes"])
        counts.append((len(after["nodes"]), marks))
    assert counts[0][0] - counts[1][0] == counts[0][1] + 1
    assert counts[1][1] == 0
    visor = "Visor_UAM_autonomo.html"
    now = (root / visor).read_bytes().replace(b"\r\n", b"\n")
    old = baseline(visor).replace(b"\r\n", b"\n")
    assert (now != old) == revision_historica, (slug, visor)
    return stats


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--base", default=BASE)
    cli.add_argument("--sede", choices=SEDES, action="append")
    cli.add_argument("--revision-historica", action="store_true")
    args = cli.parse_args()
    if args.revision_historica and args.base == BASE:
        cli.error("--revision-historica requiere indicar la base histórica con --base")
    for slug in args.sede or SEDES:
        print(json.dumps(checks(slug, args.base, args.revision_historica), ensure_ascii=True), flush=True)
