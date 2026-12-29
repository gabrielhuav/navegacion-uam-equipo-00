# Recorrido virtual de UAM Azcapotzalco

Elige **Recorrido virtual** en el visor completo. En el visor compartido y en las aplicaciones con esta función, elige **Azcapotzalco → 3D → Recorrido**. Puedes pausar una toma, retroceder, avanzar y repetir al final. **Salir** devuelve la cámara manual. El recorrido dura 2 min 40 s sin pausas. Usa la maqueta local, sin audio ni reproducción de YouTube.

## Qué se ve en las 18 paradas

| Tiempo | Paradas | Qué revisar |
| --- | --- | --- |
| 0:00–0:27 | 1–3. San Pablo, estacionamiento de D y jardín B–D | Acceso de Puerta 2, fila en cordón, jardín estrecho y arbolado entre los edificios. |
| 0:27–0:54 | 4–6. C, Plaza Roja y G | Galerías hacia la plaza, loseta, jacarandas y estructura roja en diagonal. |
| 0:54–1:11 | 7–8. Galerías y patio de H | Conexión de E a K y palmera con su propio alcorque. |
| 1:11–1:29 | 9–10. COSEI y biblioteca | Bandas del pavimento y frente acristalado de I. |
| 1:29–1:55 | 11–13. Cafetería J, Escolares T y jardín J–K | Cancel con franja naranja, letrero de la coordinación, ventanillas y bordes verdes. |
| 1:55–2:12 | 14–15. L y W | Cubierta de talleres, fachada de los laboratorios, cajones enfrentados y separación amarilla. |
| 2:12–2:40 | 16–18. Gimnasios, fútbol 7 y panorámica | Posición del gimnasio de cardio, gradas, malla y relación del área deportiva con el resto del campus. |

Los cortes entre paradas permiten saltar entre zonas sin atravesar edificios. No identifican una ruta transitable. Para caminar entre dos sitios se usa el grafo de la función de rutas.

## Referencias vistas en Edge el 29 de diciembre de 2026

Se revisaron secuencias y fotogramas seleccionados de los cuatro enlaces de Gabriel. Las marcas de tiempo permiten repetir la comparación. La [revisión anterior del recorrido en 360°](RECORRIDO_360_AZC_2026-11-22.md) aporta más observaciones del primer video. No se hizo un inventario de cada fotograma ni se integraron imágenes, voces, música o personas de los videos.

