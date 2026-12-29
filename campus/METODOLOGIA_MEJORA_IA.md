# Azcapotzalco · cómo contrastar y mejorar el plano y la maqueta

Esta es la guía canónica del piloto en **UAM Azcapotzalco**. Cuajimalpa, Iztapalapa, Lerma y Xochimilco quedan en espera. Empieza en [AZC-439 · Ferrocarriles y Puerta 7](../docs/revision-2500/index.html#AZC-439). Consulta el [registro de la revisión visual](../docs/revision-2500/maps-azc.md) antes de repetir una visita.

## Cómo revisar una zona con Google Maps en Edge

1. **Delimita el sector.** En el [atlas local](../docs/revision-2500/index.html#AZC-439) amplía la zona y recupera sus vecinos espaciales en [zonas.csv](../docs/revision-2500/zonas.csv). Los números consecutivos pueden quedar separados. Usa dos referencias reconocibles, como un quiebre de barda y una esquina de edificio. Incluye el tramo anterior y el siguiente al cruce. Las 500 celdas tienen igual superficie de predio, con márgenes distintos en el PNG. Las revisiones de [100 zonas](CONTRASTE_MAPS_100_ZONAS.md) y [rutas](../docs/AUDITORIA_RUTAS.md) usaron otra división.
2. **Abre la zona en Microsoft Edge.** En [Google Maps](https://www.google.com/maps/) sitúa la unidad y confirma las referencias con el norte visible. En el **mapa base** lee calles, rótulos y relaciones entre lugares. En **Satélite** examina el contorno, giros, cubiertas, isletas, filas, andadores y extremos del tramo. Ajusta el acercamiento hasta distinguir el objeto. Anota cuando las sombras o las copas impidan hacerlo. Un enlace, un resultado de búsqueda o la vista general de la unidad solo sirven para localizar.
3. **Comprueba la altura de la calle.** Busca la cobertura de **Street View** y, donde exista, recorre ambos lados del encuentro. Orienta la vista hacia el suelo, el vano y el desembarco. Revisa las **fotos** disponibles de la ficha pertinente. Distingue panorama vial, esfera de visitante, foto exterior e interior. Anota desde dónde mira la cámara, qué objeto se reconoce y qué queda fuera de cuadro. La posición del fotógrafo o de la ficha no ubica el objeto.
4. **Registra cada vista por separado.** Indica ID, capa, enlace público reproducible, orientación, fecha de consulta y fecha de captura mostrada, con la precisión disponible. En una foto conserva por separado la fecha de publicación. Si no aparece la de captura, escribe «sin fecha de captura». Marca cada vista como observada, parcial, sin cobertura o pendiente. Identifica la causa de cualquier duda y los IDs realmente visibles. Cuenta una zona como cotejada solo al registrar una observación concreta sobre ella. No extiendas la comprobación de una puerta al resto del perímetro.
   Si Gabriel marca una perspectiva, identifica primero el sentido de la cámara, la barda y dos edificios. Lleva el croquis al suelo del modelo y verifica desde arriba y a la altura del acceso. Documenta qué colores identifican funciones y cuáles deben aparecer en la maqueta. En W los cajones quedan hacia Hanói y la jardinera W–P–R al otro lado. Distingue el borde que permite caminar del pavimento por el que puede pasar un auto. Para T, L y J compara sus cubiertas a la misma escala, mide intersecciones y patios libres y recorre la llegada de cada ruta. Guarda por separado las medidas de maqueta y las de campo.
5. **Comprueba continuidad en los dos sentidos.** Identifica A y B con sus IDs y sigue A → B y B → A a través de la misma junta entre sectores. En cada sentido describe el suelo antes del límite, la transición y la llegada. Busca cambios de lado o nivel, bordillos, escalones, rejas, bolardos, jardineras, columnas, autos y huecos. Distingue siempre carril, banqueta y paso peatonal. Si una vista termina antes del encuentro, marca ese sentido como pendiente. Que el grafo permita invertir el recorrido no demuestra que se pueda invertir físicamente.
6. **Decide y verifica.** Anota qué conservar, qué corregir con respaldo y qué falta comprobar. Si dos fuentes discrepan, conserva ambas fechas y señala qué detalle resolvería la duda. Cambia únicamente lo sustentado. Una visita de contraste puede concluir sin editar el modelo.

### Control de cobertura del piloto

Activa **Cotejo ↑ N** para alinear el norte del modelo con el mapa. En satélite alcanza el máximo zoom disponible, verifica que «Acercar» esté desactivado y anota la regla visible. Si al ampliar se pierde contexto, vuelve a la vista de conjunto para orientarte. Recorre franjas solapadas. Repite los puntos tapados por menús. No confíes solo en que los centros entren en el encuadre.

Registra las notas y el rasgo que reconoces por zona en [vistas.csv](../docs/revision-2500/azc/vistas.csv). La etiqueta del sector y lo observado cerca del punto proyectado son datos distintos. Antes de usar otra ventana o escala, recalibra los márgenes de [contraste.py](../docs/revision-2500/contraste.py). El verificador exige una ficha por ID y que la unión de las vistas cubra el polígono recortado. Si el centro cae sobre la calle exterior, busca otras anclas y registra la discrepancia sin desplazar el plano. Conserva el estado parcial bajo copas o sombras aunque no haya huecos geométricos.

### Registro mínimo por ID

| Fuente | Qué consignar y hasta dónde llega |
|---|---|
| Google Maps visto en Edge | Una fila por vista con enlace, fechas, referencia reconocible y descripción de lo que efectivamente se distingue. Un rótulo indica una identificación. La cobertura de calle termina donde termina la imagen. |
| Indicación de Gabriel | Fecha, lugar y afirmación concreta según la [memoria](../MEMORIA_COMPARTIDA_CAMPUS.md). Si confirmó el uso de una bahía, separa esa confirmación de su tamaño, reparto o número de plazas. |
| Antecedentes y fotos autorizadas | Documento, ID de toma, fecha conocida, ángulo y límites. Una observación publicada anteriormente conserva su fecha original. Evita contar como fuentes independientes dos recortes de una misma toma. |
| Croquis y modelo | Versión, archivo, objeto editable, malla o tramo. Diferencia la intención dibujada de la geometría que realmente viaja en el PNG y en cada GLB. |
| Control automático | Comando, versión, unidades, altura o tolerancia de la prueba y resultado. Una coincidencia en planta puede ser un techo sobre el camino. Comprueba también la sección. |
| Medición en sitio | Solo si se realizó, fecha, método, extremos físicos, unidades, margen de error y condiciones de uso observadas. Si falta, anota el punto exacto y la pregunta pendiente. |

Para cada hallazgo deja un registro breve que pueda retomar otra persona.

| Zona y objeto | Vecino y sentido | Fuente, enlace y fechas | Visible y oculto | Certeza y motivo | Decisión y prueba pendiente |
|---|---|---|---|---|---|
| AZC-___ · ID del modelo | AZC-___ · A → B | Una vista o documento | Detalle comprobado y límite | Alta, media o baja, con razón | Conservar, corregir o verificar |
| Mismo encuentro | AZC-___ · B → A | Fuente del regreso | Desembarco y obstáculos | Justificación independiente | Resultado del regreso |

**Caso inicial.** En AZC-439 revisa la relación entre Ferrocarriles y Puerta 7. La condición vehicular procede de los acuerdos del proyecto. Ver un hueco o una persona no autoriza a habilitar un acceso peatonal. En [AZC-215](../docs/revision-2500/index.html#AZC-215), un paño sin filas en la maqueta tampoco demuestra que esté libre en sitio. Registra inicio, final, orientación, isletas y paso si se ven. No deduzcas aforo, plazas reservadas, horarios, sentidos permitidos ni coordenadas precisas de un recuento de coches o una fotografía.

Para el acceso vehicular sigue la calle, el vano V3, el carril interior y el primer giro. Repite desde el interior hacia la calle. Comprueba el ancho disponible en las curvas de la maqueta, el encuentro con los ramales de W y R, los cruces peatonales y la separación de árboles, caseta, plumas y fachadas. Registra por separado cada borde del carril. Un eje continuo puede esconder una invasión lateral.

Conserva enlaces y notas propias. No incorpores imágenes de Maps al repositorio, a las texturas o al entrenamiento. Mantén en privado fotos sin autorización y datos personales. El registro público puede enlazar el plano del proyecto y usar comparativas propias del visor.

### Cierre de la zona

- **2D y 3D.** Compara antes y después con la misma cámara, escala y orientación. Examina el PNG a tamaño nativo, las dos variantes del GLB y el visor con y sin coches y árboles. Sigue la junta desde arriba y a nivel peatonal en ambos sentidos. Verifica la llegada al siguiente sector y revisa los cambios fuera del área prevista.
- **Móvil.** En la compilación que incluya los recursos nuevos, prueba el mismo encuentro en Mapa, 2D y 3D. Si hay ruta peatonal admitida, invierte origen y destino. Comprueba los puntos de llegada, el encuadre y los créditos. En KMP posterior a la 0.6.2 se usan las variantes sin marca repetida y una leyenda junto a las atribuciones. Pages conserva la marca fija. Registra por separado app, versión, plataforma, emulador o dispositivo físico y resultado. Una prueba local del visor no sustituye la móvil.
- **Balance.** En el informe separa IDs con contraste visual, parciales, sin cobertura y pendientes. Cuenta cada ID una vez por estado global e indica las capas consultadas. Informa aparte los controles automáticos, las pruebas móviles y las visitas de campo. Deja las decisiones, la evidencia y los pendientes en la memoria compartida.

---

## 1. Fuentes y archivos generados

1. **Lectura obligatoria antes de tocar código:**
   - `AGENTS.md`
   - `MEMORIA_COMPARTIDA_CAMPUS.md`
   - `campus/README.md`
   - `campus/RUTAS.md`
2. **Separación entre archivos fuente y archivos generados en `campus/`:**
   - **Fuentes editables manualmente:**
     - `campus/app.js` — Lógica Three.js, generadores arquitectónicos 3D, cámaras, editor y exportador.
     - `campus/model-data.js` — Estado base `ORIGINAL`. El visor da prioridad a los datos guardados. Respeta las diferencias intencionales del editor.
     - `campus/campus_editado.json` — Estado persistido del campus (`version: 8`, `showCopyright: true`, `buildings`, `plazas`, `paths`, `parking`, `gates`, esculturas y `elementEdits`).
     - `campus/index.html` — Plantilla HTML del visor (botones de cámara, paneles y controles).
   - **Artefactos generados (NUNCA editar a mano como fuente):**
     - `campus/Visor_UAM_autonomo.html` y `campus/campus_base.json` — Generados por `node campus/build.mjs`.
     - `campus/UAM_Azcapotzalco.glb`, `campus/UAM_Azcapotzalco_sin_marca.glb`, `campus/plano_2d.png` y `campus/plano_2d_sin_marca.png` — Exportados desde el visor local mediante **Guardar cambios** con `campus/server.mjs` activo.
3. **Invariantes que NO deben alterarse sin orden explícita:**
   - `campus/georreferencia.json` (`ancho: 1560`, `alto: 640`, esquinas GPS calibradas y `metrosPorUnidad: 1.0895`).
   - Encuadre ortográfico del plano 2D en `campus/app.js`:
     ```js
     const PLANO = { xMin: -390, xMax: 390, zMin: -150, zMax: 170, pxPorMetro: 2 };
     ```
     Esto produce exactamente un PNG de `(390 - (-390)) * 2 = 1560 px` por `(170 - (-150)) * 2 = 640 px`.
   - [Red de referencia](RUTAS.md) al 28 de diciembre de 2026 en `campus/rutas.json` con **133 nodos, 140 tramos no dirigidos y 113 destinos**. La llegada a `T` es `n81`. Evita sobrescribir la red editada con `generar-rutas.mjs --write`.
   - El croquis conserva 26 edificios, siete paños de estacionamiento y seis registros históricos en `gates`. La red ofrece cuatro llegadas peatonales. Puerta 2 usa `ACCESO_PUERTA_2` y las puertas 4, 5 y 6 usan `ACCESO_P1`, `ACCESO_P2` y `ACCESO_P3`. Distingue estos IDs de los edificios P1, P2 y P3. Mantén `T.noStreetExit` y separa la llegada vehicular V2 de la peatonal de Puerta 5.

---

## 2. Orientación y escala

En el PNG original +X va a la derecha y +Z hacia abajo. El norte geográfico se obtiene con `campusNorth(georeference)` a partir de las tres esquinas calibradas. En esta unidad el norte apunta hacia abajo y ligeramente a la derecha del PNG. El modo «Plano superior» del visor gira la vista. Mantén la orientación del archivo original y usa la brújula al comparar con Maps. Los nombres heredados de objetos que incluyen `norte` o `sur` son identificadores.

### 2.1. Conversión del croquis `(px, py)` al mundo 3D `(X, Y, Z)`
En `campus/app.js`:
```js
const S = () => data.metersPerPixel; // 740/1670 = 0.4431137724550898 unidades de modelo/px
const X = px => (px - 895) * S();    // Eje X del modelo; los cardinales se obtienen de georreferencia.json
const Z = py => (py - 390) * S();    // Eje Z del modelo; no equivale por sí solo a norte/sur geográfico
```
- **`Y`** es la elevación vertical en metros (`data.storeyHeight = 3.3 m` por nivel; suelo base en `Y ≈ 0`).
- Un rectángulo `[x1, y1, x2, y2]` en `b.rects` tiene:
  - Ancho (eje X): `w = (x2 - x1) * S()`
  - Fondo (eje Z): `d = (y2 - y1) * S()`
  - Centro en el mundo: `x = X((x1 + x2) / 2)`, `z = Z((y1 + y2) / 2)`
- Dentro del grupo local `part` (`b.id + '_volumen_' + idx`), las coordenadas son **relativas al centro `(x, 0, z)` del rectángulo**:
  - Lado -Z del modelo: `z = -d / 2`
  - Lado +Z del modelo: `z = +d / 2`
  - Lado -X del modelo: `x = -w / 2`
  - Lado +X del modelo: `x = +w / 2`

### 2.2. Del PNG a la maqueta y la referencia geográfica

El atlas expresa `rect` y `foco` en píxeles del PNG. Para pasar a X/Z y después al croquis usa la transformación siguiente. Al comparar con una huella ya editada ten en cuenta sus desplazamientos y su giro.

```js
// u in [0, 1560], v in [0, 640]
const worldX = -390 + u / 2;
const worldZ = -150 + v / 2;
const modelPx = worldX / data.metersPerPixel + 895;
const modelPy = worldZ / data.metersPerPixel + 390;
```

Para obtener una posición aproximada usa `modelToGeo(worldX, worldZ, geo)` de [route-space.js](route-space.js). La calibración registra un error típico de unos 6 m. Una coordenada interpolada sirve para buscar el sector y conserva esa incertidumbre. No ajustes la georreferencia a la posición de una cámara ni a un marcador. Para contrastar OpenStreetMap identifica la vía y la fecha del extracto.

---

## 3. Fotos autorizadas y etiquetas

Usa el [manifiesto de imágenes](../entrenamiento/corpus/uam/solo_caras/corpus/manifiesto.csv) para localizar las tomas disponibles en el corpus autorizado.

1. **Identificación.** Consulta `etiqueta_confirmada`, `es_interior`, `motivo_exclusion` y `revision_manual`. La columna `clase_modelo` agrupa clases del clasificador. Para listar referencias por etiqueta en PowerShell sin romper campos CSV entrecomillados, ejecuta lo siguiente.

   ```powershell
   Import-Csv -Encoding UTF8 -LiteralPath entrenamiento/corpus/uam/solo_caras/corpus/manifiesto.csv |
     Group-Object -Property etiqueta_confirmada | Select-Object Name, Count
   ```

2. **Qué extraer de cada fotografía al modelar en 3D:**
   - **Niveles visibles.** Contrasta con `floors` y documenta si el encuadre omite la planta baja o la cubierta. Anota la proporción entre macizos y vanos.
   - **Sistema estructural visible:** columnas cilíndricas vs. pilastras rectangulares, arriostramientos diagonales, cerchas tubulares rojas, vigas de entrepiso, ménsulas, domos o cubiertas abovedadas.
   - **Accesos peatonales:** escalinatas (contando peldaños visibles), rampas de concreto (orientación, muretes laterales, barandales simples o dobles), pórticos retranqueados, portones industriales (`TMEC`) o ventanillas en zigzag (`CSE` en `T`).
   - **Señalética y mobiliario:** letras volumétricas rojas en minúscula/mayúscula (`t`, `i`, `2P`, `j`, `e`, `r`), tótems de cicloestacionamiento, bancas corridas o curvas, jardineras circulares, mesas hexagonales, luminarias de poste rojo con globo y esculturas.
3. **Restricciones del corpus:**
   - No asignes coordenadas al objeto a partir de una foto. Si hay metadatos de ubicación, pueden corresponder a la cámara. Mantén los datos personales fuera del registro.
   - Modelar las rampas visualmente en 3D en `app.js`, pero **no cambiar `accesible: false` a `true` en `rutas.json`** mientras no exista levantamiento físico de pendiente y ancho libre en campo.

---

## 4. Patrones de diseño 3D en `campus/app.js`

### 4.1. Primitivas y memoria
- Usa siempre `box(parent, name, x, y, z, w, h, d, color)` y `slab(parent, rect, color, y, height, name)` para que las mallas compartan las geometrías base (`cube`, `cylinder`, `crown`) y la caché de materiales `matCache`.
- Si creas una textura dinámica con `document.createElement('canvas')` + `new THREE.CanvasTexture(canvas)` (por ejemplo, para un rótulo como `T_rotulo_rojo` o `P2_rotulo_rojo_2P`), **marca `mesh.userData.disposeMaterial = true`** en exactamente una malla que use ese material para que `generate()` libere la textura al reconstruir la escena.
- Si necesitas una cubierta curva abovedada (como `T_cubierta_curva_galeria`), prefiere extruir un arco con grosor real (`new THREE.Shape()` con `absarc` exterior e interior + `THREE.ExtrudeGeometry`) y material estándar opaco antes que un `CylinderGeometry` abierto de grosor cero, para evitar que se vea de canto o desaparezca según el ángulo de cámara.

### 4.2. Cómo abrir pasos peatonales a través de un edificio (ejemplo: Edificio `G`)
- Por defecto, `building(b)` crea una caja continua `Cuerpo de concreto` de largo `d` y ventanas continuas `Ventana_lateral_nivel_0`, lo que bloquea cualquier paso transversal en planta baja.
- Para que un pasaje central se vea y cruce de lado a lado (como el paso central de **1 solo cuadro (`bay === 3` de 7)** entre **Plaza COSEI** y **Plaza Roja** en `azcBuildingG`):
  1. Divide el cuerpo de PB y niveles superiores en dos bloques (`Cuerpo_PB_norte_G` de `-d/2` a `z0` y `Cuerpo_PB_sur_G` de `z1` a `+d/2`), dejando libre el vano central `[z0, z1]`.
  2. Divide también las tiras de ventanas laterales (`Ventana_lateral_norte_nivel_f` y `Ventana_lateral_sur_nivel_f`) y los faldones de concreto (`G_dintel_concreto_G`) para que no crucen `[z0, z1]`.
  3. Añade el piso del andador pasante (`G_andador_paso_central`), las rampas de transición en ambos frentes (`G_rampa_paso_central`) y los canceles laterales dentro del túnel (`G_cancel_acceso_tunel`).

### 4.3. Pasos y objetos salientes

[route-space.js](route-space.js) transforma los rectángulos según sus desplazamientos y giros, descuenta galerías y separa los cuerpos de G. Comprueba `routeIssues(net, data, geo)` y revisa también los detalles exportados. Un antepecho, una escalera o un pilar puede invadir el paso aunque el grafo sea válido. Modela los detalles como hijos del volumen al que pertenecen. Si cambia la huella cerrada, documenta la evidencia y revisa tanto los obstáculos como el trazado afectado.

### 4.4. Estacionamientos, vialidad y legibilidad del plano

- Conserva los siete grupos editables `parking_0` a `parking_6`. En `parkingArea` y `vialidadEstacionamientos` revisa la huella completa de cada pieza después de trasladar, girar o redimensionar el grupo. Comprueba las reservas de `parkingObstacles()`, los edificios, las plazas de esculturas, las jardineras, las isletas, los carriles y la continuidad peatonal. Distingue las juntas del asfalto de los límites pintados de un cajón.
- Respeta las bahías frente a A y junto a Puerta 5, la caseta de Egresados y la jardinera entre W, P y R. La [memoria de correcciones del 16 de diciembre](../MEMORIA_COMPARTIDA_CAMPUS.md) explica qué confirmó Gabriel y qué dimensiones son supuestos. No restaures el antiguo estacionamiento W–R ni cruces genéricos sin desembarco.
- El paso de 2,70 unidades y el grosor de 0,28 de las divisiones de auto son decisiones gráficas. A dos píxeles por unidad, un trazo muy fino puede quedar entre muestras repetidamente. Para motos, camiones y autobuses, `conMarcasDeBahiaEnPlano` centra las líneas delgadas en un píxel y aumenta su grosor solo mientras se exporta el PNG. Revisa el contraste de las líneas, la altura respecto al firme, las guarniciones que las pueden ocultar y que el GLB conserve sus dimensiones.
- En el [control de referencia de los siete paños](../docs/revision-2500/azcapotzalco.md) se contaron 321 topes de auto y 220 autos decorativos del visor. Son cantidades distintas. Una fila sin coches, un hueco entre copas o una zona sin trazos requieren otra fuente antes de dibujar cajones.

## 5. Elementos de control del GLB

Verifica primero el [contrato actual](validacion/verificar_contrato_actual.mjs). Los siguientes ejemplos permiten localizar regresiones en el modelo del 28 de diciembre de 2026. Para cada edificio conserva `Edificio_<id>`, sus niveles, la llegada y los atributos de identificación.

| Elemento | Qué comprobar en la exportación |
|---|---|
| G | Dos fachadas reforzadas en `Refuerzos_estructurales_G`, 96 piezas `Diagonal_roja_G` por fachada y paso central despejado. |
| T | Patio interior, galería, grupo `T_AZC_fachada_y_escalera`, 18 peldaños exteriores y `noStreetExit: true`. |
| H, HO y HP | Cuatro niveles por edificio, uniones en PB y pisos 1 y 2, antepechos curvos y cubiertas de los pabellones. Revisar también los cuatro tramos de `Pasillo_P_K_H_E_C`. |
| COSEI e I | Seis escalones, dos jardineras y bandera en `Plaza_COSEI_detalle`. Conservar esculturas, letras, Caracol, jardines, alumbrado y la capa `Entorno_observado`. |
| Marca | El GLB marcado suma 34 nodos frente al limpio. Un grupo `Marca_copyright_modelo` contiene 33 paneles alineados con el norte calibrado. Las herramientas de edición de rutas quedan fuera de ambos. |

## 6. Exportación y pruebas

**Si solo registras evidencia**, deja intactos el modelo y sus exportaciones. Para cambios de red sigue [RUTAS.md](RUTAS.md) y reconstruye el visor sin regenerar las maquetas. Para cambios de geometría usa el flujo siguiente desde la raíz.

1. Guarda una referencia del estado anterior y comprueba los cambios ajenos. Ejecuta `node --check campus/app.js`, `node campus/build.mjs` y `node campus/server.mjs`. Abre la dirección local que indique el servidor con WebGL disponible.
2. Verifica el estado cargado, las ediciones pendientes y `showCopyright: true`. Pulsa **Guardar cambios**. Espera la confirmación de campus, rutas y las dos variantes de PNG y GLB. El servidor también escribe `rutas.json`. Compara los archivos resultantes con la referencia y conserva la red original si no era objeto de la edición.
3. Reconstruye el visor con `node campus/build.mjs`. Verifica tamaños, alfa, esquinas, identificadores y geometría con y sin marca. Si el renderizador cambia píxeles ajenos al ajuste, reproduce antes y después con el mismo motor y documenta cómo se aisló la diferencia. No descartes ediciones de terceros para limpiar el estado de Git.
4. Ejecuta los controles pertinentes y documenta cualquier diferencia respecto al estado previo. Para usar los controles en Python consulta las [dependencias](../docs/revision-2500/requirements.txt).

```sh
node campus/validacion/verificar_contrato_actual.mjs campus
node verificar-rutas.mjs
node auditar-rutas.mjs
node campus/verificar-estacionamientos-runtime.mjs
node campus/verificar-exclusion-estacionamientos.mjs
python -B campus/validacion/auditar_pasajes_glb.py campus --height 1.8 --summary
node verificar-alumbrado-uam.mjs
node verificar-entorno-uam.mjs
node sitio-web/verificar.mjs
```

Repite la prueba de pasajes a 1 y 2,2 unidades de altura. Las sondas contra cajas del edificio tienen alcance limitado. Revisa aparte las curvas, los objetos decorativos y los laterales. Completa el cierre visual y móvil descrito al inicio, con los [comandos de compilación de la guía de entrada](../README_PARA_IAS.md). Para la regresión de rutas, Puerta 2 → T da 945 m y 14 min tras el ajuste de T, L y J. Ejecuta también `python -B docs/revision-2500/azc/verificar_edificios.py` y `python -B docs/revision-2500/azc/comprobar-calzada.py`.

[Procedimiento técnico anterior al piloto](https://github.com/gabrielhuav/navegacion-uam-equipo-00/blob/21e52d085a879b480bf2cb16cea0b938433b6e32/campus/METODOLOGIA_MEJORA_IA.md). Los recuentos y guiones históricos describen el estado de su revisión.

## Revisión Codex · 17 noviembre 2026

- Escala real de los datos: `metersPerPixel = 740/1670 = 0.4431137724550898`. Las unidades del modelo no son una nueva medición física. No aplicar la cifra 0.375 que contenía la versión inicial de esta guía ni inferir cardinales de X/Z; usar las esquinas geográficas y `campusNorth`.
- Georreferencia, huellas e IDs, siete estacionamientos y red peatonal permanecen intactos. Los detalles de geometría también deben respetar los accesos: no basta comprobar rutas contra los rectángulos si un antepecho o un volumen nuevo invade el recorrido.
- Las reglas de trazo mínimo y separación 2.7 son de legibilidad en el PNG, no un levantamiento del número o posición de cajones. No ubicar automáticamente plazas reservadas como si estuvieran verificadas.
- No seguir las antiguas instrucciones de automatización por consola del navegador o restauración con `git checkout`. Para esta revisión se utiliza el visor y sus botones, se conservan respaldos y se verifican los exports generados.
- La carpeta original de Gemini y su documentación se conservan en el respaldo previo. Los cambios de este trabajo y su evidencia se detallan en `EVIDENCIA_DETALLES_2026-11-17.md` y el informe de revisión del mapa.
