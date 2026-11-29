# UAM Lerma · investigación para el croquis 2D/3D

Consulta: 18 de octubre de 2026. Se contrastaron dos planos oficiales, el directorio vigente, noticias institucionales, una referencia satelital completa, huellas OSM y trece imágenes revisadas visualmente. Las fotografías y el raster no son texturas del modelo. El tablero `investigacion/referencias.html` carga las imágenes desde sus fuentes; `referencias.json` conserva URL, observación e identificación.

## Lo que cambia la interpretación del campus

Lerma combina módulos ligeros de una planta con un conjunto permanente mayor al oriente. No es un único bloque ni una colección de torres iguales. El predio OSM tiene forma de L: además del sector académico al norte, incluye una prolongación natural al sureste. Los campos grandes al sur del sector occidental no se incorporaron como si todo el rectángulo satelital perteneciera a la universidad.

La entrada de Las Garzas está en el extremo occidental del sector de aulas ligeras. La circulación continúa hacia los conjuntos B y después hacia el área permanente F/G. La calzada interna y el andador se trazan como elementos diferentes. Son interpretaciones visuales de posición y ancho, sin calificación de rutas accesibles.

El **mapa oficial de septiembre de 2026** y el **Directorio de Espacios** resultan decisivos porque cambiaron las letras. Gran parte de las fotos y OSM usan la nomenclatura anterior. Aplicar esas letras directamente produciría dos G distintos o confundiría el F actual con un pequeño módulo antiguo.

| Edificio actual | Nombre anterior | Interpretación usada |
|---|---|---|
| A1 | A | Aulas y espacios colaborativos |
| A2 | G | Barra ligera de laboratorios, medios y bioterio |
| A3, A4, A5 | B, C, D | Módulos ligeros de tecnología y laboratorios |
| A6, A7 | E, F | Laboratorios/servicios y salón de usos múltiples |
| B1, B3, B4, B5 | H, I, J, K | Laboratorios, Cómputo, Servicios Auxiliares y Servicio Médico |
| B2 | M | Barra que contiene biblioteca y otros espacios |
| B6, B7 | L, N | Comedor y deportes/vestidores |
| F | O | Cuerpos bajos del conjunto permanente |
| G | P | Aulas y administración; Rectoría en nivel 3 |
| C, D, E | CIFE | Tres módulos intermedios visibles en la referencia cenital |

Se guardan `legacyId` y `osmName`; los nombres antiguos son alias, no edificios adicionales. La biblioteca tiene una huella OSM adicional superpuesta a B2: se documenta, pero no se extruye un segundo edificio sobre ella.

## Referencias visuales y consecuencias de diseño

Las trece imágenes se pueden consultar juntas en el tablero. Las siguientes observaciones proceden de inspección visual; no son mediciones de ventanas, materiales o alturas.

| Referencia en el tablero | Observación | Aplicación |
|---|---|---|
| Explanada y fachada G, AJG_1470 | Fachada clara, núcleo de vidrio y letras SOY uam sobre base morada | Retícula, núcleo vertical y rótulo esquemático editable |
| 13-scaled | PB y tres niveles superiores, ventanas separadas, pilares y dinteles claros | Cuatro niveles de G, módulos de ventana y PB retranqueada |
| IMG_1138 | Canchas entre dos barras bajas, con malla de sombra histórica | Posición de canchas; se distingue de la cubierta curva posterior |
| IMG_1139 | Campo de fútbol contiguo, visto desde arriba | Cancha independiente del área de básquetbol |
| IMG_1142 | Cancha a nivel de suelo, postes y fachadas ligeras | Canastas, líneas y altura de módulos bajos aproximadas |
| biblioteca2 | Biblioteca interior en construcción ligera de una planta | Mantener la biblioteca en B2, sin inventar un bloque alto |
| IMG_0777 | Servicio de comedor interior en módulo ligero | Corroboración del carácter bajo de los servicios |
| IMG_1132 | Caseta pequeña, puerta, ventanas y andador | Caseta sencilla en el acceso; no una portería monumental |
| IMG_1134 | Caseta con vialidad, malla y estacionamiento al lado | Relación de acceso, circulación y estacionamientos |
| Aérea oficial de 2021 | Conjunto O/P con barra larga y retornos angulares | Conservar huellas continuas y alas de F/G, con distintas alturas |
| AJG_1314 del directorio | Galería baja, jardín frontal y coches | Pilares, jardín y estacionamientos separados de la circulación |
| IMG_0420 de Comunidad | Núcleo/acceso acristalado y volúmenes escalonados | Paños verticales de vidrio; retorno bajo aproximado |
| CIFE, foto institucional de 2024 | Cimentación en construcción, no render | Evidencia de fase temprana; no usarla para afirmar acabados actuales |

