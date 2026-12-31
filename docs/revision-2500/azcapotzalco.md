# Azcapotzalco · accesos, andadores y edificios

**29 de diciembre de 2026.** Abre [AZC-170 en el atlas de calle](index.html?vista=calle#AZC-170). En la vista SV048 de CyADtv, de junio de 2019, se reconoce una señal peatonal junto a un seto interrumpido. Una copa cubre parte de la señal. La cámara cae cerca de AZC-169 y mira al cruce de AZC-170. El [registro de vistas](azc/streetview-vistas.csv) conserva el rumbo, las fechas y los límites de cada observación. La [ficha por zona](azc/streetview.csv) distingue las vistas útiles, las parciales y lo que queda por comprobar.

## Exteriores del recorrido virtual

El [guion del recorrido](../../campus/recorrido-azc.json) dura 3 min 40 s. Alterna 18 vistas del campus y seis interiores. El atlas mide el GLB exterior de cada unidad. El archivo `interiores-azc.glb` contiene el puente de E hacia H y los cortes de C, I, J, L y W. Estas escenas quedan fuera del conteo de las 500 zonas.

La segunda revisión de exteriores cambia **10 zonas** frente a `e1031cf`. Los paños y el rótulo de C ocupan seis zonas. La letra y la bajante de G se ubican en otra, el mobiliario de la plaza en una más y la cartelera de K en dos. Se añadieron 90 nodos y 5 768 triángulos en cada GLB. Los [aparatos de M](index.html#AZC-422) mantienen su geometría. En [10:43–10:48](https://www.youtube.com/watch?v=LetAjZQyGjs&t=643s) se aprecian tubos rojos y asientos oscuros. Se ajustaron los materiales de 27 tubos y aros y seis asientos y pedales en [el gimnasio exterior](../../campus/recintos-deportivos.js).

Desde `5916347`, las dos revisiones del [detalle exterior](../../campus/detalles-recorrido-azc.js) abarcan **29 zonas distintas**. El GLB sin marca pasa de 637 676 a 651 484 triángulos y el marcado de 637 742 a 651 550. El grupo `Detalles_recorrido_exteriores_AZC` reúne 318 nodos y 13 808 triángulos. El dibujo del plano y el muestreo de suelo omiten este grupo. Se conservaron ambos PNG canónicos byte por byte, la georreferencia, los datos editables, los 133 nodos de ruta, los 140 tramos y los 113 destinos.

| Parada | Zonas de Azcapotzalco | Referencia y decisión |
|---|---|---|
| 4 · Edificio C | 148, 189, 190, 193, [194](index.html#AZC-194) y 205 | En [6:41–6:43](https://www.youtube.com/watch?v=eQDEis3RD5E&t=401s) la letra roja sobresale del paño claro bajo la última abertura horizontal hacia F. Se estimó la modulación a partir de la altura entre pisos. |
| 6 · Plaza Roja | [201](index.html#AZC-201) | En [6:05–6:13](https://www.youtube.com/watch?v=eQDEis3RD5E&t=365s) y [6:23](https://www.youtube.com/watch?v=eQDEis3RD5E&t=383s) se distinguen losas largas sobre tierra, el borde de concreto, faroles de globo y papeleras. Las vistas SV014 y SV708 ayudan a ubicar las bancas. Dos módulos contiguos por lado siguen el paso n72–n71. Se omite cada elemento si la red invade su reserva de 3,20 m. |
| Bordes de Plaza Roja, hacia E y F | 189, [195](index.html#AZC-195), 197, 205, 211, 213 y 224 | [Setos y papeleras en 7:03–7:18](https://www.youtube.com/watch?v=eQDEis3RD5E&t=423s), corpus 0025 y vistas SV015, SV706 y SV707. El follaje sigue los claros de los setos existentes. Para ver la poda de cerca, gira la cámara manual hacia las galerías. |
| 7 · Edificio G | [177](index.html#AZC-177) | En [4:47–4:56](https://www.youtube.com/watch?v=TfcZUu2xgD8&t=287s) se ve la g minúscula con una bajante clara a su derecha. Para verla en la maqueta, gira hacia el extremo de la fachada que se une con E, del lado de Plaza Roja. |
| 11 · COSEI | 233, 234, [316](index.html#AZC-316), 317, 318, 319, 324 y 325 | El [desnivel en 6:51](https://www.youtube.com/watch?v=rU-4eFuBX2g&t=411s) y las fotos 0018, 0020 y 0157 orientan los cantos claros y la sombra bajo cada uno de los seis escalones del modelo. Las bandas de loseta ocre dejan libres los canales longitudinales de la terraza. |
| 12 · Biblioteca I | 245 y [328](index.html#AZC-328) | [Frente de la plaza en 2:44](https://www.youtube.com/watch?v=eQDEis3RD5E&t=164s) y fotos 0018, 0020 y 0141. Las cortinas grises y los avisos sin texto ocupan los registros inferiores del ventanal. Se conservaron los perfiles y las dos hojas del acceso. |
| 17 · Jardín entre J y K | [279](index.html#AZC-279) y 281 | En [1:33](https://www.youtube.com/watch?v=eQDEis3RD5E&t=93s) y [1:48](https://www.youtube.com/watch?v=eQDEis3RD5E&t=108s) se observa por ambos lados la galería de K frente a las yucas. A nivel peatonal se aprecia el despiece del muro blanco con la cartelera y los avisos sin texto. |
| 23 · Fútbol 7 | 493, 494, 495 y [496](index.html#AZC-496) | [Grada y malla en 11:28–11:44](https://www.youtube.com/watch?v=LetAjZQyGjs&t=688s) y fotos 0072 y 0073. La malla baja de rombos lleva postes y soleras sobre el murete blanco. Las zancas y los puntales sostienen los asientos a ambos lados de la escalera. |

**Prueba en la maqueta.** En cada GLB se comprobaron 11 posiciones por toma exterior. Ninguno de los 198 rayos centrales encontró un objeto físico a menos de 5 m, excluidos los paneles gráficos de la marca. En ambas variantes, las bancas, los setos y los demás obstáculos nuevos dejaron libre una franja de 1,80 m sobre la red a alturas de 0,60, 0,80, 1, 1,80 y 2,20 m. La prueba excluye el acabado del piso y los cantos de la propia escalera.

Las [fichas de calle](azc/streetview-vistas.csv) conservan sus fechas y rumbos. Las referencias de video y del corpus de la UAM complementan esas observaciones. Queda por confirmar en sitio la posición y el número de bancas, la altura de la poda, las medidas de la escalinata, la disposición actual de los avisos y el tamaño de la malla.

## Jardín de D y detalles del recorrido

En **Recorrido virtual** del visor completo, la segunda toma sigue el jardín señalado por Gabriel junto a la barda de D. La primera versión, `ad97bff`, tenía 18 tomas exteriores y duraba 2 min 40 s. El [verificador](../../campus/verificar-recorrido.mjs) contrasta el guion con el visor autónomo y comprueba los desplazamientos de cámara contra el GLB. Las tomas se unen mediante fundidos. No definen un itinerario peatonal.

Entre `d92852d` y `ad97bff` cambiaron **7 zonas del plano y 19 de la maqueta**. El GLB sin marca pasó de 636 327 a 637 676 triángulos.

- **Jardín y borde de D** en [AZC-133](index.html#AZC-133), 135, 157, 158, 159 y 164. La franja de 297,30 m² incluye el remate y ocupa suelo que en parte ya era verde. Se retiraron 235,39 m² de asfalto de `parking_1`. La [prueba geométrica](azc/revisar.py) sitúa los cuatro troncos dentro del césped. Las distancias entre ejes son de 24,04, 22,70 y 25,37 m. La cantidad y las medidas son aproximaciones de la maqueta. Se conservan los 34 cajones de la barda, la calzada y la fila junto al andador.
- **Recorte del firme de D** en AZC-040, 127, 128, 134 y 139. Al dividir las caras del asfalto y la guarnición cambian centros de triángulos contabilizados en estas cinco zonas, sin diferencias en el PNG.
- **Plaza Roja** en AZC-189, 194, 195, 197, 200 y [202](index.html#AZC-202). Se detallaron los [collarines y remates de los faroles](https://www.youtube.com/watch?v=eQDEis3RD5E&t=383s) y las [tapas y bocas de las papeleras](https://www.youtube.com/watch?v=eQDEis3RD5E&t=423s). Solo cambió un píxel del plano en esta plaza, en la columna 505 y la fila 437 de AZC-202, contando desde cero.
- **Sistemas Escolares** en [AZC-339](index.html#AZC-339) y 361. Las [ventanillas de T](https://www.youtube.com/watch?v=rU-4eFuBX2g&t=501s) llevan un canto claro. En AZC-339 también se añadieron avisos sin texto en el cristal. Su posición y número son ilustrativos.

| Comparación con `d92852d` | Píxeles del jardín | Plaza Roja | Total distinto | Con diferencia ≥12 |
|---|---:|---:|---:|---:|
| Plano sin marca | 1 421 | 1 | 1 422 | 1 364 |
| Plano con marca | 1 413 | 1 | 1 414 | 1 349 |

Ambos planos conservan los 1560 × 640 píxeles y cada valor del canal alfa. La máscara de la marca, la georreferencia y la red se mantienen.

## Estacionamientos de Puerta 2 a Puerta 7

La imagen comparativa muestra el corte anterior. Para revisar los cambios del 30 de diciembre usa la [planta actual de estacionamientos](azc/estacionamientos.svg) y la [vista de H y HP](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=95d01a4&sector=integracion-h-hp).

[Ampliar la comparación](azc/estacionamientos-comparados.png) · [Ocho paños y sus recuentos](#los-ocho-paños-de-estacionamiento) · [Prueba de geometría y píxeles](azc/revisar.py)

![Dos cordones en D, autos enfrentados en W, línea amarilla hacia la calzada e isletas de H y HP](azc/estacionamientos-comparados.png)

Las plantas usan la orientación del PNG y del croquis, girada media vuelta respecto del dibujo de Gabriel. Se proyectaron los dos GLB de cada versión con los autos que genera el visor. El rojo identifica la calzada de doble sentido y los enlaces. El turquesa destaca la nueva fila junto a la barda de D. El azul abarca el paño de W fuera de la calzada. La línea amarilla continua de W y la guarnición de administrativos son piezas distintas.

- **[D, junto a la barda](index.html#AZC-039).** Gabriel indicó que también se estacionan autos al otro lado de la calzada. La fila nueva tiene 34 cajones en cordón y 23 coches ilustrativos. Sigue la inclinación de la barda sin ocupar el carril. La vista ampliada muestra parte de esa fila.
- **[D, junto al andador](index.html#AZC-134).** Junto a D quedan 23 plazas y 14 autos en cordón. Se dejó libre la salida del paso de E y se retiraron las posiciones de la franja de profesores. La [prueba](azc/revisar.py) comprueba las dos filas en cordón y los 152 topes oblicuos del centro.
- **Pasillos interiores de D.** Las 12 isletas transversales tienen 32 árboles. En los 11 pasillos entre isletas hay al menos 6,08 m entre extremos de las rayas y 4,81 m libres con los autos. Se midió la mayor franja recta que permanece despejada en toda la longitud común de cada par de isletas. Las flechas alternadas son ilustrativas.
- **[H y Egresados](index.html#AZC-170).** Las cinco isletas con diez árboles reúnen 40 cajones a 22°. En la vista inicial hay cuatro autos por lado en cada una. Las primeras cuatro aportan 32 lugares al paño de H. La quinta ocupa el frente de HP y aporta ocho de los 198 de ese paño. Hay otras tres islas de ocho autos en el tramo que viene de la caseta de E. La divisoria junto a la caseta conserva diez plazas. Las cantidades reproducen la distribución indicada por Gabriel. Las dimensiones son aproximadas.
- **[HP y K](index.html?vista=calle#AZC-298).** En [la vista desde W](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=95d01a4&sector=estacionamiento-k) se ven cuatro islas largas con 20 árboles. Las diez hileras diagonales reúnen 135 cajones. La más cercana a HP se desplazó 0,93 m hacia el andador. Los 13 lugares paralelos a K dejan libres dos pasos de cebra que enlazan con el andador. La banda del lado de la carretera mantiene 42 plazas en seis isletas, con cuatro por lado en las cinco primeras y dos en [la última](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=95d01a4&sector=cierre-k-w). Entre las dos bandas, el carril de 3,50 m va de W hacia H y la salida. Se conservan las rutas y los dos pasos a nivel.
- **[Muro de W](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=95d01a4&sector=muro-w).** El paso peatonal de 1,35 m de ancho discurre detrás de una fila continua de 11 lugares y conecta el pórtico con la rampa. Cada uno de los cinco pasillos entre hileras deja libres al menos 4,60 m en el modelo, incluso cuando están ocupados todos los cajones. El paño de la fachada hacia Hanói sigue siendo independiente.
- **[W y R](index.html#AZC-376).** Gabriel confirmó la separación amarilla y los dos sentidos de los autos. Los 13 cajones del lado de la calzada miran hacia W. De los siete en sentido contrario, cinco están junto al pórtico y dos hacia R. Se ensanchó el asfalto solo en los extremos y se desplazaron tres troncos estimados hasta el borde de los cajones. Los anexos, la rampa de servicio y el giro peatonal en n32 conservan su posición. El visor coloca nueve coches de un lado y cuatro del otro.
- **Paso frente a W.** La [prueba de calzada](azc/comprobar-calzada.py) sigue un eje con dos desvíos suaves desde el extremo de la batería hasta el ramal R–W. Una franja de 3,69 m de ancho centrada en ese eje queda sobre el firme y libre de obstáculos, incluidos los autos simulados. El ramal mide 7,98 m en su tramo recto. Estas medidas describen la planta, sin simular el giro de un auto real. La línea de pintura amarilla tiene 0,44 m de ancho y se cruza a nivel por n48–n49.

**Corrección de D y W, `b6c6c06` frente a `1d595c8`.** El cordón junto a la barda cambió 1 408 píxeles del plano limpio y 1 407 del marcado. El frente de W cambió 891 en cada variante. De los 2 299 y 2 298 píxeles distintos, 2 297 y 2 296 respectivamente alcanzan el umbral de 12 niveles por canal. En los dos PNG se detecta amarillo con ese contraste en las 100 columnas completas de la línea de W. La prueba proyecta su eje desde el GLB y admite un píxel vecino por el grosor del trazo.

La tabla compara `b6c6c06` con `4346aaa`, que ya incorpora los cambios del andador. Las distintas versiones se exportaron en Edge. La [prueba](azc/revisar.py) contrasta cada revisión con su referencia, comprueba el canal alfa y la máscara de marca y descarta cambios fuera de los sectores afectados. La [fachada de P3](index.html?vista=calle#AZC-469) y las torres de iluminación se aprecian en 3D.

| Sector | Píxeles distintos sin marca | Con marca |
|---|---:|---:|
| D, incluidas las dos filas en cordón | 9 169 | 9 105 |
| H | 863 | 805 |
| HP | 4 328 | 4 238 |
| W | 858 | 858 |
| **Total frente a `4346aaa`** | **15 218** | **15 006** |

En W se modificaron píxeles de la revisión anterior. Por eso la diferencia de W frente a `4346aaa` es menor que frente a `1d595c8`. La corrección del andador de D en `1d595c8` frente a `d9db794` había cambiado 1 626 píxeles sin marca y 1 599 con marca en 15 zonas. El GLB cambió entonces en 18 zonas.

Del total frente a `4346aaa`, 15 171 píxeles del plano limpio y 13 852 del web igualan o superan el umbral de 12 niveles por canal. Los dos planos conservan las mismas dimensiones y transparencia. El [entorno móvil](../../campus/entorno-movil.json) conserva 46 luminarias, con 38 en su posición anterior y ocho redistribuidas en las isletas de D. El archivo de rutas y los datos editables coinciden byte por byte con `4346aaa`.

## Alcorque de la palmera del patio de H

En `8738e3d` se añadieron el borde bajo y la tierra al pie de la palmera de [AZC-267](index.html#AZC-267). El alcorque que ya estaba en el patio sigue en su sitio. La [vista del patio y la referencia de noviembre de 2016](../../campus/README.md#patio-de-h--29-de-diciembre-de-2026) orientan la identificación. El radio exterior de 0,91 m es una estimación de la maqueta.

Frente a `b6c6c06`, solo cambió esa zona en 3D. Pasó de 3 176 a 3 572 triángulos. Los 396 triángulos adicionales elevan el total del GLB sin marca a 636 327. Hay 19 431 nodos sin marca y 19 465 con marca. La pieza se excluye al exportar el plano y al calcular el suelo para plantar árboles. Ambos PNG y la red permanecen idénticos.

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
| Cordón junto al andador de D, `1d595c8` frente a `d9db794` | 15 | 18 | 18 |
| Cordón de la barda de D y filas de W, `b6c6c06` frente a `1d595c8` | 20 | 19 | 20 |
| Alcorque de H, `8738e3d` frente a `b6c6c06` | 0 | 1 | 1 |
| Estacionamientos, fachada de P3 y alcorque de H frente a `4346aaa` | 70 | 84 | 85 |
| Primeras cinco revisiones del 29 de diciembre, `8738e3d` frente a `aa60650` | 81 | 95 | 96 |
| Jardín de D y detalles del recorrido, `ad97bff` frente a `d92852d` | 7 | 19 | 19 |
| Primeras seis revisiones del 29 de diciembre, `ad97bff` frente a `aa60650` | 82 | 103 | 104 |
| Primera revisión del recorrido, `e1031cf` frente a `5916347` | 0 | 22 | 22 |
| Segunda revisión del recorrido frente a `e1031cf` | 0 | 10 | 10 |
| Ambas revisiones del recorrido frente a `5916347` | 0 | 29 | 29 |
| Primeras siete revisiones del 29 de diciembre, `e1031cf` frente a `aa60650` | 82 | 121 | 122 |
| Las ocho revisiones del 29 de diciembre frente a `aa60650` | 82 | 127 | 128 |
| Acumulado del [atlas de las cinco unidades](README.md#resultados) para AZC frente a `49b030d` | 160 | 185 | 200 |

El recuento usa el PNG y el GLB sin marca. [modelo.py](modelo.py) compara los centros de los triángulos por zona, redondeados al centímetro de maqueta. Una misma zona puede cambiar en varias revisiones. No sumes las filas. Los resultados de Street View y del [cotejo satelital](maps-azc.md) tienen registros propios. Las imágenes históricas orientan el diseño. Quedan por comprobar la continuidad de los cruces, los desniveles y el mobiliario actual en campo.

## Revisión del 28 de diciembre

En [el atlas desde Puerta 7](index.html#AZC-439) elige **Capas** para seguir el recorrido y **Plano web** para cotejar el PNG. Los botones de Cardio, T, L y J amplían cada zona. Las medidas siguientes corresponden al modelo. Falta verificarlas en sitio.

## Del croquis de Gabriel a la maqueta

Comparamos su imagen anotada con la perspectiva original. Usamos Puerta 7, R, W y el estacionamiento para referir el dibujo al suelo del modelo. La vista en planta sirve para comprobar el lado de la barda, las conexiones y los espacios entre edificios. Los colores rojo y azul de la imagen identifican funciones. En el 3D se representan en amarillo la guarnición de administrativos y la pintura de W.

- **Rojo.** La vía de doble sentido sigue la barda, pasa frente a R y W, continúa junto a administrativos y alcanza el colector de [Puerta 2](index.html#AZC-006) en el otro extremo. El ramal entre R y W se separa del eje principal. La calzada mide entre 5,32 y 7,09 m en los tramos rectos del modelo. En el [corte del dibujo](azc/vialidad.svg) frente a R, a x = 1345 del croquis, el ancho pasó de 3,85 a 5,63 m. El mínimo de diseño de 5,32 m corresponde a los 12 píxeles de ancho a x = 1430.
- **Azul.** [Los cajones de W](index.html#AZC-376) quedan frente a la fachada que mira a Hanói. El paño actual contiene 683,3 m² fuera de la calzada comprobada, 20 topes y 13 autos ilustrativos. La jardinera W–P–R se conserva al otro lado del edificio.
- **Amarillo.** [El borde de administrativos](index.html#AZC-295) llega hasta la línea amarilla del lado de W. Su extremo junto al pórtico se une al bordillo gris. La [caseta frente a E](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=95d01a4&sector=caseta-eh) es la única entrada para autos y motos del personal. Con las plumas cerradas, la prueba de conectividad sobre el asfalto descarta un paso lateral de 60 cm. La guarnición sobresale unos 15 cm en la maqueta. Los ejes peatonales n31–n32 y n48–n49 la cruzan. La pieza excluye el paso de autos y la distancia mínima simulada de un auto estacionado a ese borde es ahora de 0,902 m. No hay simulación de giros ni navegación vehicular en este tramo. Queda por verificar si existen rebajes.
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

En el inventario de 500 zonas hay 178 celdas con más de 0,01 m² de firme y 91 con topes. La columna `firme_m2` incluye pavimento bajo las isletas. La tabla suma las superficies de cada paño, redondeadas a una décima de metro cuadrado. La esquina oblicua de K sigue el borde de la vía exterior. El firme de esa vía se contabiliza aparte de los ocho paños.

| ID | Referencia en el modelo | Asfalto del paño, m² | Topes de auto | Autos del visor |
|---|---|---:|---:|---:|
| `parking_0` | Puerta 2 y frente de A | 8 392,6 | 123 | 76 |
| `parking_1` | Frente de D hasta Egresados | 9 870,8 | 209 | 158 |
| `parking_2` | H, HP, K y muro de W | 7 573,1 | 198 | 163 |
| `parking_3` | Puerta 5 y autobuses UAM | 5 949,4 | 33 | 21 |
| `parking_4` | Continuación de la vialidad de Puerta 5 | 3 345,8 | 0 | 0 |
| `parking_5` | Unión entre los paños 0 y 1 | 228,9 | 0 | 0 |
| `parking_6` | Caseta de Egresados y jardines de H | 1 677,5 | 32 | 32 |
| `parking_7` | Frente de W, incluido el firme compartido | 818,4 | 20 | 13 |
| **Total** | | **37 856,5** | **615** | **463** |

El visor añade 51 motos y cinco autobuses o camiones. Las posiciones proceden de [la simulación](../../campus/vehiculos-estacionados-azc.js). La ocupación y la capacidad real siguen sin medirse. La simulación recorre los cajones en orden. Al añadir la fila de la barda de D, cambió también la distribución de autos en otros paños. Las 463 carrocerías de auto quedan separadas entre sí. Las huellas de los vehículos estacionados quedan sobre firme y libres de troncos, guarniciones de estacionamiento, camellones, casetas de vigilancia y postes de iluminación revisados. El mínimo hasta un eje peatonal es 1,09 m del modelo. En 20 tramos hay más de un centímetro de eje proyectado sobre el firme. Estos datos describen la maqueta y no certifican una ruta accesible.

## Qué falta comprobar en sitio

En Puerta 7 queda confirmar el ancho útil junto al control, el recorrido a pie entre W y R, el contacto de 0,024 m del eje n32–n47 con la fachada en el modelo, la pintura del cruce y los accesos reales a cada paño. La revisión técnica no incluyó un recorrido en campo. En el resto de la unidad siguen pendientes las siguientes comprobaciones.

1. **Puerta 5 y el paño vacío.** En [AZC-212](index.html#AZC-212), [215](index.html#AZC-215) y [216](index.html#AZC-216) se ven el borde, la parte central y la franja de la barda de `parking_4`. La primera fila que ensaya el generador necesita 5,34 m desde el borde, pero hasta el colector hay 5,317 m. El margen peatonal también afecta a esa fila. La otra coincide con el eje n18–n16. Se mantuvieron ambas reservas. En cambio, `parking_5` se dejó expresamente como unión de carriles en [AZC-015](index.html#AZC-015). Conviene distinguir si en el paño vacío hay cajones, isletas o una explanada de maniobras.
2. **Árboles y cajones.** En [el listado por zona](azc/estacionamientos.csv) las coincidencias de un tope con un tronco en planta bajaron de 15 a cero. Se excluyeron las rayas y topes de la detección automática de suelo verde y se reservaron las isletas que ya cuentan con árboles propios. Conviene ubicar el pie de los árboles y los límites de las isletas en AZC-011, 014, 024, 285–287, 293, 294, 299 y 300.
3. **Caseta de Egresados.** El modelo ya no presenta líneas completamente cubiertas por la guarnición en la prueba de cajones. Comprobar los extremos de fila, el ancho del paso junto a la pluma y los usos por lado.
4. **Paso entre paños de Puerta 2.** Seguir n125–n126–n127–n128–n129–n24 en [AZC-006](index.html#AZC-006), 007, 013, 024 y 036. Registrar dónde se cambia de lado, qué cruces están pintados y si hay guarnición o rampa. En Puerta 5, [AZC-078](index.html#AZC-078) corresponde al acceso peatonal y [082](index.html#AZC-082) al vado V2. En [Puerta 7](index.html#AZC-439) queda por comprobar adónde conduce el paso central desde la isleta.

El [registro de correcciones de campo del 16 de diciembre](../../MEMORIA_COMPARTIDA_CAMPUS.md) distingue las indicaciones de Gabriel de las medidas estimadas. Se respetaron las bahías de A, la caseta, V2 y la jardinera entre W, P y R en [AZC-394](index.html#AZC-394). La [revisión previa](../../campus/CONTRASTE_MAPS_100_ZONAS.md) documenta los límites de las vistas aéreas y panorámicas. Las revisiones del 28 y 29 de diciembre de 2026 usan los archivos del proyecto, consultas visuales y simulación local. No hubo recorrido de campo.

## Reproducir la comprobación

Desde la raíz, con Node 20, Python 3.12 y las [dependencias del atlas](requirements.txt), ejecuta las órdenes siguientes. Se necesitan los commits `49b030d`, `21e52d0`, `80ea8b1`, `aa60650`, `4346aaa`, `d9db794`, `1d595c8`, `b6c6c06` y `d92852d`. [modelo.mjs](azc/modelo.mjs) compara huellas y alturas de las piezas seleccionadas en ambas variantes del GLB y ejecuta el módulo de vehículos del visor. [revisar.py](azc/revisar.py) contrasta ocho revisiones de los PNG y comprueba el jardín y los dos cordones de D, los dos sentidos de las filas de W, los pasillos y los 103 trazos de las bahías. [verificar-vialidad.py](azc/verificar-vialidad.py) comprueba la continuidad y los obstáculos de Puerta 7. [verificar_detalles_sv.py](azc/verificar_detalles_sv.py) con `--hp` revisa la geometría actual de HP y K en ambos GLB. Sin ese argumento corresponde a la comparación histórica de I3 y HP con las rutas de aquel corte. Para regenerar el CSV de los paños y los dos SVG, agrega `--csv --svg` al primer script de Python y `--svg` al segundo.

```sh
node campus/validacion/verificar_contrato_actual.mjs campus
node campus/verificar-estacionamientos-runtime.mjs
node campus/verificar-exclusion-estacionamientos.mjs
node campus/verificar-recorrido.mjs
python -B docs/revision-2500/azc/revisar.py --contrastar
python -B docs/revision-2500/azc/verificar-vialidad.py
python -B docs/revision-2500/azc/comprobar-calzada.py
python -B docs/revision-2500/azc/verificar_edificios.py
python -B docs/revision-2500/azc/verificar_detalles_sv.py --hp
python -B docs/revision-2500/auditar.py
python -B docs/revision-2500/azc/streetview.py
```

Para reproducir **las ocho revisiones del 29 de diciembre** desde la raíz, ejecuta el siguiente código. Se obtienen 83 zonas con algún píxel distinto, 82 al umbral, 127 con cambio de geometría y 128 en la unión. Para aislar la segunda revisión del recorrido, cambia `modelo.BASE` a `"e1031cf"` y comprueba que el resultado sea 0, 0, 10 y 10. Con `"5916347"` se obtienen 0, 0, 29 y 29. Con los recursos de `ad97bff` y base `"d92852d"` se obtienen 7, 7, 19 y 19. Con los recursos de `8738e3d` y base `"b6c6c06"`, el cambio del alcorque de H da 0, 0, 1 y 1.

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
