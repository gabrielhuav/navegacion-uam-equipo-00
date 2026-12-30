# Salones UAM en Android e iOS

Las aplicaciones de las tiendas se construyen desde `app-kmp/`. [Versiones publicadas y sus commits](../README.md#versiones-publicadas) · [Google Play](https://play.google.com/store/apps/details?id=ovh.gabrielhuav.salones) · [App Store](https://apps.apple.com/mx/app/salones-uam/id6851437845)

Las dos tiendas de México muestran las **rutas para las cinco unidades** desde la 0.6.2. Consulta las entregas de [iOS (22)](../docs/publicacion/0.6.2/PUBLICACION.md) y [Google Play (14)](../docs/publicacion/0.6.2/ANDROID.md). Para reproducir un binario publicado usa el commit de su entrega.

### Cambios para la siguiente compilación

En **Azcapotzalco → 3D**, toca el edificio o su etiqueta para entrar. Puedes explorar 13 interiores de C, D, E, F, G, I, J, L, R y W. C ofrece cuatro opciones. Usa el mando para desplazarte y arrastra para mirar. En **Recorrido**, pulsa el contador y selecciona **Caminar** en una parada interior. Al volver, la visita queda en pausa en el mismo punto. Las salas son aproximadas. La ruta a pie sigue llegando al acceso del edificio.

El [guion](../campus/recorrido-azc.json) y [las salas](../campus/interiores-azc.glb) se empaquetan solo en Azcapotzalco. Android usa Filament e iOS comparte el reproductor de Pages en WKWebView. El campo `interior` de cada toma selecciona el grupo `Interior_<id>` en una escena independiente, en metros locales y sin afectar la escala del campus. Si falta una sala se omiten sus tomas y se recalcula el reloj.

En ambas plataformas prueba la selección directa, la pausa, los saltos entre exteriores e interiores, el regreso desde segundo plano y la rotación. Sal desde una sala con una ruta activa y comprueba que se recuperen la cámara, las luces y el trayecto. Consulta la [guía de revisión](../campus/RECORRIDO_VIRTUAL_AZC.md).

**Comprobación en Windows del 29 de diciembre de 2026.** Pasaron las 57 pruebas de Android en la JVM, siete nuevas de paseo. Se verificaron la firma de la APK de prueba y sus 37 recursos de campus. El guion `18d1f1b4` y el modelo de salas `138f7100` (prefijos SHA-256) dan 31 paradas en 4 min 50 s y 95 tramos transitables. En iOS se comprobó la copia con el script de Xcode y el visor compartido, incluidos los encuadres verticales y horizontales. Quedan la compilación en Xcode, las pruebas en dispositivos y el envío a las tiendas.

El mapa, el plano y la maqueta de las apps de tienda usan las variantes sin marca repetida, incluso al actualizar una instalación con ajustes anteriores. Se conserva un solo texto `copyright @gabrielhuav` junto a la atribución del proveedor. En pantallas estrechas puede ocupar una segunda fila. En los visores web siguen las marcas habituales. La [revisión por unidad](../docs/revision-2500/README.md) documenta los cambios del campus y las pruebas.

Con la instalación de prueba abierta en el emulador, el fondo inicial OpenStreetMap y `adb` en la ruta de ejecución, usa `python herramientas/verificar-creditos.py emulator-5554`. Cambia el número si corresponde. Se comprueban las tres vistas y se restaura la inicial. En iOS, verifica la primera apertura, la actualización desde la 0.6.2 y la disposición del pie con texto grande en iPhone y iPad.

## Android

Abre esta carpeta en Android Studio y sincroniza Gradle. Usa el JDK incluido con Android Studio y el SDK de Android 37. El mínimo es API 24. Ejecuta en esta carpeta lo siguiente. En Windows reemplaza `./gradlew` por `gradlew.bat`.

```sh
./gradlew :shared:testAndroidHostTest :androidApp:assembleDebug -PsalonesPrueba=true
python3 ../verificar-apk-uam.py kmp androidApp/build/outputs/apk/debug/androidApp-debug.apk
```

El APK **Salones UAM Prueba** usa `ovh.gabrielhuav.salones.prueba`. Se instala junto a la versión de producción con Android Studio o con `adb install -r androidApp/build/outputs/apk/debug/androidApp-debug.apk`. Para probar la posición en el emulador selecciona **Extended controls → Location** y cambia de sede desde **Tema**. La app usa Compose, Filament y el proveedor de ubicación de Android.

[Comprobar el visor 3D en un emulador Android](PRUEBA_3D_ANDROID.md) · [Prueba automática de cambio de densidad](herramientas/probar-visor-3d.py)

Para preparar Google Play en Windows, consulta la [guía de compilación y firma](../docs/publicacion/0.6.2/ANDROID.md#recuperar-el-código-en-windows). El APK de prueba se distribuye por separado. Comprueba el certificado del AAB de producción frente a Play Console antes de subirlo. En esta versión, pulsa **Ubicarme** para autorizar la ubicación. Puedes consultar el aviso en **Ajustes → Política de privacidad**.

## iPhone y iPad

En Apple Silicon usa Xcode 26 o posterior y un simulador ARM64 con iOS 16 o posterior. Xcode compila el framework Kotlin y ejecuta [la copia de recursos](iosApp/copiar-recursos.sh). Abre `iosApp/iosApp.xcodeproj` y selecciona el esquema `iosApp`. También puedes compilar sin firma en la terminal.

```sh
xcodebuild -project iosApp/iosApp.xcodeproj -scheme iosApp -configuration Release \
  -destination 'generic/platform=iOS Simulator' ARCHS=arm64 CODE_SIGNING_ALLOWED=NO build
```

Para probar un iPhone conectado, confirma el destino físico y revisa **Signing & Capabilities**. Conserva el identificador `ovh.gabrielhuav.salones`. Consulta al titular si se necesita cambiar el equipo o el identificador. Un dispositivo físico con la versión de la tienda usa el mismo identificador, así que la instalación local puede sustituir esa copia.

- **Mapa** usa MapKit con vista estándar, satélite o híbrida. **2D** y **3D** leen el plano y la maqueta detallada del paquete. **UAM** vuelve al encuadre y **Ubicarme** solicita una lectura de Core Location.
- **Ajustes → Privacidad** muestra el [aviso de iOS](../docs/privacidad-ios.html) incluso sin conexión. La app incorpora su manifiesto de privacidad.
- **Reconocer edificio** usa [Apple Vision con el corpus del curso](iosApp/reconocimiento/README.md) en Azcapotzalco. Solo propone T si supera el umbral. Al confirmar abre **Ruta** con el destino elegido. Para comprobar la cámara usa el teléfono directamente y detén la visualización en Device Hub si los fotogramas quedan negros.
- **Tema → Noche** enciende la iluminación. **Clima** permite usar la estimación de Open-Meteo para la unidad o seleccionar **Seco** o **Lluvia**. La simulación de Metrobús L6 en Azcapotzalco inicia con 30 segundos entre pasos. En Ajustes se controlan el tránsito, los peatones y los accesos. [Alcance del entorno](../docs/ENTORNO_UAM_WEB.md)

## Comprobar la navegación

En **Tema → unidad → Ir** elige la sede. Abre **Ruta**, selecciona dos lugares y pulsa **Trazar**. Al trazar se encuadra el recorrido. Puedes mover o acercar la vista después. **UAM** devuelve el encuadre general. El recorrido permanece al alternar mapa, plano y modelo. El cambio de sede lo borra. Prueba Puerta 2 → Edificio T en Azcapotzalco y al menos un ejemplo del [informe de rutas](../docs/AUDITORIA_RUTAS.md) por unidad.

- `shared/src/commonMain` contiene la red, la búsqueda de caminos y la proyección del recorrido. El cálculo local parte de un origen manual o de la ubicación. Desde fuera elige un acceso peatonal habilitado y traza el tramo interior. Los destinos de pisos superiores comparten el nodo de llegada de su edificio.
- `shared/src/androidHostTest` carga las cinco redes reales y prueba los destinos, el inicio exterior y los puntos del modelo. La interfaz de Android y la de SwiftUI indican que las redes nuevas requieren verificación en campo.
- Gradle y el [manifiesto de iOS y Pages](iosApp/recursos-campus.tsv) toman `rutas.json`, georreferencia, entorno, planos y GLB de cada directorio `campus*`. Conserva estas fuentes y ejecuta `node sitio-web/verificar.mjs` desde la raíz para comprobar la paridad.

Para una sesión larga en Mac usa `./herramientas/mantener-mac-activa.sh 300` en otra terminal. La pantalla puede apagarse. El bloqueo del reposo por inactividad termina al vencer el plazo o con Ctrl+C.

El proyecto docente parte de [HolaMundoKMP](https://github.com/gabrielhuav/HolaMundoKMP) y [Kotlin-Maps-Example](https://github.com/gabrielhuav/Kotlin-Maps-Example).
