# UAM Iztapalapa · Croquis inicial de Práctica 3

## Revisión por zonas, segunda ronda · 17 diciembre 2026

Quince zonas sobre el área real del campus, con capturas antes y después. Salen los árboles observados que caían bajo dos cubiertas ligeras y sobre la azotea de W; el de una cancha y uno vecino se corren menos de 1 m al verde. Nada más cambia: JSON y planos iguales, mismos nodos en los GLB. Lo que requiere la imagen aérea quedó pendiente. [Zonas, evidencia y pendientes](REVISION_ZONAS_2_2026-12-17.md).

## Perímetro y andadores exteriores · 29 noviembre 2026

El croquis incluye reja continua sobre zócalo bajo en los cinco frentes, con vanos esquemáticos de las casetas 4, 5 y 6 y el NAO. El eje peatonal visual enlaza las llegadas de las plazas de F, Cuicacalli G y Biblioteca L. El Gallito queda como aproximación vehicular separada. Son referencias exteriores, no rutas operativas. El acceso poniente futuro y el anexo IA no se habilitan.

En **Cámara → Acercar a una zona** hay siete vistas del conjunto, tres frentes viales, El Gallito, las tres plazas y el lindero sur. Las calzadas exteriores se muestran en 3D y se excluyen del PNG. [Evidencia por frente y pendientes](FUENTES.md#perímetro-y-llegadas--29-de-noviembre-de-2026). La auditoría local se ejecuta con `node campus-iztapalapa/verificar-perimetro.mjs`.

Las llegadas de F, Cuicacalli y Biblioteca se resuelven con ensanches achaflanados, pavimento del mismo acabado y continuidad de nivel hasta los pórticos ya representados. Los cuatro vanos tienen solera interior integrada con la banqueta. El Gallito usa asfalto y un vado de transición, separado del pavimento peatonal del NAO. La reja conserva los vanos y combina zócalo y remate a inglete en los quiebres. Las formas son esquemáticas, no cotas ni rutas nuevas. No se incorporan estacionamientos a partir de la aproximación vehicular.


## Ronda ampliada de arquitectura, arte y deporte · 29 noviembre 2026

El menú **Cámara → Acercar a una zona** incorpora seis vistas nuevas. Permite ver el conjunto de Rectoría A con sus dos espejos de agua, la portada del Teatro del Fuego Nuevo en B, el muro poniente de E, la escultura naranja frente a G, las letras de la explanada de Biblioteca L y el marcaje del campo norte. La [tabla de 14 lugares revisados](FUENTES.md#ronda-ampliada-del-29-de-noviembre-de-2026) distingue los detalles incorporados de las referencias sin geometría o anclaje verificables. Conserva las huellas, la georreferencia y el encuadre de 1920 × 2000 px.

## Diez vistas de arquitectura y espacios exteriores · 29 noviembre 2026

En **Cámara → Acercar a una zona** se puede visitar la galería abierta de B o D, Cuicacalli, la terraza de la cafetería M, los murales de E, el patio y la portada de F, los costados de L, el frente norte de Servicios M y el jardín de T. Las diez vistas se reproducen en el visor autónomo. La cámara incorpora el desplazamiento guardado del edificio.

La [tabla de evidencia y pendientes](FUENTES.md#revisión-visual-del-28-de-noviembre-de-2026) identifica las fotos por su ID y distingue sus fechas y alcance. Los colores de los murales de E y las láminas de la escultura de F son interpretaciones geométricas. El plano de CSE distingue el anexo IA del edificio I que aparece en el croquis. Las fotos de ese anexo quedan como referencia para una futura identificación de su huella.

`arquitectura-fotografica.js` genera los detalles bajo los edificios editables, con la escala vertical del editor. En F el cuerpo y la azotea rodean el hueco real del patio modelado. En B y D los forjados cubren galerías con las aulas retranqueadas. Esta revisión conserva los 18 identificadores, el contorno de cada edificio, las plazas y caminos guardados, la georreferencia y el encuadre de 1920 × 2000 px. Los pavimentos locales sirven para reconocer los espacios.

## Biblioteca · detalle visual del 18 octubre

La biblioteca conserva el identificador L, su huella y los cuatro niveles aproximados del croquis. `libraryDetails()` en app.js añade ventanal alto con retícula, franja superior de ventanas pequeñas, pórtico abierto bajo un dintel, plaza con juntas, jardineras y bancas. El recorte del cuerpo inferior produce el hueco del pórtico; la cubierta conserva el polígono original. El grupo se desplaza y cambia de altura con el edificio. «Biblioteca · detalle» acerca la cámara sin ocultar el resto del campus.

Referencia: fotografía aportada por Gabriel, codex-clipboard-f843c4a8-cb60-425d-9f11-f80c283107f9.png. Se interpreta la arquitectura; no se copian las palabras superpuestas «Biblioteca IZTAPALAPA». La textura del dintel es una alusión cromática propia, marcada como `notOriginalArtwork`, y no una reproducción del mural original. Una reproducción fiel requiere una imagen frontal del mural. Proporciones, altura y orientación de la fachada pendientes de campo. La foto no mejora la precisión geográfica.

JSON/base documentan la revisión en `architecture`; geometría y textura se regeneran desde app.js. Guardar cambios exporta el GLB y el plano con estos detalles. Se mantienen tamaño 1920×2000, encuadre/orientación del PNG y georreferencia. El resto de edificios sigue siendo un croquis básico por perfeccionar.

18 volúmenes aproximados; revisar huellas, nombres y niveles con el alumnado. No topográfico.

## Edificio T · Carlos Graef · CBI

Se corrigió su omisión: T y AT son edificios diferentes. El plano oficial de CSE ubica T entre el sector de biblioteca/posgrado y su anexo AT; el directorio institucional identifica el nombre Carlos Graef. T tiene PB + 3 pisos aproximados, con retícula clara de concreto y ventanales basada en la foto de Gabriel. «T · CBI» acerca la cámara. Se mantienen el identificador AT y sus datos.

Su envolvente se trazó visualmente sobre el raster Esri ya usado: `calibracion/trazo-T.json` conserva cuatro puntos píxel, extensión, transformación y polígono resultante. Conversión mediante inversa de la calibración afín existente; no agrega controles ni mejora el RMS. Es una huella simplificada, pendiente de levantamiento; incertidumbre visual orientativa 5–15 m. No se cambian los otros 17 edificios, el PNG 1920×2000 ni la georreferencia. El detalle se genera en `buildingTDetails()` y forma parte del GLB exportado.


## Abrir
Con Node.js instalado: Abrir_visor.cmd o node server.mjs. Abrir http://127.0.0.1:8770/Visor_UAM_autonomo.html.
Las bibliotecas locales están en vendor/; no se requiere instalar paquetes.

## Contrato de archivos
- campus_editado.json: estado editable que se carga primero.
- model-data.js: base alternativa; campus_base.json es su copia generada.
- UAM_Iztapalapa.glb: geometría 3D, sin marca ni herramientas.
- plano_2d.png: transparente, 1920×2000, marca temporal copyright @gabrielhuav en esquina.
- georreferencia.json: tres esquinas lat/lon, RMS y procedencia.
- index.html/app.js: interfaz y generador. node build.mjs recompone el HTML autónomo; no exporta GLB/PNG.

Guardar cambios exporta JSON, GLB y PNG. Hay edición de niveles/desplazamiento de edificios y herramientas para árboles/estacionamientos, con deshacer/rehacer.
Sin servidor se descargan los archivos; recuperarlos con Abrir datos guardados.
Los polígonos usan buildings[].polygons; rects conserva las envolventes. Suelo X/Z, altura Y; X=px-895, Z=py-390 (metersPerPixel=1).
La vegetación es ilustrativa. Las alturas suponen 3.3 m por nivel; no resuelven sótanos ni topografía.

## Calibración
10 puntos en 10 volúmenes observados: RMS interno 3.58 m; máximo 5.47 m.
No es exactitud absoluta: algunas huellas y controles proceden de la misma imagen. Sin GNSS; incertidumbre visual orientativa 5–15 m.
Ver calibracion/puntos.json y FUENTES.md. node calibracion/recalcular.mjs comprueba el ajuste; --write actualiza georreferencia tras corregir puntos.
Conservar tamaño, encuadre y orientación del PNG o recalibrar deliberadamente.

## Mejorar y entregar
Corregir fuentes/datos, ejecutar node build.mjs, recargar y Guardar cambios. El JSON guardado tiene prioridad: no perder las correcciones del alumnado al cambiar la base.
Copiar esta carpeta completa al repositorio del equipo. campus/ sigue siendo Azcapotzalco y las apps aún copian solo esa ruta; aquí no se modificó su integración.
Datos derivados de © OpenStreetMap contributors, ODbL 1.0 (conservar atribución y licencia). Código según licencia del repositorio; bibliotecas según vendor.


## Copyright integrado y bandera

La marca «copyright @gabrielhuav» ahora pertenece a la maqueta: tres franjas grandes semitransparentes sobre el campus, exportadas dentro del GLB como grupo `Marca_copyright_modelo`. Se mantiene también el rótulo de esquina. Esta revisión sustituye las notas anteriores que excluían la marca del GLB.

En Capas, «Copyright en la maqueta» activa o quita todas las marcas. Pulsa Guardar cambios para actualizar JSON, GLB y PNG. La bandera persistente es `showCopyright`: `true` muestra la marca; `false` la retira, también de las imágenes y del GLB exportado. Si falta la propiedad en datos antiguos, se activa por defecto. Cambiar solo el JSON no modifica un GLB ya exportado: vuelve a abrir el visor y guarda. Deshacer/rehacer también conserva esta opción.

Para Claude: las apps pueden usar el GLB con el grupo integrado o regenerarlo con la bandera desactivada. Ocultar el grupo en un visor GLB requiere controlar el nodo `Marca_copyright_modelo`; este trabajo no modifica las apps. Huellas, niveles y georreferencia conservados; encuadre/tamaño de PNG sin cambios.

## Marca de agua repetida · cinco unidades

El checkpoint del 18 octubre 2026 combina tres bandas grandes con repeticiones distribuidas por la maqueta, en el color oficial de esta unidad y con opacidad 0,84. Se conserva la casilla `showCopyright`; Guardar cambios actualiza GLB, PNG y JSON. Configuración en `copyrightStyle`; distribución en `copyright-layout.js`. Detalles, colores, pruebas e instrucciones para móvil en `../COPYRIGHT_CAMPUS.md`. No cambia la georreferencia, escala ni encuadre del plano.

## Revisión por zonas contra la imagen aérea · 16 diciembre 2026

Capa de vista (no entra al plano 2D ni a `campus_editado.json`). **Desde el 16 de diciembre de 2026 el GLB lleva una versión ligera de su arbolado, suelo y construcciones observadas** para que la app los muestre (ver «Capa observada dentro del GLB» más abajo); el cielo, los acabados y los autos siguen siendo sólo del visor. La monta `../campus/vista-unidad.js` desde `app.js`: cielo con hora y nublado, acabados, azoteas con el tono observado, arbolado, autos y el suelo que la imagen muestra y el modelo no trae.

- `referencia-aerea.js`: generado con `python campus/muestreo_aereo.py campus-iztapalapa` (Esri World Imagery z19, consulta del 16 de diciembre de 2026). Guarda un tono por azotea (9 de 18; el resto estaba en sombra o bajo copas y conserva el color del modelo), 2,657 manchas de copa y el tono de cubierta de cada construcción observada. La imagen no se guarda en el repositorio.
- `referencia-zona-1/2/3.js`: observaciones a mano por franja (norte, núcleo, sur): 3 hileras, 17 árboles, 13 claros y 71 superficies (8 estacionamientos, 6 vialidades, pista, canchas, plazas, baldíos y 31 construcciones sin modelar).
- Las 31 construcciones que la imagen muestra y el modelo no tiene se dibujan como **volúmenes bajos de contexto** (planta y tono observados, altura supuesta de 3.6 m). No son edificios del modelo: no tienen ID, no se seleccionan; en el GLB viajan como contexto bajo `Entorno_observado`.
- Controles nuevos: Hora, Nublado, Efectos y la casilla «Autos estacionados».

### Discrepancias del modelo que quedan a decisión (no se movió nada)

Coordenadas en metros del modelo (x al oriente, z al sur), precisión ±3 m.

1. **Edificios grandes sin huella**: tragaluces azules x −147…−66, z −99…−39; cuadrado con paneles solares x −162…−112, z −53…14; azotea roja con lucernario x −54…−1, z 151…217; cuerpo blanco x −71…−44, z 141…194; techo claro x −73…−31, z 222…260; nave abovedada x −88…−54, z 326…392; dos naves ocres x −107…−52, z −119…−93. Entre z 140 y 395 hay unas 20 construcciones más.
2. **Huellas corridas hacia el oriente**: A unos 7–8 m (imagen x 48…101; modelo 54…111), H unos 9 m (imagen x 75…116; modelo 83…126), AS unos 5 m, R unos 3 m y 8 m al sur. Junto con la calle de 12 m que corre dentro del lindero oriente (de x 144, z 58 a x 86, z 250), sugiere que el lindero oriente está 8–12 m de más o que esa calle es vialidad interna.
3. **Huellas incompletas**: T tiene una barra sur (x −143…−70, z 128…158) que sobresale 14 m; E tiene un cuerpo oriente hasta x −5; F llega a x −50; H tiene un cuerpo nororiente (x 115…139, z 6…24); AT y W se ven 4–6 m al sur.
4. **Zona deportiva**: al campo del estadio le faltan 28 m al norte (imagen ≈ (−7,−393), (48,−379), (14,−273), (−39,−287)); falta la pista; la cancha sintética sur es 15–20 m más ancha al poniente que la real e invade el estacionamiento; faltan cuatro canchas azules (x 79…125, z −254…−185) y dos de arena (x 21…66, z −232…−196); el trapecio verde x −114…−40, z < −120 cae sobre estacionamiento y naves.
5. **Vialidades**: el acceso poniente real entra en z −273 (el modelo lo pone en z −245, dentro del estacionamiento); la vialidad gris del modelo en x 28…35, z −120…−30 no existe: la real cruza en diagonal de (−122, −100) a (84, −46).
6. **Estacionamientos**: el modelo no trae ninguno. Se observaron el poniente (x −183…−85, z −262…−97), el oriente (x 47…105, z −123…−50) y cuatro al sur.
7. **Dudas**: la nave blanca del brazo suroriente (x −15…40, z 290…333) puede ser del vecino; los techos de la esquina nororiente (x 151…174, z −420…−398) quedan sobre el lindero; la pista podría ser tezontle.

## Capa observada dentro del GLB · 16 diciembre 2026

La app (KMP con Filament, Flutter con model-viewer) sólo empaqueta el GLB, así que «Guardar cambios» y «Guardar modelo .GLB» añaden al exportar una **versión ligera** de lo observado en la imagen aérea, bajo el grupo `Entorno_observado` al final del modelo: 2,286 árboles, 40 superficies y 31 construcciones de contexto.

- **Árboles**: mallas fusionadas por tono (`Troncos_observados`, `Copas_observadas_N`); por árbol, una copa de 20 caras y un fuste de 4 lados, con la misma posición, radio y altura que en el visor. glTF básico: sin instancias, texturas ni extensiones.
- **Suelos**: láminas por tipo (`Suelo_observado_<tipo>`), apoyadas 2 cm sobre el suelo bajo del modelo, escalonadas 1.2 cm donde se enciman y nunca a menos de 1 cm de una superficie del modelo que pisen, porque glTF no tiene `polygonOffset` y dos caras a la misma altura parpadean.
- **Construcciones sin modelar**: `Construccion_observada_N`, con la planta y el tono observados y la altura supuesta.
- No viajan el cielo, los acabados, los tonos de azotea ni los autos. El plano 2D y `campus_editado.json` no cambian.
- Aquí: 65 nodos y 64,555 triángulos más; el GLB pasa de 8.9 → 10.5 MB (+1.6 MB, igual en la variante sin marca). El resto del modelo queda idéntico nodo por nodo.
- Son referencias visuales sin levantamiento (`extras.aproximado`): no tienen ID de edificio ni entran a rutas o búsquedas.
