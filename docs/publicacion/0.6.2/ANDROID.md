# Preparar Salones UAM para Google Play desde Windows

**Pendiente de envío.** La [ficha en México](https://play.google.com/store/apps/details?id=ovh.gabrielhuav.salones&hl=es_MX&gl=MX) mostraba la 0.6.1 (12) el 27 de diciembre de 2026. Conservaba dos imágenes de ESCOM y una descripción anterior a la separación de Salones IPN. [Comparar las fichas públicas](../../tiendas/README.md)

## Capturas de Android en desarrollo

Estas imágenes son de **Salones UAM Prueba** (`ovh.gabrielhuav.salones.prueba`), con el código de [`d95ce96`](https://github.com/gabrielhuav/navegacion-uam-equipo-00/tree/d95ce96371bd898402ab60e2e7363173ad88fea4). Se tomaron en un Pixel 9 emulado con Android API 36, en español y con ubicación simulada. La marca se desactivó desde Ajustes. Comprueba que la interfaz y las rutas coincidan con el paquete de publicación antes de sustituir las imágenes en Play Console.

<p align="center">
  <a href="android-prueba/01-Azcapotzalco-Campus-3D.png"><img src="android-prueba/01-Azcapotzalco-Campus-3D.png" width="190" alt="Azcapotzalco Campus 3D en Android"></a>
  <a href="android-prueba/02-Azcapotzalco-Edificio-T-2D.png"><img src="android-prueba/02-Azcapotzalco-Edificio-T-2D.png" width="190" alt="Azcapotzalco Edificio T 2D en Android"></a>
  <a href="android-prueba/03-Azcapotzalco-Edificio-T-3D.png"><img src="android-prueba/03-Azcapotzalco-Edificio-T-3D.png" width="190" alt="Azcapotzalco Edificio T 3D en Android"></a>
  <a href="android-prueba/04-Xochimilco-Biblioteca-2D.png"><img src="android-prueba/04-Xochimilco-Biblioteca-2D.png" width="190" alt="Xochimilco Biblioteca 2D en Android"></a>
</p>

<p align="center">
  <a href="android-prueba/05-Xochimilco-Biblioteca-3D.png"><img src="android-prueba/05-Xochimilco-Biblioteca-3D.png" width="190" alt="Xochimilco Biblioteca 3D en Android"></a>
  <a href="android-prueba/06-Cuajimalpa-Torre-III-3D.png"><img src="android-prueba/06-Cuajimalpa-Torre-III-3D.png" width="190" alt="Cuajimalpa Torre III 3D en Android"></a>
  <a href="android-prueba/07-Iztapalapa-Cafeteria-3D.png"><img src="android-prueba/07-Iztapalapa-Cafeteria-3D.png" width="190" alt="Iztapalapa Cafetería 3D en Android"></a>
  <a href="android-prueba/08-Lerma-B2-3D.png"><img src="android-prueba/08-Lerma-B2-3D.png" width="190" alt="Lerma B2 3D en Android"></a>
</p>

Los ocho PNG de 1080 × 1920 cumplen el [formato de 24 bits sin alfa de Google Play](https://support.google.com/googleplay/android-developer/answer/9866151?hl=es-419). El canal alfa de las capturas del emulador era totalmente opaco. Se comprobó que todos los píxeles conservan sus valores RGB después de exportarlos.

[PNG para teléfono](android-prueba/) · [Orden, dimensiones y SHA-256](android-prueba/capturas-es-MX.csv)

### Corrección del plano de Iztapalapa

En la [captura anterior](iztapalapa-revision-2d.png) el origen se veía fuera del predio. En [`a3a1f3b`](https://github.com/gabrielhuav/navegacion-uam-equipo-00/commit/a3a1f3b643ac3663f462d48d0a3680c5329676c5) el plano de Android respeta la inclinación de los dos ejes y se muestran los andadores de la red en Android, iOS y Pages. **Caseta 4 → M · Cafetería** da 181 m y 3 minutos en las tres plataformas. La [comparación con capturas](../../iztapalapa-2d/README.md) incluye los pasos para repetir la prueba. Falta comprobar el recorrido en sitio.

### Rutas comparadas en el emulador

| Unidad | Recorrido manual | Android | iOS |
| --- | --- | ---: | ---: |
| Azcapotzalco | Puerta 2 → Edificio T | 921 m | 921 m |
| Cuajimalpa | Vasco de Quiroga → Torre III | 172 m | 172 m |
| Iztapalapa | Caseta 4 → M · Cafetería | 181 m | 181 m |
| Lerma | Las Garzas → B2 | 204 m | 204 m |
| Xochimilco | Calzada de las Bombas → J · Biblioteca | 349 m | 349 m |

Se verificaron las cinco rutas en 2D y 3D en el emulador. Las distancias corresponden al grafo que comparten las apps. En Lerma se eligió el origen manualmente desde fuera de la unidad. La [prueba de iOS](PUBLICACION.md#comprobaciones-del-27-de-diciembre-de-2026) se hizo con un iPhone 15.

## Textos propuestos para la ficha

**Descripción breve**

Mapas 2D, modelos 3D y rutas a pie en las cinco unidades de la UAM.

**Descripción completa**

Explora Azcapotzalco, Cuajimalpa, Iztapalapa, Lerma y Xochimilco. Busca el edificio de tu próxima clase, elige un punto de partida y consulta cuánto caminarás. Puedes seguir el recorrido en el plano 2D y pasar al modelo 3D para reconocer el entorno.

Los planos y las maquetas se incluyen en la app. Puedes usar tu ubicación o elegir un origen manual. Al abrir el mapa en línea, el proveedor recibe la dirección IP y la zona consultada.

Las rutas son orientativas. Los recorridos de Cuajimalpa, Iztapalapa, Lerma y Xochimilco aún requieren verificación en campo. Respeta las señales y los accesos habilitados.

Salones UAM es un proyecto independiente de la Universidad Autónoma Metropolitana. No es una aplicación oficial de la Universidad.

**Novedades para la 0.6.2**

Ahora puedes trazar rutas a pie en las cinco unidades, consultar distancia y tiempo estimado y cambiar entre el plano 2D y la maqueta 3D. Los recorridos de Cuajimalpa, Iztapalapa, Lerma y Xochimilco son aproximados.

## Recuperar el código en Windows

La rama del [PR #24](https://github.com/gabrielhuav/navegacion-uam-equipo-00/pull/24) contiene esta documentación y las correcciones de Iztapalapa y del visor 3D de Android KMP. Para compilar la actualización de Android usa la rama de desarrollo `fix/ios-campus-0.6.1-15`. El nombre es histórico. Incluye [Kotlin Multiplatform y las dos apps](https://github.com/gabrielhuav/navegacion-uam-equipo-00/blob/b30699df1494a43818ae2cedc5a28360fc390d9a/app-kmp/README.md).

Desde una carpeta de trabajo en PowerShell, para obtener una copia nueva y partir del código comprobado, ejecuta lo siguiente.

```powershell
git clone --branch fix/ios-campus-0.6.1-15 https://github.com/gabrielhuav/navegacion-uam-equipo-00.git salones-uam-android
Set-Location salones-uam-android
git switch -c trabajo/android-0.6.2 b30699df1494a43818ae2cedc5a28360fc390d9a
git status --short --branch
Set-Location app-kmp
```

Abre `app-kmp` en Android Studio. Usa el JDK incluido o JDK 21 e instala Android SDK 37. Sincroniza Gradle y, desde ese mismo directorio, ejecuta las pruebas.

```powershell
.\gradlew.bat :shared:testAndroidHostTest :androidApp:assembleDebug -PsalonesPrueba=true
py -3 ..\verificar-apk-uam.py kmp androidApp\build\outputs\apk\debug\androidApp-debug.apk
```

En macOS, con [`b30699d`](https://github.com/gabrielhuav/navegacion-uam-equipo-00/commit/b30699df1494a43818ae2cedc5a28360fc390d9a), pasaron las 39 pruebas y se comprobaron los 35 recursos de campus del APK de prueba. Los 35 archivos del módulo base del AAB sin firma coinciden byte por byte con los del APK. Quedan por validar la compilación en Windows y la firma de subida.

### Verificación del visor 3D

Con [`b30699d`](https://github.com/gabrielhuav/navegacion-uam-equipo-00/commit/b30699df1494a43818ae2cedc5a28360fc390d9a) se probaron las cinco maquetas en el mismo proceso, incluidos diez cambios de densidad y la vuelta de 3D a 2D y a 3D. Se puede [repetir el caso en un emulador de Android Studio](../../../app-kmp/PRUEBA_3D_ANDROID.md). Antes de publicar, prueba en un teléfono Android el cambio de unidad, la reanudación y una ruta en 2D y 3D. El emulador puede tardar más de diez segundos en mostrar la maqueta.

## Antes de generar el AAB de publicación

Revisa el icono del lanzador. Android Lint detectó que el manifiesto de la app no declara `android:icon`. Comprueba cómo se identifica la instalación en el teléfono, independientemente de la imagen de la ficha de Google Play.

1. En `androidApp/build.gradle.kts` cambia `versionName` de `0.6.1` a `0.6.2` y elige un `versionCode` mayor que el último usado en Play Console. El proyecto conserva el 12. Usa 13 solo si sigue disponible y es el siguiente. Conserva `ovh.gabrielhuav.salones`. [Versionado de Android](https://developer.android.com/studio/publish/versioning)
2. Recupera en Windows la **llave de subida** y configura localmente `app-kmp/keystore.properties` con `storeFile`, `storePassword`, `keyAlias` y `keyPassword`. Usa una ruta absoluta con barras `/` para el almacén. Estos archivos privados quedan fuera de Git. Contrasta el certificado con la [huella de la entrega anterior](../0.6.1/PUBLICACION.md#android) y Play Console. [Firma de aplicaciones](https://developer.android.com/studio/publish/app-signing)
3. Desde `app-kmp` genera y revisa el paquete firmado. Si falta `keystore.properties`, Gradle puede producir un archivo sin firma. Comprueba el certificado antes de subirlo.

```powershell
.\gradlew.bat :androidApp:bundleRelease
$aab = "androidApp\build\outputs\bundle\release\androidApp-release.aab"
jarsigner -verify $aab
keytool -printcert -jarfile $aab
```

En Play Console revisa el idioma de la ficha, la descripción, las capturas y las novedades. Registra el código de versión definitivo, el commit y la fecha del envío cuando se realice.
