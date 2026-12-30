# Salones UAM · guía para continuar el proyecto

## Elige el código antes de editar

Primero revisa `git status --short --branch`, `git worktree list`, `git remote -v` y `git log -1 --oneline`. Respeta los cambios locales. Lee [AGENTS.md](AGENTS.md) y el [README principal](README.md). Verifica las referencias remotas antes de elegir una base.

| Referencia | Qué contiene |
| --- | --- |
| `main` | Documentación de entrada y proyecto docente anterior a la integración móvil actual. Puede incluir archivos históricos de ESCOM. |
| `release/0.6.1` · `5f1a996` | Base de partida de iOS. El AAB 12 de Android se compiló con `4b9132e`. |
| `b8be20d` | Fuente del binario iOS 0.6.1 (21). El 26 de diciembre de 2026 se comprobó la 0.6.1 en las dos tiendas. [Registro](docs/publicacion/0.6.1/PUBLICACION.md) |
| `0457051` | Fuente de la compilación 22 de iOS. [Pruebas y ficha de la 0.6.2](docs/publicacion/0.6.2/PUBLICACION.md) |
| `d468011` | Fuente del AAB de Android 0.6.2 (14). [Entrega de Windows](docs/publicacion/0.6.2/ANDROID.md) |
| `trabajo/revision-2500-zonas` | Revisión posterior a la 0.6.2 sobre `49b030d`. [Atlas y evidencia](docs/revision-2500/README.md) y presentación de créditos móviles. |
| [`fix/ios-campus-0.6.1-15`](https://github.com/gabrielhuav/navegacion-uam-equipo-00/tree/fix/ios-campus-0.6.1-15) | Desarrollo posterior. Incluye las rutas de cinco unidades en KMP, la referencia Flutter y el sitio. El sufijo 15 es histórico. |
| `gh-pages` | Salida publicada. El directorio `mapas/` se genera desde la rama de desarrollo. Conserva la raíz, los distintivos y ambos avisos de privacidad. |

Trabaja en una rama del clon existente. Antes de modificar mapas o integración lee la [memoria de campus](MEMORIA_COMPARTIDA_CAMPUS.md), [campus/README.md](campus/README.md) y la guía de la unidad en la rama de trabajo. La carpeta de Descargas es una réplica. Los documentos fechados describen el estado que se probó entonces.

## Contraste visual en Edge · solo Azcapotzalco

**Cierre del 29 de diciembre de 2026.** Se repasaron las 335 zonas iniciales de SV900 en [107 vistas de la capa de Street View](docs/revision-2500/azc/streetview-barrido.csv) a zoom 21, máximo disponible en Edge. Las 335 quedaron completas en pantalla. Se consiguieron vistas específicas de 24, incluida una esfera nueva en el patio de H. El [atlas de calle](docs/revision-2500/index.html?vista=calle#AZC-267) suma 229 encuadres de 115 panoramas. De las 500 zonas, 28 muestran el rasgo, 136 permiten verlo en parte y 25 tienen una vista insuficiente. Las 311 restantes siguen sin trazo azul discernible ni panorama asociado. [Cómo repetir el recorrido y leer sus límites](docs/revision-2500/maps-azc.md#barrido-de-street-view-del-29-de-diciembre).

La [maqueta de Pages](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=4592e38) corresponde al código `7d07853` de `trabajo/revision-2500-zonas` y a `4592e38` de `gh-pages`. Hay 31 paradas en 4 min 50 s y 13 interiores aproximados en C, D, E, F, G, I, J, L, R y W. Toca un edificio o su etiqueta para entrar. En el recorrido pulsa el contador, elige un interior y usa **Caminar**. [Entrar directamente en Incalli](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=4592e38&explorar=interior-incalli) · [Guion, enlaces y pruebas de las 13 salas](campus/RECORRIDO_VIRTUAL_AZC.md). La parada 2 conserva el jardín y los cuatro árboles junto a la barda de D.

**San Pablo y estacionamiento, 30 de diciembre.** [Cotejo en Google Maps y coordenadas XYZ](README%20for%20IAS/README.md#cómo-situar-una-zona-de-azcapotzalco-con-xyz). Desde la raíz ejecuta `node campus/ubicar-azc.mjs 19.502238 -99.186021 20 0.362`. Registra el desfase frente a la puerta o al cruce conocido antes de ajustar el modelo. Comienza por **Sectores del campus → Puerta 2 · Llegada desde San Pablo**. La [red peatonal](campus/RUTAS.md) tiene 135 nodos, 144 tramos y los mismos 113 destinos.

**Jardín de C y D, 30 de diciembre.** Abre **Sectores del campus → B, C y D · Jardín y sendero**. Oculta **Árboles** para comprobar el giro del sendero de concreto hacia el tabique y la escalera de D. Desde Plaza Roja se pasa bajo E hasta el estacionamiento. La lámina terracota de Puerta 4 queda en el extremo hacia San Pablo. Mantén separados el puesto central de vigilancia y el control de administrativos al final de la guarnición amarilla. [Evidencia, medidas y pruebas](MEMORIA_COMPARTIDA_CAMPUS.md#30-de-diciembre-de-2026--andadores-de-c-d-y-e-lámina-de-san-pablo-y-casetas). Gabriel confirmó el acabado de tabique de E y el recorrido por debajo de B. La nueva red une Puerta 2 con Plaza Roja por el paso bajo E. Queda por confirmar si hay otra hilera central y qué otros espacios se usan sin pintura.

**Puerta 6, 30 de diciembre.** La llegada desde Ferrocarriles Nacionales corresponde al acceso peatonal P3 del croquis. El camino principal continúa frente a M y entre T y L, hasta el andador de J y T. El ramal angosto conecta con K. Conserva la distinción entre Plaza COSEI, visible a la izquierda del recorte, y Plaza Roja, fuera del encuadre. Queda por confirmar la continuación antes de ajustar las rutas. [Detalle de los andadores](campus/llegada-puerta6.js).

Mantén los 95 tramos de [paseo en primera persona](campus/paseos-interiores.js) separados de las rutas reales. No cambies el orden de las salas en `tomasInteriores` ni los ID históricos del puente E–H. Al editar los tramos o cámaras, ejecuta `node campus/build.mjs --sincronizar-salas`, valida ambos sentidos, vuelve al recorrido en pausa y compara los paquetes con el guion. El APK de prueba de Android incluye el cambio. En iOS se verificaron los recursos y el visor compartido. Faltan Xcode, dispositivos físicos y publicación en las tiendas.

Se conservan el alcorque de la palmera de H y los [estacionamientos de D y W](docs/revision-2500/azc/estacionamientos-comparados.png). En **Sectores del campus**, destaca temporalmente con turquesa la fila junto a la barda de D. Mantén la fila en cordón junto al andador, las diagonales centrales y la calzada libre. En W conserva las dos filas enfrentadas y la segunda línea amarilla junto a la vía. Incorpora estos cambios antes de regenerar Pages desde otra rama.

**Guía del 29 de diciembre de 2026.** Empieza por [README for IAS](README%20for%20IAS/README.md) y sigue la [metodología de campus](campus/METODOLOGIA_MEJORA_IA.md). Las otras cuatro unidades quedan en espera para esta ronda.

1. Abre [AZC-439 · Ferrocarriles y Puerta 7](docs/revision-2500/index.html#AZC-439) en el atlas local. Recorre **AZC-001 a AZC-500** por cercanía física. Conserva los ID al ampliar un cruce o una fachada. **Cotejo ↑ N** muestra el [registro satelital](docs/revision-2500/maps-azc.md).
2. En Google Maps comprueba la cobertura de **Street View** en cada zona. Abre las tomas disponibles y las esferas interiores. Contrasta el objeto, su acceso y sus vecinos desde ambos lados. Anota fuente, enlace, rumbo, fechas, detalle y límites en el [registro de calle](docs/revision-2500/azc/streetview-vistas.csv). Distingue en las [500 fichas](docs/revision-2500/azc/streetview.csv) las franjas sin trazo azul, las búsquedas sin vista útil y los casos pendientes. Una cámara cercana puede mirar hacia otro sector.
3. Compara cada cambio en ambas variantes del PNG y del GLB. Informa por separado qué verificaste en Android, iOS y Pages. Conserva las indicaciones de Gabriel, las medidas del modelo y las comprobaciones de campo con su procedencia. Deja los pendientes en la [memoria](MEMORIA_COMPARTIDA_CAMPUS.md).

**Resultado del 28 de diciembre de 2026.** En Edge se revisaron 135 encuadres satelitales con el acercamiento máximo y panoramas seleccionados. En **Cotejo ↑ N** hay 310 zonas con un rasgo visible, 164 parciales y 26 para revisar la ubicación. [Fichas con enlaces](docs/revision-2500/azc/maps.csv). Gabriel confirma el doble sentido de la calzada desde Puerta 7. Los pasillos entre hileras tienen sus propias flechas. En las tomas de Hanói de 2024 y 2026 aparece un paso central señalizado entre dos portones. Se representa en la maqueta y se mantiene V3 fuera del grafo peatonal hasta comprobar su operación y enlace interior.

**Ajuste posterior al cotejo del 28 de diciembre.** [Corrección de Gabriel y controles de la maqueta](docs/revision-2500/azcapotzalco.md). La calzada de doble sentido sigue la barda desde Puerta 7 hasta el enlace del extremo de San Pablo. Distingue el ramal R–W, los cajones de W hacia Hanói (`parking_7`), la jardinera detrás de W y la guarnición amarilla de administrativos que se cruza a pie. Cardio es un volumen aparte entre R y las multicanchas. T tiene planta en L con patio abierto, L es el taller rectangular de proporción aproximada 1:2 y J la cafetería con galería. Comprueba los tres juntos en planta y en perspectiva. Conserva las pruebas de [edificios](docs/revision-2500/azc/verificar_edificios.py) y [calzada](docs/revision-2500/azc/comprobar-calzada.py) y consulta [la red actual](campus/RUTAS.md).

## Datos y componentes

- Los cinco originales viven en `campus/` para Azcapotzalco y `campus-{cuajimalpa,iztapalapa,lerma,xochimilco}/`. Cada `RUTAS.md` documenta sus referencias y límites. Preserva IDs, encuadre, tamaño del PNG y georreferencia. Si cambia geometría regenera juntos el plano y el GLB con sus dos variantes. Si solo cambia la red, conserva el plano y el GLB.
- `rutas.json` es la fuente compartida de nodos, tramos y destinos. Hay un grafo por sede. Las cuatro redes nuevas llevan `aproximada: true`. Para iniciar desde fuera se filtran accesos peatonales, incluidos los de Azcapotzalco con identificadores anteriores. No uses un estacionamiento como acceso peatonal por omisión.
- [KMP](https://github.com/gabrielhuav/navegacion-uam-equipo-00/blob/fix/ios-campus-0.6.1-15/app-kmp/README.md) comparte Dijkstra y coordenadas entre Android e iOS. Xcode y [Pages](https://github.com/gabrielhuav/navegacion-uam-equipo-00/blob/fix/ios-campus-0.6.1-15/sitio-web/README.md) leen `app-kmp/iosApp/recursos-campus.tsv`. Conserva los modelos detallados y los módulos de simulación. `iosApp/planos-osm` documenta una etapa anterior. No vuelvas a sustituir las maquetas por esas extrusiones. iOS usa MapKit para el fondo en línea. El visor de Pages lleva marca fija.
- [Flutter](https://github.com/gabrielhuav/navegacion-uam-equipo-00/blob/fix/ios-campus-0.6.1-15/app-flutter/README.md) es la referencia del curso. El [reconocimiento](https://github.com/gabrielhuav/navegacion-uam-equipo-00/blob/fix/ios-campus-0.6.1-15/entrenamiento/README.md) sigue en Azcapotzalco. Apple Vision solo confirma T con vectores del corpus autorizado. No incluyas fotos ni el corpus privado de Internet. Android conserva su extractor `escom_embeddings.tflite` por compatibilidad.
- Los datos del IPN pertenecen a [Salones IPN](https://github.com/gabrielhuav/Salones-IPN). Consulta su [memoria común](https://github.com/gabrielhuav/Salones-IPN/blob/main/MEMORIA_COMPARTIDA.md) antes de cambiar comportamientos compartidos. Mantén abierto el [PR #24](https://github.com/gabrielhuav/navegacion-uam-equipo-00/pull/24).

## Comprobaciones desde la rama de desarrollo

```sh
node campus/validacion/verificar_contrato_actual.mjs campus
node verificar-rutas.mjs
node auditar-rutas.mjs
node verificar-alumbrado-uam.mjs
node verificar-entorno-uam.mjs
node sitio-web/verificar.mjs
(cd app-kmp && ./gradlew :shared:testAndroidHostTest :androidApp:assembleDebug -PsalonesPrueba=true)
python3 verificar-apk-uam.py kmp app-kmp/androidApp/build/outputs/apk/debug/androidApp-debug.apk
(cd app-flutter && flutter analyze && flutter test)
```

Si editas la red de Azcapotzalco ejecuta `node campus/build.mjs` para renovar el visor autónomo. Tras cambios en cualquier red regenera la evidencia con `node auditar-rutas.mjs --escribir` y revisa el [informe de las 500 zonas](https://github.com/gabrielhuav/navegacion-uam-equipo-00/blob/fix/ios-campus-0.6.1-15/docs/AUDITORIA_RUTAS.md). El comparador necesita el commit de referencia `b8be20d`. Prueba los selectores y una ruta por unidad en web y móvil. Comprueba que al cambiar de unidad se borra el recorrido anterior. El control actual de Puerta 2 → Edificio T da 945 m y 14 min.

En una Mac puedes ejecutar `app-kmp/herramientas/mantener-mac-activa.sh 300` durante las pruebas. Mantiene el sistema despierto cinco horas y deja que la pantalla entre en reposo. No cambia las preferencias de energía. Para iOS usa el esquema `iosApp` en Xcode 26 o posterior. Distingue una prueba de simulador, una de teléfono y un recorrido en campo.

## Próxima entrega

1. Verifica los recorridos en los planteles y registra obstáculos y accesos reales. Actualiza la memoria con la evidencia y los pendientes.
2. El 28 de diciembre de 2026 las dos [fichas públicas de México](docs/tiendas/README.md) muestran **0.6.2**. Son [iOS (22)](docs/publicacion/0.6.2/PUBLICACION.md) y [Android (14)](docs/publicacion/0.6.2/ANDROID.md) según los registros de entrega. Google Play sigue limitado a México según la última configuración comprobada. Mantén el equipo de firma, el identificador y el PR #24 abierto. TestFlight sigue pendiente de autorización.
3. La [revisión técnica](docs/revision-2500/README.md) divide cada predio en 500 zonas. Usa el atlas local y el CSV de esta revisión. Los códigos de la auditoría anterior tienen otra geometría. En [AZC-215, junto a Puerta 5](docs/revision-2500/index.html#AZC-215), queda por confirmar con Gabriel la disposición de las filas y el paso peatonal. Conserva las isletas, accesos y cajones verificados.
4. Por indicación de Gabriel, las marcas repetidas se mantienen solo en la web. En las apps KMP de App Store y Google Play, tanto en instalaciones nuevas como en actualizaciones, cargar los PNG y GLB sin marca desde el primer cuadro. Mostrar una sola leyenda `copyright @gabrielhuav` junto a © OpenStreetMap contributors o al crédito del fondo elegido. Conservar el enlace y los proveedores de cada servicio. Este cambio es posterior a la versión publicada. Verifica en Xcode, iPhone y iPad antes del próximo envío. Revisa también las [licencias pendientes](docs/publicacion/0.6.2/REVISION_ANDROID.md).

[Mapas públicos](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/) · [Atlas de rutas](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/rutas/) · [Atlas visual histórico](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/auditoria/)

## Acuerdos recuperados de Windows · 27 de diciembre de 2026

### Repositorio y responsables

- El clon principal de Windows es `D:\Proyectos\Salones UAM\repositorio-principal`. La ruta de Codex que termina en `navegacion-uam-equipo-00` es un enlace al mismo directorio. Abre solo el principal en GitHub Desktop. Antes de sincronizar comprueba el remoto, la rama y los archivos sin seguimiento. Conserva cambios pendientes y originales. Usa D para las compilaciones grandes y los emuladores.
- El [PR #23](https://github.com/gabrielhuav/navegacion-uam-equipo-00/pull/23) quedó integrado en `be57da2`. El propietario aprueba e integra los PR. Mantén el [PR #24](https://github.com/gabrielhuav/navegacion-uam-equipo-00/pull/24) abierto. Para nuevas propuestas, título en inglés y descripción en inglés con versión completa en español. Distingue el envío de código del envío a tiendas. La autorización de esta entrega cubre Google Play 0.6.2. No cambia la compilación enviada a Apple ni autoriza TestFlight.
- Conserva la separación entre Salones UAM y Salones IPN. Al comparar comportamientos usa las pantallas, navegación y controles de UAM como referencia. Cada institución conserva su propia app, ficha, identificador, firma, datos y modelos. El nombre histórico del extractor no justifica retirarlo.
- En este equipo, el SDK está en `D:\Android\Sdk`. El AVD `Salones_UAM_050_QA` vive en `D:\Android\avd`. Comprueba el dispositivo y paquete reales antes de una instalación en el Xiaomi. La prueba y la producción usan identificadores distintos. Conserva los respaldos verificados de diciembre en D y los archivos históricos de COSEI, incluido el cambio `c406419` de la rotonda.

### Continuidad de mapas y reconocimiento

- Ante cambios cartográficos revisa zona por zona con fotos propias o autorizadas, planos, recorridos, referencias de calle y evidencia reciente. Compara el antes y después con el mismo encuadre. Distingue el lugar de la cámara del objeto fotografiado y un interior de una fachada. No deduzcas un acceso a partir del nombre de una foto. Documenta fuente, fecha, certeza y dudas. [Veinte zonas](campus/CUARTA_PASADA_20_ZONAS_AZC_2026-11-22.md) · [Auditoría de las cinco unidades](docs/AUDITORIA_RUTAS.md).
- En Azcapotzalco conserva la rejilla de 1560 × 640, transparencia, vegetación, rejas unidas a jambas, estacionamientos, esculturas, alumbrado y la capa observada del GLB. Las puertas peatonales 2, 4, 5 y 6 enlazan con la red. La 7 es vehicular. No habilites 1 y 3 sin evidencia. Verifica en sitio el tramo de la 2 entre estacionamientos, horarios, desniveles, continuidad de andadores, apertura del paso J–K y letrero de pesas de Q. La grabación del recorrido permite ver el piso, pero no confirma acceso actual. Respeta el acceso a Q por las canchas, las plazas y jardines de H, HP y HO y los laboratorios de W.
- No reintroduzcas las ilustraciones de UAMito. Falta permiso y se conservan en privado. La cámara de Android dibuja un edificio con código propio y la versión de iPhone usa un símbolo del sistema. Los cinco fondos Esri en Android usan teselas HTTPS directas. Conserva México como único territorio de Play según la última instrucción.
- En el [entrenamiento](entrenamiento/README.md) conserva las galerías Actual, Maestro y Combinado. Compara en el mismo conjunto y umbral, examina falsos positivos, duplicados, cambios de iluminación y edificios parecidos antes de sustituir una galería. Etiqueta clase, lugar, interior y comentario. Para I, G, W y P2 usa material propio o autorizado. No uses fotos de Maps como corpus ni publiques los originales, correspondencias de alumnos o el corpus privado de Internet. En una copia autorizada elimina EXIF y datos personales y pixela los rostros, manteniendo color y textura de los edificios.
- Para Pages conserva la marca fija incluso con datos importados que pidan ocultarla. No distribuyas en la web las exportaciones sin marca. Mantén la portada y avisos de privacidad, prueba enlaces directos, recarga y controles táctiles. Para las capturas móviles desactiva la marca desde el ajuste integrado y conserva los créditos de terceros.

### Archivo privado y alcance de la limpieza

Se revisaron «Preparar versión 0.5.0 para prueba» y «Consolidar clones y mover emulador» con sus sesiones auxiliares. El historial previo registra que «Conectar Unidades Y Progreso», «Separar Salones UAM IPN» y «Mejorar mapa UAM Azcapotzalco» ya se habían eliminado de ChatGPT antes de esta sesión. La guía local de Windows conservaba su síntesis. El conector y la web muestran el proyecto de nube vacío y sin archivados. No se dispone de las transcripciones completas de esos tres chats.

El [índice del respaldo](README%20for%20IAS/README.md) explica la verificación y el alcance de las transcripciones de Codex. Se mantienen en privado junto al clon. Nunca publiques el ZIP, las llaves, la configuración local, los binarios firmados ni datos de revisión privados.

El 27 de diciembre se verificaron los mensajes de 112 segmentos con SHA-256 antes de retirar por UUID con el CLI las dos conversaciones y sus 109 auxiliares. Los 112 segmentos ocupaban 2 285 311 644 bytes. En una segunda comprobación se eliminaron dos entradas huérfanas del catálogo y las referencias de esos identificadores en el estado de escritorio. El índice, el historial y el catálogo se revisaron con la conversación actual intacta, sin tocar otros proyectos. Las bases pasaron la comprobación de integridad. El borrador local y el adjunto disponible se conservaron en privado.

### Seguimiento de Android en Windows

La fuente firmada de la 0.6.2 (14) es [d468011](https://github.com/gabrielhuav/navegacion-uam-equipo-00/commit/d468011174b5447479444cf8be4e9b8b74032cce). El código 13 se conservó en la biblioteca de Play y se retiró de las entregas pendientes antes de enviarlo a revisión. La 14 agrega atribución de Esri, proveedores por servicio, enlaces y fuentes sin conexión. Mantén OpenStreetMap como mapa inicial y los fondos Esri únicamente como opciones manuales. Respeta la atribución y la política del servidor público de OpenStreetMap. Usa el [registro de Android](docs/publicacion/0.6.2/ANDROID.md) y la [ficha en español](docs/publicacion/0.6.2/google-play/ficha-es-MX.json). Verifica versión pública y estado de revisión por separado. Mantén el reconocimiento con el símbolo de edificio y los modelos originales de las cinco unidades.

El cliente de escritorio volvió a escribir referencias antiguas en el historial de mensajes, los borradores y el estado de lectura durante la sesión. Se retiraron las claves correspondientes a los UUID respaldados y eliminados, con comprobaciones de integridad antes y después. El catálogo local conserva solo la conversación actual de este proyecto. No había conversaciones del proyecto en los archivados locales ni en ChatGPT. Se retiraron 498 duplicados temporales verificados y, al final, 16 capturas de trabajo tras cotejar sus píxeles con los PNG de las dos ramas de GitHub. Si el cliente vuelve a sincronizar esos ajustes, revisa los identificadores exactos antes de corregirlos. No restaures bases antiguas sobre las activas.

El 27 de diciembre de 2026 se eliminó el clon `salones-uam-separacion-pr` de C con sus cachés internas. Se verificaron los 5 053 objetos de Git contra GitHub y el clon de D, los 1 151 archivos versionados contra el índice y los 19 archivos privados contra sus copias en `datos-locales\qa-pr24` mediante SHA-256. Los 1 238 archivos ignorados restantes eran regenerables. La comprobación de integridad del repositorio de D pasó después del borrado.