El resultado usa concreto claro, ventanas azul grisáceas, PB con matiz lila, cubiertas terracota en los edificios mayores y techos claros en los módulos. Son elecciones cromáticas de representación, no especificaciones de materiales. No se copian murales, logotipos ni fotos sobre las fachadas.

## Fechas, contradicciones y decisiones

El plano de servicios de 2024 todavía llama P al actual G y usa H–N para parte de las aulas ligeras. Se emplea para corroborar distribución, no como nomenclatura vigente. El mapa 2026 incluye los sectores A1–A7, B1–B7 y C–G, así como la zona de Los Capulines.

Las fotos de canchas muestran una malla oscura. La noticia de febrero de 2025 documenta la renovación del pavimento y también muestra esa malla. En cambio, el raster consultado permite ver una cubierta curva clara. Se representa esta cubierta observada, sin adjudicarle una fecha de terminación ni confundir la fecha de consulta con la de captura de la imagen.

La nota de inicio del CIFE (2024) confirma tres módulos. El informe institucional de 100 días de gestión de 2025 habla de una primera etapa próxima a concluir; eso no confirma su ocupación total en octubre de 2026. El mapa 2026 los identifica como C/D/E y el raster muestra tres cubiertas. Por tanto, se trazan esos volúmenes y se marca su habilitación como pendiente de confirmar. Sus tres niveles y fachadas son estimaciones; no se materializan futuros edificios del plan maestro.

El G tiene cuatro niveles según las fotos y la ubicación oficial de Rectoría en el nivel 3. Para F se adoptan tres niveles en la barra, con retorno frontal más bajo: las publicaciones sobre habilitar sus pisos 1 y 2 apoyan esa lectura, pero faltan secciones completas para definir toda su altura. La diferencia de alturas de las alas es una aproximación visual, conservada como parámetro de arquitectura.

Una imagen genérica difundida en resultados de búsqueda bajo UAM Lerma muestra una celosía y cuerpo terracota asociados a Cuajimalpa. No se utilizó como fachada de Lerma. Tampoco se utilizó el plan maestro futuro para ocupar con bloques el terreno libre.

La obra de fachada y sistema de accesos anunciada para 2025/2026 requiere una foto actual para verificar su estado final. El acceso aquí conserva la localización geográfica, una caseta y un marcador; no se afirma una reconstrucción de su nueva portada.

## Geometría, escala y límites prácticos

20 volúmenes editables: 17 huellas OSM y tres cubiertas CIFE trazadas sobre la referencia cenital. Se conserva la forma de L del predio. Las unidades del GLB son metros. El marco es X [-450,450], Z [-310,310]; PNG transparente de 1800×1240 a 2 px/m.

La proyección local parte de coordenadas OSM reales alrededor de 19.2905, -99.4985. Once esquinas en diez edificios se contrastaron visualmente con Esri. El ajuste afín da RMS interno 1,4046 m y máximo 3,0725 m. Los controles se concentran donde existen edificios: el extremo natural se apoya en el contorno OSM, sin controles de campo al sur. El error allí puede ser mayor; el RMS no lo valida de forma independiente.

No hay levantamiento GNSS, sección arquitectónica ni fecha de captura verificada. Considerar una incertidumbre visual orientativa de 5–15 m, sin garantía estadística. En C/D/E se trazaron cubiertas y no la huella topográfica medida a nivel de suelo. Las esquinas del PNG se calculan a partir del ajuste completo, no asignando un centro y un cuadro arbitrarios.

Los Capulines se representa con cobertura vegetal irregular, un sendero esquemático y referencias editables para observatorio y espacio lúdico. Estas posiciones se apoyan en el esquema oficial y son aproximadas; no se inventó la arquitectura del observatorio ni se construyó una ruta navegable. Los árboles no son un inventario individual.

Para perfeccionar: fotos actuales de C/D/E y portada, niveles/secciones F/G, ubicación exacta de SOY uam, levantamiento de accesos y controles al sur del predio. El usuario puede acomodar hitos, árboles y estacionamientos, y guardar los cambios con el mismo editor de las otras unidades.

