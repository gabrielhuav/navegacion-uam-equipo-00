# Iztapalapa · Caseta 4 a la Cafetería

El 27 de diciembre de 2026 se comparó la ruta **Caseta 4 · Michoacán → M · Cafetería** en un Pixel 9 emulado, un iPhone 15 físico y [GitHub Pages](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/ios/iztapalapa/?v=db53aca). En los tres casos se eligió un origen manual. Los 13 tramos suman 181.22 m. La interfaz muestra **181 m y 3 min**.

| Android antes | Android corregido | iPhone corregido | iPhone al quitar la ruta |
| :---: | :---: | :---: | :---: |
| [<img src="android-antes.png" height="314" alt="El inicio se sale del predio">](android-antes.png) | [<img src="android.png" height="314" alt="La ruta parte de Caseta 4">](android.png) | [<img src="iphone.png" height="314" alt="El mismo desvío en iPhone">](iphone.png) | [<img src="iphone-sin-ruta.png" height="314" alt="Ramales tras limpiar la selección">](iphone-sin-ruta.png) |

Android muestra una posición simulada y la opción de marca desactivada. En el iPhone la ubicación estaba fuera de la unidad. La posición azul es independiente del inicio elegido para la ruta. Los controles, el tamaño del encuadre y la marca pueden variar entre dispositivos.

## Código de la prueba

En el [PR #24](https://github.com/gabrielhuav/navegacion-uam-equipo-00/pull/24) se incorporaron la red peatonal de Iztapalapa y la corrección 2D de Android KMP. Pasaron 37 pruebas y se comprobaron los 27 recursos del APK. El área del mapa en el emulador coincidió píxel por píxel con la de la rama de desarrollo para este recorrido.

La prueba de iPhone, el generador de Pages y la app completa con rutas en las cinco unidades corresponden a [`a3a1f3b`](https://github.com/gabrielhuav/navegacion-uam-equipo-00/commit/a3a1f3b643ac3663f462d48d0a3680c5329676c5), en `fix/ios-campus-0.6.1-15`. El proyecto iOS del PR sigue siendo un prototipo. Usa la [guía para Windows](../publicacion/0.6.2/ANDROID.md#recuperar-el-código-en-windows) para continuar con la versión completa.

## Qué se corrigió

- El plano de Android se colocaba mediante giro y escala. El ángulo entre los ejes de la georreferencia de Iztapalapa es de unos 87.19° en la proyección de las teselas. Al imponer 90°, el origen aparecía fuera del predio. Ahora las tres esquinas determinan la matriz que sitúa el PNG tanto en 2D como sobre el mapa. La posición, los gestos y la ruta conservan el mismo sistema de coordenadas.
- El [grafo peatonal](../../campus-iztapalapa/rutas.json) bordea construcciones cerca de Michoacán. La maqueta gris anterior omitía ese desvío. En 2D se dibujan los 124 tramos exteriores en color arena bajo el recorrido seleccionado. Android e iOS reutilizan un trazado de Compose y Pages genera un SVG al construir el sitio. La capa se conserva al quitar la ruta.
- Se respetaron los 116 nodos, los 25 destinos, la georreferencia, los PNG de 1920 × 2000 y los modelos 3D. Los anchos de línea son convenciones gráficas. Falta verificar el acceso y la continuidad peatonal **en el campus**.

## Cómo comprobarlo

1. Elige Iztapalapa, abre **2D → Ruta**, selecciona **Caseta 4 · Michoacán** y **M · Cafetería**, y pulsa **Trazar**. El punto inicial debe coincidir con la caseta. El recorrido se separa de la senda gris y sigue el ramal marcado en arena.
2. Pasa a 3D y vuelve a 2D. Comprueba la llegada a la fachada y luego usa **Quitar ruta** o **Limpiar ruta**. Los ramales deben quedar visibles sin el recorrido verde.
3. En la rama de desarrollo ejecuta desde la raíz las siguientes pruebas. El test de Android comprueba las esquinas de las cinco unidades y la proyección de los 116 nodos de Iztapalapa con dos niveles de zoom. El verificador web contrasta cada tramo generado con su par de nodos.

```sh
(cd app-kmp && ./gradlew :shared:testAndroidHostTest :androidApp:assembleDebug -PsalonesPrueba=true)
python3 verificar-apk-uam.py kmp app-kmp/androidApp/build/outputs/apk/debug/androidApp-debug.apk
node sitio-web/verificar.mjs
```

## Resultados

- Android de desarrollo pasó 39 pruebas. El verificador del APK encontró 35 recursos de campus idénticos a sus fuentes. La línea seleccionada coincidió con 1,215 posiciones muestreadas a lo largo de la ruta en el emulador de 1080 × 1920. Al limpiar la ruta se vio el andador en las mismas posiciones.
- En el simulador y en el iPhone 15 físico pasó la secuencia 2D → 3D → 2D → quitar ruta. La imagen del plano se conservó al volver de 3D. La Release local lleva la numeración 0.6.2 (22). La compilación que ya se había enviado a Apple es anterior a esta corrección.
- En el [sitio publicado](https://github.com/gabrielhuav/navegacion-uam-equipo-00/commit/db53acae9622c1cacf0294cfb0088b5c550ca73d) se comprobó el mismo recorrido, incluida la vista nocturna. El HTML servido coincide con el construido y el PNG, la red y la georreferencia coinciden byte por byte con el proyecto.

En una prueba separada, al forzar un cambio de densidad del emulador Android y reabrir 3D se observó un cierre de Filament al usar un motor destruido. Se corrigió la gestión del motor y se añadió una [prueba de recreación del visor](../../app-kmp/PRUEBA_3D_ANDROID.md). El cambio normal de 2D a 3D y de vuelta sí pasó.
