# Fuentes y límites · consulta 18 octubre 2026

1. **UAM Xochimilco, Servicios Médicos — MAPA.pdf**:
   https://serviciosmedicos.xoc.uam.mx/archivos/MAPA.pdf
   Copia aportada por Gabriel: `C:/Users/gabri/Downloads/MAPA.pdf`, una página. Plano ilustrado en perspectiva con 59 entradas en su leyenda. Se usa para relacionar edificios, patios, canchas y velaria. NO se midieron distancias sobre su perspectiva ni se incluyeron su fondo, logotipos o ilustración en el modelo.
   SHA256 de la copia: `3631ba8f1f86efd5062d9ceebbd55e3310900982f95caebaf7e8d1f323b2a116`.
2. **UAM Xochimilco — ubicación oficial**:
   https://www.xoc.uam.mx/mapa/
   Dirección: Calzada del Hueso 1100, Villa Quietud, Coyoacán, CP 04960. El mapa embebido de esa página señala otra sede; no se usó ese centro para georreferenciar Xochimilco.
3. **OpenStreetMap — predio way 317456019**:
   https://www.openstreetmap.org/way/317456019
   API consultada: https://api.openstreetmap.org/api/0.6/map?bbox=-99.1052,19.2992,-99.1005,19.3090
   y https://api.openstreetmap.org/api/0.6/way/317456019/full
   © OpenStreetMap contributors, ODbL: https://www.openstreetmap.org/copyright
   `calibracion/huellas-osm.geojson` conserva los IDs y tags de las 33 huellas utilizadas; excluye usuarios e historial. Las demás cuatro huellas son trazos propios registrados en `trazos-satelital.json`.
4. **Esri World Imagery**, referencia visual cenital:
   https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer
   URL, extensión Mercator y tamaño 900×1800 del raster consultado en `georreferencia.json`. Fecha de consulta no implica fecha de captura. No se distribuye imagen satelital en el repositorio.

## Geometría y escala

Coordenadas OSM proyectadas a un plano métrico local Mercator corregido por cos(lat), centro 19.3042, -99.1029, dentro del predio comprobado. Cuatro huellas faltantes (A, M y dos anexos AC/AB) se trazaron sobre la referencia cenital. El predio mide aproximadamente 950 m de extremo a extremo; no se asignaron coordenadas a partir del PDF en perspectiva.

Calibración afín por mínimos cuadrados: 11 centros de envolventes repartidos en B, D, G, H, T, J, C, K, F, S y N, comparados visualmente contra el raster. RMS interno **2,18 m**, máximo **4,41 m**. Es un error de ajuste, NO exactitud absoluta independiente. Incertidumbre visual orientativa de 5–15 m por relieve, paralaje, antigüedad y segmentación; pendiente control de campo/GNSS. Datos y residuos reproducibles en `calibracion/puntos.json` y `recalcular.mjs`.

Las tres esquinas geográficas se calculan de ese ajuste para el encuadre completo del PNG 800×2120. El norte de la cámara usa esas esquinas; la exportación conserva +X a la derecha y -Z arriba.

## Identificaciones pendientes

- El PDF imprime «AC» tanto en 9 como en 15. Se distinguen `AC` y `AC_SECTOR_F` provisionalmente.
- OSM llama biblioteca al volumen que corresponde a J según la posición del PDF; este último marca A como punto de biblioteca/servicios. Se conserva el nombre original OSM en `osmName`, se sigue la nomenclatura del PDF en el croquis y se debe verificar el uso actual. No afirmar que esta discrepancia está resuelta.
- `BA_BB` es un conjunto sin separar. W, WBIS, U, Cómputo y los anexos AC/AB tienen asignaciones interpretativas señaladas en JSON/selector, pendientes del alumnado.
- Niveles OSM cuando existen; los demás son estimados. No se representan interiores, rutas accesibles, topografía ni puertas exactas. Las fachadas detalladas siguen siendo interpretativas, y la velaria un volumen básico, no una reconstrucción fiel.

## Referencias fotográficas de Gabriel · 18 octubre 2026