Actualización fotográfica del usuario (18 octubre): las cuatro imágenes nuevas afinan F/G con concreto más gris, vanos superiores estrechos y pequeños remates lila suaves. Se mantiene SOY uam blanco sobre base morada. No modifican la evidencia de alturas ni la calibración; las posiciones y dimensiones de remates y rótulo siguen siendo aproximadas. Archivos de referencia y decisiones en FUENTES.md y `architecture.photoReference` del JSON.

## Revisión por zonas del 28 de noviembre de 2026

Se cotejaron las dos orientaciones de la hoja oficial de septiembre con las 30 entradas de Lerma del corpus web original y las 13 de la edición etiquetada del 16 de noviembre. Las 13 corresponden a tomas presentes también en el original. En la colección etiquetada, dos muestran el monumento, una el laboratorio de Sistemas Digitales y diez el Bioterio. Para situar cada puerta hace falta otro anclaje además del nombre de la sala.

| Zona | Cambio o decisión | Evidencia de ubicación y aspecto | Pendiente |
| --- | --- | --- | --- |
| Ala larga de G frente a la plaza | Dos atrios altos con jambas, canceles, entrepisos y paños en sombra bajo el pórtico. El corte del ala larga de F y G sigue la inclinación de su huella y mantiene las alturas del retorno. | Las letras, el césped y la plaza sitúan las fotos 000252 y 000254 frente a G. En 000251 se distingue la secuencia de atrios y columnas. Galería oficial AJG_1470 y acceso IMG_0420. | Medir separación, profundidad real de los vanos y cambios en planta baja. |
| SOY uam y jardín | Seis letras con frente, canto y reverso sobre un zócalo violeta. Pavimento al pie del pórtico, plataforma de las letras y dos encuentros oblicuos que dejan ver el jardín. | 000252 muestra el espesor y la base. 000254 mira desde el reverso y sitúa el césped junto al canto de la plataforma. En 000256 y 000260 se distinguen franjas duras y bordes de césped. | Las esquinas, medidas y posición del anclaje son aproximadas. |
| Canchas bajo el arco | Borde verde, pista ocre, líneas de voleibol, tableros suspendidos, zócalos oscuros en los fustes y celosías laterales blancas. Debajo de cada tablero queda libre el suelo. | El plano separa las pistas cubiertas del campo. La foto enlazada actualmente desde la noticia de la renovación muestra el suelo bicolor, los tirantes y las celosías. | Levantar las dos pistas por separado. El patrón de la toma se aplica a las dos superficies existentes. Fecha de instalación del arco pendiente. |
| Campo de fútbol | Césped diferenciado de la pista cubierta y recuadros frente a ambas porterías dentro de la huella previa. | La hoja oficial, la vista panorámica de Zarza y colaboradores (fig. 1) y la ficha de la foto IMG_1139 de la galería sitúan el campo al costado del arco. | Los anchos de las áreas son simbólicos. Falta una toma cenital reciente para medir la pintura. |
| Los Capulines | Cobertura irregular de capulines en la parte sur, con tonos y copas diferentes del resto del arbolado. El hábitat acaba en la linde sur. La franja del encuadre anterior que rebasa la linde aparece como terreno de contexto de tono neutro. | La figura 2 del estudio de Zarza, List y González-Maya delimita el manchón. El croquis de 2026 sitúa el sendero respecto a G y al observatorio. | Delimitación interpretada. Falta deslinde en campo, inventario de pies y ancho del sendero. |
| Módulo A2 | El selector muestra A2-05 Sistemas Digitales y A2-10 Bioterio con sus números históricos. | 000061 documenta la sala identificada como G12. 000510–000519 documentan el recorrido del Bioterio. El directorio asigna G12 a A2-05 y G17 a A2-10. La etiqueta A2-09 del corpus corresponde en el directorio a Bioquímica e Histología. | Ubicar cada acceso en la fachada y cada sala en una planta antes de trazar interiores. |
| Biblioteca B2 | Se mantiene dentro de su volumen actual. | El directorio asocia la antigua biblioteca M7, M8, M10 y M11 al conjunto de B2. La colección institucional registra una toma interior. | Falta la pareja puerta exterior–letrero y un plano interior acotado. |
| CIFE, acceso Las Garzas y observatorio | Se conservan los volúmenes y las referencias del visor. | El croquis sitúa los usos, las entradas y la referencia del sendero. Las fotos del conjunto F/G y los interiores de A2 no sitúan por sí solas estos umbrales. | Fotos de accesos actuales, secciones de C/D/E y geometría del observatorio. |

