# Salones UAM para iOS 0.6.2 (22)

El [código de la compilación 22](https://github.com/gabrielhuav/navegacion-uam-equipo-00/commit/04570514d4b0d75251d5ca414948a04cd177abf7) incorpora las [rutas peatonales para las cinco unidades](../../AUDITORIA_RUTAS.md). Respecto de `4529c5e` solo cambiaron los números de versión y compilación de iOS. Se conservan el identificador `ovh.gabrielhuav.salones` y el equipo de firma.

El 27 de diciembre de 2026 se cargó la compilación 22 desde Xcode, se vinculó a la ficha 0.6.2 y se envió a App Review. App Store Connect confirmó un artículo enviado y mostró **Pendiente de revisión**. La publicación está configurada para todos los usuarios automáticamente tras la aprobación, sin despliegue progresivo y conservando las valoraciones. La última versión pública comprobada al enviar era la 0.6.1.

En el cuestionario de exportación se indicó que la app usa el cifrado del sistema operativo de Apple. No se distribuyó la compilación a probadores de TestFlight. El [PR #24](https://github.com/gabrielhuav/navegacion-uam-equipo-00/pull/24) sigue abierto.

## Comprobaciones del 27 de diciembre de 2026

El iPhone 15 con iOS 27.3.1 ejecutó la Release local de `4529c5e`, antes del cambio de numeración. Las cinco pruebas de interfaz eligieron el origen y el destino, trazaron la ruta, cambiaron de 2D a 3D y quitaron el recorrido. Se revisaron diez capturas del dispositivo físico y las diez vistas equivalentes de [GitHub Pages](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/). Los trazos, los extremos, las distancias y los tiempos estimados coincidieron.

| Unidad | Origen y destino | Distancia | Tiempo a pie |
| --- | --- | ---: | ---: |
| Azcapotzalco | Puerta 2 → Edificio T | 921 m | 13 min |
| Cuajimalpa | Vasco de Quiroga → Torre III | 172 m | 3 min |
| Iztapalapa | Caseta 4 → M · Cafetería | 181 m | 3 min |
| Lerma | Las Garzas → B2 | 204 m | 3 min |
| Xochimilco | Calzada de las Bombas → J · Biblioteca | 349 m | 5 min |

Los cuatro recorridos fuera de Azcapotzalco son aproximados y requieren verificación presencial. La prueba de interfaz se hizo fuera de los planteles. La identificación de la fachada de T sigue pendiente de una prueba en el campus.

Xcode 27.3 generó el archivo Release 0.6.2 (22) para iOS. Pasaron la comprobación de la firma y la correspondencia del dSYM con el ejecutable. Los 35 archivos de las unidades, los 14 del visor, la galería de reconocimiento y los dos archivos de privacidad coinciden con la Release probada en el dispositivo. De esos recursos, los 25 archivos de campus y los 12 módulos compartidos con el visor web coinciden byte por byte con el despliegue de Pages `4e8eed1`.

## Ficha de App Store en español de México

[Descripción](descripcion-es-MX.txt) · [Novedades](novedades-es-MX.txt) · [Inventario de capturas y huellas SHA-256](capturas-es-MX.csv)

Se guardaron ocho imágenes por grupo en App Store Connect. La misma secuencia muestra el campus de Azcapotzalco en 3D, la ruta al Edificio T en 2D, la biblioteca de Xochimilco, la ruta a T sobre MapKit, la Torre III de Cuajimalpa, la cafetería de Iztapalapa, el edificio B2 de Lerma y la simulación del Metrobús L6.

| Simulador | Tamaño en píxeles | Capturas |
| --- | ---: | ---: |
| iPhone 17 | 1206 × 2622 | 8 |
| iPhone 17 Pro Max | 1320 × 2868 | 8 |
| iPad Pro de 13 pulgadas | 2064 × 2752 | 8 |

Son PNG nativos sin retoques, con ubicaciones simuladas en los campus. Se desactivó la marca desde la opción integrada de la app y se mantuvieron las atribuciones. Los PNG, el archivo firmado y los datos de contacto de revisión se conservan fuera del repositorio.

Las notas de revisión explican cómo seleccionar un origen manual desde fuera de la UAM, consultar las rutas de Azcapotzalco y Xochimilco y probar la cámara opcional. También aclaran el alcance de las simulaciones y de la validación en campo.