`codex-clipboard-e9c62a76-7e83-43dc-aace-ab1ac70d445a.png`: concreto aparente con aletas, ventanas rehundidas y azul en marcos y gráfica vertical. No permite identificar inequívocamente la torre ni establecer todas sus medidas; no se reproduce la gráfica en otro edificio por suposición.

`codex-clipboard-f0624919-165e-4c97-bdac-40640a3acd5b.png`: vista aérea con cubiertas rojas, lucernario curvo central y jacarandas en torno a estacionamientos. Se interpreta el detalle sobre las huellas ya existentes, sin usar el ángulo de la fotografía para girar el plano. Dimensiones del lucernario y posición/especie individual de árboles aproximadas. Las fotos no sustituyen los controles geográficos ni permiten deducir nuevos niveles.

Estos límites forman parte de la entrega; mejorar el croquis no debe convertir las aproximaciones en mediciones declaradas.

## Hitos para orientarse · 28 de noviembre de 2026

Se filtró el manifiesto privado de la entrega del 16 de noviembre por `campus=xochimilco` (175 registros). Se cotejaron visualmente las vistas indicadas abajo con la nomenclatura institucional y con los contornos del modelo. Los números de la tabla son el sufijo de `internet_000000`. Los archivos derivados del recorrido incluyen panoramas equirectangulares, fotografías convencionales y vistas aéreas. Las proporciones se interpretaron sobre el croquis, sin medir distancias ni ángulos en las panorámicas.

| Hito | Evidencia observada | Interpretación en el modelo y límites |
|---|---|---|
| Centro Cultural, `VELARIA` | En 144 (`CENTROCULTURAL1`) se ve la explanada por debajo de la cubierta blanca, con arcos sucesivos, apoyos inclinados y bordes festoneados. Cauce confirma el carácter abierto del pabellón. | La membrana se eleva sobre la huella existente. La altura, la sección, el número de tramos y la inclinación de los apoyos son aproximados. Falta comprobar el montaje del escenario. |
| Básquetbol junto a Z | En 131 (`UAM-360-aerial-004`) se observan varias superficies azules, zonas rojas y tableros junto al gimnasio redondeado. En 147 (`basquetygym`) se confirman los colores desde el suelo. El plano diferencia básquetbol, voleibol y futbol rápido. | Se dibujan dos canchas representativas dentro del segundo polígono deportivo del croquis. Quedan pendientes el número total y el deslinde individual de las canchas del sector. |
| Campo de futbol y pista | Las vistas 128–130 relacionan el campo con el gimnasio, las canchas y la velaria. Las tomas 295–296 permiten distinguir la pista oscura de borde claro, las porterías y el césped. El centro del campo oriental también coincide aproximadamente con la cancha OSM 317606980. | Se sitúan el campo y la pista dentro de la franja oriental del polígono deportivo mayor. El trazado, las marcas y el ancho de la pista son orientativos. |
| Jardín Edén | En 116–118 (`UAM-360-024` a `026`) se distinguen los pasos entre árboles. En 140–141 (`eden` y `eden1`) se ven senderos de piso claro, bancas rectas sobre el césped y asientos circulares alrededor de troncos. El mapa institucional identifica el jardín entre los edificios académicos. | El sendero y las bancas se anclan al rectángulo de jardín y al arbolado existente. Se dibujan asientos, pues la imagen 140 por sí sola no permite reconocer como mesas las piezas circulares mencionadas en su etiqueta. Falta situar cada pieza en campo. |
| Claustro de CyAD, conjunto O/P/Q | En 145 (`claustro1`) se aprecia una plazoleta circular pavimentada, con murete bajo interrumpido y un árbol joven en el centro. Las vistas 63, 124–126 y 146 sitúan el espacio entre cuerpos escalonados de concreto. Arquitectura identifica el claustro en la galería de P y Q. | Se interpola el centro en el espacio libre entre los entrantes de O/P/Q. La orientación de los cortes, el diámetro y la vegetación son aproximados. La etiqueta de O en 29 y el pie de P en 70 no permiten adjudicar todos los paños o torres visibles a una misma letra. |
| Árbol de peces, F | La Galería del Sur identifica el bajorrelieve de Pablo Quintero (1998) en la fachada oriente de F. En 176, 307, 308 y 313 se distingue el árbol de relieves sobre paños ciegos de concreto, con juntas visibles. | Sobre la arista oriental de F se dibujan juntas y una silueta de árbol formada por peces esquemáticos. Es una señal de reconocimiento a distancia. El dibujo, la cantidad de peces y la profundidad del relieve son aproximados. |