Dentro de esta maqueta de Lerma, el zócalo del rótulo queda a 0,71 m del borde del andador F–G y la esquina más próxima del campo de fútbol dista 21,9 m del contorno del predio. Estas distancias proceden de la geometría del modelo. Los árboles generados en el sector natural respetan una exclusión de 5 m desde el eje del sendero, que tiene 2,2 m de ancho. El radio horizontal máximo de las nuevas copas es de 3,8 m.

El enlace de Google Maps que publica la Unidad no entregó una panorámica de Street View verificable durante esta revisión. La relación entre puertas, fachadas y pavimento procede de las fotografías indicadas y del plano local. Los encuadres reproducibles de plaza G, deporte y Los Capulines están en [encuadres-2026-11-28.json](investigacion/encuadres-2026-11-28.json).

### Antes y después

- [Plaza y fachada de G](../docs/capturas/lerma-plaza-g-antes-despues.jpg)
- [Cancha cubierta y campo](../docs/capturas/lerma-deporte-antes-despues.jpg)
- [Los Capulines](../docs/capturas/lerma-capulines-antes-despues.jpg)

La exportación conserva los 1800 × 1240 píxeles y la máscara alfa original. El terreno de contexto conserva todos los vértices X/Z de la superficie sur anterior. El sendero no se agrega al buscador ni se considera verificado.

## Segunda pasada ampliada del 28 de noviembre de 2026

El punto de partida es `a900e6c`. Los detalles distinguen la llegada occidental, las barras ligeras, el arco deportivo y las transiciones a pie de F y G. Se cotejaron las 30 tomas de Lerma del corpus web y sus 13 derivadas etiquetadas. Para situarlas se usaron el mapa institucional de septiembre de 2026 ya contrastado, el esquema de servicios anterior y las huellas conservadas. Las fotos de UAMFoto y de la galería documentan rasgos arquitectónicos, no el estado operativo de cada acceso.

| Zona | Cambio y cómo se situó | Límite de la referencia |
| --- | --- | --- |
| Las Garzas · caseta | Caseta de un piso con techo plano, umbral cubierto, puerta acristalada y ventana de vigilancia diferenciada. Las tomas institucionales IMG_1132/IMG_1134 muestran la caseta baja junto al acceso y el estacionamiento. El frente dibujado mira a la calzada interior y conserva la huella de la caseta. | El tamaño y la distribución de huecos son esquemáticos. No se reconstruyó la portada posterior a la obra anunciada en 2025–2026. |
| A2 · barra ligera | Un zócalo y una banda acanalada clara distinguen el módulo de laboratorios. El relieve se reconoce en la vista exterior 000510 del Bioterio. El directorio vincula el Bioterio con A2 y el plano ubica esa barra al sur de A1, A3, A4 y A5. | Se extrapola el revestimiento como lenguaje del módulo. No se dibujó una puerta de A2-10 ni se asignó una crujía a A2-05. |
| B6 y B7 · lados de la cancha | Los bordes bajos claros y los zócalos orientados a la cubierta separan el recinto deportivo de las barras de comedor y vestidores. La foto IMG_1138 muestra las barras ligeras que enmarcan la cancha. El mapa identifica sus usos vigentes. | La malla que aparece en la foto es histórica. No se deducen puertas ni una cubierta común entre B6 y B7. |
| Arco · vista desde el campo | Correas longitudinales bajo la lámina blanca y remates curvos en los dos testeros hacen legible la cubierta por debajo. Se mantiene separado el césped de fútbol, según el plano y las fotos IMG_1138 e IMG_1139. El arco y su estructura vista se apoyan en Esri y la foto de la renovación. | Es una interpretación del despiece. No acredita número, sección ni dimensiones reales de los perfiles. No se agregan apoyos en la pista. |
| F · retorno poniente | Marquesina baja a un agua junto al retorno oblicuo de F. Las tomas 000255 y 000257 muestran el encuentro de la cubierta baja con el remate alto y su relación con la barra larga del conjunto. Se modela adosada a F y diferenciada de la cubierta deportiva. | La asignación al retorno occidental se interpreta por la relación entre alas. Falta una toma cenital señalada que mida cuánto se prolonga o confirme si se renovó. |
| G · galería de acceso | Los paños bajos quedan detrás de las columnas. Se distingue una banda de piso al pie de la fachada, un plafón continuo y luminarias lineales. Los pasajes 000173, 000250 y 000253 muestran la profundidad y la continuidad de la galería. 000252 y 000254 vinculan ese frente con las letras y los atrios. | No se confirma qué canceles corresponden a cada servicio ni la continuidad de un recorrido interior. |
| G · solado de SOY uam | Se marca el perfil curvo del lado del jardín y el despiece de losas alrededor del rótulo sin mover su ancla editable. 000252 muestra el solado desde el frente y 000254 el canto visto desde el reverso. | El número de juntas y el radio del canto son aproximados. |
| G · bordes de jardín | Bandas de concreto a ras y un perfil vegetal bajo separan césped, atrios y superficies duras. 000256, 000260 y 000262 muestran los encuentros y la relación con las alas y el estacionamiento. | Se conserva el jardín existente. No se dibujaron escalones, barandales ni nuevas conexiones. |

