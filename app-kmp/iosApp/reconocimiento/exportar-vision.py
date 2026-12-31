#!/usr/bin/env python3

import argparse
import csv
import hashlib
import json
import math
from collections import Counter
from pathlib import Path
import subprocess
import tempfile


HERE = Path(__file__).resolve().parent
CORPUS = HERE.parents[2] / "entrenamiento/corpus/uam/solo_caras/corpus"
EXPECTED = {"T": 50, "I": 8, "G": 7, "W": 6, "P2": 6, "otro": 41}


def entries():
    with (CORPUS / "manifiesto.csv").open(encoding="utf-8-sig", newline="") as source:
        selected = [row for row in csv.DictReader(source) if row["en_galeria_comparada"] == "True"]
    if Counter(row["clase_modelo"] for row in selected) != EXPECTED:
        raise SystemExit("La selección ya no coincide con el inventario de la galería evaluada.")

    inputs = []
    for row in selected:
        name = row["imagen"]
        path = CORPUS / "imagenes" / name
        if (
            Path(name).name != name
            or row["es_interior"] != "False"
            or hashlib.sha256(path.read_bytes()).hexdigest() != row["sha256_derivado"]
        ):
            raise SystemExit("Una entrada no coincide con el manifiesto confirmado.")
        inputs.append({"name": name, "label": row["clase_modelo"]})
    return inputs


def verify(output, reference):
    expected = json.loads(reference.read_bytes())
    actual = json.loads(output.read_bytes())
    actual_vectors = actual.pop("prototipos")
    expected_vectors = expected.pop("prototipos")
    if actual != expected or actual_vectors.keys() != expected_vectors.keys():
        raise SystemExit("La configuración de la galería difiere de la referencia.")

    minimum = 1.0
    for label, vectors in actual_vectors.items():
        if len(vectors) != len(expected_vectors[label]):
            raise SystemExit("La cantidad de vectores difiere de la referencia.")
        for vector, expected_vector in zip(vectors, expected_vectors[label]):
            distance = math.dist(vector, expected_vector)
            minimum = min(minimum, 1 - distance * distance / 2)
    if minimum < 0.9999:
        raise SystemExit(f"Vectores incompatibles con la referencia. Coseno mínimo estimado {minimum:.6f}.")
    print(f"Coseno mínimo estimado frente a la referencia {minimum:.6f}.")


def main():
    parser = argparse.ArgumentParser(description="Exporta la galería de reconocimiento de iOS desde el corpus confirmado.")
    parser.add_argument("salida", type=Path)
    parser.add_argument("--comparar", type=Path, help="Comprueba una galería de referencia con tolerancia numérica.")
    args = parser.parse_args()
    output = args.salida.resolve()
    with tempfile.TemporaryDirectory(prefix="salones-vision-") as temporary:
        work = Path(temporary)
        manifest = work / "selection.json"
        manifest.write_text(json.dumps(entries()), encoding="utf-8")
        compiler = ["xcrun", "swiftc", "-O", HERE / "exportar-vision.swift", "-o", work / "exportar-vision"]
        subprocess.run(compiler, check=True)
        subprocess.run([work / "exportar-vision", CORPUS / "imagenes", manifest, output], check=True)
    if args.comparar:
        verify(output, args.comparar)
    print(f"SHA-256 {hashlib.sha256(output.read_bytes()).hexdigest()}")


if __name__ == "__main__":
    main()
