# Cuajimalpa · canchas, Montecito y Torre III

**28 de diciembre de 2026 · 500 zonas.** En los dos GLB había **41 troncos de la capa automática** sobre canchas, gradas, muros, pavimentos y caminos de 29 zonas. El nuevo modelo deja esas superficies libres de estos troncos. El plano conserva sus dos variantes de 1040 × 1000 píxeles sin cambios.

[Abrir las canchas en el atlas](index.html#CUA-193) · [Mediciones por zona](cua-ler/control.csv) · [Método y comparación con la versión anterior](README.md)

## Dónde se veía el problema

La detección de vegetación por color clasificaba como suelo plantable el césped sintético. En la vista desde el norte de las canchas se veían troncos cruzar la línea lateral y aparecer dentro del área de juego. En la misma cámara, tras el ajuste, se distingue la banda blanca continua y quedan copas sobre el borde exterior.

| Superficie del modelo | Zonas de ejemplo | Centros de tronco antes | Ahora |
|---|---|---:|---:|
| Pasto sintético | [CUA-156](index.html#CUA-156), [CUA-193](index.html#CUA-193), [CUA-199](index.html#CUA-199) | 12 | 0 |
| Muro de contención | [CUA-125](index.html#CUA-125), [CUA-207](index.html#CUA-207), [CUA-219](index.html#CUA-219) | 15 | 0 |
| Grada y descanso de la escalera | [CUA-219](index.html#CUA-219), [CUA-167](index.html#CUA-167) | 2 | 0 |
| Andador alto del Montecito | [CUA-169](index.html#CUA-169), [CUA-170](index.html#CUA-170) | 2 | 0 |
| Atrio de Torre III y andador lateral | [CUA-408](index.html#CUA-408), [CUA-409](index.html#CUA-409), [CUA-416](index.html#CUA-416), [CUA-487](index.html#CUA-487) | 7 | 0 |
| Camino vehicular y base del camino poniente | [CUA-064](index.html#CUA-064), [CUA-258](index.html#CUA-258) | 3 distintos | 0 |

La proyección del camino y la de su base se solapan. Se cuentan una vez los tres centros del conjunto. La comprobación usa el centro de la base de cada tronco en planta. Una copa que da sombra sobre el andador puede quedar visible.

## Qué cambió en 3D

[El visor](../../campus-cuajimalpa/app.js) comprueba cada candidato con un rayo vertical contra las piezas ya colocadas, incluidas las canchas después de moverlas o girarlas. [La capa compartida](../../campus/vista-unidad.js) busca suelo admitido cercano antes de descartar el candidato. Se conservan los árboles editables. Los troncos automáticos de los GLB pasan de 256 a 244. Las 41 coincidencias corregidas incluyen desplazamientos, de ahí que la reducción neta sea de 12.

La comparación del GLB sin marca identifica cambios en 69 zonas, incluidas aquellas donde solo cambia parte de una copa. La detección por color depende del renderizador. En la prueba local el visor anterior generó 257 árboles automáticos. Los recuentos de la tabla se obtienen de los GLB efectivamente guardados.

## Estacionamientos y recorridos

- El patio tras el auxiliar ocupa 512,63 m² de firme modelado. La capa observada dibuja otros 169,50 m² de piso rojizo. En [CUA-015](index.html#CUA-015) figuran ambas referencias y en [CUA-026](index.html#CUA-026) predomina la segunda. Se conservan por separado. Falta confirmar la delimitación de cajones y el paso entre la hilera del patio y el andador rojo.
- La [red de 53 nodos, 54 tramos y 10 destinos](../../campus-cuajimalpa/RUTAS.md) toca 107 zonas. Se conserva la llegada desde [Vasco de Quiroga](index.html#CUA-129) al [atrio de Torre III](index.html#CUA-115). La escalera hacia [básquetbol](index.html#CUA-166) sigue en la red. Verificar en campo los cruces de la calle frente a la sede, el desnivel y el estado de los accesos alternativos.

## Verificación

Con las [dependencias de la revisión](requirements.txt) y el historial de Git de `49b030d`, ejecutar desde la raíz.

```sh
python -B docs/revision-2500/cua-ler/verificar.py --detalle
node campus-cuajimalpa/verificar-empalmes.mjs
```

El control recorre las 500 zonas en las dos variantes del GLB y compara la proyección de los triángulos con los fustes. Los datos de [fuentes](../../campus-cuajimalpa/FUENTES.md) y [referencia aérea](../../campus-cuajimalpa/README.md) sirven para interpretar la maqueta. La revisión no incluye un nuevo levantamiento de árboles ni un recorrido en campo.
