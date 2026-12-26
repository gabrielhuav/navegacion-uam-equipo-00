# Salones UAM · Prototipo 1 en Kotlin Multiplatform

> Esta guía describe el proyecto docente de esta rama. Consulta la [guía de desarrollo de app-kmp](https://github.com/gabrielhuav/navegacion-uam-equipo-00/blob/fix/ios-campus-0.6.1-15/app-kmp/README.md) para las rutas de las cinco unidades y el [registro de la 0.6.1](../docs/publicacion/0.6.1/PUBLICACION.md) para los binarios de Android e iOS.

Abres la app estando en la UAM y el mapa se centra en tu ubicación. Basado en [HolaMundoKMP](https://github.com/gabrielhuav/HolaMundoKMP) y en [Kotlin-Maps-Example](https://github.com/gabrielhuav/Kotlin-Maps-Example), pero con Compose Multiplatform.

## Ejecutar

En Android Studio: **File → Open**, elige esta carpeta (`app-kmp/`, la que contiene `settings.gradle.kts`), espera la sincronización de Gradle, selecciona `androidApp` y un emulador, y pulsa **Run**.

La primera vez, la app pide permiso de ubicación. En el emulador, la ubicación se cambia en **Extended controls (⋯) → Location**: busca «UAM Azcapotzalco» y pulsa **Set location**.

Pruebas de la lógica compartida, en la JVM de la computadora:

```bash
./gradlew :shared:testAndroidHostTest
```

En Windows: `gradlew.bat :shared:testAndroidHostTest`.

## Qué cambió respecto a HolaMundoKMP

| Archivo | Cambio |
|---|---|
| `shared/src/commonMain/.../Ubicacion.kt` | Nuevo: centro de la UAM, distancia, `describir`, los 9 proveedores sin API key (los mismos que en Flutter) y el cálculo de teselas |
| `shared/src/commonMain/.../App.kt` | Pantalla compartida: la misma que Flutter: tarjeta con mensaje y menú «Mapa», botón «Ubicarme» y `Mapa` (`expect`) |
| `shared/src/androidMain/.../Mapa.android.kt` | Descarga las teselas y dibuja el mapa en un `Canvas` de Compose, sin WebView; se arrastra con un dedo y se acerca con dos; si un proveedor no carga, lo dice |
| `shared/src/iosMain/.../Mapa.ios.kt` | Aviso: en iOS el mapa llega en el siguiente prototipo |
| `androidApp/.../MainActivity.kt` | Permiso y ubicación con `FusedLocationProviderClient` |
| `androidApp/build.gradle.kts` y `gradle/libs.versions.toml` | `play-services-location`; paquete `ovh.gabrielhuav.salones`, versión `0.1.0` |
| `androidApp/src/main/AndroidManifest.xml` | Permisos de internet y ubicación; nombre `Salones KMP` |
| `shared/src/commonTest/.../UbicacionTest.kt` | Pruebas con `kotlin.test` |

En iOS, este prototipo todavía no pide la ubicación: el mapa muestra la UAM. En el siguiente paso, el mapa será la imagen aérea del campus.

## APK para probar en un teléfono

Abre esta carpeta (`app-kmp`) en Android Studio. En la terminal del proyecto ejecuta:

```powershell
.\gradlew.bat :androidApp:assembleDebug -PsalonesPrueba=true
```

El APK queda en `androidApp/build/outputs/apk/debug/androidApp-debug.apk`. Instálalo con Android Studio o con `adb install -r` indicando ese archivo. En el teléfono aparece como **Salones UAM Prueba** y su paquete `ovh.gabrielhuav.salones.prueba` permite instalarlo junto a la app de Google Play. Si prefieres bajarlo ya compilado, la ejecución de CI del PR contiene el archivo **Salones-UAM-Prueba** en *Artifacts*.

Desde **Tema ▾** puedes elegir plantel e iluminación. Las cinco unidades UAM y ESCOM usan los modelos y planos de este repositorio. Los siete croquis adicionales del IPN y la iluminación de andadores de Three.js están en los visores web.
