# Salones UAM · Prototipo 1 en Kotlin Multiplatform

Abres la app estando en la UAM y el mapa se centra en tu ubicación. Basado en [HolaMundoKMP](https://github.com/gabrielhuav/HolaMundoKMP) y en [Kotlin-Maps-Example](https://github.com/gabrielhuav/Kotlin-Maps-Example), pero con Compose Multiplatform.

## Ejecutar

En Android Studio: **File → Open**, elige esta carpeta (`app-kmp/`, la que contiene `settings.gradle.kts`), espera la sincronización de Gradle, selecciona `androidApp` y un emulador, y pulsa **Run**.

La primera vez, la app pide permiso de ubicación. En el emulador, la ubicación se cambia en **Extended controls (⋯) → Location**: busca «UAM Azcapotzalco» y pulsa **Set location**.

Pruebas de la lógica compartida, en la JVM de la computadora:

```bash
./gradlew :shared:testAndroidHostTest
```

En Windows: `gradlew.bat :shared:testAndroidHostTest`.

### iOS

En una Mac con Apple Silicon, abre `iosApp/iosApp.xcodeproj` en Xcode 26 o posterior. Selecciona el esquema `iosApp` y ejecuta Debug en un simulador ARM64 o en un iPhone. Xcode compila el framework Kotlin y empaqueta los planos, modelos y georreferencias de las cinco unidades.

**Mapa** muestra el plano georreferenciado sobre Mapas de Apple en modo estándar, satélite o híbrido. **2D** y **3D** usan cartografía esquemática de OpenStreetMap incluida en la app. El visor 3D permite girar, acercar y cambiar entre **Inclinar** y **Desde arriba**. La sede se cambia con **Tema ▾ → Ir**. En Mapa y 2D, **UAM** vuelve al encuadre del campus y **Ubicarme** pide una lectura de Core Location.

En Azcapotzalco, **Ruta** usa la red peatonal incluida y muestra el trazado en las tres vistas. **Reconocer edificio** compara los fotogramas de la cámara con la [galería iOS del curso](iosApp/reconocimiento/README.md), mediante Apple Vision en el dispositivo. Al aceptar una sugerencia de edificio, la app abre el selector de rutas con el destino preseleccionado.

Para probar **Reconocer edificio** en un iPhone físico con Xcode 27, detén la visualización del teléfono en Device Hub y abre la cámara directamente en el iPhone. Durante el control remoto, iOS puede entregar fotogramas vacíos a las apps que usan la cámara. [Documentación de Device Hub](https://developer.apple.com/documentation/xcode/interacting-with-your-app-in-device-hub)

En **Clima** se puede seleccionar **Tiempo real**, **Seco** o **Lluvia**. El modo automático consulta las coordenadas del campus con Open-Meteo. En 3D, **Tema → Noche** enciende las luminarias esquemáticas. En Azcapotzalco, **Metrobús L6** ofrece una demostración del paso por el Eje 5 Norte. La frecuencia inicial es de ocho minutos y se puede cambiar en Ajustes. [Fuentes y alcance de la simulación](../docs/ENTORNO_UAM_WEB.md)

La versión local de iOS conserva la numeración **0.6.1 (14)**. Las mejoras de entorno corresponden a la revisión de código posterior al envío de esa compilación. **Ajustes → Fuentes cartográficas** permite consultar la licencia y compartir los datos incluidos. En **Ajustes → Privacidad** se puede leer el [aviso de iOS](../docs/privacidad-ios.html), incluso sin conexión. Xcode incorpora el manifiesto de privacidad de la app a la compilación.

## Qué cambió respecto a HolaMundoKMP

| Archivo | Cambio |
|---|---|
| `shared/src/commonMain/.../Ubicacion.kt` | Nuevo: centro de la UAM, distancia, `describir`, los 9 proveedores sin API key (los mismos que en Flutter) y el cálculo de teselas |
| `shared/src/commonMain/.../App.kt` | Pantalla compartida: la misma que Flutter: tarjeta con mensaje y menú «Mapa», botón «Ubicarme» y `Mapa` (`expect`) |
| `shared/src/androidMain/.../Mapa.android.kt` | Descarga las teselas y dibuja el mapa en un `Canvas` de Compose, sin WebView; se arrastra con un dedo y se acerca con dos; si un proveedor no carga, lo dice |
| `shared/src/iosMain/.../Mapa.ios.kt` y `PlanoCampus.ios.kt` | MapKit con plano georreferenciado y vista del plano local |
| `androidApp/.../MainActivity.kt` | Permiso y ubicación con `FusedLocationProviderClient` |
| `androidApp/build.gradle.kts` y `gradle/libs.versions.toml` | `play-services-location`; paquete `ovh.gabrielhuav.salones`, versión `0.1.0` |
| `androidApp/src/main/AndroidManifest.xml` | Permisos de internet y ubicación; nombre `Salones KMP` |
| `shared/src/commonTest/.../UbicacionTest.kt` | Pruebas con `kotlin.test` |

## APK para probar en un teléfono

Abre esta carpeta (`app-kmp`) en Android Studio. En la terminal del proyecto ejecuta:

```powershell
.\gradlew.bat :androidApp:assembleDebug -PsalonesPrueba=true
```

El APK queda en `androidApp/build/outputs/apk/debug/androidApp-debug.apk`. Instálalo con Android Studio o con `adb install -r` indicando ese archivo. En el teléfono aparece como **Salones UAM Prueba** y su paquete `ovh.gabrielhuav.salones.prueba` permite instalarlo junto a la app de Google Play. Si prefieres bajarlo ya compilado, la ejecución de CI del PR contiene el archivo **Salones-UAM-Prueba** en *Artifacts*.

Desde **Tema ▾** puedes elegir plantel e iluminación. Las cinco unidades UAM usan los modelos y planos de este repositorio. Azcapotzalco incluye rutas y reconocimiento experimental. El modo Noche muestra luminarias y **Clima** permite usar el pronóstico o forzar lluvia. En Azcapotzalco, el botón **Metrobús L6** simula un recorrido al exterior.
