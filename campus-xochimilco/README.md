# UAM Xochimilco · croquis editable

## Revisión por zonas, segunda ronda · 17 diciembre 2026

Doce zonas sobre el área real del campus, con capturas antes y después. Salen 17 árboles observados que caían sobre el cuerpo bajo de C, una cancha, las cubiertas de dos pórticos y el paño volado de F. Nada más cambia: JSON y planos iguales, mismos nodos en los GLB. El cuerpo bajo de C queda para decisión y lo que requiere la imagen aérea, pendiente. [Zonas, evidencia y pendientes](REVISION_ZONAS_2_2026-12-17.md).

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

## Revisión por zonas contra la imagen aérea · 16 diciembre 2026

Capa de vista (no entra al plano 2D ni a `campus_editado.json`). **Desde el 16 de diciembre de 2026 el GLB lleva una versión ligera de su arbolado, suelo y construcciones observadas** para que la app los muestre (ver «Capa observada dentro del GLB» más abajo); el cielo, los acabados y los autos siguen siendo sólo del visor. La monta `../campus/vista-unidad.js` desde `app.js`: cielo con hora y nublado, acabados, azoteas con el tono observado, arbolado, autos y el suelo que la imagen muestra y el modelo no trae.

- `referencia-aerea.js`: generado con `python campus/muestreo_aereo.py campus-xochimilco` (Esri World Imagery z19, consulta del 16 de diciembre de 2026). Un tono por azotea (32 de 37; W, AP_1, AP_2, AP_4 y AB conservan el del modelo), 3,449 manchas de copa y el tono de cubierta de cada construcción observada. La imagen no se guarda en el repositorio.
- `referencia-zona-1/2/3.js`: observaciones a mano por tercio (norte, centro, sur): 17 árboles, 13 claros y 32 superficies (7 estacionamientos, vialidades, la trotapista de tierra, una cancha, plazas y 8 construcciones sin modelar).
- Las 8 construcciones que la imagen muestra y el modelo no tiene se dibujan como **volúmenes bajos de contexto** (planta y tono observados, altura supuesta de 3.6 m). No son edificios del modelo: no tienen ID, no se seleccionan; en el GLB viajan como contexto bajo `Entorno_observado`.
- Controles nuevos: Hora, Nublado, Efectos y la casilla «Autos estacionados».

### Discrepancias del modelo que quedan a decisión (no se movió nada)

Coordenadas en metros del modelo (x al oriente, z al sur), precisión ±3 m.

1. **Pista ovalada del modelo** (x −31…16, z −338…−240): no existe; ahí hay pasto continuo del campo. La pista real es una trotapista de tierra que rodea todo el campo (poniente x ≈ −145, norte z ≈ −430, oriente x ≈ 22, curva suroriente de (17, −212) a (−17, −191)). El andador curvo de Z a la velaria tampoco se ve.
2. **Canchas**: las azules son tres (x −134…−77.5, z −244.5…−211.5), no dos; las chicas al sur del campo son tres (rosa, azul oscuro y azul con marco rosa), no dos.
3. **Estacionamientos fuera de sitio**: el de x 47…71, z 133…210 cae sobre el ala sur de I y un edificio de teja; el real es una franja en x 78…103, z 97…215. El de x −43…52, z 378…446 no existe: cae sobre la azotea de S, un jardín arbolado y un prado.
4. **Estacionamientos que faltan**: el arbolado del norte (x 78…124, z −268…−203), el del poniente junto a la barda (x −125…−105, z −10…36) y el de x 18…60, z 290…312 al norte de AC.
5. **Edificios sin huella**: teja roja en L al sur de I (x 36…77, z 166…211) con carpa adosada; cuerpo adosado al oriente de C (x 87…101, z −89…−48); pasillo techado blanco de 7 m de (36, −360) a (24, −205) con ramal hacia el oriente; carpas al sur de ALMACEN y junto a J.
6. **Vialidades**: el andador del modelo en x 60…68, z 215…440 es una vialidad con vehículos; la vialidad oriente va en x 100…115 entre z −110 y −40 (modelo: 112…126); el carril poniente sigue pegado a la barda hasta z ≈ 300.
7. **Huellas**: ALMACEN es más corto (su techo termina en z ≈ −62, la huella en −53); U está simplificado (son varios cuerpos de teja y dos cubiertas blancas); AP_4 y el borde poniente de H difieren 3–5 m, en el límite de la precisión.
8. **Otros**: la plaza del modelo al norte de C (x 42…79, z −110…−97) y la glorieta ajardinada en (75, 400) no se distinguen; la franja de pavimento en x −140…−132, z 80…460 cae fuera del predio; los jardines H–M y G–B son irregulares, con andadores curvos y una glorieta en (−40, −95).

## Capa observada dentro del GLB · 16 diciembre 2026

La app (KMP con Filament, Flutter con model-viewer) sólo empaqueta el GLB, así que «Guardar cambios» y «Guardar modelo .GLB» añaden al exportar una **versión ligera** de lo observado en la imagen aérea, bajo el grupo `Entorno_observado` al final del modelo: 1,936 árboles, 24 superficies y 8 construcciones de contexto.

- **Árboles**: mallas fusionadas por tono (`Troncos_observados`, `Copas_observadas_N`); por árbol, una copa de 20 caras y un fuste de 4 lados, con la misma posición, radio y altura que en el visor. glTF básico: sin instancias, texturas ni extensiones.
- **Suelos**: láminas por tipo (`Suelo_observado_<tipo>`), apoyadas 2 cm sobre el suelo bajo del modelo, escalonadas 1.2 cm donde se enciman y nunca a menos de 1 cm de una superficie del modelo que pisen, porque glTF no tiene `polygonOffset` y dos caras a la misma altura parpadean.
- **Construcciones sin modelar**: `Construccion_observada_N`, con la planta y el tono observados y la altura supuesta.
- No viajan el cielo, los acabados, los tonos de azotea ni los autos. El plano 2D y `campus_editado.json` no cambian.
- Aquí: 38 nodos y 54,394 triángulos más; el GLB pasa de 12.3 → 13.3 MB (+1.1 MB, igual en la variante sin marca). El resto del modelo queda idéntico nodo por nodo.
- Son referencias visuales sin levantamiento (`extras.aproximado`): no tienen ID de edificio ni entran a rutas o búsquedas.
