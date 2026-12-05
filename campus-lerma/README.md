# UAM Lerma · visor y editor 2D/3D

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
