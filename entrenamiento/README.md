# Reconocimiento de edificios en UAM Azcapotzalco

La cámara compara imágenes con una galería local de Azcapotzalco. No envía ni guarda los cuadros. El reconocimiento es experimental y la evaluación del corpus no sustituye una prueba de campo.

## Galería de iOS

iPhone y iPad usan [Apple Vision y los vectores del corpus del curso](../app-kmp/iosApp/reconocimiento/README.md). Solo se confirma el Edificio T. La cámara en vivo y el recorrido con imágenes de prueba se comprobaron por separado. Falta la prueba frente a la fachada. Las nuevas redes de las otras cuatro unidades se usan desde Ruta y carecen de galería.

## Galerías de Android

Android permite elegir **Actual (0.5.0)**, **Maestro confirmado** o **Combinado experimental**. Actual es la opción predeterminada. Se conservan sus assets y el AAB histórico. Las otras cuatro unidades UAM tienen identidad visual propia, pero no cuentan con una galería habilitada.

1. MobileNetV3Large, preentrenada en ImageNet y congelada, convierte cada imagen en un vector de 960 números.
2. Cada galería conserva los vectores de sus fotos de referencia, tres vistas por foto.
3. El teléfono compara cada cuadro según el método y los umbrales de la galería elegida y vota entre siete cuadros. Si la confianza es insuficiente, no confirma el edificio.
4. El reconocimiento sólo ofrece una ruta cuando el destino existe en el grafo del campus.

La combinada no mejora todos los indicadores de Azcapotzalco. [Comparación y límites](comparacion_corpus/RESULTADOS.md) · [Método y reproducción histórica](comparacion_corpus/README.md).

## Datos y scripts de Azcapotzalco

- [Ficha del corpus UAM](corpus/uam/ficha.md) y [derivado revisado con caras pixeladas](corpus/uam/solo_caras/README.md). La nueva galería de ese derivado sigue siendo una candidata y no se empaqueta en la app.
- `modelo/galeria_uam.py` genera la galería del Edificio T y documenta su evaluación y umbral. `modelo/exportar_tflite.py` exporta el extractor, que conserva el nombre histórico `escom_embeddings.tflite` y se sigue usando en UAM.
- Las tres galerías de la app se conservan en `app-kmp/androidApp/src/main/assets/reconocimiento/`.

Los originales y las correspondencias permanecen privados. Antes de agregar archivos, revisar que no contengan nombres, rutas privadas ni metadatos GPS. Las reglas de Git no reemplazan la revisión humana.

Con el corpus privado y las dependencias de `modelo/requirements.txt`, se puede regenerar la galería UAM con:

```sh
python modelo/galeria_uam.py <corpus-campus> <modelo.tflite> <campus/rutas.json> <salida>
```

Los recursos activos de ESCOM se mantienen en [Salones IPN](https://github.com/gabrielhuav/Salones-IPN/tree/main/entrenamiento), con acceso al repositorio. La evaluación conjunta anterior a la separación permanece como registro histórico reproducible.