Referencias institucionales y cartográficas:

- [Mapa de ubicación de la Unidad](https://www.xoc.uam.mx/wp-content/uploads/2024/06/MAPA.pdf) y [planta de conjunto de Protección Civil](https://proteccioncivil.xoc.uam.mx/archivos/UAM-PUNTOS-DE-REUNION.pdf).
- [Recorrido virtual de Xochimilco](https://recorrido360.xoc.uam.mx/) y [galería de Arquitectura, CyAD](https://cyad.xoc.uam.mx/es/arquitectura). Las imágenes se examinaron desde las copias indexadas del recorrido.
- [Cauce, inauguración del Centro Cultural](https://cauce.xoc.uam.mx/2021/11/25/el-centro-cultural-uam-xochimilco-espacio-para-reunirnos-y-reencontrarnos/).
- [Galería del Sur, patrimonio artístico](https://galeriadelsur.xoc.uam.mx/patrimonio-artistico-de-la-uam-x/) y [Cauce, recorrido por el acervo](https://cauce.xoc.uam.mx/2022/08/08/un-recorrido-por-el-acervo-cultural-de-la-uam-xochimilco/).
- [Mapa digital del arbolado y del Jardín Edén](https://gestionambiental.xoc.uam.mx/evaluacion-y-servicios-ecosistemicos-del-arbolado-urbano-en-la-universidad-autonoma-metropolitana-unidad-xochimilco/) y [cancha de futbol, OpenStreetMap](https://www.openstreetmap.org/way/317606980).

Las fachadas, andadores y explanadas son referencias visuales. Esta revisión no certifica pasos públicos, horarios ni accesibilidad. Las ambigüedades A/J, AC y W/WBIS documentadas en octubre siguen pendientes. El repositorio incorpora geometría propia y referencias, sin las fotografías del corpus.

### Antes y después

- [Centro Cultural · velaria abierta](../docs/capturas/xochimilco-velaria-antes-despues.jpg)
- [Básquetbol junto al gimnasio Z](../docs/capturas/xochimilco-basquet-antes-despues.jpg)
- [Campo de futbol y pista de trote](../docs/capturas/xochimilco-campo-pista-antes-despues.jpg)
- [Jardín Edén · sendero y bancas](../docs/capturas/xochimilco-jardin-eden-antes-despues.jpg)
- [Claustro de CyAD · plazoleta](../docs/capturas/xochimilco-claustro-antes-despues.jpg)
- [Fachada oriente de F · Árbol de peces](../docs/capturas/xochimilco-arbol-de-peces-antes-despues.jpg)

## Segunda revisión por zonas · 28 de noviembre de 2026

Se cotejaron imágenes derivadas del mismo manifiesto privado con el [recorrido institucional de 360°](https://recorrido360.xoc.uam.mx/), el [mapa de ubicación](https://www.xoc.uam.mx/wp-content/uploads/2024/06/MAPA.pdf), la [planta de Protección Civil de julio de 2018](https://proteccioncivil.xoc.uam.mx/archivos/UAM-PUNTOS-DE-REUNION.pdf) y las referencias específicas de la tabla. Los números corresponden al sufijo de `internet_000000`. Las ocho zonas son nuevas respecto a la revisión de seis hitos. No se reutilizaron imágenes, logotipos o texturas de terceros en la geometría.

| Zona | Evidencia y anclaje | Interpretación y pendiente |
|---|---|---|
| Biblioteca, volumen `J` | 035 y 142 muestran cristalería alta, losa saliente, escalinata y jardineras. En 174 y 323 se distingue la rampa con pasamanos azules. [CyAD identifica la biblioteca actual como J](https://cyad.xoc.uam.mx/es/biblioteca-uam-x). El enlace geográfico del [Sistema de Información Cultural](https://sic.cultura.gob.mx/ficha.php?table=otra_bib&table_id=1562) (19.305449541145, −99.102215499872) cae dentro de su huella en la calibración actual, que también coincide con la asignación de OSM. | Se modeló el frente representativo en la arista sur de J hacia la explanada libre. Orientación y posición de puertas, rampa y descansos son interpretativas. El plano de 2018 dice T y las fuentes históricas sitúan la biblioteca original en A, de modo que no se cambiaron las etiquetas heredadas del JSON ni se infirió la entrada exacta. |
| Cafetería, `C` | El [instructivo de cafetería](https://cafeteria.xoc.uam.mx/cafeteria/img/PRINCIPAL/Instructivo-Cafeteria-1.pdf) confirma la letra C. En 119 y 120 se ve el patio de pavimento rojizo con mesas claras y arcos de cubierta translúcida. En 134 se distingue la fachada lateral de concreto con acristalamiento corrido abajo. | Se interpretó el patio cubierto junto a la cara norte del volumen C. El lado, el tamaño, los dos tramos y el mobiliario no están levantados en campo. El patio del recorrido no se adjudicó al kiosco, que figura como otro servicio en el mapa. |
| Galerías de `D` hacia Edén | En 185 se leen D-213 y D-214 y se ve el jardín abajo de las bandas de antepecho continuo, mientras que la planta institucional separa Edén de D. | Los paños hacia Edén tienen antepechos y bandas de sombra profundas. Los umbrales representados al fondo no asignan un salón ni implican una planta interior medida. |
| Ruta de la palabra, `B` | [Galería del Sur](https://galeriadelsur.xoc.uam.mx/jardin-de-las-esculturas/) y [Cauce](https://cauce.xoc.uam.mx/2022/08/08/un-recorrido-por-el-acervo-cultural-de-la-uam-xochimilco/) sitúan el camino permeable de Azucena Mondragón detrás de B. La imagen 314 identifica B por su rótulo en otro tramo cubierto, no es una vista de la obra. | Se representa un tramo de pavimento modular en el borde oriental, separado del jardín, con marcas tipográficas abstractas. No se copiaron inscripciones y quedan por comprobar el lado y extremos exactos. |
| Gimnasio `Z` | En 043, 044 y 045 se distinguen cristaleras curvas, rampa, barandas y armaduras blancas en voladizo. En 131 y 147 se ve su relación con las canchas. Las vistas 294 y 301 refuerzan el carácter acristalado del conjunto deportivo. | Se siguió la curva de Z y se modelaron una marquesina, la rampa y el firme orientados hacia el sector abierto de canchas. El punto de conexión, altura y ancho son aproximados. No se declara que la rampa cumpla una norma de accesibilidad. |
| Talleres de Diseño Industrial, `S` | Las panorámicas 557, 562 y 565–569 muestran naves de cubierta curva, nervaduras o lámina, iluminación alta y áreas de trabajo. El [Fab Lab UAM Xochimilco](https://productosyservicios.xoc.uam.mx/servicios/fab_lab_dix/) identifica la nave industrial con S. | Las bóvedas bajas, las juntas y las franjas de luz se interpretan sobre la huella existente. Orientación, número de crujías y cubierta exterior no están medidos. No se adjudicaron posiciones relativas a talleres interiores. |
| Espacio Sonoro | El [Semanario de la UAM, núm. 6 de 2014](https://www.uam.mx/semanario/xxi_06/files/assets/common/downloads/xxi_06.pdf) y la [agenda de marzo de 2026](https://www.xoc.uam.mx/wp-content/uploads/2026/03/Agenda-eventos-23-al-29-de-marzo-de-2026.pdf) ubican el espacio frente a L. En 037, 115, 127, 135–136, 188 y 316 se reconocen la estructura de varillas, módulos claros y la relación visual con los cuerpos de CyAD. | Se dibujaron una torre ligera y su firme en el sector abierto contiguo a CyAD. El croquis carece de una huella L identificada. El punto de la plazoleta se estima por las vistas de contexto y no es una coordenada confirmada de L o de la obra. |
| Jardín Picnic, `Día de campo` | Las imágenes 122–123, 137–138 y 322 muestran placas recortadas, pasto y senderos, y el recorrido relaciona 137 con la entrada por Calzada del Hueso. [Galería del Sur](https://galeriadelsur.xoc.uam.mx/jardin-de-las-esculturas/) identifica la pieza de acero oxidado de Gilberto Aceves Navarro en la entrada principal. El [boletín de la UAM](https://www.comunicacionsocial.uam.mx/boletinesuam/542-19.html) la coloca en el jardín sur. | Se usaron tres siluetas esquemáticas, un claro con palmeras indicativas y un tramo de firme en la franja sur del predio. No se reconstruye la obra a escala, su inventario de piezas ni la posición de la caseta. |

Las fotos 031, 183 y 184 permiten reconocer el atrio con gradas y barandales amarillos que el corpus vincula con W. No bastan para fijarlo en una huella W/WBIS ya marcada como provisional. Las panorámicas de clínica (546, 550) y del hospital veterinario (520) documentan sus umbrales, pero no los sitúan con precisión suficiente para marcar otra puerta. Quedan pendientes el desembarco de la biblioteca, el deslinde de los patios, las ubicaciones exactas en los jardines y una revisión de campo. Sin cambios de georreferencia, rutas, huellas ni niveles.

## Perímetro y circulación visible · 29 de noviembre de 2026

| Frente o enlace | Evidencia y decisión |
|---|---|
| Calzada del Hueso | [Ubicación UAM Xochimilco](https://www.xoc.uam.mx/ubicacion/), [planta de Protección Civil](https://proteccioncivil.xoc.uam.mx/archivos/UAM-PUNTOS-DE-REUNION.pdf) y [croquis de Divulgación](https://divulgacionciencia.xoc.uam.mx/ubicacion-divulgacion/) distinguen el acceso peatonal sur de la entrada y salida vehiculares. La [comparación histórica de Egresados, imagen 19](https://sia.xoc.uam.mx/egresados/galeria/uam-historia/19.jpg) y la [vista exterior](https://www.cruising.com.mx/wp-content/uploads/2020/06/uam_xochimilco_65122419.jpg) muestran torre clara, reja y perfiles azules, visera horizontal y llegada desde la banqueta. La [vista del muro exterior](https://cdn.forbes.com.mx/2019/04/uam-xochimilco.jpg) apoya el paño de concreto gris. Se modelan los rasgos sin reproducir logos ni letreros. El arranque se limita al interior del predio: no se inventa un cruce exterior ni se modifica el encuadre del plano. |
| Calzada de las Bombas | El mismo croquis, el [instructivo de estacionamientos](https://www.xoc.uam.mx/wp-content/uploads/2024/10/INSTRUCTIVO-ESTACIONAMIENTOS.pdf) y el [Semanario UAM del 14 de septiembre de 2009, p. 12](https://www.comunicacionsocial.uam.mx/semanario/v-xvi/num2/num2.pdf) confirman la entrada peatonal norte, el andador cubierto histórico y el acceso vehicular. El firme conecta con el frente académico y cultural y con el sector deportivo. Se representa sólo un tramo de cubierta metálica para no extrapolar la posición de la obra *Histograma*, el espejo de agua ni el resto de la estructura citada para 2009. |
| Poniente, oriente y Hacienda de los Morales | El instructivo y la planta de Protección Civil acreditan un acceso de servicio en la colindancia de Hacienda de los Morales. Su ancho, punto exacto y desembarco quedan como estimaciones, sin prolongarlo por el barrio ni tratarlo como llegada pública. Las panorámicas 128–131 del [recorrido institucional](https://recorrido360.xoc.uam.mx/) muestran zonas deportivas, un borde bajo rojizo en el poniente y arbolado detrás. Los muretes, zócalos, rejas y machones dan continuidad al polígono OSM existente. Su reparto en los demás tramos es esquemático y no acredita materiales ni alturas en cada paño. |
| Enlaces visibles | El eje oriental se liga a entradas vehiculares y a tres superficies de estacionamiento por sus bordes. Los recorridos dibujados enlazan las zonas de circulación existentes con Picnic, CyAD, Edén y la Ruta de la palabra, Biblioteca J, el patio de C, la Velaria y el gimnasio Z. Las vistas 122–123, 137–138 y 322 muestran el Jardín Picnic junto a la entrada del Hueso; 142 muestra la escalinata de la biblioteca; 43–45 muestran la rampa del gimnasio. Los pavimentos nuevos alcanzan las superficies al pie de los umbrales ya modelados, sin medir escalones, pendientes ni tránsito real. |

La comprobación numérica usa la línea central retranqueada 0,56 m del polígono: **2 252,763 m** de anillo, **2 197,363 m** de cerramiento y **55,4 m** repartidos en seis vanos didácticos. Anchos de representación: Hueso peatonal 14,2 m, entrada vehicular 7,0 m y salida 7,0 m; Bombas peatonal 10,6 m y vehicular 8,8 m; servicio de Hacienda 7,8 m. Los 27 tramos de geometría cubren el anillo salvo esos vanos. Los 21 vértices sin vano enlazan con salto máximo menor a 0,001 m; el vértice restante cae dentro del vano peatonal norte. Estas cifras verifican el modelo, no un levantamiento de las puertas.

Las bocas se muestran como interrupciones del cerramiento y acabados de firme, no como indicación de puertas abiertas. Faltan comprobación de campo de los alineamientos, mobiliario, desniveles y continuidad detallada, condición de los portones, usos y accesibilidad. No hay fotos embebidas, grafo, ruta autorizada, horario ni certificación de accesibilidad. No cambian las huellas o niveles, los JSON, la georreferencia ni el marco PNG de 800 × 2120.


## Continuidad de llegadas

La vista exterior y la imagen histórica 19 documentadas arriba permiten reconocer la llegada por banqueta de Calzada del Hueso. Para Bombas, el croquis institucional, el instructivo de estacionamientos y la referencia al andador cubierto documentan la secuencia calle, acceso y recorrido interior. El montaje local de panorámicas 115, 122–123, 137–138, 142 y 322 ayuda a distinguir pavimentos, bordes y suelo ajardinado, en particular el claro de Picnic y el firme al pie de los edificios. Las fotos no se incrustan ni proporcionan anchuras.

- En 3D, la porción recortada de cada calzada trabaja perpendicularmente solo en sus vados existentes. La textura lineal separa banqueta, guarnición y arroyo. No se dibujaron carriles, cruces públicos, señalización vial o prolongaciones por Hacienda. Los tramos exteriores se excluyen del PNG para no duplicar calles del mapa base.
- En el interior, los cambios de material y el despiece unen los firmes previos. Se añadieron remansos junto al pórtico sur, al corredor cubierto, a la Velaria y en el encuentro de CyAD. Se conserva el árbol de la llegada cultural y se remata su suelo con un alcorque. Las plazas, su acabado y su modulación son interpretaciones.
- Los tres empalmes del eje oriente comparten material con sus playas y conservan espacio libre de cajones. No cambian los contornos, la edición ni el sentido de circulación documentado. Los dos PNG conservan el marco de 800 × 2120 y la máscara alfa del punto de partida.

`node verificar-perimetro.mjs` contrasta las dos variantes del GLB. Comprueba los seis vanos y las 21 juntas, la continuidad por solape de superficies en los dos frentes, los tres empalmes del estacionamiento y los ensanches. En la revisión de diciembre de 2026, el distribuidor deportivo y el desembarco hacia la biblioteca elevan de 55 a 57 el número de superficies interiores comprobadas. Todas quedan fuera de las huellas de los edificios, incluida la de U junto al acceso de servicio de Hacienda. La prueba verifica la geometría del modelo. La circulación, la accesibilidad y las cotas reales quedan pendientes de comprobación en campo.
