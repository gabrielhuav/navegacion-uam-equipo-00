# Reconocimiento de edificios en iOS

La galería usa Apple Vision revisión 1 y la selección confirmada de Azcapotzalco del corpus del curso. El 23 de diciembre de 2026, el titular autorizó usar las fotos del curso para el reconocimiento y distribuir la galería de vectores. El exportador lee las copias con caras pixeladas del manifiesto versionado. El corpus privado de Internet y las imágenes originales quedan fuera de esta galería. [Inventario del corpus](../../../entrenamiento/corpus/uam/ficha.md) · [Copia confirmada](../../../entrenamiento/corpus/uam/solo_caras/README.md) · [Similitud de imágenes con Vision](https://developer.apple.com/documentation/vision/analyzing-image-similarity-with-feature-print)

De las 157 entradas, se usan 118 exteriores únicas de 22 grupos. Se excluyen 29 interiores y 10 duplicados.

| Clase | Fotos | Grupos |
| --- | ---: | ---: |
| T | 50 | 17 |
| I | 8 | 5 |
| G | 7 | 3 |
| W | 6 | 3 |
| P2 | 6 | 3 |
| otro | 41 | 10 |

La galería distribuida contiene 354 vectores unitarios de 2 048 valores `Float32`, tres por foto, e identificadores consecutivos que permiten agrupar las vistas de cada referencia. Las referencias se generan con la toma íntegra y dos vistas que conservan los primeros o últimos 66 % del eje largo. La consulta usa el cuadro completo. Vision recibe `CVPixelBuffer` en BGRA y aplica `.centerCrop`. El cálculo toma el mayor coseno por foto y promedia las tres mejores fotos de cada clase.

## Reproducción

La regeneración se ejecuta en macOS con Python 3 y las herramientas de Xcode seleccionadas. Desde la raíz del repositorio, ejecuta el siguiente comando.

```sh
python3 app-kmp/iosApp/reconocimiento/exportar-vision.py /tmp/salones-uam-vision.json \
  --comparar app-kmp/iosApp/reconocimiento/uam_azcapotzalco_vision.json
```

El script comprueba el inventario y los hashes de las imágenes seleccionadas antes de usar Vision. No necesita red, los originales privados, una cuenta ni un modelo descargado. La comparación exige la misma configuración, los mismos identificadores y un coseno estimado de al menos 0,9999 para cada vector correspondiente. Así se admiten diferencias pequeñas de punto flotante. El SHA-256 de la galería de referencia es `0251476ebdc7cd4ab23e289266d7927dfefad0e8c3628d16a333161d631d9432`.

## Resultados y límites

Cada consulta excluyó todas las referencias de su grupo. Una segunda exclusión por grupo, dentro de las referencias restantes, ajustó el umbral para T. Con el promedio de tres fotos por clase se obtuvieron 41 aciertos entre 50 consultas de T y 4 falsos positivos. Eso equivale a 91,1 % de precisión y 82 % de recuperación. Con una foto por clase fueron 35 aciertos y 5 falsos positivos. Con dos, 39 aciertos y 5 falsos positivos.

El umbral de T incluido en la galería es 0,8708294. I, G, W, P2 y `otro` siguen compitiendo al comparar la imagen. La evaluación no encontró un umbral estable para las otras cuatro clases, de modo que el reconocimiento por cámara confirma únicamente T. Los demás destinos siguen disponibles en Ruta. Sin aplicar umbrales, el promedio de tres fotos acertó 64 de 118 consultas.

La evaluación se ejecutó en macOS con fotos del curso. En una copia de prueba de la compilación 14 se contrastaron la votación y la apertura de la ruta. El iPhone propuso T con una imagen del curso y abrió la ruta manual desde Puerta 2. Una foto de G no activó la confirmación. En simulador también se comprobó el rechazo con poca luz. Falta repetir el ensayo en campo, con la cámara frente a T, y medir la precisión de la votación en condiciones reales. [Registro de las versiones públicas](../../../docs/publicacion/0.6.1/PUBLICACION.md)
