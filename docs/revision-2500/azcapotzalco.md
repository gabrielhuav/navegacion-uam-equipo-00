# Azcapotzalco · de Puerta 7 a los estacionamientos en 500 zonas

**Empieza en [AZC-439, Puerta 7](index.html#AZC-439).** El modelo muestra dos portones rojos y el paso peatonal central. Los carriles se unen en la calzada de doble sentido que pasa frente al gimnasio de R y los laboratorios de W hasta los estacionamientos que enlazan con San Pablo. Frente a R, el recorte del edificio se llevaba parte de la calzada. La sección pasó de 3,85 a 5,32 m de ancho en la maqueta.

![Comparación del pavimento y los obstáculos de la vialidad junto a W y R antes y después de la corrección](azc/vialidad.svg)

[Ampliar la comparación](azc/vialidad.svg) · [Cotejo de Maps por franjas en Edge](maps-azc.md) · [Plano actualizado](../../campus/plano_2d.png) · [Detalle por zona](azc/estacionamientos.csv)

## Cómo seguir la calzada

En el atlas, selecciona **Vialidad** y alterna **Capas** con **Plano web**. Sigue la banda violeta en ambos sentidos. Las zonas siguientes identifican puntos de revisión del dibujo. El grafo de la app sigue siendo peatonal.

| Punto | Qué comprobar |
|---|---|
| [Puerta 7](index.html#AZC-439) y [aproximación a la caseta](index.html#AZC-438) | Mira desde Hanói hacia el campus. El carril de la izquierda describe la curva junto a la cancha. El de la derecha pasa al lado de la caseta. En medio se ve la isleta con el aviso «Entrada peatonal». |
| [Gimnasio de R](index.html#AZC-385) y [franja junto a Hanoi](index.html#AZC-386) | El pavimento sigue la fachada. El poste lateral queda fuera de la calzada. En el cruce peatonal de n49 a n50 se interrumpe la pintura central. |
| [Encuentro de W y R](index.html#AZC-378) y [frente de W](index.html#AZC-376) | La transición enlaza con el tramo ancho ante W. La boca del ramal queda libre de guiones. El ramal termina junto a la jardinera entre W, P y R. |
| [Estacionamiento junto a HP](index.html#AZC-283), [frente de D](index.html#AZC-043) y [San Pablo · Puerta 2](index.html#AZC-006) | La calzada comparte asfalto con los paños del estacionamiento. Falta confirmar la distribución de isletas, cruces y accesos en campo. |

### Tres vanos en Puerta 7

Las [vistas desde Hanói de julio de 2024 y mayo de 2026](maps-azc.md) permiten distinguir dos hojas rojas abiertas hacia dentro y un paso central más estrecho. Se representaron con dos portones, una isleta con guarniciones amarillas y el aviso de entrada peatonal. El control y la pluma mantienen su posición. El visor muestra «Puerta 7». El identificador `V3` sigue siendo vehicular y el dibujo del paso central no crea una ruta en la app.

En la sección de los postes, el paso central mide **0,96 m** y cada vano vehicular **2,80 m**. Son proporciones esquemáticas dentro de la abertura original del modelo. Las vistas sirven para ubicar los elementos. Los anchos reales y el sentido asignado a cada carril siguen pendientes de confirmación.

El [verificador de la vialidad](azc/verificar-vialidad.py) ensaya la continuidad del firme con un disco visto en planta. Si se excluye solo el brazo móvil de la pluma, desde los vanos hasta el colector pasa un disco de 2,788 m de diámetro junto a la caseta y otro de 2,800 m junto a la cancha. Con el brazo bajado en la maqueta, el diámetro cae a 0,715 m en ambos recorridos. Esta prueba conserva los obstáculos fijos y no simula el giro de un vehículo ni certifica el paso peatonal.

### Qué cambió frente a W y R

El [cotejo visual por franjas en Edge](maps-azc.md) orientó la ubicación de la calzada, la franja verde y el cruce. Gabriel indicó el doble sentido. Todas las medidas siguientes proceden de las geometrías de los dos GLB, a escala de la maqueta.

- **Calzada.** La banda cambia de ancho antes de llegar a las esquinas de R. En el tramo recto pasó de 3,848 a 5,317 m. El [verificador](azc/verificar-vialidad.py) comprueba que un disco de 5,313 m de diámetro puede avanzar sin tocar obstáculos entre las secciones x = 1160 y x = 1460 del croquis. La prueba llega hasta la aproximación a la caseta. No evalúa maniobras en la pluma ni el gálibo de autobuses.
- **Cruces.** El eje n48–n49 atravesaba 0,538 m de un tronco. Ahora está libre. Frente a R, el borde de la calzada queda a 0,288 m de la línea de recorrido. Entre n49 y n50 se cruza el firme al mismo nivel. Las rutas conservan sus nodos y tramos. La proximidad del pavimento al eje no acredita una acera segregada ni accesibilidad. En el extremo de n32–n47 junto a W se mantiene un solape previo de 0,024 m con la envolvente del edificio.
- **Arbolado y pintura.** Para liberar la calzada se reubicaron cinco árboles editables, siete de la capa observada y una luminaria lateral. Al completar la curva en V3 se desplazó un sexto árbol editable al margen verde. Cada GLB conserva los 240 identificadores editables del modelo, incluidos 212 de árboles y palmeras y ocho de jacarandas. La capa observada mantiene sus 1 178 fustes. Se añadieron siete piezas de calzada y siete guiones de eje entre W y R. El perímetro, los edificios y la georreferencia se conservaron.

### Cómo se comprobó la exportación

La referencia de Puerta 7 es `21e52d0`. Se exportó antes y después con la misma versión de Chrome en Windows. El renderizado local de la vegetación y de la marca difiere del histórico incluso sin cambios de código. Se incorporó solo la diferencia del sector a los archivos canónicos, conservando las superficies, imágenes, materiales y árboles ajenos a la intervención.

Cada GLB incorporó 54 nodos, 14 de la calzada y su pintura y 40 del acceso V3, incluidos los grupos que organizan las piezas. El resultado tiene **18 588 nodos con marca** y **18 554 sin marca**. Ambas variantes contienen el aviso de entrada peatonal.

Los dos planos mantienen el encuadre de 1560 × 640 y el canal alfa. Los límites de la tabla incluyen los dos extremos y están en píxeles desde la esquina superior izquierda del PNG. Se protegieron los 403 píxeles que coincidían con la marca.

| Sector | x | y | Cambios sin marca | Cambios con marca | Protegidos |
|---|---|---|---:|---:|---:|
| Calzada frente a W y R | 1009…1292 | 139…168 | 1 572 | 1 337 | 235 |
| Tres vanos y curva de V3 | 1296…1321 | 145…163 | 199 | 31 | 168 |
| **Total frente a `21e52d0`** | | | **1 771** | **1 368** | **403** |

En la revisión completa contra `49b030d`, que también abarca las bahías de A y Puerta 5, hay **30 zonas distintas con cambios**. Son 27 en el plano al umbral del atlas y 14 en geometría 3D, con 11 en común. Los cambios acumulados suman 2 612 píxeles del plano limpio y 2 061 del marcado.

## Bahías de motos, autobuses y camiones

Frente a A, los 93 trazos de moto del GLB se perdían en el PNG. Al proyectarlos a 2 px/m, cada línea de 8 cm medía 0,16 píxeles. En el plano limpio de `49b030d`, los 3 388 píxeles entre x = 55…131 e y = 252…295 eran del mismo tono de asfalto. Ahora 462 se distinguen del fondo. Las cuatro filas representan 88 espacios ilustrativos.

Durante la exportación, [el visor](../../campus/app.js) centra los trazos de estas bahías en un píxel y les da un píxel de grosor. Conserva el largo y restaura las posiciones y escalas inmediatamente después del dibujo. El mismo criterio mejora los seis trazos de los camiones junto a Puerta 4 y los cuatro del marco de los autobuses de la UAM.

| Reserva | Zonas por centro de trazo | Píxeles cambiados con marca | Sin marca |
|---|---|---:|---:|
| Motos | [020](index.html#AZC-020), 021, 022, [023](index.html#AZC-023), 028, 029 | 382 | 505 |
| Camiones foráneos | 021, [064](index.html#AZC-064), 065 | 159 | 184 |
| Autobuses UAM | 087, [088](index.html#AZC-088), 089, 110 | 152 | 152 |
| **Total** | | **693** | **841** |

Para aislar este primer ajuste se comparan `49b030d` y `21e52d0`. Se conservaron los 148 píxeles donde ya intervenía la marca. La comparación confirma que los cambios se limitaron a las tres reservas y que el canal alfa permaneció intacto. Los GLB no cambiaron en esta primera intervención.

## Los siete paños de estacionamiento

![Seis vistas del estacionamiento, con los conflictos entre topes y árboles en rosa y las líneas tapadas en naranja](azc/estacionamientos.svg)

[Ampliar las seis vistas](azc/estacionamientos.svg) · [Descargar las 500 zonas de estacionamiento](azc/estacionamientos.csv)

De las 500 celdas de [igual superficie de predio](malla.py), **163** contienen más de 0,01 m² de asfalto de los siete paños editables. Al incluir los carriles de conexión y el vado V2, el total aumenta a **177**. Las 14 zonas adicionales están junto a la salida hacia Puerta 7 y el ramal de W. Hay topes en **57** zonas. Los recuentos por objeto usan su centro. Las superficies se recortan en cada celda.

En el [CSV de estacionamientos](azc/estacionamientos.csv) cambió el área de firme de nueve celdas, 376–378, 383–386 y 438–439. La columna `firme_m2` inventaría la superficie bruta de los paños y sus conexiones. Cuenta el pavimento bajo la isleta y omite la pieza independiente `Continuidad_vehicular_Puerta_7`. En [AZC-439](index.html#AZC-439) registra 103,303 m². Para seguir la bifurcación usa **Vialidad** en el atlas. Esta capa incorpora el vado completo y descuenta la isleta, las guarniciones y las bases fijas de casetas. En la misma celda da 169,97 m² de calzada.

El filtro **Vialidad** del atlas identifica la calzada en 80 zonas, incluidos los vados y el pavimento compartido. En 66 de ellas, parte de la calzada ya está incluida en los paños. Por ejemplo, [AZC-385](index.html#AZC-385) tiene 71,57 m² de vialidad fuera de los paños y [AZC-283](index.html#AZC-283) tiene 111,16 m² de vialidad dentro del estacionamiento. La casilla de superficie de estacionamiento del [CSV general](zonas.csv) cuenta los paños por separado para evitar sumar dos veces el asfalto.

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

## Qué falta comprobar en sitio

En Puerta 7 queda confirmar el ancho útil junto al control, el recorrido a pie entre W y R, la pintura del cruce y los accesos reales a cada paño. La revisión técnica no incluyó un recorrido en campo. En el resto de la unidad siguen pendientes las siguientes comprobaciones.

1. **Puerta 5 y el paño vacío.** En [AZC-212](index.html#AZC-212), [215](index.html#AZC-215) y [216](index.html#AZC-216) se ven el borde, la parte central y la franja de la barda de `parking_4`. La primera fila que ensaya el generador necesita 5,34 m desde el borde, pero hasta el colector hay 5,317 m. El margen peatonal también afecta a esa fila. La otra coincide con el eje n18–n16. Se mantuvieron ambas reservas. En cambio, `parking_5` se dejó expresamente como unión de carriles en [AZC-015](index.html#AZC-015). Conviene distinguir si en el paño vacío hay cajones, isletas o una explanada de maniobras.
2. **Árboles y cajones.** El GLB contiene 1 178 fustes observados. En planta coinciden con 15 topes. Cinco están en [AZC-011](index.html#AZC-011), 014 y 024. Diez están en 285, [286](index.html#AZC-286), 287, 293, 297, 298 y 299. Conviene marcar la posición del pie de cada árbol y el borde de las isletas. El centro de una copa puede estar sobre los coches aunque el fuste nazca en otro sitio. Se conservaron los árboles y las filas.
3. **Caseta de Egresados.** En [AZC-167](index.html#AZC-167), 251 y 252 la guarnición alcanza la cota 0,39 m y tapa completamente tres líneas de 4,6 × 0,28 m que terminan a 0,345 m. Verificar dónde rematan las filas. En [AZC-168](index.html#AZC-168) está la caseta y las plumas ocupan 165 y 168. Falta identificar de qué lado estacionan alumnos y trabajadores.
4. **Paso entre paños de Puerta 2.** Seguir n125–n126–n127–n128–n129–n24 en [AZC-006](index.html#AZC-006), 007, 013, 024 y 036. Registrar dónde se cambia de lado, qué cruces están pintados y si hay guarnición o rampa. En Puerta 5, [AZC-078](index.html#AZC-078) corresponde al acceso peatonal y [082](index.html#AZC-082) al vado V2. En [Puerta 7](index.html#AZC-439) queda por comprobar adónde conduce el paso central desde la isleta.

El [registro de correcciones de campo del 16 de diciembre](../../MEMORIA_COMPARTIDA_CAMPUS.md) distingue las indicaciones de Gabriel de las medidas estimadas. Se respetaron las bahías de A, la caseta, V2 y la jardinera entre W, P y R en [AZC-394](index.html#AZC-394). La [revisión previa](../../campus/CONTRASTE_MAPS_100_ZONAS.md) documenta los límites de las vistas aéreas y panorámicas. Esta revisión del 28 de diciembre de 2026 usa datos versionados y simulación local. No hubo recorrido de campo.

## Reproducir la comprobación

Desde la raíz, con Node 20, Python 3.12 y las [dependencias del atlas](requirements.txt), ejecuta las órdenes siguientes. Se necesitan los commits `49b030d` y `21e52d0`. [modelo.mjs](azc/modelo.mjs) compara huellas y alturas de las piezas seleccionadas en ambas variantes del GLB y ejecuta el módulo de vehículos del visor. [revisar.py](azc/revisar.py) contrasta los dos pasos de los PNG y comprueba los 103 trazos de las bahías. [verificar-vialidad.py](azc/verificar-vialidad.py) comprueba la continuidad y los obstáculos de Puerta 7. Para regenerar el CSV y las imágenes, agrega `--csv --svg` al primer script de Python y `--svg` al segundo.

```sh
node campus/validacion/verificar_contrato_actual.mjs campus
node campus/verificar-estacionamientos-runtime.mjs
node campus/verificar-exclusion-estacionamientos.mjs
python -B docs/revision-2500/azc/revisar.py --contrastar
python -B docs/revision-2500/azc/verificar-vialidad.py
```
