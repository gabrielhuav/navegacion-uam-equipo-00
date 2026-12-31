# Xochimilco · estacionamientos y andadores en 500 zonas

**El andador entre los edificios y el borde del estacionamiento queda libre de coches en [XOC-318](index.html#XOC-318).** En esa celda se retiraron seis carrocerías y nueve rayas. El problema se repetía junto a otros edificios y sobre el trazado peatonal. La revisión del 28 de diciembre de 2026 corrigió 124 coches del visor y 156 rayas del modelo en 37 zonas distintas.

| Antes · XOC-318 | Después · misma cámara |
|---|---|
| ![Tres coches ocupan la franja clara del andador](izt-xoc/XOC-antes.jpg) | ![La franja clara queda despejada y los demás coches mantienen su lugar](izt-xoc/XOC-despues.jpg) |

[Mediciones de las 500 zonas](izt-xoc/xoc.csv) · [Plano de 800 × 2120](../../campus-xochimilco/plano_2d.png) · [Visor autónomo](../../campus-xochimilco/Visor_UAM_autonomo.html)

## Dónde estaban los conflictos

Se midieron los rectángulos completos de las piezas, incluso en filas giradas. Se conservaron en su lugar los **375 coches** y las **365 rayas** que quedaban libres. Son elementos ilustrativos. Una raya representa una división y no equivale a un cajón.

| Obstáculo del modelo | Coches que lo tocaban | Rayas que lo tocaban | Zonas de ejemplo |
|---|---:|---:|---|
| Edificios I, S y N | 50 | 78 | [351](index.html#XOC-351), [452](index.html#XOC-452), [465](index.html#XOC-465) |
| Volumen de teja al sur de I y cubierta al oriente de S | 23 | 42 | [358](index.html#XOC-358), [474](index.html#XOC-474), [486](index.html#XOC-486) |
| Losas de andador del estado editable | 49 | 35 | [316](index.html#XOC-316), [318](index.html#XOC-318), [412](index.html#XOC-412) |
| Ejes de la red peatonal | 3 | 1 | [111](index.html#XOC-111), [355](index.html#XOC-355), [493](index.html#XOC-493) |

El coche de XOC-493 se cuenta en dos filas porque coincidía con la losa y con n154–n155, junto a Picnic. El de XOC-111 alcanzaba n8–n9 y n9–n10 junto al estacionamiento norte. En XOC-355 una raya y una carrocería se cruzaban con n91–n92, al sur de I. Los dos volúmenes de contexto parten del suelo en el GLB. Su uso y la posibilidad de pasar por debajo en el plantel siguen por confirmar.

## Qué se conservó y qué falta comprobar

| Paño editable | Rayas antes → después | Coches antes → después | Qué revisar en sitio |
|---|---:|---:|---|
| `parking_0` | 152 → 134 | 95 → 83 | Confirmar el límite del paso peatonal junto al borde poniente, entre [230](index.html#XOC-230) y [318](index.html#XOC-318). |
| `parking_1` | 66 → 49 | 34 → 24 | Ubicar el cruce transversal y distinguir la pintura real en [410](index.html#XOC-410), 412 y 416. |
| `parking_2` | 255 → 176 | 153 → 93 | Verificar si hay aparcamiento o jardín al sur de S. Se conservó el paño, que se solapa con S en 1 389,24 m² y con N en 186,06 m². |
| `parking_3` | 48 → 6 | 15 → 1 | El asfalto abarca 387,92 m² de I y 1 021,66 m² del volumen de teja. Contrastar el límite con la franja observada al oriente, en [370](index.html#XOC-370). |

Los cuatro paños editables suman **14 740,65 m²** dentro del predio en 67 zonas. Las siete superficies de [referencia aérea](../../campus-xochimilco/README.md) ocupan **9 512,75 m²** en 57 zonas y conservan 174 coches adicionales. Cada cobertura usa un umbral de 0,01 m² por celda. La franja de [XOC-481](index.html#XOC-481) queda sin autos al proteger el andador, aunque la [referencia sur](../../campus-xochimilco/referencia-zona-3.js) registra vehículos. Hace falta confirmar dónde acaba la vialidad y dónde empieza el paso a Picnic. Se mantuvieron los contornos, los 37 edificios, los 1 936 árboles observados, los seis vanos, los tres empalmes y las [rutas aproximadas](../../campus-xochimilco/RUTAS.md).

## Evidencia y límites

La comparación usa la base `49b030d`. Se reconstruyó el visor y se exportaron ambos GLB y ambos planos con el guardado del editor. Los coches son exclusivos del visor completo. Las 156 rayas retiradas se verificaron en las dos variantes del GLB. En cada PNG se aplicaron al archivo histórico solo los 289 píxeles de la diferencia entre las exportaciones anterior y posterior del mismo Chrome. Así se evitó trasladar las diferencias generales de color entre motores. El alfa y los límites permanecen intactos.

[Procedimiento reproducible](iztapalapa.md#repetir-la-revisión-de-las-dos-unidades) · [Fuentes de la unidad](../../campus-xochimilco/FUENTES.md)

Los controles de perímetro y compactación pasaron con las dos exportaciones. El verificador histórico de Xochimilco se repitió en memoria normalizando los saltos CRLF a LF y decodificando los espacios de la ruta de Windows. Su comparación literal falla con esos saltos de línea. La georreferencia se mantuvo intacta. El RMS interno de sus once controles es 2,18 m. No se verificaron en campo los estacionamientos, accesos ni condiciones de circulación.
