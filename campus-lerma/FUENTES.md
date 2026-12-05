# Fuentes · UAM Lerma · consulta 18 octubre 2026

## Nomenclatura, plano y ubicación

- Mapa UAML publicado en septiembre de 2026, enlazado en la portada oficial: https://www.ler.uam.mx/UAML/wp-content/uploads/2026/09/mapaUAML.pdf
- Directorio de Espacios actual y equivalencias de nomenclatura: https://www.ler.uam.mx/DirectorioUAML/directorioservicios/
- Ubicación de servicios, versión 2024: https://www.ler.uam.mx/AlumnadoUAML/wp-content/uploads/2024/06/Ubicacion_servicios2.pdf
- Portada oficial, dirección Av. de las Garzas 10, El Panteón, Lerma, CP 52005: https://www.ler.uam.mx/UAML/

Se inspeccionaron ambas páginas PDF completas. El mapa 2026 contiene dos orientaciones del mismo predio; no se trataron como dos campus. No se midieron distancias sobre su esquema. Copias de consulta de los PDF preservadas en el respaldo final de esta entrega, fuera de los assets móviles.

## Fotografías y cambios en el tiempo

- Galería oficial de instalaciones: https://www.ler.uam.mx/UAML/instalaciones/
- Fotografía de fachada del directorio: https://www.ler.uam.mx/DirectorioUAML/wp-content/uploads/2024/07/AJG_1314.JPG-copia-1024x682.jpg
- Comunidad / Consejo Académico: https://www.ler.uam.mx/UAML_Comunidad/consejoacademico/
- Aérea de la cuenta oficial de Lerma, noviembre de 2021: https://x.com/UAM_Lerma/status/1462919313770307585
- Inauguración O/P, 25 noviembre 2021: https://www.comunicacionsocial.uam.mx/boletinesuam/586-21.html
- Renovación de cancha, 13 febrero 2025: https://www.ler.uam.mx/UAML_Comunicacion/nueva-cancha-nueva-energia/
- Primera piedra CIFE, 15 febrero 2024: https://www.ler.uam.mx/UAML_Comunicacion/investigacion-y-formacion-experimentacion/
- Estado de obras CIFE, informe RG de 100 días (2025), sección Unidad Lerma: https://www.uam.mx/informesrg/2025-2029/2025/informe-de-100-dias-de-gestion-rg-uam-2025.pdf
- Habilitación del primer nivel F, convocatoria 2026: https://www.uam.mx/obras/licitaciones/UAM_JA_RG_LP_03_2026/index.html
- Programa 2026 con referencia a habilitación de pisos de F: https://www.ler.uam.mx/UAML/wp-content/uploads/2026/04/PT-RHM.pdf
- Aviso de obra de fachada/accesos 2025–2026: https://www.ler.uam.mx/UAML/wp-content/uploads/2025/10/fachada-1.jpg

Trece imágenes concretas revisadas, con URL y observación en `investigacion/referencias.json`. El tablero carga imágenes externas opcionalmente mediante Internet; no se incorporan a GLB/PNG. No equivale a licencia para redistribuir las fotografías.

## Referencia geográfica y calibración

- OpenStreetMap, predio way 374595630: https://www.openstreetmap.org/way/374595630
- API de predio: https://api.openstreetmap.org/api/0.6/way/374595630/full
- API de edificios y contexto: https://api.openstreetmap.org/api/0.6/map?bbox=-99.5029,19.2900,-99.4940,19.2933
- Huellas usadas, con IDs/tags y sin usuarios o historial: `calibracion/huellas-osm.geojson`. La biblioteca adicional 1413063311 se registra dentro de la metadata de B2; no duplica su cuerpo.
- © OpenStreetMap contributors, ODbL: https://www.openstreetmap.org/copyright
- Esri World Imagery: https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer

El servicio Esri devolvió un raster 1800×1400 con extensión Web Mercator registrada en `georreferencia.json`; URL y fecha de consulta reproducibles. No se afirma fecha de captura ni se distribuye ese raster. Los tres trazos C/D/E conservan puntos píxel en `calibracion/trazos-satelital.json`.

Once controles visuales sobre diez edificios OSM, RMS interno 1,4046 m, máximo 3,0725 m. Mismo raster para contraste y trazos auxiliares: no validación independiente. Paralaje, alturas y fechas pueden introducir errores mayores. Sin controles GNSS ni puntos al extremo sur de Los Capulines. Ver discusión y decisiones en `INVESTIGACION.md`.

Recalcular/verificar: `node calibracion/recalcular.mjs --write` o sin `--write`. El HTML de comprobación dibuja controles y huellas; un botón permite solicitar el raster al proveedor. Las tres esquinas latitud/longitud del PNG completo se derivan del ajuste, no se suponen.

## Cuatro fotografías aportadas por Gabriel · 18 octubre 2026

- `codex-clipboard-a869e1ec-f50a-49f3-b4c4-8ae2152af389.png`: concreto claro, núcleos de cristal y rótulo blanco «SOY uam» con base morada.
- `codex-clipboard-f42be2cb-fe61-4409-a588-3871380d7e84.png`: conjunto alargado y cuerpos extremos desde el aire.
- `codex-clipboard-4ddf4345-8a04-41dc-93c0-b355f9196f05.png`: columnatas, ventanillas superiores, estacionamiento y remates lila suaves.
- `codex-clipboard-8a190740-52d4-4a56-bb40-103789bfbd63.png`: acercamiento al remate superior lila.

