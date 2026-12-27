# Salones UAM · guía para continuar el proyecto

## Elige el código antes de editar

Primero revisa `git status --short --branch`, `git worktree list`, `git remote -v` y `git log -1 --oneline`. Respeta los cambios locales. Lee [AGENTS.md](AGENTS.md) y el [README principal](README.md). Hay varios árboles del mismo repositorio.

| Referencia | Qué contiene |
| --- | --- |
| `main` | Documentación de entrada y proyecto docente anterior a la integración móvil actual. Puede incluir archivos históricos de ESCOM. |
| `release/0.6.1` · `5f1a996` | Base de partida de iOS. El AAB 12 de Android se compiló con `4b9132e`. |
| `b8be20d` | Fuente del binario iOS 0.6.1 (21). El 26 de diciembre de 2026 se comprobó la 0.6.1 en las dos tiendas. [Registro](docs/publicacion/0.6.1/PUBLICACION.md) |
| `0457051` y `d95ce96` | [iOS 0.6.2 (22)](docs/publicacion/0.6.2/PUBLICACION.md) enviada el 27 de diciembre de 2026. El segundo commit registra la entrega. |
| [`b30699d`](https://github.com/gabrielhuav/navegacion-uam-equipo-00/commit/b30699df1494a43818ae2cedc5a28360fc390d9a) | [Base para continuar Android en Windows](docs/publicacion/0.6.2/ANDROID.md#recuperar-el-código-en-windows) con el [visor 3D corregido](app-kmp/PRUEBA_3D_ANDROID.md) y la [alineación del plano 2D de Iztapalapa](docs/iztapalapa-2d/README.md). |
| `chore/separar-salones-ipn` | PR #24. Incluye el [archivo de las fichas mexicanas](docs/tiendas/README.md) y las correcciones del plano de Iztapalapa y del visor 3D en Android KMP. Compila las cinco redes desde la rama de desarrollo. |
| [`fix/ios-campus-0.6.1-15`](https://github.com/gabrielhuav/navegacion-uam-equipo-00/tree/fix/ios-campus-0.6.1-15) | Desarrollo posterior. Incluye las rutas de cinco unidades en KMP, la referencia Flutter y el sitio. El sufijo 15 es histórico. |
| `gh-pages` | Salida publicada. El directorio `mapas/` se genera desde la rama de desarrollo. Conserva la raíz, los distintivos y ambos avisos de privacidad. |

Si el árbol de desarrollo ya existe, úsalo. Para una inspección independiente desde la raíz de un clon con historial completo se puede crear otro con estos comandos.

```sh
git fetch origin
git worktree add --detach ../salones-uam-rutas origin/fix/ios-campus-0.6.1-15
cd ../salones-uam-rutas
```

Para editar una copia separada crea una rama con `git switch -c trabajo/rutas`. Antes de modificar mapas o integración lee la [memoria de campus](https://github.com/gabrielhuav/navegacion-uam-equipo-00/blob/fix/ios-campus-0.6.1-15/MEMORIA_COMPARTIDA_CAMPUS.md), [campus/README.md](https://github.com/gabrielhuav/navegacion-uam-equipo-00/blob/fix/ios-campus-0.6.1-15/campus/README.md) y la guía de la unidad. La carpeta de Descargas es una réplica. Los documentos fechados describen el estado que se probó entonces.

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
2. Conserva las [24 capturas enviadas](docs/publicacion/0.6.2/PUBLICACION.md#capturas-enviadas) y distingue la aprobación de la disponibilidad pública. En esta rama ejecuta `python3 docs/tiendas/verificar.py --en-linea` para contrastar las fichas mexicanas. Al detectar cambios, revisa la tienda y actualiza la [referencia pública](docs/tiendas/README.md#cómo-mantener-las-fichas-al-día) y la portada.
3. La [entrega de Google Play](docs/publicacion/0.6.2/ANDROID.md) usa las capturas del paquete de producción 0.6.2 (14) en Windows. Conserva las credenciales fuera de Git y distingue lo enviado de lo publicado.
4. TestFlight queda pendiente. Esta revisión no cambia firma, identificadores, números de compilación ni distribución.

[Mapas públicos](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/) · [Atlas de rutas](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/rutas/) · [Atlas visual histórico](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/auditoria/)

## Android 0.6.2 (14) en Windows

El [registro de la entrega](docs/publicacion/0.6.2/ANDROID.md) corresponde al [código de producción](https://github.com/gabrielhuav/navegacion-uam-equipo-00/tree/d468011174b5447479444cf8be4e9b8b74032cce). Usa la rama completa para publicar. Conserva OpenStreetMap como proveedor inicial. El PR #24 recibe la identidad del lanzador, los créditos ampliados de Esri, el símbolo propio de la cámara, la exclusión de las ilustraciones sin autorización y las galerías de la tienda. Se conservan sus redes y sus modelos anteriores.

Consulta los [acuerdos recuperados y el resultado de la limpieza](https://github.com/gabrielhuav/navegacion-uam-equipo-00/blob/fix/ios-campus-0.6.1-15/README_PARA_IAS.md). El historial de mensajes se conserva en privado. No subas a Git credenciales, ni originales privados ni binarios firmados. Mantén el PR abierto y la distribución de Google Play limitada a México.
