# Azcapotzalco · contraste de las 500 zonas en Google Maps

## Barrido de Street View del 29 de diciembre

[Patio de H en el atlas](index.html?vista=calle#AZC-267) · [Andador de D](index.html?vista=calle#AZC-044) · [500 fichas de calle](azc/streetview.csv) · [Encuadres y fuentes](azc/streetview-vistas.csv) · [107 vistas del mapa](azc/streetview-barrido.csv) · [Comparar estacionamientos](azc/estacionamientos-comparados.png)

El 29 de diciembre de 2026 se volvieron a examinar en Edge las **335 zonas** donde no se había distinguido una línea azul de Street View. Las 335 entraron por completo en pantalla al recorrer el mapa a zoom 21. Los giros de seis esferas conocidas y una recién localizada en el patio de H aportaron información para **24 zonas**. En 23 se reconoce al menos parte de un elemento. En [AZC-232](index.html?vista=calle#AZC-232), el giro SV709 permitió comprobar que los alcorques de COSEI quedaban fuera de vista.

| Estado de la ficha | Primera revisión | Tras el barrido a zoom 21 | Qué se puede concluir |
|---|---|---|---|
| Rasgo visible | 27 | 28 | Se distingue el elemento descrito en la ficha. |
| Parcial | 114 | 136 | Se ve una parte o solo el frente. El resto queda sin confirmar. |
| Sin vista útil | 24 | 25 | La toma consultada no permite distinguir el elemento. |
| Sin trazo azul | 335 | 311 | En SV900 no se distinguió una línea azul y no se ha asociado un panorama a la zona. Pueden existir esferas aisladas o imágenes posteriores. |
| Pendiente | 0 | 0 | Las 500 fichas tienen estado. |

Hay **189 zonas con encuadres de calle**, 37 de ellas con más de uno. El registro reúne 104 encuadres de 67 panoramas de Google y 125 de 48 panoramas de terceros. De los 229 encuadres, diez se consultaron el 28 de diciembre y 219 el día 29. Los 30 giros de la última revisión están incluidos en el total. SV900 es el registro adicional del barrido inicial. Las 107 vistas del mapa se documentan por separado.

### Cómo reproducir el barrido

1. Activa **Street View** sobre el [mapa claro del predio a zoom 18](https://www.google.com/maps/@19.503002,-99.1873,18z). En la primera revisión se repasó el centro a zoom 19. Los trazos de referencia cruzaban 65 zonas y pasaban a menos de 6 m de otras 41. Ese margen solo orientó la búsqueda. También se revisaron los frentes de calle, las partes tapadas por el panel, los puntos interiores y las zonas hacia las que miraban las cámaras. El registro **SV900** conserva la selección inicial de 335 zonas sin línea discernible a esas escalas.
2. Recorre las franjas solapadas [B001–B107](azc/streetview-barrido.csv) con el norte arriba, sin inclinación ni panel lateral. En esta sesión, **Acercar** quedó deshabilitado a zoom 21. La vista medía 1707 × 906 píxeles CSS. Para excluir los controles se descartaron 80 píxeles a la izquierda, 72 arriba, 60 a la derecha y 105 abajo. Si cambia la ventana, vuelve a medir los márgenes.
3. El [verificador del barrido](azc/streetview_barrido.py) recorta cada zona por el contorno del predio en el plano de 1560 × 640 y la proyecta con las tres esquinas de la [georreferencia](../../campus/georreferencia.json). Calcula los límites útiles de cada vista mediante la proyección de Mercator web y descuenta los solapes. Para repetir la comprobación desde la raíz del proyecto, ejecuta `python -B docs/revision-2500/azc/streetview.py`. El resultado de **335 completas, 0 parciales y 0 pendientes** describe el área del mapa que quedó en pantalla. No garantiza que exista un panorama ni que se distingan todos los círculos.
4. En el [atlas](index.html?vista=calle#AZC-267), los filtros **Zoom 21 · Selección inicial**, **Zoom 21 · Con panoramas** y **Zoom 21 · Por completar** muestran 335, 24 y 0 zonas, respectivamente. Abre **Encuadres del barrido** para repetir las vistas que cubren la zona. Las fichas también enlazan los círculos reconocidos en el mapa. Se registraron nueve panoramas distintos mediante 22 observaciones de círculos en 17 encuadres del mapa. Un mismo círculo puede aparecer en varias vistas.

Un giro puede mostrar un objeto de otra zona. Comprueba el edificio, el acceso y la dirección de la toma antes de atribuir el rasgo a la posición de la cámara. Por ejemplo, en [el jardín junto a HO](index.html?vista=calle#AZC-175), la orientación aparente de las esculturas en SV705 difiere de la que sugiere el punto de SV035. Siete encuadres históricos carecen de coordenadas de cámara y no se lograron reconfirmar los enlaces de SV006–010. En esos casos usa también **Buscar cerca** y verifica dónde se abre la vista.

### Patio de H en noviembre de 2016

El círculo visto en [B059](https://www.google.com/maps/@19.5030655,-99.1875333,21z) y [B068](https://www.google.com/maps/@19.502692,-99.1871651,21z) permitió abrir una esfera de visitante en [AZC-267](index.html?vista=calle#AZC-267). Los ocho giros SV730–737 corresponden a una sola captura de noviembre de 2016.

| Giro de la esfera | Qué se distingue |
|---|---|
| [SV732 · 26,36°](https://www.google.com/maps/@19.5028507,-99.1870398,3a,75y,26.36h,90t/data=!3m4!1e1!3m2!1sCIHM0ogKEICAgIDq3bytkQE!2e10) | Una jardinera rectangular con árboles interrumpe el ladrillo rojo. Queda paso entre la jardinera y los canceles hacia [AZC-270](index.html?vista=calle#AZC-270). |
| [SV730 · 247,36°](https://www.google.com/maps/@19.5028507,-99.1870398,3a,75y,247.36h,90t/data=!3m4!1e1!3m2!1sCIHM0ogKEICAgIDq3bytkQE!2e10) y [SV731 · 315,57°](https://www.google.com/maps/@19.5028507,-99.1870398,3a,75y,315.57h,90t/data=!3m4!1e1!3m2!1sCIHM0ogKEICAgIDq3bytkQE!2e10) | Dos canceles negros con zócalos rojos forman una esquina junto al rótulo del Departamento de Evaluación del Diseño en el Tiempo. El frente acristalado continúa hacia [AZC-268](index.html?vista=calle#AZC-268) y [AZC-269](index.html?vista=calle#AZC-269). El paso gris queda un escalón por encima del ladrillo. |
| [SV733 · 97,89°](https://www.google.com/maps/@19.5028507,-99.1870398,3a,75y,97.89h,90t/data=!3m4!1e1!3m2!1sCIHM0ogKEICAgIDq3bytkQE!2e10) y [SV735 · 105,96°](https://www.google.com/maps/@19.5028507,-99.1870398,3a,75y,105.96h,90t/data=!3m4!1e1!3m2!1sCIHM0ogKEICAgIDq3bytkQE!2e10) | Junto al paso de ladrillo hay dos alcorques circulares contiguos, uno para una palmera y otro para un árbol pequeño. Al fondo sube una escalera en sombra bajo una franja horizontal oscura. |
| [SV736 · 123,47°](https://www.google.com/maps/@19.5028507,-99.1870398,3a,75y,123.47h,90t/data=!3m4!1e1!3m2!1sCIHM0ogKEICAgIDq3bytkQE!2e10) | Queda centrada la torre de franjas diagonales rojas, negras y blancas. El rumbo concuerda con la esquina sureste del patio, hacia [AZC-183](index.html?vista=calle#AZC-183). A la derecha se distingue la galería elevada. |
| [SV737 · 141,66°](https://www.google.com/maps/@19.5028507,-99.1870398,3a,75y,141.66h,90t/data=!3m4!1e1!3m2!1sCIHM0ogKEICAgIDq3bytkQE!2e10) y [SV734 · 170,24°](https://www.google.com/maps/@19.5028507,-99.1870398,3a,75y,170.24h,90t/data=!3m4!1e1!3m2!1sCIHM0ogKEICAgIDq3bytkQE!2e10) | La puerta roja queda junto al hueco de la escalera en el frente sur, hacia [AZC-266](index.html?vista=calle#AZC-266). |

En `8738e3d` se añadió un borde bajo y tierra alrededor del tronco de la palmera en [AZC-267](index.html?vista=calle#AZC-267). Se conservó el alcorque anterior y la posición de ambos elementos. El radio exterior de 0,91 m es una aproximación de la maqueta. En [Pages](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=8738e3d) elige **Sectores del campus → H · palmera en el arriate del patio**.

Quedan por comprobar en campo la separación entre los dos alcorques, la base exacta de la torre, el estado actual de la pintura y el uso de los locales. La esfera tampoco acredita que la puerta o la escalera estén habilitadas.

### Dos correcciones de Gabriel del 29 de diciembre de 2026

**Fila junto al andador de D · `1d595c8`.** Las tomas SV045–059 muestran el entorno. Gabriel aclaró la orientación sobre una captura de `d9db794`. En el borde del andador se sustituyeron 79 cajones perpendiculares por 35 en cordón, con 25 autos simulados paralelos a la fachada. Se conservaron las doce isletas y los 148 cajones oblicuos del centro.

**Fila de la barda de D y frente de W · `b6c6c06`.** Gabriel indicó que también se estacionan coches entre la barda y la calzada. Para encontrar la fila en la maqueta, abre **Sectores del campus → D · Fila junto a la barda en turquesa**. El visor destaca temporalmente los 23 autos de los 34 cajones nuevos. Al cambiar de vista recuperan sus colores habituales. El resaltado aparece en la [comparación en planta](azc/estacionamientos-comparados.png) y queda fuera de los planos y las maquetas exportados.

En **W · Dos filas y separación amarilla**, la línea amarilla separa los cajones de la calzada. Gabriel confirmó que hay coches en los dos sentidos. En el modelo hay 13 cajones del lado de la vía y siete en sentido contrario junto al edificio. La entrada por el ramal R–W conserva una franja continua de 3,69 m entre las filas con los autos del visor. Los encuadres M003 y M116 ayudan a ubicar el ramal. Las cantidades y los anchos proceden de la [medición de la maqueta](azcapotzalco.md#estacionamientos-de-puerta-2-a-puerta-7).

## Contraste satelital del 28 de diciembre

**Después del cotejo.** Gabriel precisó la posición de la calzada y los cajones frente a W, la barrera de administrativos, la ubicación de Cardio y las proporciones de T, L y J. La [revisión de la maqueta](azcapotzalco.md) registra esos cambios. Para J, L y T se volvió a contrastar en Edge [el entorno de M107](https://www.google.com/maps/@19.5037486,-99.1878053,61m/data=!3m1!1e3) junto con M077 y M078. Las 500 fichas conservan el resultado visual de la primera pasada.

**28 de diciembre de 2026 · Microsoft Edge en Windows.** [Abrir Puerta 7 en el atlas local](index.html#AZC-439) · [500 fichas](azc/maps.csv) · [135 vistas satelitales](azc/vistas.csv) · [Pruebas de la maqueta](azcapotzalco.md)

La revisión anterior comparó archivos del proyecto y 83 puntos históricos en Azcapotzalco. Sí había [consultas a Maps en noviembre](../../campus/AUDITORIA_GALERIAS_MAPS_AZC_2026-11-21.md) y [un inventario anterior de 100 zonas](../../campus/CONTRASTE_MAPS_100_ZONAS.md). La malla actual es diferente. Esta pasada visual cubre exclusivamente **Azcapotzalco**. Las otras cuatro unidades conservan los resultados de su revisión técnica.

## Qué se ve desde Puerta 7

Gabriel señaló la calzada de doble sentido que comunica la puerta próxima a W con la salida y los estacionamientos. El croquis que compartió sitúa el 7 junto a R. El plano tiene una orientación distinta de la vista norte arriba. La [publicación de la UAM sobre la distribución de la unidad, p. 44](https://revistatd.azc.uam.mx/index.php/rtd/article/download/65/158/261#page=9) sitúa la puerta junto a R y las canchas, y la 2 en San Pablo, junto a D.

En **Capas** se sigue el pavimento violeta desde [AZC-439](index.html#AZC-439). Junto a R, la calzada va por dentro del límite verde que la separa de Hanói. Hay una banda transversal entre R y W y otra al llegar a las filas arboladas. El eje continúa hacia el extremo de San Pablo, mientras que los pasillos entre hileras oblicuas tienen flechas alternadas. El doble sentido del eje procede de la indicación de Gabriel. Las flechas visibles en la calle exterior pertenecen a Ferrocarriles. No se ha inferido una regla de circulación para cada pasillo, una salida obligatoria ni un horario de puertas.

| Puerta 7 desde el exterior | Giro junto a la caseta |
|---|---|
| ![Vista frontal de la maqueta](azc/puerta-7.png) | ![Vista oblicua de la maqueta](azc/giro-7.png) |

Son vistas del visor del proyecto. La maqueta conserva la abertura perimetral de V3. Las dos hojas, el paso central y su aviso son esquemáticos. La posición de la señal en una imagen no establece un itinerario accesible ni autoriza a cruzar la calzada. El grafo mantiene los accesos peatonales de Puertas 2, 4, 5 y 6.

![Comparación en el modelo frente a R y W](azc/vialidad.svg)

| Encuentro | Hacia el estacionamiento desde Puerta 7 | Regreso hacia Puerta 7 | Decisión |
|---|---|---|---|
| [Ferrocarriles y Hanói](index.html#AZC-439) | En M114 se ven la curva y la franja verde antes de R. Desde Hanói hay dos portones y una puerta central. | M117 y M115 permiten seguir el borde de R hasta el giro. El panorama exterior no muestra todo el recorrido a través de la pluma. | Representar el paso central. No habilitar un origen peatonal sin confirmar la ruta interior. |
| [R](index.html#AZC-385) y [paso R–W](index.html#AZC-378) | En M001 y M116 se pasa de la nave clara a la banda amarilla y la explanada de W. | En M003 la zona con marcas en ángulo vuelve al estrechamiento entre el gimnasio y la franja verde. | Se recuperó el ancho de la maqueta. Comprobar la alineación del cruce n49–n50 y las guarniciones. |
| [W](index.html#AZC-376) y [Hp](index.html#AZC-283) | M118 y M122 muestran la segunda banda y la incorporación a las filas entre árboles. | M123 y M004 permiten seguir el límite de las isletas de vuelta al frente de W. | Revisar en sitio la separación entre coches y peatones de n31–n32 y n31–n48. |
| [D](index.html#AZC-043) y [Puerta 2](index.html#AZC-006) | En M008–M014 y M130–M133 se distinguen la vía lateral, los pasillos y el giro del último tramo. | M015, M131 y la toma interior de CyADtv muestran cruces pintados, un andador y el encuentro con los pasillos de D. | Conservar el trazado aproximado del grafo. Las vistas exterior e interior tienen fechas distintas. |
| [Puerta 5](index.html#AZC-215) y [motos](index.html#AZC-023) | M063–M065 y M082–M084 muestran isletas y autos hacia Montevideo. M070 tiene líneas tenues cerca de A. | El arbolado oculta el encuentro con F. | Comprobar distribución y sentido de los cajones sin deducir capacidad o reservas a partir de coches. |

## Vistas a nivel de calle

Consulta del 28 de diciembre. Se enlazan los panoramas por identificador y rumbo. Las fechas corresponden a la captura mostrada por Maps. Las tomas de CyADtv son aportaciones de terceros. Una línea de cobertura en el mapa no certifica un paso continuo.

| Fuente y fecha | Observación y límite |
|---|---|
| Google Street View · [Ferrocarriles hacia el norte](https://www.google.com/maps/@?api=1&map_action=pano&pano=0eiNFgh3XI50qkMf8PCw8Q&heading=334) · mayo 2026 | La reja roja y la malla siguen la cancha. Desde este punto no se ve de frente el vano. |
| Google Street View · [Hanói, 18°](https://www.google.com/maps/@?api=1&map_action=pano&pano=DXZ3ruhMpcIIae7Gx84yEw&heading=18) y [detalle, 50°](https://www.google.com/maps/@?api=1&map_action=pano&pano=DXZ3ruhMpcIIae7Gx84yEw&heading=50) · julio 2024 | Dos aberturas para vehículos a ambos lados de un paso con el aviso «Entrada peatonal». Se distinguen bordillos amarillos, una caseta y una pluma. |
| Google Street View · [esquina de Ferrocarriles y Hanói, 56°](https://www.google.com/maps/@?api=1&map_action=pano&pano=dASEi2bLGKoz7cKmA96ltQ&heading=56) · mayo 2026 | El paso y la señal continúan visibles entre hojas rojas. El carril del lado de la cancha se curva hacia el interior. El otro pasa junto al muro. Se resuelve el frontal que faltaba en la antigua zona 49. |
| Google Street View · [San Pablo, 270°](https://www.google.com/maps/@?api=1&map_action=pano&pano=XxtitpVdkgFNpH5nH6Dg-w&heading=270) · enero 2025 | Portón rojo bajo un volumen de concreto y cerramiento acanalado. El estado del portón en la toma no determina su servicio actual. |
| CyADtv · [junto al acceso de San Pablo, 275°](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgIDancb9PA&heading=275) y [regreso, 127°](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgIDancb9PA&heading=127) · junio 2019 | Cebras amarillas y blancas, andador de adoquín y setos. En sentido contrario se ven la caseta, la boca y el carril separado del andador. |
| CyADtv · [costado de Hp, 240°](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgIDanbKiwwE&heading=240) y [andador, 21°](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgIDanbKiwwE&heading=21) · junio 2019 | Hileras con isletas amarillas y arbolado. En la otra orientación aparece un andador entre autos y jardín. |
| CyADtv · [junto a W, 211°](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgIDanZz4Gw&heading=211) · junio 2019 | Salida de un andador a una franja rayada y recuadros azules. No se distingue un recorrido panorámico completo por el carril frente a R. |

## Cambios en la maqueta a partir de las vistas de calle

**29 de diciembre de 2026 · revisión `4346aaa`.** Las [observaciones SV](azc/streetview-vistas.csv) describen lo visible en cada panorama. Las zonas enlazadas en esta tabla indican dónde cambió la maqueta. Una cámara puede mostrar un objeto de otra zona. Las medidas, cantidades y posiciones de las piezas son aproximaciones de diseño. El recorrido I3 identifica el ramal observado entre HP y San Pablo.

| Lugar y evidencia | Representación y límites | Píxeles modificados sin marca / con marca |
|---|---|---:|
| [Puerta 2](index.html#AZC-006) · SV005–007 | Las diez franjas amarillas y blancas del vado ya estaban en el modelo. Cinco quedaban debajo del andador. Se ajustó la altura de la pintura al piso y se prolongó 0,64 m hacia San Pablo, hasta 2,10 m de largo por 0,28 m de ancho. El dintel todavía oculta parte de las franjas desde arriba. SV037 muestra un acceso sin número confirmado. | 22 / 22 |
| [Andador de HP](index.html#AZC-170), [Posgrados](index.html#AZC-140) y [llegada a San Pablo](index.html#AZC-036) · SV045–059 | Se completaron dos interrupciones de las losas, de unos 13,7 y 90,0 m, sobre los ejes existentes n24–n28–n29–n30. Los setos dejan claros en los cruces. Se añadieron 39 tramos de dos alturas, 13 faroles rojos de globo blanco y tres papeleras rojas con tapa blanca. Los dos paños turquesa de borde amarillo son pintura. La señal histórica de SV047 no permite asignar un número ni un uso vigente a los cajones. | 1 909 / 1 840 |
| [Isletas entre HP y W](index.html#AZC-298) · SV008 y SV022–026 | Las tres isletas arboladas llevan un remate amarillo en cada extremo, de 0,29 m de fondo y 0,13 m de altura. La vista del lado de K no justifica dibujar un cruce en el lado de Hanói. | 38 / 38 |
| [Bicicletero](index.html#AZC-300) junto al [andador de K](index.html#AZC-303) · SV022 | La cubierta roja de 4,20 × 2,15 m cabe entre dos troncos, fuera del estacionamiento. Los cuatro tubos rojos y los tres soportes vacíos ilustran la estructura. Quedan unos 1,74 m entre el borde y el eje n131–n132. El aforo y la posición exacta siguen por comprobar. | 45 / 45 |
| [Jardín de COSEI](index.html#AZC-314) y [borde de la plaza](index.html#AZC-318) · SV011–012 | Un farol de poste rojo y globo blanco y dos papeleras rojas se apoyan junto a la jardinera. La esfera indica agosto de 2020 y su título menciona 2004. El mobiliario actual queda por confirmar. | 9 / 9 |
| **Total frente a `aa60650`** | **32 zonas** con cambios de color en ambas variantes del plano. | **2 023 / 1 954** |

### Comparación de planos

Se dibujaron en Edge el visor de `aa60650` y el nuevo con la misma vista cenital. Se proyectaron en el plano las envolventes de las piezas distintas en ambos GLB, con un margen de un píxel. En cada PNG versionado se sustituyó el color únicamente donde los dos dibujos diferían dentro de esas envolventes. Se conservaron el canal alfa completo, los límites de 1 560 × 640 píxeles y la máscara de los avisos. Bajo el aviso semitransparente que cubre el bicicletero se usó la composición del visor con el fondo nuevo.

El [control de contraste](azc/revisar.py) comprueba las cinco áreas de la tabla y las revisiones anteriores por separado. Con un umbral de 12 niveles en al menos un canal cambian 1 632 píxeles sin marca y 1 408 con marca. En ambas versiones se aprecia contraste local en las seis cabeceras, la cubierta, las cinco papeleras, ambos enlaces de losas y siete de las diez franjas. El recuento de 32 zonas corresponde a esta revisión. El [atlas acumulado](index.html#AZC-006) compara con una referencia anterior.

### Comprobaciones geométricas y de escritorio

El [verificador de detalles](azc/verificar_detalles_sv.py) reconstruye las posiciones en las dos variantes del GLB y corta los triángulos superiores del pavimento a lo largo de I3. El eje queda cubierto de n24 a n30. Las piezas elevadas comprobadas dejan 1,60 m a cada lado de los ejes de la red. Con [el simulador del visor](azc/modelo.mjs) se cotejaron 2 784 elementos, incluidos troncos, marcas, topes y componentes de los vehículos. La primera exportación mostró un tronco sobre el paño turquesa. Se excluyeron la pintura y los setos del muestreo automático de césped y se repitió la exportación. La segunda pasó el control. Los 14 faroles añadidos figuran en las 46 posiciones de iluminación exterior de la unidad.

Se conservaron la georreferencia, los edificios y la red de 133 nodos, 140 tramos y 113 destinos conectados. Las pruebas de rutas, cruces de edificios, calzada de W, exclusión de estacionamientos, entorno, iluminación, editor, visor autónomo y construcción local del sitio pasaron, junto con las 19 pruebas de `campus/validacion`. La prueba de pasajes no detectó cortes del eje contra las 9 308 cajas de edificios comprobadas a un metro de altura. En `4346aaa` aún había [15 coincidencias entre topes y fustes](azcapotzalco.md). Estas pruebas de la maqueta no certifican accesibilidad en campo.

### Revisión posterior de administrativos junto a HP

Las [vistas de CyADtv](azc/streetview-vistas.csv) SV025–034 y SV042–044, de junio de 2019, muestran dos bordes amarillos continuos bajo los árboles, puntas redondeadas y postes delgados. La [vista satelital](azc/vistas.csv) M005 muestra una fila más corta y M122 una desembocadura oblicua. Se ajustó el inicio de las dos hileras centrales y se separaron los autos a ambos lados de los pasillos. Las seis hileras de `parking_2` tienen 16, 16, 15, 15, 16 y 16 topes. Son cantidades de maqueta. El aforo, los sentidos permitidos y la asignación de cajones siguen sin comprobar.

Las tres isletas del [sector de HP](index.html#AZC-276) conservan sus contornos y 15 árboles editables. Una guarnición amarilla de 0,30 m de ancho y 0,13 m de alto une las seis puntas curvas. Tres postes rojos quedan en la tierra, sin rótulos. En la isleta central se interrumpe la guarnición a lo largo de 3,99 m para dejar una losa al nivel del asfalto sobre el eje n30–n31.

[SV024](https://www.google.com/maps/@19.5030992,-99.1878071,3a,75y,265.45h,90t/data=!3m4!1e1!3m2!1sCIHM0ogKEICAgIDanaHyYg!2e10) y SV026 miran desde la esquina de HP hacia el extremo de las filas frente a K. M119 muestra demarcación en ese lado. Los pasos se situaron en [AZC-298](index.html#AZC-298), [AZC-300](index.html#AZC-300) y [AZC-306](index.html#AZC-306), sobre los ejes de dos pasillos. Ambos se centran en z = 357,8 del croquis de edición, uno en x = 1043,5 y otro en x = 1114,5. Cada uno lleva 15 franjas de 0,42 × 2,75 m. No se trazó un paso en el lado de Hanói ni se añadió una conexión al grafo.

El [verificador](azc/verificar_detalles_sv.py) recompone los triángulos superiores de las isletas en ambos GLB. Las franjas quedan sobre el asfalto, los bordes y los postes dentro del jardín y el eje peatonal más próximo a 1,99 m de estos elementos elevados. Las piezas no se cruzan con troncos, topes, pintura de cajones ni autos del visor. En este sector las 10 coincidencias previas entre topes y troncos se redujeron a cero.

**Mediciones del 29 de diciembre de 2026.** De HP hacia W, las distancias mínimas entre las rayas enfrentadas de los tres pasillos se mantienen en 7,39 m, 9,14 m y 9,14 m. El visor reparte los autos según el orden de los topes. Añadir la fila de la barda en D cambió la ocupación simulada de HP sin mover sus 94 topes.

| Versión | Autos en HP | Pasillo del lado de HP | Pasillo central | Pasillo del lado de W |
|---|---:|---:|---:|---:|
| `1d595c8` | 66 | 5,91 m | 7,24 m | 7,52 m |
| `b6c6c06` | 65 | 5,47 m | 7,61 m | 7,67 m |

El [verificador de detalles](azc/verificar_detalles_sv.py) mide la distancia más corta entre polígonos de carrocerías opuestas de la maqueta. La maniobra real queda por comprobar. Frente a `4346aaa` hay contraste de al menos 12 niveles en las 30 franjas del plano limpio y en 28 del plano con marca. Los ocho tramos longitudinales de guarnición se distinguen en ambos planos.

### Costado de P3 desde el campo

La esfera de mayo de 2018 se ubica en [AZC-472](index.html#AZC-472). Las porterías y los tableros detrás de la portería sur permiten contrastar la orientación en SV101 y SV103. El muro rojo de [SV102](https://www.google.com/maps/@19.5043494,-99.1898819,3a,75y,90h,90t/data=!3m4!1e1!3m2!1sCIHM0ogKEICAgIC4nfD5-QE!2e10) y [SV104](https://www.google.com/maps/@19.5043494,-99.1898819,3a,75y,129.78h,90t/data=!3m4!1e1!3m2!1sCIHM0ogKEICAgIC4nfD5-QE!2e10) queda en [AZC-471](index.html#AZC-471) y [AZC-469](index.html#AZC-469). El rumbo de 129,78° corta el costado de P3 cerca de x = 1430 y z = 536 en el croquis. En el lado opuesto del campo se ve el volumen claro de Q.

Se sustituyeron las dos bandas de vidrio del tramo visible de P3 por dos paños de tabique hasta el piso. En unos 29,9 m de fachada se representan cuatro ventanas altas en el extremo, otros tres grupos altos, tres vanos bajos, una bajante clara y una rejilla. Se pintaron de rojo las dos torres de proyectores de ese lado. El arbolado oculta el remate hacia las canchas azules, donde se conserva la piedra. El control en ambos GLB comprueba los dos paños, la posición relativa de los vanos y las torres, el vuelo de la azotea y las dos bandas intactas en el costado opuesto. También verifica la orientación del muro gris y la marquesina de Q vistos en [SV100](https://www.google.com/maps/@19.5043494,-99.1898819,3a,75y,270h,90t/data=!3m4!1e1!3m2!1sCIHM0ogKEICAgIC4nfD5-QE!2e10). Las divisiones y el retranqueo son aproximados. La imagen no identifica puertas ni usos.

Para repetir el control desde la raíz, con las [dependencias del atlas](requirements.txt), usa Node con módulos ES y Python 3.12. En Node 20.18 configura `NODE_OPTIONS=--experimental-default-type=module`. La [lista de comprobaciones de Azcapotzalco](azcapotzalco.md) incluye las pruebas de calzada, edificios y estacionamientos.

```sh
python -B docs/revision-2500/azc/verificar_detalles_sv.py
python -B docs/revision-2500/azc/revisar.py --contrastar
python -B campus/validacion/auditar_pasajes_glb.py campus --summary --strict
python -B -m unittest discover -s campus/validacion
node verificar-rutas.mjs
node auditar-rutas.mjs
node sitio-web/verificar.mjs
```

## Cómo leer la cobertura

**Cotejo ↑ N** gira el dibujo local hacia el norte y colorea la malla. Haz clic en una zona, revisa su rasgo, el sector y la posición aproximada dentro de la vista principal. El enlace abre la cámara satelital, no una chincheta medida. Para comparar el trazado y las marcas vuelve a **Capas** o a **Plano web**. Los enlaces usan la red solo al abrirlos.

| Resultado visual | Zonas | Interpretación |
|---|---:|---|
| Visible | 310 | Se reconoce al menos un rasgo de referencia, por ejemplo la cubierta, un separador o una marca. No verifica el interior, las alturas ni la accesibilidad. |
| Parcial | 164 | En 129 hay árboles y en 35 sombra u otra oclusión. Hace falta otra vista para comprobar el suelo. |
| Revisar ubicación | 26 | En 19 el punto proyectado cae sobre una calle exterior y en 7 hay duda sobre el límite. Repetir con anclas de ambos lados antes de ajustar nada. |
| **Total** | **500** | **408** celdas caben en el encuadre principal. Para las otras **92** se proporcionan enlaces adicionales que cubren sus bordes. |

Los estados describen el rasgo más próximo al centro estimado de la parte de cada zona que pertenece al predio. Las notas se comparten por sector. No son 500 panoramas independientes ni 500 coincidencias de geometría. La [georreferencia](../../campus/georreferencia.json) declara un error típico de unos 6 m y se conserva sin ajustes. El punto de cámara tampoco determina la posición de los objetos fotografiados.

### Reproducción sin descargar imágenes

1. Se recorrió **Satélite** con rótulos y norte arriba en Edge. En el máximo disponible, «Acercar» quedó deshabilitado. La regla decía 5 m y la URL indicaba `61m`. Esos valores identifican la vista. No son medidas del estacionamiento. El satélite no mostraba fecha de captura. Se anotan 135 centros de cámara diferentes, incluidos encuadres de borde y de apoyo. No se almacenan imágenes de Maps.
2. [vistas.csv](azc/vistas.csv) contiene las observaciones y las asignaciones de lectura manual. Cada código combina el número de zona y el tipo de rasgo definido en [contraste.py](contraste.py). Las filas sin códigos solo aportan contexto. Las vistas de calle se registran por separado en este informe.
3. En la ventana de 1707 × 865 píxeles se descartaron menús y orillas. Se usó una ventana interior de ±0.000488° en longitud y ±0.000219° en latitud, reducida a 0.000245° hacia el oeste si el panel izquierdo estaba abierto. Se volvió a encuadrar AZC-161 en M135. Al repetir, recalibrar los márgenes si cambian la ventana, la escala o los controles.
4. [auditar.py](auditar.py) proyecta los polígonos recortados al predio, comprueba la asignación única de cada centro y verifica la cobertura del polígono completo con la unión de vistas. La prueba falla si queda un hueco. La cobertura geométrica no despeja un árbol ni corrige una ubicación. [maps.csv](azc/maps.csv) y la ficha local enlazan cada ID con su evidencia.
5. La siguiente prioridad es comprobar los desembarcos del paso central de Puerta 7, la separación peatonal frente a W y el reparto de filas de Puerta 5. Seguir la [metodología para IAs](../../campus/METODOLOGIA_MEJORA_IA.md) antes de trasladar una observación al grafo.
