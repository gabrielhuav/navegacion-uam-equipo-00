# Salones UAM · guía para continuar el proyecto

## Elige el código antes de editar

Primero revisa `git status --short --branch`, `git worktree list`, `git remote -v` y `git log -1 --oneline`. Respeta los cambios locales. Lee [AGENTS.md](AGENTS.md) y el [README principal](README.md). Verifica las referencias remotas antes de elegir una base.

| Referencia | Qué contiene |
| --- | --- |
| `main` | Documentación de entrada y proyecto docente anterior a la integración móvil actual. Puede incluir archivos históricos de ESCOM. |
| `release/0.6.1` · `5f1a996` | Base de partida de iOS. El AAB 12 de Android se compiló con `4b9132e`. |
| `b8be20d` | Fuente del binario iOS 0.6.1 (21). El 26 de diciembre de 2026 se comprobó la 0.6.1 en las dos tiendas. [Registro](docs/publicacion/0.6.1/PUBLICACION.md) |
| `0457051` | Fuente de la compilación 22 de iOS. [Pruebas y ficha de la 0.6.2](docs/publicacion/0.6.2/PUBLICACION.md) |
| [`fix/ios-campus-0.6.1-15`](https://github.com/gabrielhuav/navegacion-uam-equipo-00/tree/fix/ios-campus-0.6.1-15) | Desarrollo posterior. Incluye las rutas de cinco unidades en KMP, la referencia Flutter y el sitio. El sufijo 15 es histórico. |
| `gh-pages` | Salida publicada. El directorio `mapas/` se genera desde la rama de desarrollo. Conserva la raíz, los distintivos y ambos avisos de privacidad. |

Trabaja en una rama del clon existente. Antes de modificar mapas o integración lee la [memoria de campus](https://github.com/gabrielhuav/navegacion-uam-equipo-00/blob/fix/ios-campus-0.6.1-15/MEMORIA_COMPARTIDA_CAMPUS.md), [campus/README.md](https://github.com/gabrielhuav/navegacion-uam-equipo-00/blob/fix/ios-campus-0.6.1-15/campus/README.md) y la guía de la unidad. La carpeta de Descargas es una réplica. Los documentos fechados describen el estado que se probó entonces.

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

Si editas la red de Azcapotzalco ejecuta `node campus/build.mjs` para renovar el visor autónomo. Tras cambios en cualquier red regenera la evidencia con `node auditar-rutas.mjs --escribir` y revisa el [informe de las 500 zonas](https://github.com/gabrielhuav/navegacion-uam-equipo-00/blob/fix/ios-campus-0.6.1-15/docs/AUDITORIA_RUTAS.md). El comparador necesita el commit de referencia `b8be20d`. Prueba los selectores y una ruta por unidad en web y móvil. Comprueba que al cambiar de unidad se borra el recorrido anterior. La ruta Puerta 2 → Edificio T conserva 921 m y 13 min.

En una Mac puedes ejecutar `app-kmp/herramientas/mantener-mac-activa.sh 300` durante las pruebas. Mantiene el sistema despierto cinco horas y deja que la pantalla entre en reposo. No cambia las preferencias de energía. Para iOS usa el esquema `iosApp` en Xcode 26 o posterior. Distingue una prueba de simulador, una de teléfono y un recorrido en campo.

## Próxima entrega

1. Verifica los recorridos en los planteles y registra obstáculos y accesos reales. Actualiza la memoria con la evidencia y los pendientes.
2. El 27 de diciembre de 2026 se envió [iOS 0.6.2 (22)](docs/publicacion/0.6.2/PUBLICACION.md) a App Review con publicación automática y 24 capturas. El último estado comprobado al enviar fue **Pendiente de revisión**. Consulta App Store Connect antes de hacer otro envío y confirma la versión en la ficha pública antes de actualizar la tabla de tiendas.
3. TestFlight sigue pendiente de autorización. Conserva el equipo de firma, el identificador de la app y el PR #24 abierto. La versión pública de Google Play verificada era 0.6.1 (12). La [entrega de Windows](docs/publicacion/0.6.2/ANDROID.md) es 0.6.2 (14), preparada en `trabajo/android-0.6.2` desde `b30699d` y sincronizada con la rama completa. El lanzamiento completo de la 14 y los siete cambios de ficha pasaron las verificaciones rápidas y entraron en revisión en Google Play. No repitas el envío mientras siga en revisión. Verifica la resolución de Google y documenta las [licencias pendientes](docs/publicacion/0.6.2/REVISION_ANDROID.md). El 27 de diciembre la distribución en Play constaba solo para México y la publicación administrada estaba desactivada.

[Mapas públicos](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/) · [Atlas de rutas](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/rutas/) · [Atlas visual histórico](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/auditoria/)

## Acuerdos recuperados de Windows · 27 de diciembre de 2026

### Repositorio y responsables

- El clon principal de Windows es `D:\Proyectos\Salones UAM\repositorio-principal`. La ruta de Codex que termina en `navegacion-uam-equipo-00` es un enlace al mismo directorio. Abre solo el principal en GitHub Desktop. Permanece un clon histórico en C en la carpeta `salones-uam-separacion-pr`. Sus 4 765 objetos y 26 referencias estaban respaldados en D. La protección local impidió retirarlo y vaciar sus cachés. No desarrolles en él. Se preservó el inventario de 19 archivos de QA y se retiraron 498 duplicados temporales en D sin quitar ningún contenido único. Antes de sincronizar comprueba el remoto, la rama y los archivos sin seguimiento. Conserva cambios pendientes y originales. Usa D para las compilaciones grandes y los emuladores.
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

El cliente de escritorio volvió a escribir referencias antiguas en el historial de mensajes, los borradores y el estado de lectura durante la sesión. Se retiraron las claves correspondientes a los UUID respaldados y eliminados, con comprobaciones de integridad antes y después. El catálogo local conserva solo la conversación actual de este proyecto. No había conversaciones del proyecto en los archivados locales ni en ChatGPT. Se retiraron 498 duplicados temporales verificados y, al final, 16 capturas de trabajo tras cotejar sus píxeles con los PNG de las dos ramas de GitHub. La revisión automática bloqueó la eliminación del clon de separación en la unidad C y de sus cachés. Evita usarlo como fuente de publicación. Si el cliente vuelve a sincronizar esos ajustes, revisa los identificadores exactos antes de corregirlos. No restaures bases antiguas sobre las activas.
