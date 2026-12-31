# Iztapalapa · estacionamientos y paso desde Caseta 4

**Cuatro coches del visor se cruzaban con el recorrido de Caseta 4.** Se retiraron tres en [IZT-244](index.html#IZT-244), alrededor de n5, y uno en [IZT-246](index.html#IZT-246), en la vuelta de n8. El trayecto [hasta la cafetería M_CAF](../../campus-iztapalapa/RUTAS.md) conserva sus 181,22 m. La llegada a Servicios M es otra.

| Antes · IZT-244 | Después · misma cámara |
|---|---|
| ![Fila de coches que intercepta el eje a la altura de n5](izt-xoc/IZT-antes.jpg) | ![Hueco libre a la derecha de los tres coches del extremo izquierdo](izt-xoc/IZT-despues.jpg) |

La cámara apunta a (65, −129) en metros locales. Las capturas muestran la maqueta sin superponer una ruta. Se comprobó la intersección con los segmentos n4–n5, n5–n6, n7–n8 y n8–n9. Un coche puede tocar ambos lados de una vuelta.

## Qué cubren las 500 zonas

[Mediciones por celda](izt-xoc/izt.csv) · [Abrir el plano](../../campus-iztapalapa/plano_2d.png) · [Abrir el visor autónomo](../../campus-iztapalapa/Visor_UAM_autonomo.html)

El estado editable no tiene estacionamientos rectangulares. En cambio, el visor y los GLB contienen **ocho superficies de referencia**. Dentro del predio ocupan 19 951,67 m² repartidos en 81 zonas con más de 0,01 m² de superficie. Los 31 volúmenes de contexto ocupan 18 470,50 m² en 106 zonas. Son estimaciones derivadas de la [lectura aérea del 16 de diciembre](../../campus-iztapalapa/README.md). Los coches solo aparecen en el visor completo. Se conservaron 451 de 455, con la misma posición, tamaño y orientación, distribuidos en 65 zonas. Las ocho superficies no equivalen necesariamente a ocho estacionamientos independientes.

| Superficies de referencia | Zonas que permiten localizarlas | Coches antes → después |
|---|---|---:|
| Poniente y remate sur | [076](index.html#IZT-076) y [106](index.html#IZT-106) | 276 → 276 |
| Oriente, junto a Caseta 4 | [247](index.html#IZT-247) y [250](index.html#IZT-250) | 78 → 74 |
| Costado de R y AS | [467](index.html#IZT-467) | 46 → 46 |
| Al oriente de W y dos franjas del sur | [428](index.html#IZT-428), [486](index.html#IZT-486) y [436](index.html#IZT-436) | 55 → 55 |

Las zonas de la tabla corresponden a los centros de las superficies. Las cifras de coches cubren cada polígono completo. La [franja norte](../../campus-iztapalapa/referencia-zona-1.js), el [núcleo](../../campus-iztapalapa/referencia-zona-2.js) y el [sector sur](../../campus-iztapalapa/referencia-zona-3.js) conservan los contornos y giros anteriores. Se mantuvieron también los 2 286 árboles observados, los dos GLB y los PNG de 1920 × 2000. La corrección afecta solo a la representación de los coches.

## Comprobaciones pendientes

1. En [IZT-248](index.html#IZT-248), 244 y 246, localizar sobre el terreno el paso desde Michoacán, sus bordes y el giro junto a la cubierta. Las líneas del grafo son aproximadas. Los cuatro huecos de la simulación no prueban un ancho libre ni la existencia de un paso señalizado.
2. En [IZT-041](index.html#IZT-041) contrastar la vialidad observada con el distribuidor de El Gallito. El acceso conserva su carácter vehicular. En [068](index.html#IZT-068) y [428](index.html#IZT-428) hay árboles editables dentro de la superficie de estacionamiento. Verificar si corresponden a isletas antes de ajustar las hileras.
3. El edificio W se conserva en [IZT-425](index.html#IZT-425). Hace falta identificar un paso continuo entre las construcciones del brazo sur antes de ofrecer una ruta. [Fuentes y alcance](../../campus-iztapalapa/FUENTES.md)

## Repetir la revisión de las dos unidades

El 28 de diciembre de 2026 se comparó la base `49b030d` con las dos maquetas locales en Chrome. [capturar.mjs](izt-xoc/capturar.mjs) mide las matrices de cada carrocería y línea visible y fija la cámara. Simula tiempo seco y no escribe en los archivos del editor. [verificar.py](izt-xoc/verificar.py) contrasta los rectángulos completos con las huellas, construcciones de contexto, losas de `paths` y segmentos del grafo. Exige que se conserven todas las matrices sin conflicto, comprueba las rayas de las dos variantes GLB y coteja ambos CSV. Los objetos se atribuyen por su centro. Las áreas se recortan a la parte de predio de cada [celda](malla.py).

Desde la raíz, con Node 20, Chrome, Python 3.12 y las [dependencias comunes](requirements.txt), se puede ejecutar en PowerShell lo siguiente. El último comando admite `--csv` para regenerar las tablas.

```powershell
$salida = Join-Path ([System.IO.Path]::GetTempPath()) 'uam-izt-xoc'
npm install --prefix $salida --ignore-scripts playwright-core@1.57.0
node docs/revision-2500/izt-xoc/capturar.mjs $salida
python docs/revision-2500/izt-xoc/verificar.py (Join-Path $salida 'mediciones.json')
```

El control de perímetro de Iztapalapa verificó cuatro vanos y ocho ejes en ambos GLB. El ajuste de diez controles tiene un RMS interno de 3,58 m. La precisión absoluta y las condiciones actuales del plantel requieren visita. [Resultados de Xochimilco](xochimilco.md)
