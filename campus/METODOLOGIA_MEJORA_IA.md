# Azcapotzalco · cómo contrastar y mejorar el plano y la maqueta

**29 de diciembre de 2026 · solo UAM Azcapotzalco.** Revisa las 500 zonas del predio. Cuajimalpa, Iztapalapa, Lerma y Xochimilco quedan en espera. Consulta el [cotejo del 28 de diciembre](../docs/revision-2500/maps-azc.md) antes de repetir una visita. Los 135 encuadres satelitales de esa fecha permiten volver a localizar cada zona. La cobertura de calle se comprueba aparte.

La [guía para IAs de Salones IPN](https://github.com/gabrielhuav/Salones-IPN/blob/ef76985bef5f62a53ded6183b8b1131829ea923a/README%20for%20IAS/README.md) y su [método de construcción](https://github.com/gabrielhuav/Salones-IPN/blob/ef76985bef5f62a53ded6183b8b1131829ea923a/contexto-compartido/campus/METODO_CONSTRUCCION.md) orientan esta revisión. Aplicamos la segunda pasada de detalle, la distinción entre forma y tono y la trazabilidad de cada vista. Conservamos los ID, la malla, los recursos y los procesos de publicación propios de UAM.

## De Google Maps a las coordenadas locales

**30 de diciembre de 2026.** Sigue el [barrido en dos capas](../README%20for%20IAS/README.md#cómo-repetir-las-dos-pasadas-completas) y consulta [las observaciones](../docs/revision-2500/azc/encuadres-xyz.csv). Cada una de las [500 filas del cruce XYZ](../docs/revision-2500/azc/zonas-xyz.csv) conserva la lista completa de encuadres en ambas capas. Reproduce la unión de superficies con `py -3.12 -X utf8 -B docs/revision-2500/azc/cotejo_xyz.py`. Usa `--avance` al registrar cada capa y `--escribir` cuando cambien las observaciones de campo o encuadres. La revisión anterior de Street View mantiene sus propios estados.

Sigue el [procedimiento con ocho referencias de Azcapotzalco](../README%20for%20IAS/README.md#cómo-situar-una-zona-de-azcapotzalco-con-xyz). Empieza por la capa Mapa y verifica los sentidos de paso. Registra latitud, longitud y zoom. Proyecta el punto con [ubicar-azc.mjs](ubicar-azc.mjs) y compara X/Z con tres elementos del modelo. Asigna Y según el piso de la pieza exportada. Cierra el cotejo en Satélite y comprueba una referencia independiente. En las áreas cubiertas manda la evidencia a nivel de calle y la confirmación de quien conoce el sitio.

## Contraste con recorridos filmados

1. Anota enlace, minuto, dirección de la mirada y una referencia fija que se pueda localizar en la maqueta. Comprueba en los fotogramas anteriores y siguientes si un objeto está en la misma planta, tras un vidrio o en otra fachada. Conserva por separado lo que confirmó Gabriel y lo que se estimó.
2. Distingue la ubicación comprobada, el detalle visible sin posición precisa y la hipótesis. Usa los dos últimos para orientar una revisión de campo. Un video no acredita una esfera, una entrada peatonal ni una cantidad de árboles.
3. Para cada toma del [recorrido de Azcapotzalco](RECORRIDO_VIRTUAL_AZC.md) verifica la trayectoria y lo que ve el usuario. Inspecciona el centro y los bordes en formato horizontal y vertical. Compara con y sin marca y revisa también el visor público, que puede incluir objetos de la capa de vista ausentes del GLB. Confirma que la descripción corresponde a lo que queda en pantalla.
4. Guarda las referencias de tiempo y las decisiones junto al guion. Evita añadir copias de los videos o de sus fotogramas al repositorio.
5. En YouTube, pausa y comprueba que el reloj se detuvo antes de avanzar con punto o retroceder con coma. Registra los segundos inspeccionados y los cortes de montaje. Un salto a otro minuto deja un intervalo sin revisar.
6. Si dispones de un archivo local de frecuencia constante, ejecuta `py -3.12 -B campus/validacion/revisar_fotogramas.py "ruta del MP4"`. El [verificador](validacion/revisar_fotogramas.py) requiere OpenCV y NumPy. Lee la imagen sin audio, compara cada cuadro con el anterior, cuenta los cuadros decodificados y mide la desviación de sus marcas de tiempo. Ante un fallo, comprueba los intervalos afectados antes de afirmar que la decodificación fue completa.
7. Separa los recuentos de cuadros procesados y de cuadros vistos. El verificador selecciona un representante por tramo de hasta seis segundos. En la imagen BGR reducida a 224 × 126 considera un salto medio superior a 34 como candidato a corte, con 0,55 s de separación. Favorece los bordes nítidos y los cuadros estables. El movimiento de cámara puede dar falsos cortes y un fundido puede pasar inadvertido. Revisa los representantes y amplía el original antes y después de todo cambio de edificio, letrero, escalera o puerta.
8. Al terminar, conserva la huella del archivo, frecuencia, duración, cobertura, enlaces y decisiones en la [bitácora del recorrido](RECORRIDO_VIRTUAL_AZC.md). Elimina sólo las copias temporales creadas para la revisión cuando así se haya acordado. No borres fuentes del usuario. Un muestreo visual con decodificación completa sigue siendo un muestreo visual.

## Cómo revisar una zona con Google Maps en Edge

1. **Delimita el sector.** En el [atlas local](../docs/revision-2500/index.html#AZC-439) amplía la zona y recupera sus vecinos espaciales en [zonas.csv](../docs/revision-2500/zonas.csv). Los números consecutivos pueden quedar separados. Usa dos referencias reconocibles, como un quiebre de barda y una esquina de edificio. Incluye el tramo anterior y el siguiente al cruce. Las 500 celdas tienen igual superficie de predio, con márgenes distintos en el PNG. Las revisiones de [100 zonas](CONTRASTE_MAPS_100_ZONAS.md) y [rutas](../docs/AUDITORIA_RUTAS.md) usaron otra división.
2. **Abre la zona en Microsoft Edge.** En [Google Maps](https://www.google.com/maps/) sitúa la unidad y confirma las referencias con el norte visible. En el **mapa base** lee calles, rótulos y relaciones entre lugares. En **Satélite** examina el contorno, giros, cubiertas, isletas, filas, andadores y extremos del tramo. Ajusta el acercamiento hasta distinguir el objeto. Anota cuando las sombras o las copas impidan hacerlo. Un enlace, un resultado de búsqueda o la vista general de la unidad solo sirven para localizar.
3. **Comprueba la cobertura en cada zona.** Activa **Street View** en Maps. Examina las líneas y los puntos dentro del polígono y junto a sus bordes. Abre los panoramas disponibles y las esferas interiores. Avanza hasta los cambios de dirección y gira hacia ambos lados, el suelo, el vano y el desembarco. Si la cámara salta a otra calle, verifica de nuevo las dos referencias. Una línea azul solo indica dónde buscar. Una esfera aislada tampoco permite seguir un trayecto continuo.
4. **Haz una segunda pasada de detalle.** Acércate a puertas, cruces, andadores cubiertos, plazas, biblioteca, cafetería y fachadas. Registra por separado el volumen, el acceso y la unión con el siguiente sector sin subdividir los ID del atlas. Busca fotos autorizadas, institucionales y de la ficha del lugar para aclarar dudas. Distingue interior, fachada, panorama vial y esfera de visitante. Compara desde el mismo lado en la maqueta. Si una imagen antigua contradice otra reciente, conserva ambas fechas y especifica qué cambió o sigue incierto.

   Si Gabriel marca una perspectiva, identifica primero el sentido de la cámara, la barda y dos edificios. Lleva el croquis al suelo del modelo y verifica desde arriba y a la altura del acceso. Documenta qué colores identifican funciones y cuáles deben aparecer en la maqueta. En W los cajones quedan hacia Hanói y la jardinera W–P–R al otro lado. Distingue el borde que permite caminar del pavimento por el que puede pasar un auto. Para T, L y J compara sus cubiertas a la misma escala, mide intersecciones y patios libres y recorre la llegada de cada ruta. Guarda por separado las medidas de maqueta y las de campo.
5. **Comprueba continuidad en los dos sentidos.** Identifica A y B con sus IDs y sigue A → B y B → A a través de la misma junta entre sectores. En cada sentido describe el suelo antes del límite, la transición y la llegada. Busca cambios de lado o nivel, bordillos, escalones, rejas, bolardos, jardineras, columnas, autos y huecos. Distingue siempre carril, banqueta y paso peatonal. Si una vista termina antes del encuentro, marca ese sentido como pendiente. Que el grafo permita invertir el recorrido no demuestra que se pueda invertir físicamente.
6. **Decide y verifica.** Anota qué conservar, qué corregir y qué falta comprobar. Basa las posiciones y dimensiones en el croquis de UAM, planos institucionales, cartografía con atribución y mediciones autorizadas. Usa Maps para contraste visual. Si solo hay una foto sin referencias suficientes, registra la duda antes de mover un edificio, un acceso o una ruta.

### Cómo detectar una fila girada

En una captura oblicua, «vertical» depende de la cámara. Anota los dos extremos de la calle y el lado de la banqueta. Compara el eje largo de cada vehículo con la fachada y con el pasillo en una planta a escala. Revisa por separado filas en cordón, perpendiculares y oblicuas. Si cambia la orientación, recalcula el espacio por cajón y ajusta las rayas y el tope juntos. El visor orienta la carrocería según el eje corto del tope.

Usa la [comparación de D y W](../docs/revision-2500/azc/estacionamientos-comparados.png) del 29 de diciembre de 2026. Desde Puerta 2 hacia Puerta 7 comprueba el cordón junto al andador de D, las diagonales del centro y el segundo cordón entre la calzada y la barda. En **Sectores del campus → D · Fila junto a la barda en turquesa** identifica los autos de la última fila y cambia de vista para comprobar que recuperan el color habitual. El turquesa es una ayuda temporal. En **W · Dos filas y separación amarilla** verifica que los coches miren en sentidos opuestos, que la pintura separe los cajones de la calzada y que quede paso al ramal R–W.

Ejecuta `node campus/verificar-estacionamientos-runtime.mjs` para el trazado y la [prueba de ambos GLB](../docs/revision-2500/azc/revisar.py) para las carrocerías. Al cambiar el número de topes, repite la [medición de HP](../docs/revision-2500/azc/verificar_detalles_sv.py). El orden de colocación puede cambiar los autos de otros paños. Comprueba también el [paso entre W y R](../docs/revision-2500/azc/comprobar-calzada.py) y vuelve a la misma perspectiva en la versión publicada.

### Satélite · Cotejo ↑ N

Activa **Cotejo ↑ N** para alinear el norte del modelo con el mapa. En satélite alcanza el máximo zoom disponible, verifica que «Acercar» esté desactivado y anota la regla visible. Si al ampliar se pierde contexto, vuelve a la vista de conjunto para orientarte. Recorre franjas solapadas. Repite los puntos tapados por menús. No confíes solo en que los centros entren en el encuadre.

Consulta los encuadres en [vistas.csv](../docs/revision-2500/azc/vistas.csv) y el rasgo por ID en [maps.csv](../docs/revision-2500/azc/maps.csv). Son del 28 de diciembre. [contraste.py](../docs/revision-2500/contraste.py) fija esa fecha y los márgenes válidos para aquella ventana. Para otra pasada, identifica la fecha nueva y recalibra los márgenes si cambian la ventana o la escala. El verificador exige una ficha por ID y que la unión de las vistas cubra el polígono recortado. Si el centro cae sobre la calle exterior, busca otras anclas y registra la discrepancia sin desplazar el plano. Conserva el estado parcial bajo copas o sombras aunque no haya huecos geométricos.

### Street View · barrido de la capa a zoom 21

1. **Prepara la ventana.** En Edge activa la capa **Street View** de Google Maps, cierra el panel lateral y deja el norte arriba, sin inclinación. Acerca el mapa hasta que «Acercar» quede desactivado. El máximo observado en esta revisión fue `21z`. Comprueba el nivel en la URL y espera a que se carguen las líneas y puntos azules. Si no alcanza ese nivel o la capa no carga, registra la incidencia y vuelve a intentarlo.
2. **Recorre franjas solapadas.** Empieza por las zonas que quedaron sin trazo en SV900. Repite las esquinas, bordes y huecos tapados por controles. Añade un código `Bnnn` por encuadre a [streetview-barrido.csv](../docs/revision-2500/azc/streetview-barrido.csv). Anota la fecha, el centro real de Maps, el zoom, el ancho y alto de la vista en píxeles CSS y los márgenes descartados a izquierda, arriba, derecha y abajo. Vuelve a medirlos al cambiar el tamaño de la ventana o los controles.
3. **Comprueba qué entró en pantalla.** El [verificador del barrido](../docs/revision-2500/azc/streetview_barrido.py) recorta la zona al predio y calcula qué parte quedó dentro de las ventanas útiles sin contar dos veces los solapes. Revisa `barrido_z21`, `porcentaje_en_pantalla` y `encuadres_z21` en la [ficha](../docs/revision-2500/azc/streetview.csv). Una cobertura completa de pantalla solo acredita que el polígono entró en las vistas. La presencia de líneas, esferas y rasgos visibles exige inspección visual. Conserva SV900 como antecedente y añade las consultas nuevas por separado.
4. **Abre y gira cada esfera.** Recorre una vuelta completa, mira el piso y vuelve al punto de partida. En una línea continua avanza también hasta el siguiente cruce y mira hacia atrás. Identifica dos hitos estables y comprueba su posición relativa en el plano. Si al avanzar cambia el panorama o Maps te lleva a otra calle, repite la comprobación. Registra el ángulo de cada hallazgo y la zona del objeto, que puede ser distinta de la zona de la cámara.
5. **Revisa el norte de la toma.** En [SV705, jardín de Universitas](../docs/revision-2500/index.html?vista=calle#AZC-173), de octubre de 2013, se reconocen los brazos azules de Universitas y la pieza dorada de Casa Abierta al Tiempo. El norte de la esfera parece desviado unos 120°. En un caso así, conserva el rumbo que muestra Maps y explica la discrepancia. Usa ambos hitos para identificar la escena y deja pendiente la ubicación precisa. Evita trasladar el desfase a la georreferencia o a las piezas del modelo.

### Street View · cómo registrar y retomar una consulta

En el atlas abre **Street View** y recorre las zonas pendientes por franjas. En Maps puedes buscar una vista cercana con `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=LAT,LON&heading=GRADOS`. Usa una posición aproximada del atlas y dirige la cámara al objeto. Comprueba dónde abrió realmente. Si aparece una verificación de seguridad o falla la carga, deja pendiente la consulta y continúa con otras fuentes.

Para buscar otros ángulos, los informes de noviembre enlazan tomas de [San Pablo y las puertas](AUDITORIA_MAPS_20_ZONAS_AZC_2026-11-21.md), [Plaza Roja y COSEI](RECORRIDO_VIRTUAL_Y_STREET_VIEW_AZC.md), [jardines de H y HP](JARDINES_H_HP.md) y [K hacia L](SEPTIMA_REVISION_VISUAL_AZC_2026-11-22.md). Vuelve a identificar cada objeto en la malla actual. Conserva la fecha original de los antecedentes.

Para ubicar una cámara conocida prueba `py -3.12 -X utf8 -B docs/revision-2500/azc/streetview.py --camara 19.5035663 -99.1869276 336.41` desde la raíz en Windows. Los argumentos son latitud, longitud y rumbo. La posición cae cerca de [AZC-316](../docs/revision-2500/index.html#AZC-316). La proyección devuelve zonas candidatas a lo largo del eje. Ignora obstáculos y conserva la incertidumbre de unos 6 m de la [georreferencia](georreferencia.json).

Añade una fila `SVnnn` en [streetview-vistas.csv](../docs/revision-2500/azc/streetview-vistas.csv) por encuadre o consulta de cobertura. Conserva la fecha de consulta (`AAAA-MM-DD`), la fuente, el sector, el rasgo y el límite.

- **Panorama.** Guarda el enlace con `pano` y `heading` o la URL completa de Maps si una esfera de visitante solo abre por ese enlace. Vuelve a abrirlo y comprueba la referencia. En `captura` usa `AAAA-MM` o `s/f` si no consta. Si hay fecha de publicación, anótala aparte. Las coordenadas opcionales corresponden a la cámara. Dos rumbos de una esfera son dos encuadres de una toma.
- **Franja de cobertura.** Registra la URL de la franja y deja vacía `captura`. Describe el alcance real de la inspección. Un enlace de `busqueda_aproximada` solo sirve para orientar otra consulta.
- **Zonas.** Separa los ID con espacios, por ejemplo `AZC-001 AZC-002`. Usa las columnas `visible`, `parcial`, `sin_vista` y `sin_trazo`. Si hay varias tomas, la ficha conserva sus referencias y resume el estado en ese orden de prioridad. Los ID sin registro quedan pendientes.

| Estado de calle en [streetview.csv](../docs/revision-2500/azc/streetview.csv) | Evidencia para asignarlo |
|---|---|
| Rasgo visible | El elemento se identifica en un encuadre abierto y localizado. Especifica cuál. |
| Parcial | Se reconoce una parte. Describe qué tapa el resto y el ángulo que falta. |
| Sin vista útil | Buscaste en la zona y sus bordes. Anota el alcance de la búsqueda y por qué las vistas disponibles no permiten identificar el objeto. Puede aparecer otra toma en el futuro. |
| Sin trazo azul | Inspeccionaste la capa de cobertura en la franja y no apareció el trazo. Puede haber esferas aisladas o vistas desde otro sector. |
| Pendiente | Falta buscar, abrir la vista, ubicar el objeto o resolver una duda. Anota el siguiente paso. |

**Ejemplo histórico de AZC-439.** La [toma desde Ferrocarriles](https://www.google.com/maps/@?api=1&map_action=pano&pano=0eiNFgh3XI50qkMf8PCw8Q&heading=334) muestra la malla de la cancha. [Desde la esquina con Hanói](https://www.google.com/maps/@?api=1&map_action=pano&pano=dASEi2bLGKoz7cKmA96ltQ&heading=56) se distingue el paso central entre dos portones. Ambas son de mayo de 2026 y se consultaron el 28 de diciembre. Queda por verificar el desembarco interior. Conserva la consulta original si no has vuelto a abrir la toma.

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

**Dos límites prácticos.** En AZC-439 conserva el uso vehicular de V3 hasta confirmar la autorización peatonal y el camino interior. En [AZC-215](../docs/revision-2500/index.html#AZC-215), un paño sin filas en la maqueta tampoco demuestra que esté libre en sitio. Registra inicio, final, orientación, isletas y paso si se ven. No deduzcas aforo, plazas reservadas, horarios, sentidos permitidos ni coordenadas precisas de un recuento de coches o una fotografía.

Para el acceso vehicular sigue la calle, el vano V3, el carril interior y el primer giro. Repite desde el interior hacia la calle. Comprueba el ancho disponible en las curvas de la maqueta, el encuentro con los ramales de W y R, los cruces peatonales y la separación de árboles, caseta, plumas y fachadas. Registra por separado cada borde del carril. Un eje continuo puede esconder una invasión lateral.

Conserva enlaces y notas propias. Usa **Descargar notas** antes de cerrar el atlas. Revisa esas notas antes de trasladarlas al registro. No incorpores imágenes de Maps al repositorio, a las texturas o al entrenamiento. Mantén en privado fotos sin autorización y datos personales. El registro público puede enlazar el plano del proyecto y usar comparativas propias del visor.

### Cierre de la revisión

Desde la raíz, con Python 3.12 y los [requisitos del atlas](../docs/revision-2500/README.md#reproducir), comprueba los registros sin red. Para actualizar las fichas de calle edita `streetview-vistas.csv` y ejecuta `python -B docs/revision-2500/azc/streetview.py --escribir`. El programa genera `streetview.csv` y `streetview.js`. Repite la comprobación sin esa opción.

```sh
python -B docs/revision-2500/azc/streetview.py
python -B docs/revision-2500/auditar.py
```

El control automático verifica los registros. La visibilidad se decide al abrir la toma. Suma 500 ID únicos **por capa** y cuenta por separado panoramas, encuadres y zonas. Informa cuántas zonas cambiaron de forma y cuántas cambiaron solo de tono. Aclara qué diferencias se limitan al visor. Registra en la [memoria de campus](../MEMORIA_COMPARTIDA_CAMPUS.md) la fecha, la base de Git, los IDs afectados, las pruebas realizadas y el siguiente punto pendiente.

Si modificas el diseño, sigue la [exportación y pruebas](#6-exportación-y-pruebas) y compara los mismos puntos antes y después.

| Recurso | Prueba que hay que repetir |
|---|---|
| Plano 2D | Abre ambos PNG a 1560 × 640. Revisa transparencia, encuadre y marcas. Busca diferencias fuera de la zona. Superpón la ruta en el visor para comprobar la llegada al acceso. |
| GLB y visor | Comprueba el detalle en ambos GLB. Repite en el visor con la misma cámara y luz, con y sin vegetación y vehículos. Mira desde arriba y a nivel peatonal en ambos sentidos. Comprueba el apoyo de las piezas y el paso bajo cubiertas. |
| [Android e iOS](../app-kmp/README.md) | Comprueba los recursos empacados y prueba Mapa, 2D y 3D en la compilación nueva. Invierte una ruta permitida. Revisa el encuadre y el crédito único al pie, sin marcas repetidas en KMP posterior a la 0.6.2. Distingue compilación, emulador, simulador y equipo físico. |
| [GitHub Pages](../sitio-web/README.md) | Ejecuta `node sitio-web/verificar.mjs`, `node sitio-web/construir.mjs` y `node sitio-web/servir.mjs`. En la [vista previa](http://127.0.0.1:8790/navegacion-uam-equipo-00/mapas/ios/azcapotzalco/) recarga el enlace directo, traza la ruta en 2D y 3D y abre **Visor completo**. Comprueba la marca fija y los controles táctiles. Distingue esta prueba local de una verificación del sitio publicado. |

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
- En el [control del 28 de diciembre](../docs/revision-2500/azcapotzalco.md) se contaron 277 topes de auto y 188 autos decorativos del visor en ocho paños. El generador añade `parking_7` frente a W a los siete paños editables. Una fila sin coches, un hueco entre copas o una zona sin trazos requieren otra fuente antes de dibujar cajones.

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
