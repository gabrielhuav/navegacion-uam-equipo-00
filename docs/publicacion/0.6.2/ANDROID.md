# Salones UAM para Google Play · 0.6.2 (14)

**Se confirmó el envío a producción de Salones UAM 0.6.2 (14) para México el 27 de diciembre de 2026.** Play Console agrupó el lanzamiento completo y siete cambios de la ficha en «Cambios en la etapa de revisión». Al confirmar el envío comenzó la verificación automática previa. La publicación es automática tras la aprobación. La aplicación sigue siendo gratuita. El envío por sí solo no acredita la aprobación ni la disponibilidad pública.

La versión pública comprobada en [Google Play México](https://play.google.com/store/apps/details?id=ovh.gabrielhuav.salones&hl=es_MX&gl=MX) era 0.6.1 (12) el 27 de diciembre de 2026. La ficha antigua tenía dos imágenes de otra institución. [Historial de ambas tiendas](../../tiendas/README.md)

El paquete firmado se generó en la [rama completa de desarrollo](https://github.com/gabrielhuav/navegacion-uam-equipo-00/tree/d468011174b5447479444cf8be4e9b8b74032cce). Este PR conserva su propia versión de los mapas y las redes. Para reproducir las pruebas de la entrega, usa el código de la compilación 14.

## Capturas de producción

Las imágenes del APK de producción corresponden al paquete `ovh.gabrielhuav.salones` y a la [fuente de Android](https://github.com/gabrielhuav/navegacion-uam-equipo-00/commit/d468011174b5447479444cf8be4e9b8b74032cce). Se usó el emulador API 36 en Windows con tres configuraciones de tamaño y densidad. Se eligió el origen manualmente y se desactivó la marca desde Ajustes. Se conservaron los píxeles RGB originales al exportar en PNG de 24 bits sin alfa. Cada carpeta incluye un inventario con orden, dimensiones, peso y SHA-256.

<p align="center">
  <a href="google-play/telefono/01-Azcapotzalco-CICTE-3D.png"><img src="google-play/telefono/01-Azcapotzalco-CICTE-3D.png" width="190" alt="Ruta del Edificio G al CICTE en Azcapotzalco"></a>
  <a href="google-play/telefono/02-Azcapotzalco-CICTE-2D.png"><img src="google-play/telefono/02-Azcapotzalco-CICTE-2D.png" width="190" alt="Los 430 metros del recorrido en el plano de Azcapotzalco"></a>
  <a href="google-play/telefono/03-Cuajimalpa-Torre-III-3D.png"><img src="google-play/telefono/03-Cuajimalpa-Torre-III-3D.png" width="190" alt="Recorrido de Vasco de Quiroga a Torre III en Cuajimalpa"></a>
  <a href="google-play/telefono/04-Iztapalapa-Cafeteria-2D.png"><img src="google-play/telefono/04-Iztapalapa-Cafeteria-2D.png" width="190" alt="Plano de Caseta 4 a la cafetería de Iztapalapa"></a>
</p>

<p align="center">
  <a href="google-play/telefono/05-Iztapalapa-Cafeteria-3D.png"><img src="google-play/telefono/05-Iztapalapa-Cafeteria-3D.png" width="190" alt="Ruta a la cafetería entre los árboles de Iztapalapa"></a>
  <a href="google-play/telefono/06-Lerma-B2-3D.png"><img src="google-play/telefono/06-Lerma-B2-3D.png" width="190" alt="Ruta a B2 desde Las Garzas en Lerma"></a>
  <a href="google-play/telefono/07-Xochimilco-Cafeteria-3D.png"><img src="google-play/telefono/07-Xochimilco-Cafeteria-3D.png" width="190" alt="De Calzada del Hueso a la cafetería de Xochimilco"></a>
  <a href="google-play/telefono/08-Azcapotzalco-maqueta-3D.png"><img src="google-play/telefono/08-Azcapotzalco-maqueta-3D.png" width="190" alt="Maqueta de Azcapotzalco en perspectiva"></a>
</p>

[Teléfono](google-play/telefono/) · [Tablet de 7″](google-play/tablet-7/) · [Tablet de 10″](google-play/tablet-10/) · [Icono de 512 × 512](google-play/icono.png) · [Destacado de 1024 × 500](google-play/destacado.png) · [Fuente vectorial](google-play/destacado.svg)

## Textos enviados a Google Play

La [ficha en español de Latinoamérica](google-play/ficha-es-MX.json) incluye la descripción breve, la completa y las novedades. El código de idioma de la ficha predeterminada es `es-419`. La consulta pública de referencia usa México.

**Mapas 2D, modelos 3D y rutas a pie en las cinco unidades de la UAM.**

¿Cómo llegas del acceso a tu salón? Elige Azcapotzalco, Cuajimalpa, Iztapalapa, Lerma o Xochimilco. Busca tu destino, marca un punto de partida y consulta la distancia y el tiempo estimado a pie.

Sigue el recorrido en el plano 2D o cambia a la maqueta 3D para reconocer edificios, andadores y áreas verdes. Acerca, gira e inclina la vista. Los planos y modelos se incluyen en la app.

Puedes elegir el origen manualmente o usar tu ubicación. En Azcapotzalco también puedes probar el reconocimiento de edificios con la cámara. Las imágenes se procesan en el dispositivo. Ambas funciones son opcionales.

El mapa en línea y el clima en tiempo real requieren conexión. Los proveedores reciben la dirección IP y la zona consultada.

Las rutas son orientativas. Los recorridos de Cuajimalpa, Iztapalapa, Lerma y Xochimilco aún requieren verificación en campo. Respeta la señalización, los horarios y los accesos habilitados.

Salones UAM es un proyecto independiente. No es una aplicación oficial de la Universidad Autónoma Metropolitana.

**Novedades de la versión 0.6.2**

Ahora puedes trazar rutas a pie en las cinco unidades, consultar la distancia y el tiempo estimado y cambiar entre el plano 2D y la maqueta 3D. Corregimos la alineación del plano de Iztapalapa y mejoramos la carga del visor 3D. Los recorridos son orientativos.

## Recorridos de referencia

| Unidad | Origen y destino | Distancia | A pie |
| --- | --- | ---: | ---: |
| Azcapotzalco | Edificio G → A · CICTE | 430 m | 6 min |
| Cuajimalpa | Vasco de Quiroga → Torre III | 172 m | 3 min |
| Iztapalapa | Caseta 4 → M · Cafetería | 181 m | 3 min |
| Lerma | Las Garzas → B2 | 204 m | 3 min |
| Xochimilco | Calzada del Hueso → C · Cafetería | 778 m | 11 min |

La prueba de host utiliza las redes KMP originales. Los recorridos coinciden con las referencias del iPhone. La [corrección de los dos ejes en Iztapalapa](../../iztapalapa-2d/README.md) se mantiene. Las distancias se calculan sobre los andadores modelados. Las entradas, condiciones de acceso y barreras deben verificarse en sitio.

## Recuperar el código en Windows

Usa el clon principal. Comprueba los cambios locales antes de cambiar de rama. La [rama de desarrollo completa](https://github.com/gabrielhuav/navegacion-uam-equipo-00/tree/fix/ios-campus-0.6.1-15) es la fuente de la actualización. El PR #24 conserva sus mapas anteriores y solo dos redes. Nunca generes el AAB de las cinco unidades desde ese PR.

```powershell
git status --short --branch
git fetch origin
git switch fix/ios-campus-0.6.1-15
git pull --ff-only origin fix/ios-campus-0.6.1-15
Set-Location app-kmp
.\gradlew.bat :shared:testAndroidHostTest :androidApp:assembleDebug -PsalonesPrueba=true
.\gradlew.bat :androidApp:lintRelease :androidApp:assembleRelease :androidApp:bundleRelease
$aab = "androidApp\build\outputs\bundle\release\androidApp-release.aab"
jarsigner -verify $aab
keytool -printcert -jarfile $aab
Get-FileHash -Algorithm SHA256 $aab
Set-Location ..
py -3.12 verificar-apk-uam.py kmp app-kmp\androidApp\build\outputs\apk\release\androidApp-release.apk
py -3.12 docs\tiendas\verificar.py
```

### Verificación del visor 3D

El motor se crea y destruye por textura en una cola de trabajo de Android. Al cambiar de unidad o recrear la actividad, la espera de la GPU no ocupa el hilo de la interfaz. La prueba de [recreación con cambios de densidad](https://github.com/gabrielhuav/navegacion-uam-equipo-00/blob/fix/ios-campus-0.6.1-15/app-kmp/PRUEBA_3D_ANDROID.md) debe complementarse con una comprobación de que la maqueta termina de dibujarse.

El APK 13 se probó en los cinco campus con mapa, plano, maqueta, zoom y desplazamiento en 2D y 3D, cambio de inclinación, alumbrado nocturno y regreso de segundo plano. Se comprobó el cambio de imágenes y se conservó el mismo proceso con la ruta activa en cada regreso. El proceso usó entre 149 856 y 247 898 KiB de memoria proporcional al volver, según la sede. La compilación 14 añadió los créditos ampliados en el mapa en línea. Sobre la versión 13 se instaló la 14 con la misma firma. Se volvieron a comprobar los cinco recorridos en 2D y 3D y se obtuvieron las capturas de esta ficha.

La prueba del lanzador mostró el icono de Salones UAM completo en la cuadrícula de Android. El selector de fondos comenzó en **OpenStreetMap**. Se comprobó el panel de créditos por separado para los cinco servicios Esri y se restauró el fondo inicial. La prueba de ubicación permitió cancelar sin otorgar permisos y ubicar el dispositivo simulado en Azcapotzalco al concederlos. La cámara descartó una coincidencia bajo el umbral y volvió al mapa. La confirmación de Edificio T solo se simuló en depuración.

Los controles locales incluyen 41 pruebas de host al compilar y 42 al añadir la comprobación del fondo predeterminado, 20 pruebas numéricas del reconocimiento, 19 geométricas y 16 verificaciones Node de mapas, entorno y sitio. No se detectó un teléfono físico por ADB. Las pruebas de GPS y cámara fueron simuladas. La respuesta a una fachada real, el rendimiento en equipos físicos y las condiciones de los andadores quedan por medir.

## Firma y controles del paquete

El último código en Play era 12. Se canceló el lanzamiento 13 sin enviarlo a revisión para completar los créditos de los cinco fondos Esri. La consola conservó el artefacto. Se utilizó el siguiente código, **14**, para el paquete actualizado. El AAB conserva el paquete, la llave de subida y las API 24 mínima, 36 objetivo y 37 de compilación. El icono adaptativo incluye una capa monocromática. También hay iconos tradicionales y redondos para cinco densidades. Android Lint terminó con cero errores y la advertencia `OldTargetApi`. La [política de Google Play](https://support.google.com/googleplay/android-developer/answer/11926878?hl=es-419) admite el objetivo de esta entrega.

- AAB firmado de 76 516 822 bytes, SHA-256 `2f264f42842e47dfe97ee0410008c7ef5a9aa0f51aaeda4daf845975d6b787bb`.
- APK de producción, SHA-256 `ab072e1d3207b5d7fdd1d26d12531b67c736b57115097f7067ba6a50d0e1dd70`.
- La huella SHA-256 de subida coincide con la [entrega anterior](../0.6.1/PUBLICACION.md#android) y con Play Console. Mantén el almacén y las propiedades de firma fuera de Git.
- Los 35 recursos del campus y los cinco archivos de reconocimiento coinciden entre fuentes, APK y AAB. No se empaquetaron ilustraciones de UAMito. Las 28 bibliotecas nativas pasaron la comprobación de 16 KiB. `bundletool validate` comprobó el AAB.
- [Revisión de privacidad y recursos](REVISION_ANDROID.md) · [Aviso público de Android](https://gabrielhuav.github.io/navegacion-uam-equipo-00/privacidad.html). La distribución de producción se conserva solo en México con publicación administrada desactivada.

## Capturas de Android en desarrollo

Las [ocho capturas de prueba](android-prueba/) corresponden al paquete `ovh.gabrielhuav.salones.prueba` en [d95ce96](https://github.com/gabrielhuav/navegacion-uam-equipo-00/tree/d95ce96371bd898402ab60e2e7363173ad88fea4). Se conservan como referencia histórica, junto con la [revisión anterior de Iztapalapa](iztapalapa-revision-2d.png) y la [guía original del PR](https://github.com/gabrielhuav/navegacion-uam-equipo-00/blob/1baa251ed1532a9c1ab1643d62a7861ccca0050e/docs/publicacion/0.6.2/ANDROID.md).
