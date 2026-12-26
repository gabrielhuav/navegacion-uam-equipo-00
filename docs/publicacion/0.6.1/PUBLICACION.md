# Salones UAM 0.6.1 en las tiendas

El 26 de diciembre de 2026 comprobamos la versión **0.6.1** en las dos fichas públicas de México. Las dos aplicaciones son gratuitas y usan `ovh.gabrielhuav.salones`. El número de compilación procede del registro de entrega de cada plataforma.

| Tienda | Compilación | Código fuente | Privacidad |
| --- | --- | --- | --- |
| [App Store](https://apps.apple.com/mx/app/salones-uam/id6851437845) | 21 · iOS 16 o posterior | [b8be20d](https://github.com/gabrielhuav/navegacion-uam-equipo-00/commit/b8be20d2ff183aaf999d580b0cac0898a83f971e) | [Aviso de iOS](https://gabrielhuav.github.io/navegacion-uam-equipo-00/privacidad-ios.html) |
| [Google Play](https://play.google.com/store/apps/details?id=ovh.gabrielhuav.salones) | 12 · Android 7.0 o posterior | [4b9132e](https://github.com/gabrielhuav/navegacion-uam-equipo-00/commit/4b9132ed480be4dd28f945376c23057830a0a109) | [Política de Android](https://gabrielhuav.github.io/navegacion-uam-equipo-00/privacidad.html) |

Ambas entregas incluyen los planos y las maquetas de las cinco unidades. En estos paquetes **Ruta** corresponde a Azcapotzalco. La [ampliación a las cinco unidades](https://github.com/gabrielhuav/navegacion-uam-equipo-00/blob/fix/ios-campus-0.6.1-15/docs/AUDITORIA_RUTAS.md) pertenece a la siguiente revisión. Publicar los mapas web no actualiza los recursos de las instalaciones existentes.

## iPhone y iPad

- Se partió de `release/0.6.1` en `5f1a996`. La compilación 21 recupera las maquetas detalladas, los árboles y los estacionamientos. Incluye MapKit como fondo en línea, vistas locales 2D y 3D, simulación de tránsito, clima y vigilancia, y la cubierta del andador a B.
- En un iPhone 15 con iOS 27.3.1 se grabó la demostración de la 21. La ruta de Puerta 2 al Edificio T da 921 m y 13 minutos. La prueba anterior de reconocimiento usó imágenes del curso en una compilación de prueba. Queda pendiente repetir la identificación frente a la fachada real.
- El 24 de diciembre se respondió a la solicitud de Apple sobre la pauta 2.1 con el video de 65 segundos, se actualizaron las notas y se reenvió la 21 con publicación automática. El [catálogo público de Apple](https://itunes.apple.com/lookup?id=6851437845&country=mx) registró la salida de la versión a las 16:52:41 UTC del 26 de diciembre. El identificador de la ficha es `6851437845`.

## Android

La rama `release/0.6.1` integra los modelos de `c6d6e77` y la separación de Salones IPN de `7f2970a`. El extractor `escom_embeddings.tflite` sigue en uso en Azcapotzalco. El 17 de diciembre se envió la compilación 12 a producción con despliegue solicitado al 100 % en México y se desactivó la publicación administrada. [Novedades en español](novedades-es-419.txt) · [Publicación anterior](../0.6.0/PUBLICACION.md)

| Artefacto | Valor |
| --- | --- |
| Archivo | `Salones-UAM-0.6.1-12.aab` · 77,935,367 bytes |
| SHA-256 del AAB firmado | `5f5e61d45e3f980d8e035fa5c2f1fc935541e504b739a293064a2e44f3936a84` |
| SHA-256 del certificado de subida | `918b3554269ccde5f83a52e652ac013a06050f20dbdb92bf23cfd8d72d7e6b17` · `CN=Salones UAM` |
| API mínima y objetivo | 24 y 36 |

Las pruebas del módulo compartido, AAB, APK de publicación y depuración y lint pasaron. Lint informó nueve advertencias. Play señaló la ausencia de archivo de desofuscación en una compilación sin R8. Los dos APK coincidieron con los 26 recursos UAM de aquella revisión. En emulador API 36 se comprobó el selector de las cinco unidades y el plano y modelo de Xochimilco. No se midió rendimiento en teléfono Android. El comprobador histórico que esperaba 31 destinos se corrigió después del lanzamiento.

## Trabajo futuro

1. **Renovar las capturas de la ficha de App Store** en los formatos de iPhone y iPad. Mostrar un plano legible, una ruta, el modelo detallado con arbolado y una vista nocturna. Capturar cada escena en la versión que se vaya a ofrecer y evitar datos personales. El video de revisión se conserva por separado.
2. Recorrer los accesos y los tramos nuevos, medir la precisión del reconocimiento de T en sitio y verificar ambos sistemas en dispositivos físicos antes de preparar otra entrega.
3. TestFlight queda pendiente de autorización. El [PR #24](https://github.com/gabrielhuav/navegacion-uam-equipo-00/pull/24) mantiene separado su alcance de estas entregas.
