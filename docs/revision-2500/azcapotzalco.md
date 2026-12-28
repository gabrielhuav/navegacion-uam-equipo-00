# Azcapotzalco · los siete estacionamientos en 500 zonas

**El siguiente punto a comprobar con Gabriel es [AZC-215](index.html#AZC-215).** Al seguir el carril de Puerta 5 más allá de los autobuses y del estrechamiento entre paños, el plano muestra 3 345,8 m² de asfalto sin un solo cajón. Conviene señalar dónde empieza y termina cada fila real, hacia qué lado se estacionan los coches y por dónde se camina junto a la barda. El recuadro 05 permite ubicar ese espacio.

![Seis vistas del estacionamiento, con los conflictos entre topes y árboles en rosa y las líneas tapadas en naranja](azc/estacionamientos.svg)

[Abrir el diagrama a tamaño completo](azc/estacionamientos.svg) · [Descargar el detalle de las 500 zonas](azc/estacionamientos.csv) · [Plano actualizado](../../campus/plano_2d.png)

## Corrección del plano 2D

Frente a A, los 93 trazos de moto del GLB se perdían en el PNG. Al proyectarlos a 2 px/m, cada línea de 8 cm medía 0,16 píxeles. En el plano limpio de `49b030d`, los 3 388 píxeles entre x = 55…131 e y = 252…295 eran del mismo tono de asfalto. Ahora 462 se distinguen del fondo. Las cuatro filas representan 88 espacios ilustrativos.

Durante la exportación, [el visor](../../campus/app.js) centra los trazos de estas bahías en un píxel y les da un píxel de grosor. Conserva el largo y restaura las posiciones y escalas inmediatamente después del dibujo. El mismo criterio mejora los seis trazos de los camiones junto a Puerta 4 y los cuatro del marco de los autobuses de la UAM.

| Reserva | Zonas por centro de trazo | Píxeles cambiados con marca | Sin marca |
|---|---|---:|---:|
| Motos | [020](index.html#AZC-020), 021, 022, [023](index.html#AZC-023), 028, 029 | 382 | 505 |
| Camiones foráneos | 021, [064](index.html#AZC-064), 065 | 159 | 184 |
| Autobuses UAM | 087, [088](index.html#AZC-088), 089, 110 | 152 | 152 |
| **Total** | | **693** | **841** |

Se exportó dos veces con el mismo Chrome de Windows y el guardado del visor, antes y después del ajuste. El motor gráfico y las fuentes cambian píxeles ajenos al redibujar el archivo histórico completo. Por eso se aplicó a los PNG versionados solo la diferencia entre ambas pasadas del plano limpio. Se conservaron en el marcado los 148 píxeles de la diferencia donde ya intervenía la marca. La comparación final con `49b030d` confirma cero cambios fuera de las tres reservas y en el canal alfa. Las dos variantes siguen en 1560 × 640. Cada GLB regenerado se mantuvo idéntico entre ambas pruebas locales. Se conservaron los GLB versionados, la georreferencia y la red.

## Qué representa el modelo

De las 500 celdas de [igual superficie de predio](malla.py), **163** contienen más de 0,01 m² de asfalto de los siete paños editables. Al incluir los carriles de conexión y el vado V2, el total aumenta a **177**. Las 14 zonas adicionales están junto a la salida hacia Puerta 7 y el ramal de W. Hay topes en **57** zonas. Los recuentos por objeto usan su centro. Las superficies se recortan en cada celda.

| ID | Referencia en el modelo | Asfalto del paño, m² | Topes de auto | Autos del visor |
|---|---|---:|---:|---:|
| `parking_0` | Puerta 2 y frente de A | 7 424,2 | 43 | 31 |
| `parking_1` | Frente de D hasta Egresados | 9 883,5 | 128 | 89 |
| `parking_2` | H, HP y K | 7 626,5 | 101 | 64 |
| `parking_3` | Puerta 5 y autobuses UAM | 5 949,4 | 33 | 23 |
| `parking_4` | Continuación de la vialidad de Puerta 5 | 3 345,8 | 0 | 0 |
| `parking_5` | Unión entre los paños 0 y 1 | 228,9 | 0 | 0 |
| `parking_6` | Caseta de Egresados y jardines de H | 1 774,4 | 16 | 13 |
| **Total** | | **36 232,8** | **321** | **220** |

El visor añade 51 motos y cinco autobuses o camiones. Las posiciones proceden de [la simulación](../../campus/vehiculos-estacionados-azc.js). La ocupación y la capacidad real siguen sin medirse. Las 220 carrocerías de auto quedan separadas entre sí. Las huellas de los vehículos estacionados quedan sobre firme y libres de troncos, guarniciones de estacionamiento, camellones, casetas de vigilancia y postes de iluminación revisados. El mínimo hasta un eje peatonal es 2,25 m del modelo. En 24 tramos hay más de un centímetro de eje proyectado sobre el firme. Estos datos describen la maqueta y no certifican una ruta accesible.

## Prioridades para comprobar en sitio

1. **Puerta 5 y el paño vacío.** En [AZC-212](index.html#AZC-212), [215](index.html#AZC-215) y [216](index.html#AZC-216) se ven el borde, la parte central y la franja de la barda de `parking_4`. La primera fila que ensaya el generador necesita 5,34 m desde el borde, pero hasta el colector hay 5,317 m. El margen peatonal también afecta a esa fila. La otra coincide con el eje n18–n16. Se mantuvieron ambas reservas. En cambio, `parking_5` se dejó expresamente como unión de carriles en [AZC-015](index.html#AZC-015). Conviene distinguir si en el paño vacío hay cajones, isletas o una explanada de maniobras.
2. **Árboles y cajones.** El GLB contiene 1 178 fustes observados. En planta coinciden con 15 topes. Cinco están en [AZC-011](index.html#AZC-011), 014 y 024. Diez están en 285, [286](index.html#AZC-286), 287, 293, 297, 298 y 299. Conviene marcar la posición del pie de cada árbol y el borde de las isletas. El centro de una copa puede estar sobre los coches aunque el fuste nazca en otro sitio. Se conservaron los árboles y las filas.
3. **Caseta de Egresados.** En [AZC-167](index.html#AZC-167), 251 y 252 la guarnición alcanza la cota 0,39 m y tapa completamente tres líneas de 4,6 × 0,28 m que terminan a 0,345 m. Verificar dónde rematan las filas. En [AZC-168](index.html#AZC-168) está la caseta y las plumas ocupan 165 y 168. Falta identificar de qué lado estacionan alumnos y trabajadores.
4. **Paso entre paños de Puerta 2.** Seguir n125–n126–n127–n128–n129–n24 en [AZC-006](index.html#AZC-006), 007, 013, 024 y 036. Registrar dónde se cambia de lado, qué cruces están pintados y si hay guarnición o rampa. En Puerta 5, [AZC-078](index.html#AZC-078) corresponde al acceso peatonal y [082](index.html#AZC-082) al vado V2. Puerta 7 conserva su carácter vehicular en [439](index.html#AZC-439).

El [registro de correcciones de campo del 16 de diciembre](../../MEMORIA_COMPARTIDA_CAMPUS.md) distingue las indicaciones de Gabriel de las medidas estimadas. Se respetaron las bahías de A, la caseta, V2 y la jardinera entre W, P y R en [AZC-394](index.html#AZC-394). La [revisión previa](../../campus/CONTRASTE_MAPS_100_ZONAS.md) documenta los límites de las vistas aéreas y panorámicas. Esta revisión del 28 de diciembre de 2026 usa datos versionados y simulación local. No hubo recorrido de campo.

## Reproducir la comprobación

Desde la raíz, con Node 20, Python 3, Shapely 2, NumPy y Pillow, ejecutar lo siguiente. Sin `--csv` ni `--svg` la última orden solo lee los datos. `--contrastar` requiere el commit `49b030d` para verificar que el cambio se limita a las bahías. [modelo.mjs](azc/modelo.mjs) compara las huellas y alturas de las piezas seleccionadas en las dos variantes del GLB y ejecuta el módulo de vehículos del visor. [revisar.py](azc/revisar.py) verifica los 103 trazos especiales en el PNG limpio y genera el CSV y el diagrama.

```sh
node campus/validacion/verificar_contrato_actual.mjs campus
node campus/verificar-estacionamientos-runtime.mjs
node campus/verificar-exclusion-estacionamientos.mjs
python docs/revision-2500/azc/revisar.py --contrastar --csv --svg
```
