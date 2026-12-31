# UAM Lerma · visor y editor 2D/3D

## Rutas peatonales · 26 de diciembre de 2026

[Recorridos y límites de esta unidad](RUTAS.md) · [Probar en el navegador](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/ios/lerma/) · [Antes y después de las 100 zonas](../docs/AUDITORIA_RUTAS.md)

El planificador de la vista web y la aplicación en desarrollo comparten `rutas.json`. Los trazados son aproximados y requieren verificación en campo.

## Explanada de G, canchas y Los Capulines

La cámara «SOY uam · detalle» muestra las seis letras macizas, el zócalo violeta, el borde de la plaza y los atrios de vidrio de la fachada larga. En las canchas bajo el arco se distinguen los tableros suspendidos y las marcas de voleibol. Al sur, el suelo y las copas distinguen el manchón de capulines del arbolado más abierto. El selector de A2 incluye la equivalencia de los laboratorios G12 y G17.

La segunda pasada distingue la caseta de Las Garzas, el cerramiento de A2, las dos barras junto a las canchas, la cara inferior del arco, la marquesina de F y las transiciones de la galería y de la plaza de G. La tabla identifica las fotos, las aproximaciones y las puertas pendientes de ubicar. [Registro del 29 de noviembre](INVESTIGACION.md#segunda-pasada-ampliada-del-29-de-noviembre-de-2026)

## Perímetro y acceso

El predio se lee como un contorno continuo. Una rejilla aproximada acompaña el sector académico y una linde a ras de suelo marca el borde de Los Capulines. En Las Garzas se distinguen los pasos vehicular y peatonal, el cruce hacia la caseta y los andadores interiores. La portada actual, los materiales de los cercos y sus medidas quedan pendientes de comprobar. [Evidencia y decisiones](INVESTIGACION.md#perímetro-y-llegada-por-las-garzas)

## Ajuste fotográfico de octubre

Las cuatro fotos aportadas por Gabriel el 18 octubre 2026 precisan el aspecto de F/G: concreto gris claro, ventanillas estrechas arriba, columnatas abajo, núcleos acristalados y pequeños volúmenes superiores lila desaturado. `buildings[F/G].architecture.roofAccents` describe esos remates; sus tamaños y posiciones son aproximados. No se tiñen de morado todas las fachadas ni se alteran los niveles del croquis.

El rótulo blanco «SOY uam» sobre base morada se puede mover y girar con el ID editable `landmark_soy_uam`.

El modelo incluye 20 edificios y un plano de 1800 × 1240. La marca está activa por defecto.

Abrir `Abrir_visor.cmd`, con Node.js instalado. Visor: http://127.0.0.1:8772/Visor_UAM_autonomo.html

20 volúmenes editables, conjuntos A/B de una planta, F/G con fachadas y alturas diferenciadas, C/D/E esquemáticos, biblioteca dentro de B2, canchas con arco, circulación, estacionamientos y Los Capulines. Nombres del mapa oficial 2026; `legacyId` conserva las equivalencias antiguas. Investigación, fuentes y limitaciones en `INVESTIGACION.md` y `FUENTES.md`.

## Uso

Arrastrar gira; rueda acerca; botón derecho desplaza. Las cámaras «Conjunto F y G», «Aulas y biblioteca» y «Los Capulines» acercan cada zona. «Campus completo» permite ver todo el predio; «Plano superior» coloca el norte arriba.

Seleccionar un edificio permite ajustar niveles y desplazamiento. El modo edición permite mover árboles, estacionamientos e hitos, dibujar estacionamientos, deshacer y rehacer. El rótulo SOY uam y las referencias esquemáticas de observatorio, espacio lúdico y kiosco son hitos editables. Sus posiciones son aproximadas; observatorio y kiosco no incluyen arquitectura inventada.

«Guardar cambios» escribe conjuntamente `campus_editado.json`, `UAM_Lerma.glb` y `plano_2d.png`. El servidor carga los datos editados al iniciar. Para modificar la base, editar `model-data.js` y reconstruir con `node build.mjs`; después abrir el visor y guardar para regenerar GLB/PNG.

`showCopyright` controla las tres marcas dentro de la maqueta y el rótulo de esquina. Casilla «Copyright en la maqueta». Desactivarla y guardar exporta GLB y PNG sin marca; cambiar solo JSON no modifica assets existentes.

## Contrato para móvil

- GLB en metros, eje Y vertical; PNG superior transparente **1800×1240**.
- Marco fijo X [-450,450], Z [-310,310], 2 px/m.
- JSON de editor con origen heredado `(px-895,py-390)`; GLB y controles de calibración ya están en metros.
- `georreferencia.json`: tres esquinas del PNG completo y ajuste afín reproducible. No recortar, girar ni cambiar tamaño del plano sin recalibrar.
- Calibración visual, RMS interno 1,40 m; no precisión GNSS ni levantamiento arquitectónico. Los niveles C/D/E y partes bajas F/G son aproximados.

`app.js` contiene editor, cámara, guardado y marca. `architecture.js` genera las características de Lerma, las fachadas, el arco y el entorno. `build.mjs` integra ambos y las dependencias locales en un HTML autónomo. Sin servidor, el HTML usa la base embebida y descarga los archivos al guardar; para escribir directamente aquí, usar el servidor local.

La integración en KMP/Flutter sigue a cargo de Claude. Copiar únicamente GLB (como modelo.glb), PNG y georreferencia con el contrato de las otras unidades; sustituir el placeholder de Lerma. Esta entrega no modifica las apps.

## Marca de agua repetida · cinco unidades

El checkpoint del 18 octubre 2026 combina tres bandas grandes con repeticiones distribuidas por la maqueta, en el color oficial de esta unidad y con opacidad 0,84. Se conserva la casilla `showCopyright`; Guardar cambios actualiza GLB, PNG y JSON. Configuración en `copyrightStyle`; distribución en `copyright-layout.js`. Detalles, colores, pruebas e instrucciones para móvil en `../COPYRIGHT_CAMPUS.md`. No cambia la georreferencia, escala ni encuadre del plano.

## Revisión por zonas contra la imagen aérea · 16 diciembre 2026

Capa de vista (no entra al plano 2D ni a `campus_editado.json`). **Desde el 16 de diciembre de 2026 el GLB lleva una versión ligera de su arbolado, suelo y construcciones observadas** para que la app los muestre (ver «Capa observada dentro del GLB» más abajo); el cielo, los acabados y los autos siguen siendo sólo del visor. La monta `../campus/vista-unidad.js` desde `app.js`: cielo con hora y nublado, acabados, azoteas con el tono observado, arbolado, autos y el suelo que la imagen muestra y el modelo no trae.

- `referencia-aerea.js`: generado con `python campus/muestreo_aereo.py campus-lerma` (Esri World Imagery z19, consulta del 16 de diciembre de 2026). Un tono por azotea (19 de 20; CASETA queda con el del modelo), 3,286 manchas de copa y el tono de cubierta de cada construcción observada. La imagen no se guarda en el repositorio.
- `referencia-zona-1/2/3.js`: observaciones a mano (norte poniente, norte oriente, Los Capulines): 2 hileras, 4 árboles, 13 claros y 69 superficies (4 estacionamientos, vialidades, plataformas, caminos de tierra, praderas, el estanque y 22 construcciones sin modelar).
- Las 22 construcciones que la imagen muestra y el modelo no tiene se dibujan como **volúmenes bajos de contexto** (planta y tono observados, altura supuesta de 3.6 m). No son edificios del modelo: no tienen ID, no se seleccionan; en el GLB viajan como contexto bajo `Entorno_observado`.
- Controles nuevos: Hora, Nublado, Efectos y la casilla «Autos estacionados».

### Discrepancias del modelo que quedan a decisión (no se movió nada)

Coordenadas en metros del modelo (x al oriente, z al sur), precisión ±3 m.

1. **Construcciones sin huella, franja norte**: franja blanca continua de unos 7 m (andador techado o cubierta) de x −352 a más allá de x −8, z −180…−171; edificio de techo rojo x −387…−369, z −249…−238; velarias al norte de A1–A5 (x −388…−316, z −149…−140); cobertizo x −322…−288, z −166…−158; invernadero x −76…−65, z −149…−123; junto a E, cuerpo gris x 18…31, z −209…−184, nave roja x 39…46, z −208…−174 y caseta x 16…26, z −241…−228.
2. **Construcciones sin huella, Los Capulines** (el modelo no tiene ninguna ahí): nave blanca x 138…172, z −56…−47; x 189…203, z 23…33; techo de lámina x 198…212, z 82…103; caseta x 225…231, z 232…238.
3. **Cancha de pasto del modelo** (x −137…−91, z −150…−82): en la imagen es un campo de tierra sin trazo.
4. **Estacionamientos**: el poniente no tiene cajones bajo el cobertizo y sigue al oriente hasta x ≈ −90 (el del modelo termina en −135). El de F es una explanada en cuña, vértices ≈ (90,−220), (160,−220), (172,−209), (124,−153), (62,−157); la franja diagonal gris del modelo no corresponde a nada. El de G ocupa x 304…361, z −191…−160 (modelo: x 298…353, z −187…−166).
5. **Plaza al sur de F y G**: el modelo dibuja una plaza curva (x 195…290, z −220…−190); la imagen muestra tres plazoletas rectas con andadores ortogonales.
6. **Vialidad interna, tramo oriente**: mide unos 6 m (modelo: 10 m), su eje va en z ≈ −166 (modelo: −157) y termina en x ≈ 300. La hilera de árboles alineada al sur de la vialidad no existe.
7. **Remate oriente de G**: el bloque sur empieza en x ≈ 294 (huella en 300) y el extremo es un cuerpo triangular, no rectangular.
8. **Los Capulines**: el manchón del modelo empieza en x ≈ 187, pero la franja poniente (x 98…187) también tiene matorral y árboles. Lo denso real está en centro-oriente (x 215…375, z 40…130), oriente (x 320…378, z 110…190) y la cortina sur; el triángulo «denso» del modelo al surponiente es de lo más abierto. Falta la doble fila del lindero oriente (x 355…378).
9. **Sendero**: el del modelo no coincide con las brechas. El camino real norte-sur va en x 186…192 y x 178…182 al sur de z 70; al sur sólo hay una vereda tenue en z ≈ 230; la diagonal oriente no se ve. Faltan el camino de z ≈ −78 (x −28…190) y la brecha de z ≈ 70.
10. **Dudas**: las praderas verde intenso pueden ser humedal estacional; el estanque al sur de A2 (x −394…−282) sólo se ve en su borde norte; el baldío norponiente se dejó sin arbolado (es matorral bajo).

## Capa observada dentro del GLB · 16 diciembre 2026

La app (KMP con Filament, Flutter con model-viewer) sólo empaqueta el GLB, así que «Guardar cambios» y «Guardar modelo .GLB» añaden al exportar una **versión ligera** de lo observado en la imagen aérea, bajo el grupo `Entorno_observado` al final del modelo: 1,752 árboles, 47 superficies y 22 construcciones de contexto.

- **Árboles**: mallas fusionadas por tono (`Troncos_observados`, `Copas_observadas_N`); por árbol, una copa de 20 caras y un fuste de 4 lados, con la misma posición, radio y altura que en el visor. glTF básico: sin instancias, texturas ni extensiones.
- **Suelos**: láminas por tipo (`Suelo_observado_<tipo>`), apoyadas 2 cm sobre el suelo bajo del modelo, escalonadas 1.2 cm donde se enciman y nunca a menos de 1 cm de una superficie del modelo que pisen, porque glTF no tiene `polygonOffset` y dos caras a la misma altura parpadean.
- **Construcciones sin modelar**: `Construccion_observada_N`, con la planta y el tono observados y la altura supuesta.
- No viajan el cielo, los acabados, los tonos de azotea ni los autos. El plano 2D y `campus_editado.json` no cambian.
- Aquí: 54 nodos y 49,491 triángulos más; el GLB pasa de 5.1 → 6.3 MB (+1.2 MB, igual en la variante sin marca). El resto del modelo queda idéntico nodo por nodo.
- Son referencias visuales sin levantamiento (`extras.aproximado`): no tienen ID de edificio ni entran a rutas o búsquedas.
