# Fuentes · Iztapalapa
Consulta: 18 oct 2026.

- Ubicación oficial: https://cse.izt.uam.mx/index.php/home/ubicacion.
- Plano oficial: https://cse.izt.uam.mx/images/sitio/cse/ubicacion/mapa_unidad.webp
- Edificio T «Carlos Graef», CBI: https://www.izt.uam.mx/index.php/comunidad/alumnado. T es distinto del anexo AT. Su envolvente aproximada se trazó sobre el raster Esri existente y se convirtió con el ajuste afín sin recalibrar; puntos e incertidumbre en calibracion/trazo-T.json. Fachada interpretada a partir de foto de Gabriel (codex-clipboard-a29cd673-75a7-4703-b2ec-5983fb71d9d5.png).
- Perímetro/huellas OSM: https://www.openstreetmap.org/way/970515008. Los edificios derivados conservan su URL way en source. Niveles de building:levels cuando existen, siempre como estimación.
- © OpenStreetMap contributors. Conjunto de datos derivado bajo ODbL 1.0: https://www.openstreetmap.org/copyright y https://opendatacommons.org/licenses/odbl/1-0/. La marca copyright @gabrielhuav identifica la presentación temporal, no autoría exclusiva de datos ajenos.
- Imagen de contraste: Esri World Imagery, https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer . Solicitud exacta/extensión EPSG:3857 en georreferencia.json. Los puntos imagen se midieron en un export de 1500×1200, distinto del PNG del croquis. No se redistribuye el raster en Git; fecha de consulta no equivale a fecha de captura.

El ajuste es afín por mínimos cuadrados. Error interno, no validación independiente. Incertidumbre visual orientativa 5–15 m por trazo, resolución, relieve y paralaje. Los controles Cuajimalpa incluyen volúmenes vecinos externos, explícitos en ambito; no se incluyen como edificios UAM. Las etiquetas de Iztapalapa se contrastaron con el plano institucional. Los volúmenes sin uso confirmado se identifican como provisionales.

## Revisión visual del 28 de noviembre de 2026

Se examinaron las 25 imágenes etiquetadas como Iztapalapa en la entrega del corpus del 16 de noviembre. Los identificadores numéricos de la tabla completan el prefijo `internet_` con seis dígitos. La etiqueta de ese lote fue asignada por IA. Para asociar un detalle a un edificio se usaron el rótulo visible, una segunda vista del mismo frente o un pie institucional. El plano CSE fija las identidades. Las fotos permiten reconocer rasgos, con posición, orientación, tamaño y repetición esquemáticos en la maqueta.

| Vista y edificio | Evidencia observada | Interpretación y pendientes |
|---|---|---|
| Cuicacalli · G | 269 y 286 muestran el rótulo, la G y el acceso con soportes verticales desde la plaza. 287 distingue un testero con paños de vidrio y la biblioteca al fondo. | Pórtico retranqueado, testero en dos franjas, parasoles en el costado largo y juntas de pavimento. Quedan por medir profundidad y número de vanos. |
| Cafetería · M_CAF | 277 y 278 muestran fascia verde, estructura blanca, vidrio y mesas bajo el voladizo. En 278 se distingue la M. | Alero elevado de planta triangular, paneles, bastidores, mesas y seto discontinuo. El ancho, la pendiente y la posición exacta de la punta son aproximados. |
| Aulas · B | B visible en 271, 274 y 288. Se reconocen el remate naranja, las galerías abiertas, la plaza y, en 271, una escalera exterior metálica. | Galería con cuerpo de aulas retrasado, vuelos de losa, esquina rotulada, banqueta y dos tramos de escalera por desnivel. Emplazamiento lateral y número de peldaños pendientes de campo. |
| Aulas · D | 279 permite leer D en la esquina naranja y distinguir bandas de concreto, pilares, vidrio y arbolado próximo. | Galería sobre el lado orientado hacia el conjunto de aulas, remate de esquina y pavimento inmediato. Se conservan los niveles de la base. |
| Aulas · E | 20, 265 y 293 muestran dos murales en paños a distinta altura dentro del retranqueo. 276 muestra la escalera exterior naranja y la E. | Dos soportes separados con bandas abstractas de colores, vuelos y escalera lateral con descansos. Los dibujos de los murales y los motivos figurativos originales quedan fuera de la maqueta. |
| Patio principal · F | 89, identificada por la galería del Departamento de Filosofía, muestra un patio rectangular cubierto, corredores perimetrales, cerchas de cubierta y un pavimento oscuro con bandas claras. | Hueco en forjados y azotea, paños traslúcidos y galería en torno al patio. Las dimensiones y el ritmo de las cerchas son esquemáticos. |
| Portada y escultura · F | 273 muestra el rótulo, la franja vertical roja con F, el frente verde, el acceso acristalado y láminas rojas inclinadas sobre un basamento redondo. | Portada retranqueada y escultura interpretativa en su explanada. Quedan pendientes medidas, autoría, título y emplazamiento preciso. |
| Biblioteca · L | 19, 38, 290 y 292 registran el pórtico con mural y la explanada histórica. La figura 6(a) del PRUI, enero de 2026, identifica los costados oriente y norte remodelados con cancelería verde y diagonales exteriores. | Se conservó el pórtico del modelo previo y se añadieron dos paños de la remodelación en sus respectivos costados. Ambas referencias corresponden a momentos distintos. La continuidad actual del frente histórico requiere fotos fechadas tras la obra. |
| Servicios · M | Figura 5 del PRUI, enero de 2026, identifica el costado norte de M (COSIB y Unigénero) y muestra paramento verde, paño vertical oscuro y la M. | Color, rótulo y banqueta en el extremo norte de Servicios. La cafetería usa su huella independiente M_CAF. El pasillo y las dependencias interiores quedan pendientes de documentación geométrica. |
| Carlos Graef · T | 280 permite leer T y CBI y muestra retícula blanca, césped y superficies circulares frente a la fachada. 25 muestra el rótulo divisional y cipreses, con una identificación menos específica. | Se conserva la retícula previa, se añaden los rótulos, una acera y un paño de césped delimitado antes de la explanada de L. Pendientes de levantamiento los límites reales del jardín y la naturaleza de las piezas circulares. |