Complementan las 13 referencias web de la investigación previa. Se aplican a materiales y proporciones de fachada, sin recalibrar por perspectiva. Los tres remates añadidos a F/G son aproximaciones de aspecto; no constituyen un inventario medido de equipos de azotea ni confirman su uso.

## Fuentes comprobadas el 28 de noviembre de 2026

- El PDF institucional de septiembre se abrió desde el respaldo de octubre `mapaUAML_2026.pdf`. Su SHA-256 es `ADB642AC0B9519612A4D152504478CC723CB72B8EBE6126E55EF1FE755E1C4B7`. Se leyeron ambos diagramas de la hoja. [Publicación de la Unidad](https://www.ler.uam.mx/UAML/wp-content/uploads/2026/09/mapaUAML.pdf)
- Dos vistas del conjunto muestran la franja de césped al pie de G, los atrios y las superficies de acceso. [Explanada](https://www.ler.uam.mx/UAML/wp-content/uploads/2024/10/AJG_1470.JPG-1.jpg) · [Acceso acristalado](https://www.ler.uam.mx/UAML_Comunidad/wp-content/uploads/2024/11/IMG_0420-scaled-min-1024x682.jpg)
- La noticia está fechada el 13 de febrero de 2025. La fotografía enlazada al consultarla muestra los tableros suspendidos y la celosía blanca. Su URL incluye el directorio `2025/11`, por lo que la fecha de la noticia no fija la fecha de la cubierta. [Artículo](https://www.ler.uam.mx/UAML_Comunicacion/nueva-cancha-nueva-energia/) · [Fotografía enlazada](https://www.ler.uam.mx/UAML_Comunicacion/wp-content/uploads/2025/11/Inauguracion-Canchas_21-1024x683.jpg)
- H. Zarza, R. List y J. F. González-Maya, «Biodiversidad en la UAM Lerma: áreas verdes y relictos de humedal» (2025). La figura 1 da el contexto del predio y la figura 2 sitúa el manchón de capulines en su porción sur. [Texto y mapas](https://scme.mx/wp-content/uploads/2025/02/8_C04_Zarza-et-al_UAM-Lerma_SCME_1_Febrero_2025.pdf)
- El Directorio de Espacios de la Unidad ofrece las equivalencias vigentes para los interiores de A2. La página de investigación de la UAM enlaza el recorrido del Bioterio. [Directorio](https://www.ler.uam.mx/DirectorioUAML/directorioservicios/) · [Recorridos de laboratorios](https://investigacion.uam.mx/index.php/laboratorios-unidad-lerma)

## Segunda pasada ampliada del 28 de noviembre de 2026

- UAMFoto aporta las tomas 000173, 000250 y 000253 de la galería y 000255/000257 del encuentro de la cubierta baja con el remate alto. 000252/000254 muestran las dos caras de las letras y su solado. 000256/000260/000262 relacionan las franjas de pavimento y vegetación con las alas de F/G. Los números se refieren al manifiesto del corpus local. [Galería de la Unidad Lerma](https://www.uamfoto.uam.mx/copia-de-unidad-noviembre-de-2018)
- La panorámica exterior del Bioterio 000510, también presente en la edición etiquetada, confirma el revestimiento acanalado claro, pero no fija su puerta en la huella de A2. [Vista exterior](https://investigacion.uam.mx/images/secciones/5400101.jpg) · [Directorio de espacios](https://www.ler.uam.mx/DirectorioUAML/directorioservicios/)
- Las tomas institucionales IMG_1132 y IMG_1134 quedan como referencia de caseta y vialidad de una fase anterior. IMG_1138/IMG_1139 ayudan a separar las dos barras, la pista y el campo. Se usa la imagen publicada junto a la noticia de la renovación para el arco, no la malla histórica. [Instalaciones](https://www.ler.uam.mx/UAML/instalaciones/) · [Foto de la cancha](https://www.ler.uam.mx/UAML_Comunicacion/wp-content/uploads/2025/11/Inauguracion-Canchas_21-1024x683.jpg)


## Perímetro y llegada por Las Garzas

- [Avances, apartado 5.1](https://www.ler.uam.mx/Circulos/avances/), Unidad Lerma. Identifica el frente de Las Garzas de unos 200 m y describe la obra en dos etapas. La proyección de término no certifica su estado actual.
- [Convocatoria UAM.JA.RG.LP.06.2025](https://www.uam.mx/obras/licitaciones/UAM_JA_RG_LP_06_2025/index.html), Dirección de Obras. Distingue componentes peatonales y vehiculares, sin documentar la geometría construida. Se contrasta con el [mapa oficial](https://www.ler.uam.mx/UAML/wp-content/uploads/2026/09/mapaUAML.pdf), las fotografías previas [IMG_1132](https://www.ler.uam.mx/UAML/wp-content/uploads/2024/10/IMG_1132-scaled-1.jpg) e [IMG_1134](https://www.ler.uam.mx/UAML/wp-content/uploads/2024/10/IMG_1134-scaled-1.jpg) y el [predio OSM 374595630](https://www.openstreetmap.org/way/374595630).
- [Semanario de la UAM del 26 de octubre de 2026, pág. 7](https://semanario.uam.mx/wp-content/uploads/2026/10/SemanarioUAM9OK2-1.pdf), sección «Pajarear». Documenta recorridos por el sendero interpretativo de Los Capulines. Junto al estudio de Zarza y colaboradores, contextualiza el tramo de hábitat. No acredita ningún material de cerco.
