# Azcapotzalco · accesos, andadores y edificios

**29 de diciembre de 2026.** Abre [AZC-170 en el atlas de calle](index.html?vista=calle#AZC-170). En la vista SV048 de CyADtv, de junio de 2019, se reconoce una señal peatonal junto a un seto interrumpido. Una copa cubre parte de la señal. La cámara cae cerca de AZC-169 y mira al cruce de AZC-170. El [registro de vistas](azc/streetview-vistas.csv) conserva el rumbo, las fechas y los límites de cada observación. La [ficha por zona](azc/streetview.csv) distingue las vistas útiles, las parciales y lo que queda por comprobar.

## Estacionamientos de Puerta 2 a Puerta 7

[Ampliar la comparación](azc/estacionamientos-comparados.png) · [Ocho paños y sus recuentos](#los-ocho-paños-de-estacionamiento) · [Prueba de geometría y píxeles](azc/revisar.py)

![Antes y después de las baterías de D, las isletas de H y HP y el paso de W al ramal de R](azc/estacionamientos-comparados.png)

Las dos plantas usan la orientación del PNG y del croquis, girada media vuelta respecto del dibujo de Gabriel. Se proyectaron los dos GLB de cada versión con los autos que genera el visor. El rojo identifica la calzada y los enlaces. La vía de doble sentido sigue la barda. La guarnición amarilla separa administrativos y conserva la abertura de Egresados. El azul abarca el paño de W fuera de la calzada.

- **[D](index.html#AZC-134).** La isleta paralela a la barda se sustituyó por 12 separadores transversales con 32 árboles. Se mantuvieron los 148 cajones oblicuos entre las filas arboladas. Junto al andador, Gabriel precisó que los autos se estacionan en cordón. Los 79 cajones perpendiculares de la versión anterior dieron paso a 35 paralelos de 6,10 × 2,55 m. La [prueba](azc/revisar.py) comprueba las marcas de los 35 y la alineación de los 25 autos simulados de esa fila. Las flechas alternadas son ilustrativas. En los 11 pasillos entre isletas hay al menos 6,08 m entre los extremos de las rayas y 4,71 m libres con los autos. Se midió la mayor franja recta que permanece despejada en toda la longitud común de cada par de isletas, sin simular giros.
- **[H y Egresados](index.html#AZC-170).** Tres isletas cortas con seis árboles separan 18 cajones en total. El andador queda al otro lado de las filas, frente a H.
- **[HP y K](index.html?vista=calle#AZC-298).** Los 94 cajones se distribuyen en seis filas que dejan libres las cabeceras y los tres separadores arbolados. Dos grupos de 15 franjas rematan los pasillos junto a K. Los pasos pintados son una interpretación visual de las vistas históricas y no añaden rutas.
- **[W y R](index.html#AZC-376).** Se conservaron los primeros diez cajones. Los tres del extremo quedan medio metro más cerca de W para seguir el margen oblicuo de la calzada. Caben 13 en vez de 11. El pasillo de maniobra deja 4,35 m libres con los autos ilustrativos. El ramal entre R y W mide 7,98 m en su tramo recto.

La tabla compara el resultado con `4346aaa`, que ya incorpora los cambios del andador. En Edge se exportaron las distintas versiones. La prueba contrasta primero el cordón de D frente a `d9db794` y luego las cuatro ventanas de esa versión frente a `4346aaa`. Comprueba que el canal alfa y la máscara de marca se conservan y que no hay cambios fuera de las ventanas. El ajuste de la [fachada de P3](index.html?vista=calle#AZC-469) y las torres de iluminación se aprecia en 3D.

| Sector | Píxeles distintos sin marca | Con marca |
|---|---:|---:|
| D, incluidas las plazas en cordón | 7 761 | 7 698 |
| H | 863 | 805 |
| HP | 4 328 | 4 238 |
| W | 88 | 88 |
| **Total frente a `4346aaa`** | **13 040** | **12 829** |

Solo la corrección de la fila frente a `d9db794` cambió 1 626 píxeles sin marca y 1 599 con marca en 15 zonas. La diferencia ocupa un rectángulo de 430 × 10 píxeles a partir de (208, 150). El GLB cambió en 18 zonas.

Del total frente a `4346aaa`, 12 995 píxeles del plano limpio y 11 677 del web igualan o superan el umbral de 12 niveles por canal. Los dos planos conservan las mismas dimensiones y transparencia. La maqueta sin marca tiene 634 669 triángulos y 19 296 nodos. La versión marcada tiene 19 330 nodos. El [entorno móvil](../../campus/entorno-movil.json) conserva 46 luminarias, con 38 en su posición anterior y ocho redistribuidas en las isletas de D. El archivo de rutas y los datos editables coinciden byte por byte con `4346aaa`.

## Comparación con aa60650

En la primera revisión del 29 de diciembre, [registrada en `4346aaa`](maps-azc.md#cambios-en-la-maqueta-a-partir-de-las-vistas-de-calle), cambiaron **38 de las 500 zonas**. Los cambios del plano se concentran en 32 de ellas. Se añadieron dos enlaces entre losas en el andador de HP a San Pablo, setos, papeleras y faroles. Se apartó un árbol de la pintura turquesa. Los paños de color son ilustrativos. En [AZC-256](index.html?vista=calle#AZC-256) no se distingue el pictograma que identificaría el uso del espacio.

| Zona de la intervención | Píxeles distintos sin marca | Con marca |
|---|---:|---:|
| [Franjas del vado de Puerta 2](index.html?vista=calle#AZC-006) | 22 | 22 |
| [Andador de HP a San Pablo](index.html?vista=calle#AZC-170) | 1 909 | 1 840 |
| [Cabeceras amarillas de las isletas](index.html?vista=calle#AZC-298) | 38 | 38 |
| [Cubierta del bicicletero entre K y W](index.html?vista=calle#AZC-300) | 45 | 45 |
| [Farol y papeleras de COSEI](index.html?vista=calle#AZC-316) | 9 | 9 |
| **Total frente a `aa60650`** | **2 023** | **1 954** |

Se exportaron `aa60650` y `4346aaa` en el mismo Edge. Se aplicaron al PNG de referencia únicamente las diferencias de color en las piezas modificadas. La [prueba de cinco ventanas disjuntas](azc/revisar.py) descarta cambios fuera de esos sectores. Los dos planos conservan los 1560 × 640 píxeles y cada valor alfa. La cubierta del bicicletero se ve bajo un panel semitransparente. El plano web conserva exactamente la misma máscara de marca y sus píxeles permanecen idénticos donde el plano limpio no cambió.

Con el umbral del atlas de 12 niveles por canal quedan **1 632 píxeles sin marca y 1 408 con marca**, en 31 zonas de cada variante. En [AZC-055](index.html#AZC-055) el cambio queda por debajo del umbral. El GLB limpio pasa de 622 375 a 630 279 triángulos. Los GLB sin marca y con marca tienen 18 858 y 18 892 nodos, respectivamente. El [entorno móvil](../../campus/entorno-movil.json) conserva sus 32 luminarias anteriores y añade 14. [La red](../../campus/rutas.json) coincide byte por byte con `aa60650`.

### Alcance de las comparaciones

| Referencia de Git | Zonas con cambio 2D al umbral | Con cambio de geometría 3D | Zonas distintas |
|---|---:|---:|---:|
| Primera revisión del 29 de diciembre, `4346aaa` frente a `aa60650` | 31 | 38 | 38 |
| Estacionamientos y fachada de P3, `d9db794` frente a `4346aaa` | 52 | 67 | 67 |
| Corrección de la fila de D frente a `d9db794` | 15 | 18 | 18 |
| Estacionamientos y fachada de P3, incluido el cordón, frente a `4346aaa` | 60 | 77 | 77 |
| Las tres revisiones del 29 de diciembre frente a `aa60650` | 71 | 88 | 88 |
| Acumulado del [atlas de las cinco unidades](README.md#resultados) para AZC frente a `49b030d` | 159 | 158 | 173 |

El recuento usa el PNG y el GLB sin marca. [modelo.py](modelo.py) compara los centros de los triángulos por zona, redondeados al centímetro de maqueta. Una misma zona puede cambiar en varias revisiones. No sumes las filas. Los resultados de Street View y del [cotejo satelital](maps-azc.md) tienen registros propios. Las imágenes históricas orientan el diseño. Quedan por comprobar la continuidad de los cruces, los desniveles y el mobiliario actual en campo.

## Revisión del 28 de diciembre

En [el atlas desde Puerta 7](index.html#AZC-439) elige **Capas** para seguir el recorrido y **Plano web** para cotejar el PNG. Los botones de Cardio, T, L y J amplían cada zona. Las medidas siguientes corresponden al modelo. Falta verificarlas en sitio.

## Del croquis de Gabriel a la maqueta

Comparamos su imagen anotada con la perspectiva original. Usamos Puerta 7, R, W y el estacionamiento para referir el dibujo al suelo del modelo. La vista en planta sirve para comprobar el lado de la barda, las conexiones y los espacios entre edificios. Los colores rojo y azul de la imagen identifican funciones. En el 3D solo la guarnición conserva su color de referencia.

- **Rojo.** La vía de doble sentido sigue la barda, pasa frente a R y W, continúa junto a administrativos y alcanza el colector de [Puerta 2](index.html#AZC-006) en el otro extremo. El ramal entre R y W se separa del eje principal. La calzada mide entre 5,32 y 7,09 m en los tramos rectos del modelo.
- **Azul.** [Los cajones de W](index.html#AZC-376) forman un rectángulo frente a la fachada que mira a Hanói. El paño contiene 615,7 m² fuera del eje vial comprobado, 13 topes y 6 autos ilustrativos. La jardinera W–P–R se conserva al otro lado del edificio.
- **Amarillo.** [El borde de administrativos](index.html#AZC-295) tiene un tramo largo y dos retornos. La apertura de Egresados respeta el control existente. La guarnición sobresale unos 15 cm en la maqueta. Los ejes peatonales n31–n32 y n48–n49 la cruzan. La pieza excluye el paso de autos y la distancia mínima de un auto estacionado a ese borde es de 3,10 m. No hay simulación de giros ni navegación vehicular en este tramo. Queda por verificar si existen rebajes.
- **[Gimnasio de Cardio](index.html#AZC-440).** La captura de Gabriel y los encuadres M111 y M112 sitúan su cubierta entre R y las multicanchas. Se añadió un volumen independiente de unos 15,5 × 19,9 m. La altura, fachada y posición exacta de la puerta requieren comprobación. No se creó una ruta a una entrada sin verificar.

![Calzada de Puerta 7 y encuentro de R y W](azc/vialidad.svg)

[Ampliar el detalle](azc/vialidad.svg) · [Plano actualizado](../../campus/plano_2d.png) · [Cotejo en Edge](maps-azc.md) · [500 fichas](azc/maps.csv)

## Las proporciones de T, L y J

Se contrastaron en conjunto las cubiertas y el espacio que queda entre ellas. Usamos la indicación de Gabriel sobre T, los encuadres M077, M078 y [M107](https://www.google.com/maps/@19.5037486,-99.1878053,61m/data=!3m1!1e3), las referencias aéreas del proyecto y la [documentación de los talleres](../../campus/REVISION_INTEGRAL_20_ZONAS_AZC_2026-11-22.md). La perspectiva y las sombras impiden fijar cotas de construcción.

| Edificio | Ajuste visible | Control sobre el modelo |
|---|---|---|
| [T](index.html#AZC-339) | Dos alas perpendiculares en L y patio abierto. La cubierta corta anterior quedaba casi oculta por L. | Cuerpo de 97 × 36 y ala de 30 × 66 en píxeles del croquis. Entre las cubiertas de T y L hay 2,88 m. |
| [L](index.html#AZC-346) | Nave alargada de talleres con cubierta de dientes de sierra. | Huella de 91 × 182, en proporción 1 a 2. El número de dientes es aproximado. |
| [J](index.html#AZC-325) | Cafetería con galería lateral y tragaluz cuadrado. | Cuerpo de 63 × 95, con andadores a los lados y paso hacia el patio. |

Se ajustaron dos andadores, cinco nodos y siete longitudes. [Los tres recorridos de control](../../campus/RUTAS.md) se comprobaron de ida y vuelta desde Puerta 2. El acceso a T sigue siendo interior.

## Exportación y alcance

Frente a [la revisión previa](https://github.com/gabrielhuav/navegacion-uam-equipo-00/blob/80ea8b1/docs/revision-2500/azcapotzalco.md) se exportaron las dos variantes de cada recurso. Para aislar los cambios del renderizado repetimos el dibujo de la base y la revisión en el mismo Edge. Aplicamos al PNG original las diferencias de los tres sectores y preservamos la marca existente. Se verificaron el encuadre de 1560 × 640 y el alfa. Cambiaron 45 419 píxeles del plano limpio y 32 391 del marcado. Los GLB tienen 18 640 y 18 674 nodos respectivamente.

Al cierre del 28 de diciembre, `aa60650` acumulaba frente a `49b030d` 115 zonas con cambio de plano al umbral de contraste y 121 con cambio de geometría. Eran 137 zonas distintas. El [acumulado actual](#alcance-de-las-comparaciones) incorpora las revisiones del andador y los estacionamientos.

### Tres vanos en Puerta 7

Las [vistas desde Hanói de julio de 2024 y mayo de 2026](maps-azc.md) permiten distinguir dos hojas rojas abiertas hacia dentro y un paso central más estrecho. Se representaron con dos portones, una isleta con guarniciones amarillas y el aviso de entrada peatonal. El control y la pluma mantienen su posición. El visor muestra «Puerta 7». El identificador `V3` sigue siendo vehicular y el dibujo del paso central no crea una ruta en la app.

En la sección de los postes, el paso central mide **0,96 m** y cada vano vehicular **2,80 m**. Son proporciones esquemáticas dentro de la abertura original del modelo. Las vistas sirven para ubicar los elementos. Los anchos reales y el sentido asignado a cada carril siguen pendientes de confirmación.

El [verificador de la vialidad](azc/verificar-vialidad.py) ensaya la continuidad del firme con un disco visto en planta. Si se excluye solo el brazo móvil de la pluma, desde los vanos hasta el colector pasa un disco de 2,788 m de diámetro junto a la caseta y otro de 2,800 m junto a la cancha. Con el brazo bajado en la maqueta, el diámetro cae a 0,715 m en ambos recorridos. Esta prueba conserva los obstáculos fijos y no simula el giro de un vehículo ni certifica el paso peatonal.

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

## Los ocho paños de estacionamiento

![Detalle de las filas, marcas y recorridos peatonales](azc/estacionamientos.svg)

[Ampliar las seis vistas](azc/estacionamientos.svg) · [Descargar las 500 zonas de estacionamiento](azc/estacionamientos.csv)

Hay 169 celdas con más de 0,01 m² de firme de los paños, 179 al incluir las conexiones y el vado V2, y 66 con topes. La capa **Vialidad** abarca 95 zonas y comparte superficie con un paño en 82. Los totales se solapan. La columna `firme_m2` del CSV de estacionamientos incluye el pavimento bajo la isleta y omite la pieza independiente de continuidad de la puerta. En AZC-439 son 103,303 m² frente a 169,97 m² de calzada en el atlas, que sí incluye el vado y descuenta los obstáculos fijos.

| ID | Referencia en el modelo | Asfalto del paño, m² | Topes de auto | Autos del visor |
|---|---|---:|---:|---:|
| `parking_0` | Puerta 2 y frente de A | 7 424,2 | 43 | 31 |
| `parking_1` | Frente de D hasta Egresados | 9 883,5 | 183 | 122 |
| `parking_2` | H, HP y K | 7 626,5 | 94 | 66 |
| `parking_3` | Puerta 5 y autobuses UAM | 5 949,4 | 33 | 21 |
| `parking_4` | Continuación de la vialidad de Puerta 5 | 3 345,8 | 0 | 0 |
| `parking_5` | Unión entre los paños 0 y 1 | 228,9 | 0 | 0 |
| `parking_6` | Caseta de Egresados y jardines de H | 1 774,4 | 18 | 13 |
| `parking_7` | Frente de W, incluido el firme compartido | 750,8 | 13 | 6 |
| **Total** | | **36 983,6** | **384** | **259** |

El visor añade 51 motos y cinco autobuses o camiones. Las posiciones proceden de [la simulación](../../campus/vehiculos-estacionados-azc.js). La ocupación y la capacidad real siguen sin medirse. La simulación recorre los cajones en orden. Al acortar la fila de D, cambió también la distribución de autos en otros paños. Las 259 carrocerías de auto quedan separadas entre sí. Las huellas de los vehículos estacionados quedan sobre firme y libres de troncos, guarniciones de estacionamiento, camellones, casetas de vigilancia y postes de iluminación revisados. El mínimo hasta un eje peatonal es 0,76 m del modelo. En 24 tramos hay más de un centímetro de eje proyectado sobre el firme. Estos datos describen la maqueta y no certifican una ruta accesible.

## Qué falta comprobar en sitio

En Puerta 7 queda confirmar el ancho útil junto al control, el recorrido a pie entre W y R, la pintura del cruce y los accesos reales a cada paño. La revisión técnica no incluyó un recorrido en campo. En el resto de la unidad siguen pendientes las siguientes comprobaciones.

1. **Puerta 5 y el paño vacío.** En [AZC-212](index.html#AZC-212), [215](index.html#AZC-215) y [216](index.html#AZC-216) se ven el borde, la parte central y la franja de la barda de `parking_4`. La primera fila que ensaya el generador necesita 5,34 m desde el borde, pero hasta el colector hay 5,317 m. El margen peatonal también afecta a esa fila. La otra coincide con el eje n18–n16. Se mantuvieron ambas reservas. En cambio, `parking_5` se dejó expresamente como unión de carriles en [AZC-015](index.html#AZC-015). Conviene distinguir si en el paño vacío hay cajones, isletas o una explanada de maniobras.
2. **Árboles y cajones.** En [el listado por zona](azc/estacionamientos.csv) las coincidencias de un tope con un tronco en planta bajaron de 15 a cero. Se excluyeron las rayas y topes de la detección automática de suelo verde y se reservaron las isletas que ya cuentan con árboles propios. Conviene ubicar el pie de los árboles y los límites de las isletas en AZC-011, 014, 024, 285–287, 293, 294, 299 y 300.
3. **Caseta de Egresados.** El modelo ya no presenta líneas completamente cubiertas por la guarnición en la prueba de cajones. Comprobar los extremos de fila, el ancho del paso junto a la pluma y los usos por lado.
4. **Paso entre paños de Puerta 2.** Seguir n125–n126–n127–n128–n129–n24 en [AZC-006](index.html#AZC-006), 007, 013, 024 y 036. Registrar dónde se cambia de lado, qué cruces están pintados y si hay guarnición o rampa. En Puerta 5, [AZC-078](index.html#AZC-078) corresponde al acceso peatonal y [082](index.html#AZC-082) al vado V2. En [Puerta 7](index.html#AZC-439) queda por comprobar adónde conduce el paso central desde la isleta.

El [registro de correcciones de campo del 16 de diciembre](../../MEMORIA_COMPARTIDA_CAMPUS.md) distingue las indicaciones de Gabriel de las medidas estimadas. Se respetaron las bahías de A, la caseta, V2 y la jardinera entre W, P y R en [AZC-394](index.html#AZC-394). La [revisión previa](../../campus/CONTRASTE_MAPS_100_ZONAS.md) documenta los límites de las vistas aéreas y panorámicas. Las revisiones del 28 y 29 de diciembre de 2026 usan los archivos del proyecto, consultas visuales y simulación local. No hubo recorrido de campo.

## Reproducir la comprobación

Desde la raíz, con Node 20, Python 3.12 y las [dependencias del atlas](requirements.txt), ejecuta las órdenes siguientes. Se necesitan los commits `49b030d`, `21e52d0`, `80ea8b1`, `aa60650`, `4346aaa` y `d9db794`. [modelo.mjs](azc/modelo.mjs) compara huellas y alturas de las piezas seleccionadas en ambas variantes del GLB y ejecuta el módulo de vehículos del visor. [revisar.py](azc/revisar.py) contrasta seis revisiones de los PNG y comprueba la fila de D, los pasillos y los 103 trazos de las bahías. [verificar-vialidad.py](azc/verificar-vialidad.py) comprueba la continuidad y los obstáculos de Puerta 7. [verificar_detalles_sv.py](azc/verificar_detalles_sv.py) revisa la geometría nueva, el contraste del plano y las luces. Para regenerar el CSV de los paños y los dos SVG, agrega `--csv --svg` al primer script de Python y `--svg` al segundo.

```sh
node campus/validacion/verificar_contrato_actual.mjs campus
node campus/verificar-estacionamientos-runtime.mjs
node campus/verificar-exclusion-estacionamientos.mjs
python -B docs/revision-2500/azc/revisar.py --contrastar
python -B docs/revision-2500/azc/verificar-vialidad.py
python -B docs/revision-2500/azc/comprobar-calzada.py
python -B docs/revision-2500/azc/verificar_edificios.py
python -B docs/revision-2500/azc/verificar_detalles_sv.py
python -B docs/revision-2500/auditar.py
python -B docs/revision-2500/azc/streetview.py
```

Para reproducir **las tres revisiones del 29 de diciembre** desde la raíz, ejecuta el siguiente código sobre los recursos actuales. Se obtienen 72 zonas con algún píxel distinto, 71 al umbral, 88 con cambio de geometría y 88 en la unión. Para aislar el cordón, cambia `modelo.BASE` a `"d9db794"` y comprueba que el resultado sea 15, 15, 18 y 18.

```python
import sys
sys.path.insert(0, "docs/revision-2500")
import modelo
from malla import ROOT, leer, malla

modelo.BASE = "aa60650"
campus = ROOT / "campus"
ids = modelo.Indice(malla("AZC")[1])
_, _, pixeles, contraste = modelo.comparar_planos(campus / "plano_2d_sin_marca.png", ids)
_, _, _, geometria = modelo.revisar_glb(
    campus / "UAM_Azcapotzalco_sin_marca.glb", leer(campus / "campus_editado.json"), ids)
print((pixeles > 0).sum(), (contraste > 0).sum(), geometria.sum(), ((contraste > 0) | geometria).sum())
```