Quedan pendientes la portada actual de Las Garzas, la correspondencia exterior de las puertas de A2 y Biblioteca B2, fachadas y accesos actuales de CIFE, y el levantamiento del observatorio y del sendero de Los Capulines. La marquesina exenta fotografiada en 000258 no se añadió porque no está localizada con suficiente precisión. Se conservan los 20 IDs de edificios, todos los datos editables, el predio, la georreferencia y el marco RGBA de 1800 × 1240. No hay rutas nuevas.


## Perímetro y llegada por Las Garzas

La maqueta sigue el mismo polígono OSM del predio, con el trazo perimetral retirado 1,65 m hacia el interior para que el volumen de los postes no rebase el contorno original. El proyecto institucional de fachada permite distinguir el frente hacia Las Garzas (unos 200 m) del resto del lindero. Las fotos IMG_1132/IMG_1134 documentan la relación anterior entre caseta baja, malla, vialidad y estacionamiento. Para el borde académico se adoptó una rejilla permeable con zócalo discreto. Se trata de una representación aproximada, no de un inventario de cercos existentes. En el entrante de la L y los bordes del sector natural, el trazo continúa con una franja a ras del suelo para distinguir el límite sin dibujar una barda ni afirmar que no exista un cerramiento físico en sitio.

El plano institucional de septiembre de 2026 conserva la llegada occidental. La segunda etapa de la obra distingue la infraestructura peatonal de la vehicular. Se representan dos pasos en ese mismo acceso, unidos a la calzada interior y al andador de las aulas A/B. Un cruce a nivel y un ramal conectan el umbral de la caseta conservada con el andador de F/G. El ramal evita que el pavimento atraviese la huella de la caseta y la vialidad norte termina por el lado interior de la cerca. Ubicación fina, anchos, machones y acabados del encuentro son interpretativos. No se reproducen la portada ni los dispositivos de control de la obra 2025–2026, ni se da por verificada su disposición final.

El estudio de Zarza y colaboradores y la nota del Semanario de la UAM sustentan mantener la lectura del hábitat y su sendero interpretativo. No se trazan nuevos cercos físicos en Los Capulines ni se modifica su sendero, arbolado o cobertura. Los nuevos pavimentos no agregan rutas al buscador y no certifican accesibilidad ni operación. Queda pendiente corroborar en campo el deslinde, el cerramiento real por tramo y el estado terminado de la llegada a Las Garzas.

### Continuidad del suelo construido

La comparación con `2e01b12` mostró que las tiras de calzada, cruce y caseta tocaban sus extremos en planta, pero se veían como piezas independientes sobre el terreno. Se asentaron las superficies existentes sobre un mismo sustrato, con el canto y una entrega baja al terreno. El concreto del paso y las plataformas A/B continúa en los dos desembarcos del cruce. La plataforma de la caseta parte de su cara sur y se abre hacia el cruce y el andador interior, sin pasar bajo el edificio. En la calzada, los bordes se interrumpen al llegar al cruce y a los estacionamientos.

En F/G, las juntas del piso siguen el frente oblicuo de la galería. El solado del retorno de F se entrega a la explanada de G y al andador existente. Entre el pórtico y las letras queda visible el jardín contenido por un canto bajo. Las tomas 000173, 000250–000254, 000256 y 000260 sustentan la relación entre galería, atrios, borde de césped y explanada. IMG_1132/IMG_1134 respaldan la relación de caseta y calzada. Se representan encuentros y materiales aproximados; no son cotas de obra, puertas localizadas ni un trazado de la portada actual.

Se conservan las huellas, los 20 IDs de edificios, las referencias editables, el único acceso de Las Garzas, la georreferencia y el marco RGBA de 1800 × 1240. Los Capulines mantiene el terreno, el sendero esquemático y la linde a ras sin cerramiento atribuido. No se añaden recorridos navegables.
