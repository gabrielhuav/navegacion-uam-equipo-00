"""Audita un video local y devuelve índices de base cero para la revisión visual.

Python 3.12, opencv-python-headless 4.10.0.84 y numpy 1.26.4.
Lee la pista de imagen a frecuencia constante. No exporta medios.
"""

import argparse
import hashlib
import json
import math
from pathlib import Path

import cv2 as cv


def seleccionar(filas, fps):
    """Cada fila aporta índice, PTS en ms, diferencia media BGR y nitidez."""
    inicio = 0.0
    corte = -1.0
    mejor = -1.0
    elegido = None
    muestras = []
    candidatos = 0
    error_ms = 0.0
    total = 0
    for indice, pts, cambio, nitidez in filas:
        if indice != total or not math.isfinite(pts):
            raise ValueError(f"Secuencia incompleta en el cuadro {total}")
        total += 1
        t = indice / fps
        error_ms = max(error_ms, abs(pts - 1000 * t))
        posible_corte = cambio > 34 and t - corte > .55
        if posible_corte:
            candidatos += 1
            corte = t
        if t - inicio >= 6 or (posible_corte and t - inicio >= .55):
            muestras.append(elegido)
            inicio, mejor = t, -1.0
        valor = nitidez / (1 + cambio / 30)
        if valor > mejor:
            elegido, mejor = indice, valor
    if elegido is None:
        raise ValueError("No hay fotogramas decodificados")
    muestras.append(elegido)
    return dict(leidos=total, desfase_max_ms=round(error_ms, 4),
                cambios_candidatos=candidatos, muestras=len(muestras), indices=muestras)


def cuadros(video):
    anterior = None
    indice = 0
    while True:
        ok, imagen = video.read()
        if not ok:
            return
        reducido = cv.resize(imagen, (224, 126), interpolation=cv.INTER_LINEAR)
        gris = cv.cvtColor(reducido, cv.COLOR_BGR2GRAY)
        cambio = 0 if anterior is None else cv.norm(anterior, reducido, cv.NORM_L1) / reducido.size
        nitidez = cv.meanStdDev(cv.Laplacian(gris, cv.CV_16S))[1][0, 0]
        yield indice, video.get(cv.CAP_PROP_POS_MSEC), cambio, nitidez
        anterior = reducido
        indice += 1


def analizar(ruta):
    if not ruta.is_file():
        raise FileNotFoundError(ruta)
    video = cv.VideoCapture(str(ruta), cv.CAP_FFMPEG, [cv.CAP_PROP_N_THREADS, 4])
    try:
        fps = video.get(cv.CAP_PROP_FPS)
        previstos = int(video.get(cv.CAP_PROP_FRAME_COUNT))
        if not video.isOpened() or fps <= 0 or previstos <= 0:
            raise ValueError(f"Sin duración o frecuencia fiable en {ruta.name}")
        datos = seleccionar(cuadros(video), fps)
    finally:
        video.release()
    if datos["leidos"] != previstos or datos["desfase_max_ms"] > 500 / fps:
        raise ValueError(f"Revisar continuidad o frecuencia variable en {ruta.name}: {datos['leidos']}/{previstos}")
    with ruta.open("rb") as archivo:
        huella = hashlib.file_digest(archivo, "sha256").hexdigest()
    return dict(archivo=ruta.name, sha256=huella, fps=fps, previstos=previstos, **datos)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("videos", type=Path, nargs="+")
    cv.setNumThreads(1)
    for ruta in parser.parse_args().videos:
        print(json.dumps(analizar(ruta), ensure_ascii=False), flush=True)