| Video | Puntos que permiten reconocer la maqueta | Uso en esta revisión |
| --- | --- | --- |
| [Recorrido en RV](https://www.youtube.com/watch?v=rU-4eFuBX2g) | [3:55](https://www.youtube.com/watch?v=rU-4eFuBX2g&t=235s) explanada y árboles, [6:51](https://www.youtube.com/watch?v=rU-4eFuBX2g&t=411s) escalones de COSEI, [8:21](https://www.youtube.com/watch?v=rU-4eFuBX2g&t=501s) ventanillas escalonadas, [10:34](https://www.youtube.com/watch?v=rU-4eFuBX2g&t=634s) casilleros interiores. | Tomas de Plaza Roja, biblioteca y T. Se añadió un canto claro a las siete repisas de T y se representaron avisos sin texto en algunos cristales. La cantidad de hojas es ilustrativa. |
| [Así es la UAM Azcapotzalco](https://www.youtube.com/watch?v=LetAjZQyGjs) | [0:03](https://www.youtube.com/watch?v=LetAjZQyGjs&t=3s) diagonales de G, [3:16](https://www.youtube.com/watch?v=LetAjZQyGjs&t=196s) setos, [11:28](https://www.youtube.com/watch?v=LetAjZQyGjs&t=688s) malla y gradas, [14:44](https://www.youtube.com/watch?v=LetAjZQyGjs&t=884s) W001. | Selección de referencias exteriores para las tomas de G, W y las canchas. Se mantuvieron los refuerzos ya modelados. |
| [Recorrido de 2026](https://www.youtube.com/watch?v=TfcZUu2xgD8) | [4:57](https://www.youtube.com/watch?v=TfcZUu2xgD8&t=297s) jardineras, [6:11](https://www.youtube.com/watch?v=TfcZUu2xgD8&t=371s) galería, [9:55](https://www.youtube.com/watch?v=TfcZUu2xgD8&t=595s) franja naranja y ducto del comedor, [11:09](https://www.youtube.com/watch?v=TfcZUu2xgD8&t=669s) tuberías. | Se dirigió la cámara al acceso del comedor desde el jardín. La maqueta ya tenía los canceles y la franja. |
| [Casa Abierta al Tiempo](https://www.youtube.com/watch?v=eQDEis3RD5E) | [2:44](https://www.youtube.com/watch?v=eQDEis3RD5E&t=164s) ventanales y plaza, [6:23](https://www.youtube.com/watch?v=eQDEis3RD5E&t=383s) bancas y faroles, [7:03](https://www.youtube.com/watch?v=eQDEis3RD5E&t=423s) papeleras dobles y setos, [8:13](https://www.youtube.com/watch?v=eQDEis3RD5E&t=493s) margen verde cerca de autos. | Se añadieron collarines y remates a cuatro faroles de Plaza Roja y se redondearon las tapas de las ocho papeleras, con marco y boca oscura. La última toma no identifica por sí sola el tramo de D. |

El jardín de D responde al señalamiento directo de Gabriel sobre la captura de la barda. El césped y su borde siguen el predio entre x=515 y x=740 del croquis. Los cuatro árboles espaciados son una estimación. La [auditoría de zonas](../docs/revision-2500/azcapotzalco.md) separa los cambios del PNG de las variaciones de triángulos del GLB. Los videos no aumentan los recuentos de cobertura de Street View.

## Cómo editar y comprobar el recorrido

1. Conserva el ID de cada parada de [recorrido-azc.json](recorrido-azc.json). En cada vector, los tres primeros valores son la posición de la cámara y los tres últimos el punto al que mira, en metros del GLB, con Y vertical. El reproductor interpola los dos extremos de cada toma. Los segundos de todas las tomas determinan la duración.
2. Si cambia la geometría, actualiza las variantes con y sin marca y comprueba que las diferencias de plano correspondan a la huella del cambio. Mantén la transparencia, la georreferencia, los identificadores y el grafo. Para cambios de guion basta reconstruir el visor, la web y los paquetes que lo incluyen.
3. Ejecuta desde la raíz `node campus/build.mjs`, `node campus/verificar.mjs`, `node campus/verificar-recorrido.mjs`, `node campus/verificar-estacionamientos-runtime.mjs` y `node sitio-web/verificar.mjs`. La prueba de colisiones no garantiza la visibilidad de la fachada. Comprueba el inicio, centro y final de la toma, también en pantalla estrecha y con el GLB público marcado.
4. En Edge, mira en especial el paso de árboles frente a G, el acceso de J en vez de su azotea, el letrero y las ventanillas de T, y la cámara bajo la marca de W. Pausa, salta en ambas direcciones, cambia de pestaña y sal con una ruta ya trazada. Confirma que se recuperan la vista y los controles.
5. Coteja el guion empaquetado con el canónico. Android lo lee en Filament y el visor de iOS comparte el reproductor de JavaScript con Pages. Las aplicaciones usan las variantes sin marca. Repite en teléfono y tableta antes de enviar una versión a las tiendas.

## Pendientes para una revisión más detallada

El recorrido muestra exteriores. Para incorporar los casilleros de L, las tuberías de las galerías, los ductos interiores y las bancas visibles hay que ubicar cada elemento respecto a una puerta, un eje o una columna identificable. Registrar segmento, planta, posición y confianza antes de añadirlo. No deducir dimensiones de una única vista de 360° ni confundir las vistas interiores separadas del editor con el GLB que se empaqueta en las apps.
