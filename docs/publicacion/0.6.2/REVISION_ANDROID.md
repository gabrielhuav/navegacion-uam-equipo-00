# Android 0.6.2 · privacidad y derechos de los recursos

Revisión del 27 de diciembre de 2026 para `ovh.gabrielhuav.salones`, basada en [el desarrollo completo de Android](https://github.com/gabrielhuav/navegacion-uam-equipo-00/tree/d468011174b5447479444cf8be4e9b8b74032cce/app-kmp) y los cambios de privacidad de la 0.6.2. Este documento distingue lo que se puede comprobar en el código de las respuestas que deben contrastarse en Play Console y con los titulares de los recursos.

## Permisos y seguridad de datos

| Función | Qué ocurre en Android | Qué revisar en la entrega |
| --- | --- | --- |
| Mapa en línea | Solicita las imágenes visibles por HTTPS desde el arranque, aunque se niegue la ubicación. El proveedor recibe la IP y las zonas consultadas. El área y el nivel de zoom pueden reflejar interacciones con el mapa. | Revisar ubicación aproximada y precisa, interacciones y finalidades por proveedor. El mapa centrado en el usuario puede revelar un área inferior a 3 km². |
| Ubicación | `ACCESS_COARSE_LOCATION` y `ACCESS_FINE_LOCATION` son opcionales. «Ubicarme» explica el uso antes de solicitar acceso. Con permiso y aceptación se consulta también al abrir la app. Puede usarse la última posición conocida. | Ensayar «Ahora no», denegación, ubicación aproximada y precisa, retiro del permiso, ausencia de lectura y una ruta de origen manual. No se solicita `ACCESS_BACKGROUND_LOCATION`. |
| Clima | «Tiempo real» consulta Open-Meteo con la IP de la conexión y las coordenadas públicas del centro del campus, independientemente del GPS. También puede hacerlo en 2D y 3D. | «Seco» y «Lluvia» detienen las consultas. La [API gratuita](https://open-meteo.com/en/terms) contempla registros técnicos durante 90 días. No extender ese plazo a otros servicios. |
| Cámara | «Reconocer edificio» pide `CAMERA` en Azcapotzalco. CameraX y LiteRT procesan los cuadros localmente. Puede usar la orientación y una lectura de ubicación autorizada. | Verificar la denegación y el equipo sin cámara trasera. La elección manual de destino debe seguir disponible. En el código no hay subida ni archivo de los fotogramas. |
| Preferencias | Android guarda opciones de la app y del reconocimiento. `allowBackup` está activo. | Las [copias de seguridad de Android](https://developer.android.com/identity/data/autobackup) pueden incluir preferencias. Borrar datos locales no elimina los registros de terceros. |

Comprobar el [manifiesto](../../../app-kmp/androidApp/src/main/AndroidManifest.xml) **fusionado de producción**, incluidos los permisos transitivos y las bibliotecas efectivamente empaquetadas. El [catálogo de dependencias](../../../app-kmp/gradle/libs.versions.toml) contiene Play Services Location 21.3.0, CameraX 1.6.2, LiteRT 1.4.2 y Filament 1.77.1. El objetivo 36 cumple el [nivel de API exigido a las actualizaciones de teléfono](https://support.google.com/googleplay/android-developer/answer/11926878). Revisar la [alineación de 16 KB](https://developer.android.com/guide/practices/page-sizes) de las bibliotecas nativas de 64 bits y del paquete final.

El [aviso Android del repositorio](../../privacidad.html) debe coincidir con la [URL pública](https://gabrielhuav.github.io/navegacion-uam-equipo-00/privacidad.html), el enlace de **Ajustes → Política de privacidad** y el campo de Play Console. Comparar el binario y las prácticas de cada proveedor con el [formulario de seguridad de datos](https://support.google.com/googleplay/android-developer/answer/10787469) y las [reglas de datos del usuario](https://support.google.com/googleplay/android-developer/answer/10144311). No dar por hecho que toda comunicación es efímera ni que todo proveedor externo cumple la excepción de prestador de servicios.

La app funciona sin cuenta, publicidad, chat ni compras. La cámara es opcional y la simulación de tránsito y vigilancia forma parte de la maqueta. Contrastar el público objetivo y el [cuestionario IARC](https://support.google.com/googleplay/android-developer/answer/9859655) con las funciones vigentes. La clasificación la asignan las autoridades por territorio.

## Teselas de Android

El [cliente de mapas](../../../app-kmp/shared/src/androidMain/kotlin/ovh/gabrielhuav/salones/Mapa.android.kt) solicita solo las teselas visibles. Se identifica como SalonesUAM e incluye la dirección pública del proyecto. Al abrir el mapa instala una [caché HTTP privada de Android](https://developer.android.com/reference/android/net/http/HttpResponseCache) de 32 MiB para las conexiones del proceso. Android interpreta las cabeceras del servidor y puede revalidar respuestas caducadas con solicitudes condicionales. La [política de teselas de OSM](https://operations.osmfoundation.org/policies/tiles/) prevé un mínimo de siete días para clientes que no interpretan estas cabeceras.

El crédito del mapa permanece visible y enlazado si falla alguna descarga o si se desactiva la marca de la maqueta. Para comprobarlo, abrir «Mapa», pulsar el crédito de OpenStreetMap, cambiar de fondo y volver al inicial. Comprobar que los botones no lo cubren y que se puede abrir el plano 2D sin conexión. Para verificar la caché en el dispositivo, repetir la misma vista tras salir del 3D y revisar los aciertos o solicitudes condicionales en una traza de prueba sin ubicaciones personales.

### Mapa inicial de Android

Al abrir una sesión nueva, [App.kt](../../../app-kmp/shared/src/commonMain/kotlin/ovh/gabrielhuav/salones/App.kt#L116) selecciona el primer [proveedor](../../../app-kmp/shared/src/commonMain/kotlin/ovh/gabrielhuav/salones/Ubicacion.kt#L49), **OpenStreetMap**. El menú permite elegir otro fondo. Al recrear la actividad, Android puede restaurar esa elección. Esri se ofrece únicamente como opción manual. Se comprobó el arranque del APK 14 en el emulador, la selección de los cinco servicios Esri y la vuelta a OpenStreetMap.

El fondo inicial muestra «© OpenStreetMap contributors» enlazado a [licencia y atribución](https://www.openstreetmap.org/copyright). El cliente usa HTTPS, identifica Salones UAM, pide las teselas visibles y respeta las cabeceras de caché HTTP. Mantener la [política del servidor público](https://operations.osmfoundation.org/policies/tiles/) y evitar descargas masivas. Los planos y las maquetas locales permiten navegar sin descargar un mapa completo del servidor.

### Fondos Esri en Android

La persona responsable confirmó que el permiso cubre la integración nativa en México. No se examinó el contrato privado. Para acreditar el alcance, conservar el acuerdo o la autorización del proveedor, titular, aplicación cubierta, servicios, fechas, territorio y usos autorizados. La atribución visible identifica a los proveedores y por sí sola no prueba esa autorización.

El cliente consulta teselas HTTPS directamente. En la compilación 14, **Powered by Esri · Fuentes** abre un panel desplazable con la atribución, los proveedores del fondo seleccionado y enlaces a Esri y al servicio original. Al abrir el panel se consulta el campo `copyrightText` del MapServer, sin enviar coordenadas GPS. Si el servicio falla se usa la [lista integrada en Android](../../../app-kmp/shared/src/androidMain/kotlin/ovh/gabrielhuav/salones/FuentesEsri.kt) obtenida de los metadatos el 27 de diciembre de 2026. Se conserva la atribución completa de la capa incluso al cambiar de escala.

| Fondo | Metadatos oficiales |
| --- | --- |
| Calles | [World Street Map](https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer?f=pjson) |
| Satélite | [World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer?f=pjson) |
| Topográfico | [World Topo Map](https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer?f=pjson) |
| Gris claro | [World Light Gray Base](https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer?f=pjson) |
| Gris oscuro | [World Dark Gray Base](https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer?f=pjson) |

Volver a cotejar los créditos al preparar cada entrega mediante la [guía de atribución de Esri](https://developers.arcgis.com/terms/attribution/). Planificar la migración de los fondos de calles, topográfico y grises antes de la [retirada prevista para diciembre de 2029](https://www.esri.com/arcgis-blog/products/arcgis-living-atlas/announcements/sunsetting-legacy-basemaps). La alternativa de [incrustar un mapa web](https://doc.esri.com/en/arcgis-online/latest/reference/share-maps.html) es una integración distinta.

## Derechos de los recursos

La licencia MIT cubre el código del proyecto. [Google Play exige derechos sobre los recursos de la aplicación y su ficha](https://support.google.com/googleplay/android-developer/answer/9888072). La revisión del repositorio no acredita por sí sola los puntos siguientes.

- **OpenStreetMap y estilos.** Verificar la [atribución ODbL](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines) de los datos derivados y las rutas. Revisar el tráfico y las atribuciones de [OpenStreetMap France](https://www.openstreetmap.fr/usage/) para HOT y CyclOSM, además de las condiciones del servidor clásico de [OpenTopoMap](https://opentopomap.org/about).
- **Geometría e ilustraciones.** Identificar la autorización aplicable al trazado sobre imágenes aéreas y a los datos calculados para la [capa observada del GLB](../../../campus/README.md#capa-observada-dentro-del-glb--16-diciembre-2026). Ver las fuentes de [Cuajimalpa](../../../campus-cuajimalpa/FUENTES.md), [Iztapalapa](../../../campus-iztapalapa/FUENTES.md) y [Lerma](../../../campus-lerma/FUENTES.md). Documentar la procedencia de las obras representadas. El responsable indicó que no dispone de permiso para UAMito. Se retiraron sus cinco variantes del paquete y se conservaron los originales fuera del repositorio. Android dibuja un edificio con formas geométricas y conserva la brújula y los mensajes de giro. La [fuente de iOS 22](https://github.com/gabrielhuav/navegacion-uam-equipo-00/blob/0457051/app-kmp/iosApp/iosApp/ReconocimientoIOS.swift) ya empleaba el símbolo del sistema `building.2.fill`.
- **Reconocimiento.** Comprobar licencia de los pesos originales de MobileNetV3 y alcance de la autorización para distribuir los vectores de las galerías Actual, Maestro y Combinado. La [autorización documentada del curso](../../../app-kmp/iosApp/reconocimiento/README.md) identifica los datos usados por Vision. No permite deducir el alcance de todas las variantes de LiteRT. Mantener fuera del paquete y de Git las fotos privadas, los datos de alumnos y las [correspondencias del maestro](../../../entrenamiento/comparacion_corpus/CORPUS_PRIVADO.md).

Registrar la procedencia y el alcance de los permisos que se confirmen sin publicar datos personales ni documentación confidencial. Mantener los planos y maquetas canónicos mientras se revisan los recursos.

## Comprobaciones en Windows y Play Console

El APK, el manifiesto de producción fusionado y el módulo base del AAB coinciden. Incluyen Internet, estado de red, ubicación precisa y aproximada, cámara opcional y el permiso interno del receptor dinámico de AndroidX. No se pide ubicación en segundo plano. Las 28 bibliotecas nativas, siete por ABI, pasaron la comprobación de 16 KiB. Se comprobó la URL pública y se actualizó el aviso Android en Pages sin tocar los mapas ni el aviso de iOS.

Play Console mostró once declaraciones completas. La justificación de ubicación precisa se guardó para navegación a pie. La ficha de seguridad existente declara ubicación aproximada y precisa, interacciones e identificadores de dispositivo, con cifrado en tránsito. Se conservó esa declaración. El público configurado incluye 16–17 y mayores de 18. La categoría IARC del resto del mundo es 3+. Estas observaciones describen lo registrado en la consola. No prueban la cobertura de las licencias pendientes ni implican que Google haya aprobado la actualización.
