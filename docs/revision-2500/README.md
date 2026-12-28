# Revisión de 2,500 zonas de Salones UAM

**28 de diciembre de 2026 · 500 zonas por unidad.** Se cruzaron los planos y las maquetas del proyecto con las rutas, las huellas de los edificios y las referencias disponibles. La revisión es técnica. La distribución física de los cajones, las zonas de acceso restringido y los recorridos accesibles requieren comprobación en sitio.

[Atlas local](index.html) · [2,500 mediciones en CSV](zonas.csv) · [Resumen y huellas de archivos](resumen.json) · [Mapa de los estacionamientos de Azcapotzalco](azc/estacionamientos.svg)

## Cómo señalar una corrección

Abre `docs/revision-2500/index.html` desde el repositorio en tu navegador. Funciona sin servidor. En GitHub puedes consultar los informes y el CSV. El HTML interactivo requiere abrir el archivo local.

1. El atlas empieza en **AZC-215**, en el paño de estacionamiento que continúa desde Puerta 5. Selecciona **Ampliar zona** y alterna entre **Capas** y **Plano web**. Los polígonos dorados muestran la superficie del modelo. El tono claro corresponde al suelo identificado en la referencia. Los puntos pequeños de la ampliación indican centros de trazos y topes.
2. Indica dónde comienza y termina cada fila, hacia qué lado se estacionan los autos y por dónde se camina. Si hay un tramo de maniobras sin cajones, anótalo también. Para cambiar de zona puedes tocar el mapa, escribir el código o usar las flechas.
3. **Descargar notas** guarda el texto de todas las unidades en un JSON con los códigos de zona. Las notas se quedan en el navegador, sujetas a su política de almacenamiento local. Descárgalas antes de cerrar la página si necesitas conservarlas. No se envían ni modifican el modelo.

## Resultados

| Informe | Zonas | Destinos | Tramos | Zonas con ruta | Cambio 2D¹ | Cambio 3D² | Zonas con observaciones³ |
|---|---:|---:|---:|---:|---:|---:|---:|
| [Azcapotzalco](azcapotzalco.md) | 500 | 113 | 140 | 205 | 15 | 0 | 31 |
| [Cuajimalpa](cuajimalpa.md) | 500 | 10 | 54 | 107 | 0 | 69 | 29 |
| [Iztapalapa](iztapalapa.md) | 500 | 25 | 124 | 85 | 0 | 0 | 2 |
| [Lerma](lerma.md) | 500 | 22 | 101 | 70 | 3 | 85 | 31 |
| [Xochimilco](xochimilco.md) | 500 | 37 | 169 | 112 | 10 | 29 | 37 |
| **Total** | **2500** | **207** | **588** | **579** | **28** | **183** | **130** |

1. Al menos un píxel del plano sin marca con diferencia de 12 o más en algún canal de 8 bits. El CSV incluye también las diferencias menores. Los dos PNG de cada unidad conservan su tamaño y alfa.
2. Cambio del conjunto de centros de triángulos del GLB sin marca, en coordenadas de la escena redondeadas a centímetros. El orden de exportación, las texturas y el color quedan fuera de esta comparación. Los cambios de 2D y 3D pueden coincidir en una zona.
3. Zonas con un control específico documentado en los informes, incluidas correcciones y comprobaciones pendientes. Los autos simulados de Iztapalapa y Xochimilco pertenecen al visor. Sus cambios se contabilizan por separado en el CSV. Un cero en las columnas de imagen o geometría no descarta cambios en el visor.

En conjunto, **209 zonas distintas** muestran cambios en los planos al umbral indicado, en los triángulos de la maqueta o en los autos simulados de Iztapalapa y Xochimilco. El recuento excluye las variaciones exclusivas del visor de Lerma. Las 130 zonas con observaciones incluyen los puntos de comprobación en campo y las incidencias descritas en los controles específicos.

### Cambios y prioridades

