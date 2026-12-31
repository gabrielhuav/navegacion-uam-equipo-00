# Android · recreación del visor 3D

## Qué fallaba

El 27 de diciembre de 2026 se reprodujo el cierre en el APK de desarrollo de `a3a1f3b`. Con Iztapalapa en 3D, pasar el emulador de 300 a 420 dpi recreaba la actividad. El proceso terminó en tres de tres intentos, también con la maqueta ya cargada. El registro mostraba `Calling method on destroyed Engine` al crear el nuevo `ModelViewer`.

En Filament 1.77.1, al separar la `TextureView`, el visor libera su motor. La app guardaba ese mismo motor para toda la sesión. Ahora cada visor crea el suyo. La iluminación, la cámara y el dibujo usan el motor de esa vista. Compose cancela la espera de cuadros al ocultarla o descartarla. Antes de dibujar o atender un gesto, la app comprueba que el motor siga activo.

Cambiar entre 2D y 3D en una misma unidad conserva el visor. Al cambiar de unidad se libera la maqueta anterior. Al volver a ella se carga de nuevo. Esto evita retener los cinco motores a la vez.

## Cómo repetir la prueba

Usa un emulador de Android Studio con aceleración gráfica y `adb` en el PATH. Ejecuta desde `app-kmp` en PowerShell. Sustituye `emulator-5554` por el identificador que muestre `adb devices`.

```powershell
.\gradlew.bat :shared:testAndroidHostTest :androidApp:assembleDebug -PsalonesPrueba=true
adb devices
adb -s emulator-5554 install -r androidApp\build\outputs\apk\debug\androidApp-debug.apk
```

1. Abre **Salones UAM Prueba** y elige **Tema → Iztapalapa → Ir → 3D**. Espera a que se vean edificios y árboles.
2. Ejecuta `py -3 herramientas/probar-visor-3d.py emulator-5554`. En macOS o Linux usa `python3`. La prueba requiere el paquete `ovh.gabrielhuav.salones.prueba` y un emulador. Cambia temporalmente la densidad a 300 y 420 dpi, pasa por 2D, vuelve al 3D y restaura el ajuste de densidad anterior incluso si el proceso falla.
3. La prueba comprueba los controles de cada vista y que se conserve el mismo proceso. Comprueba visualmente que el modelo se dibuje después de la carga. Repite con las demás unidades. Cambia de unidad directamente en 3D y vuelve a la primera para detectar fallos al liberar o volver a abrir la escena.

Para diagnosticar un cierre consulta `adb -s emulator-5554 logcat -b crash -d`. No hace falta borrar los registros ni los datos de la app.

## Resultado del 27 de diciembre de 2026

Se usaron dos emuladores Pixel 9, API 36, 1080 × 1920, con aceleración gráfica. En cada APK se inició el recorrido en Iztapalapa y se visitaron Lerma, Xochimilco, Azcapotzalco y Cuajimalpa, antes de volver a Iztapalapa. En cada emulador se mantuvo el mismo proceso.

| Prueba de Android KMP | Rama de desarrollo | PR #24 |
| --- | --- | --- |
| Modelos abiertos en 3D sin reiniciar | 5 de 5 | 5 de 5 |
| Recreación con 300 → 420 → 300 dpi y vuelta de 3D a 2D y a 3D | Las cinco unidades | Iztapalapa |
| Pruebas en la JVM | 39 aprobadas | 37 aprobadas |
| Recursos del APK idénticos a los archivos del repositorio | 35 | 27 |

En el emulador se vio un fondo liso durante la carga de algunas maquetas, en ocasiones durante más de diez segundos. Se examinaron las capturas después de que aparecieran las texturas. Falta medir la carga en un teléfono Android físico. La rama de desarrollo `fix/ios-campus-0.6.1-15` contiene la versión con las cinco redes para preparar Google Play. El PR conserva maquetas anteriores y dos redes.

## Windows · corrección de los bloqueos al cambiar de densidad

En el AVD API 36, acelerar la lectura del archivo y agrupar instancias no resolvió por sí solo las pausas en `Renderer.nRender` y `Fence.nWait`. Al cambiar de densidad la interfaz dejó de responder más de cinco segundos en Azcapotzalco y Xochimilco. En el código Android de la 0.6.2 el hilo `SalonesUAM-3D` posee los recursos de Filament. Cada superficie tiene su propio motor. La cola destruye el motor y después suelta la textura. La interfaz interpreta los gestos y comparte el controlador de cámara mediante secciones breves. Se conservan las mallas detalladas y la transformación de la caja del GLB.

En la prueba de Windows se usó el emulador de Android Studio con GPU del anfitrión, 1080 × 1920 y 360 dpi. En la compilación de depuración con la cola de dibujo se ejecutó `herramientas/probar-visor-3d.py` en las cinco unidades en el mismo proceso. Las cinco ejecuciones terminaron con código 0, con controles y densidad restaurados, sin otro ANR registrado para ese proceso. La versión posterior también limpia el fondo de la superficie con el color del tema y cambia el indicador de cámara.

| Unidad | PSS inicial en KiB | PSS tras recrear en KiB | Verificación visual tras restaurar |
| --- | ---: | ---: | --- |
| Azcapotzalco | 286 480 | 334 931 | Maqueta visible |
| Xochimilco | 325 803 | 339 954 | Maqueta visible |
| Cuajimalpa | 261 834 | 241 366 | Maqueta visible |
| Iztapalapa | 264 750 | 285 110 | Maqueta visible |
| Lerma · primer intento | 239 618 | Sin lectura | La captura del emulador agotó 45 s |
| Lerma · repetición | 208 939 | 230 204 | Maqueta visible con el mismo proceso tras restaurar |

La PSS incluye las páginas de memoria compartida en proporción a su uso. Son observaciones puntuales de `dumpsys meminfo`, no un máximo ni una demostración de ausencia de fugas. En el emulador se observaron esperas de hasta unos 41 s para ver la maqueta. La captura de Lerma siguió bloqueada incluso después de detener la app. Se inició otra sesión temporal del AVD para comprobar el paquete firmado. En ese entorno se repitió también la regresión de Lerma en depuración. El proceso 16903 se conservó al cambiar a 300 y 420 dpi, y la maqueta volvió a verse a 360 dpi.

Una ubicación simulada en Azcapotzalco activó el estado de campus correcto. CameraX procesó una escena del emulador y rechazó la sugerencia T con similitud 0.25, por debajo de 0.74. En la prueba positiva se simuló el reconocimiento del Edificio T en depuración y se comprobó que aparece el indicador propio de edificio. La precisión de la cámara, la brújula y el GPS con una fachada real requieren prueba física.

La versión de producción 13 conservó el mismo proceso durante la visita a los cinco campus, tanto en el mapa como al alternar entre las vistas 2D y 3D. Se comprobó el desplazamiento, el zoom con dos dedos, el cambio de ángulo, la iluminación nocturna y el regreso de segundo plano con la ruta activa en las cinco unidades. La 14 cambia la atribución del mapa en línea y mantiene el mismo código de Filament. [Entrega de Android](../docs/publicacion/0.6.2/ANDROID.md)