Las vistas 281, 282 y 283 muestran explícitamente **Anexo Laboratorio Central**. El croquis institucional distingue **I** (Laboratorio Central) de **IA** (Anexo), cuya huella independiente falta en este modelo. La vista 90 identifica el Laboratorio de Historia dentro de F, aunque no permite localizarlo en planta. Estas cuatro imágenes quedan documentadas sin generar puertas, muebles ni conexiones peatonales. Las fotos consultadas permanecen en sus fuentes.

### Referencias públicas

- [UAMFoto · Comunidad e infraestructura de Iztapalapa](https://www.uamfoto.uam.mx/copia-de-copia-de-02-03-23-6). Galería de la que proceden las vistas 265–293 citadas.
- [Instalaciones del Departamento de Filosofía](https://divcsh.izt.uam.mx/depto_filosofia/index.php/instalaciones/). Patio principal y Laboratorio de Historia del edificio F.
- [Mapa de la Unidad Iztapalapa, Coordinación de Sistemas Escolares](https://cse.izt.uam.mx/index.php/home/ubicacion). Identidades y relación espacial entre edificios.
- [Informe del Plan de Reconstrucción de la Unidad Iztapalapa, Rectoría de Unidad](https://www.iztapalapa.uam.mx/uami/consejo_academico/documentos/2026/informe_PRUI.pdf). Figuras 5 y 6(a), pp. 15–16, costado norte de M y fachadas de L.
- Vistas complementarias en Wikimedia Commons. [Biblioteca, 19](https://commons.wikimedia.org/wiki/File:LibraryUAMI.JPG) · [Murales de E, 20](https://commons.wikimedia.org/wiki/File:Los_murales_-_panoramio.jpg) · [CBI, 25](https://commons.wikimedia.org/wiki/File:UAMI_CBI_NITE.JPG) · [Explanada de la biblioteca, 38](https://commons.wikimedia.org/wiki/File:Universidad_Aut%C3%B3noma_Metropolitana_Unidad_Iztapalapa.jpg).

### Antes y después

- [Cuicacalli G · pórtico y parasoles](../docs/capturas/iztapalapa-cuicacalli-antes-despues.jpg)
- [Cafetería M · cubierta y terraza](../docs/capturas/iztapalapa-cafeteria-antes-despues.jpg)
- [Aulas B · galería y escalera exterior](../docs/capturas/iztapalapa-galeria-b-antes-despues.jpg)
- [Aulas D · esquina y galería](../docs/capturas/iztapalapa-galeria-d-antes-despues.jpg)
- [Aulas E · paños murales y escalera](../docs/capturas/iztapalapa-edificio-e-antes-despues.jpg)
- [Edificio F · cubierta del patio](../docs/capturas/iztapalapa-patio-f-antes-despues.jpg)
- [Edificio F · portada y escultura](../docs/capturas/iztapalapa-plaza-f-antes-despues.jpg)
- [Biblioteca L · costados reforzados](../docs/capturas/iztapalapa-costados-l-antes-despues.jpg)
- [Servicios M · frente norte](../docs/capturas/iztapalapa-servicios-m-antes-despues.jpg)
- [Carlos Graef T · fachada y jardín](../docs/capturas/iztapalapa-jardin-t-antes-despues.jpg)
