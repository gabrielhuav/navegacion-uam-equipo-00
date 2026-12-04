# UAM Xochimilco · croquis editable

## Revisión de diciembre de 2026

El recorrido desde Bombas incorpora un ensanche donde se separan el andador deportivo y el corredor entre J y C. Otro paño marca la bifurcación hacia la biblioteca. La [revisión de 50 zonas](REVISION_50_ZONAS_DICIEMBRE.md) permite localizar ambos encuentros y contrastarlos con el inventario.

Al exportar el GLB o guardar cambios, el visor comparte los tramos de índices y atributos que coinciden byte por byte. Los dos modelos distribuidos pesan 12,15 MB con marca y 12,01 MB sin marca. Conservan los 37 edificios y el detalle de las juntas de los ensanches.

## Llegadas como conjunto

En la vista 3D, Calzada del Hueso y Calzada de las Bombas tienen continuidad entre el borde de calzada, la guarnición, la banqueta y los pórticos. Los remansos de pavimento llevan la llegada sur hacia el Jardín Picnic y la norte al corredor cubierto y a la explanada del Centro Cultural. Tres empalmes se leen como parte del estacionamiento, con el mismo asfalto y sin pintar cajones encima de la boca de maniobra.

El borde de las dos calzadas es contexto aproximado, no una nueva calle, un cruce oficial ni un levantamiento. Solo se muestra en 3D: el PNG transparente se superpone a las calles reales del mapa de fondo. Los seis vanos, Hacienda de servicio, las cámaras existentes y el encuadre no cambian. Véanse el razonamiento y las comprobaciones en [FUENTES.md](FUENTES.md#continuidad-de-llegadas).

## Perímetro y accesos · 29 de noviembre de 2026

El cerramiento sigue el predio y separa seis vanos en Calzada del Hueso, Calzada de las Bombas y Hacienda de los Morales. **Acercar a un lugar** permite inspeccionar cada acceso. Los pavimentos unen visualmente los portales, estacionamientos, andadores y explanadas, incluidos los desembarcos ya modelados de la biblioteca y el gimnasio. La geometría orienta en la maqueta y no informa sobre puertas abiertas, horarios o recorridos accesibles.

La [tabla de fuentes y medidas](FUENTES.md#perímetro-y-circulación-visible--29-de-noviembre-de-2026) distingue los rasgos observados de los tramos interpretados. Se mantienen los 37 edificios, el estado editable, la georreferencia y el encuadre de 800 × 2120 px.

## Ocho nuevas vistas · 28 de noviembre de 2026

El menú **Acercar a un lugar** añade los frentes de la biblioteca y el gimnasio Z, el patio cubierto de la cafetería C, las galerías de D hacia Edén, la Ruta de la palabra junto a B, las bóvedas de los talleres S, el Espacio Sonoro y el Jardín Picnic. Las vistas anteriores siguen disponibles.

La [revisión por zonas](FUENTES.md#segunda-revisión-por-zonas--29-de-noviembre-de-2026) explica qué se vio en cada fuente y dónde la posición sigue siendo aproximada. Esta pasada no modifica las huellas, los niveles ni el encuadre de 800 × 2120 px.

## Acercamientos a seis lugares · 28 de noviembre de 2026

En **Acercar a un lugar**, elige la velaria del Centro Cultural, el básquetbol junto al gimnasio Z, el campo con pista de trote, las bancas del Jardín Edén, la plazoleta del claustro de CyAD o el bajorrelieve *Árbol de peces* del edificio F. Las vistas del Centro Cultural y de F siguen al edificio cuando se modifica su desplazamiento en el editor.

Se puede reconocer la velaria por el espacio libre bajo la membrana blanca, y F por el árbol sobre los paños de concreto de la fachada oriente. Los andadores y el mobiliario del jardín sirven como referencias visuales. Para revisar qué se observó y qué medidas se estimaron, consulta la tabla por lugar en [FUENTES.md](FUENTES.md).

El visor servido y el autónomo utilizan `hitos-xochimilco.js`. Las dos variantes del GLB y del PNG contienen los mismos seis lugares. El modelo mantiene los 37 IDs de edificios, sus huellas y niveles, las tres esquinas de la georreferencia y el plano de 800 × 2120 píxeles. El estado editable conserva su esquema anterior.

## Fachadas y vista aérea · 18 octubre 2026

Las dos fotos aportadas por Gabriel se usan como referencias de aspecto desde ángulos diferentes. `architecture.js` añade concreto gris, aletas, alfeizares, paños acristalados y marcos azules. Las azoteas rojas se conservan; el volumen central A incorpora una interpretación del lucernario curvo visible en la toma aérea. No se asigna la torre con gráfico azul de la foto cercana a un edificio concreto sin confirmar su identidad.

«Fachadas azules · detalle» acerca un tramo de G hacia el patio Edén. La escala de pantalla se adapta al acercamiento; no modifica la escala de exportación. Hay 21 jacarandas editables aproximadas junto a los estacionamientos y floración en parte del arbolado existente. No representan un inventario de árboles.

Se conservan los 37 IDs, huellas, niveles, patios, estacionamientos, orientación y georreferencia del checkpoint anterior. El PNG sigue siendo 800×2120, con el mismo encuadre. Guardar cambios exporta los detalles en GLB y plano; la marca integrada conserva su bandera. GLB aproximado: 3,14 MB. Materiales y geometría locales, sin fotografías incrustadas ni descargas externas.

Abrir `Abrir_visor.cmd` (requiere Node.js). Dirección local:
http://127.0.0.1:8771/Visor_UAM_autonomo.html

37 volúmenes iniciales, patios Edén y Zapata, sector deportivo, velaria y estacionamientos. El PDF de Servicios Médicos guía la identificación; las huellas proceden de OSM y de trazos visuales sobre Esri. No es un levantamiento arquitectónico. Los nombres provisionales aparecen señalados en el selector. Los niveles de los edificios sin dato son estimados.

Arrastrar gira la cámara, rueda acerca y botón derecho desplaza. «Plano superior» muestra el norte arriba. Seleccionar un edificio permite cambiar niveles y posición. «Activar modo edición» permite mover árboles y estacionamientos y dibujar estacionamientos nuevos. Deshacer/rehacer conserva el historial de la sesión. «Guardar cambios» escribe conjuntamente:

- `campus_editado.json`: estado editable; se carga al iniciar el servidor.
- `UAM_Xochimilco.glb`: geometría en metros, eje Y vertical.
- `plano_2d.png`: plano ortográfico transparente, **800 × 2120 px**.

`georreferencia.json` contiene las tres esquinas latitud/longitud del PNG completo. No recortar, rotar ni redimensionar el plano sin recalibrarlo. El encuadre es X [-200,200], Z [-530,530], 2 px/m. Las coordenadas del JSON heredado usan `(px-895, py-390)` metros; GLB y puntos de calibración ya usan metros. La matriz de calibración se aplica al posicionamiento geográfico, no dos veces a la geometría.

«Copyright en la maqueta» controla `showCopyright`. Activado por defecto, incluye tres marcas dentro del GLB/PNG y un rótulo de esquina. Desactivarlo y guardar regenera ambos assets sin marca.

Fuentes, ambigüedades y precisión: `FUENTES.md`. Recalcular: `node calibracion/recalcular.mjs --write`; verificar sin escribir: el mismo comando sin `--write`. `calibracion/comprobacion.html` permite contrastar controles y huellas con la referencia satelital mediante un botón de carga; no se distribuye el raster.

`node build.mjs` reconstruye el HTML autónomo y `campus_base.json` desde `app.js`, `index.html`, `model-data.js` y `vendor/`. Después abrir el visor y pulsar «Guardar cambios» para regenerar GLB/PNG. El HTML puede abrirse sin servidor, pero en ese caso descarga los archivos y usa la base embebida; para persistir directamente en esta carpeta, usar el servidor local.

Integración móvil pendiente de Claude: copiar esta carpeta con el mismo contrato de las otras unidades y sustituir el mapa provisional de Xochimilco. No se modificaron las apps en esta entrega.

## Marca de agua repetida · cinco unidades

El checkpoint del 18 octubre 2026 combina tres bandas grandes con repeticiones distribuidas por la maqueta, en el color oficial de esta unidad y con opacidad 0,84. Se conserva la casilla `showCopyright`; Guardar cambios actualiza GLB, PNG y JSON. Configuración en `copyrightStyle`; distribución en `copyright-layout.js`. Detalles, colores, pruebas e instrucciones para móvil en `../COPYRIGHT_CAMPUS.md`. No cambia la georreferencia, escala ni encuadre del plano.