- **Azcapotzalco.** Se recuperó la visibilidad de 93 trazos de moto y 10 de autobuses y camiones. Hay 321 topes representados y 220 coches decorativos. El paño 4 conserva 3,345.8 m² de modelo sin filas dibujadas. Falta confirmar su distribución con Gabriel. Revisar también 15 coincidencias en planta de topes con fustes y tres líneas ocultas por la guarnición. [Detalle de los siete paños](azcapotzalco.md).
- **Cuajimalpa.** La comprobación 3D de fustes en superficies reservadas pasó de 41 a cero al excluir losas, gradas, caminos y superficies deportivas de la detección automática. [Informe](cuajimalpa.md).
- **Iztapalapa.** Se despejó la ruta de la caseta 4 en [IZT-244](index.html#IZT-244) e [IZT-246](index.html#IZT-246). Se retiraron cuatro coches del visor. Se conservaron los planos y ambas maquetas. [Informe](iztapalapa.md).
- **Lerma.** Se representaron tres volúmenes de contexto como cubiertas a la misma altura superior. Dos obstruían 405.36 m de ejes en el modelo. Se filtraron fustes en caminos y senderos, trazos de cajones y coches decorativos en conflicto. [Informe](lerma.md).
- **Xochimilco.** Se excluyeron 156 rayas y 124 autos decorativos que intersectaban edificios, volúmenes, andadores o la red. Se conservaron las matrices de los 375 autos restantes. [Informe](xochimilco.md).

## Qué mide cada registro

- La [malla](malla.py) divide recursivamente el predio por el lado largo de su envolvente. Cada recorte contiene 1/500 del área de la unidad, con tolerancia relativa de 0.1 %. Los rectángulos juntos cubren el PNG completo. Las franjas de margen se asignan a la celda de borde para no perder píxeles. La visualización de la cuadrícula se limita al predio.
- `rect` y `foco` están en píxeles del PNG, con origen en la esquina superior izquierda. El primero es el rectángulo de conteo y el segundo encuadra la porción del predio. En un borde común, un punto se asigna a la celda de la derecha o de abajo. Cada píxel se atribuye por su centro. Los triángulos se cuentan por su centro tras las transformaciones del GLB.
- `predio_m2`, `asfalto_m2` y `observado_m2` son áreas del modelo a la escala del plano. La superficie de estacionamiento modelada y la capa de suelo observada pueden superponerse. No se suman. En los informes específicos se indica cuándo se recorta una superficie al predio o se incluyen las conexiones viales.
- `ruta_m` distribuye los metros declarados de cada arista entre los fragmentos que atraviesan las celdas. `ruta_sobre_firme_m` mide la parte del eje proyectada en un estacionamiento modelado. Puede corresponder a un cruce válido. Un mismo edificio o tramo puede tocar varias zonas. Los destinos se ubican en el nodo de llegada. Se comprueba que los datos editables, la red y la georreferencia de cada sede coincidan con `49b030d`.
- Se reasignaron por coordenadas **483 referencias** de la [auditoría histórica](../AUDITORIA_500_ZONAS.md). Las otras 17 carecen de punto en el PNG. Los números de aquella auditoría y del [estudio de rutas](../AUDITORIA_RUTAS.md) corresponden a divisiones distintas. No se inventaron nuevas vistas de calle.
- El número de líneas, topes y autos describe elementos de la representación. No es una estimación de capacidad ni de ocupación real.

## Reproducir

Con el historial de Git que incluye `49b030d48c3054dd788e819d9f6f8b8c2d3e61ff`, Node 20 y Python 3.12, desde la raíz en un entorno de Python aislado.

```sh
python -m pip install -r docs/revision-2500/requirements.txt
python -B docs/revision-2500/auditar.py
node auditar-rutas.mjs
node verificar-rutas.mjs
node verificar-alumbrado-uam.mjs
node sitio-web/verificar.mjs
```

La ejecución normal contrasta los tres resultados guardados. Con `--escribir`, `auditar.py` regenera `resumen.json`, `zonas.csv` y `datos.js`. Los controles específicos de cada sede se reproducen con las instrucciones de su informe antes de actualizar el atlas. El programa lee la referencia desde Git en memoria y usa los archivos canónicos de esta rama. El plano web del atlas conserva la marca.

## Apps de tienda

| Plano en Android | Maqueta en Android |
|---|---|
| <img src="plano-movil.png" width="270" alt="Vista 2D con los créditos juntos en el pie"> | <img src="maqueta-movil.png" width="270" alt="Vista 3D con un solo crédito del autor"> |


Las dos [fichas públicas](../tiendas/README.md) mostraban 0.6.2 el 28 de diciembre. La revisión y el cambio de créditos son posteriores. En las próximas compilaciones KMP el plano y la maqueta cargan las variantes sin marca repetida y el pie conserva una sola leyenda `copyright @gabrielhuav` junto a la atribución del mapa. Se conservan los créditos de fuentes y las marcas fijas en los visores web. [Prueba móvil](../../app-kmp/README.md).
