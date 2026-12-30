# Rutas peatonales de las cinco unidades · 30 de diciembre de 2026

[Comparador interactivo](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/rutas/) · [500 zonas en CSV](auditoria-rutas/zonas.csv) · [500 referencias visuales en CSV](auditoria-rutas/referencias.csv) · [Datos del visor](auditoria-rutas/datos.json)

El punto de partida es [`b8be20d`](https://github.com/gabrielhuav/navegacion-uam-equipo-00/commit/b8be20d2ff183aaf999d580b0cac0898a83f971e), fuente de iOS 0.6.1 (21) del 24 de diciembre. Entonces solo Azcapotzalco tenía un grafo peatonal. Esta revisión conecta **207 destinos mediante 11,253.70 m de tramos**. El total de destinos incluye salones que comparten acceso. Los nuevos recorridos se basan en los planos, los modelos y las fuentes de cada unidad. Falta recorrerlos a pie.

## Antes y después

Cada fila enlaza la documentación de las fuentes, las decisiones y los accesos de la unidad. La longitud suma una vez cada arista de doble sentido. Un cero en la columna inicial indica que la aplicación carecía de red para esa sede.

| Unidad | Destinos antes → después | Metros antes → después | Nodos | Tramos | Zonas con cambio | Zonas con tramo | Zonas con edificio sin tramo propio |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Azcapotzalco](../campus/RUTAS.md) | 109 → 113 | 4,274.28 → 4,368.15 | 138 | 146 | 24 | 62 | 10 |
| [Cuajimalpa](../campus-cuajimalpa/RUTAS.md) | 0 → 10 | 0 → 655.34 | 53 | 54 | 37 | 37 | 17 |
| [Iztapalapa](../campus-iztapalapa/RUTAS.md) | 0 → 25 | 0 → 1,977.05 | 116 | 124 | 28 | 28 | 17 |
| [Lerma](../campus-lerma/RUTAS.md) | 0 → 22 | 0 → 1,820.27 | 91 | 101 | 19 | 19 | 6 |
| [Xochimilco](../campus-xochimilco/RUTAS.md) | 0 → 37 | 0 → 2,432.89 | 163 | 169 | 45 | 45 | 28 |
| **Total** | **109 → 207** | **4,274.28 → 11,253.70** | **561** | **594** | **153** | **191** | **78** |

De las 500 zonas revisadas, **153 cambiaron en longitud de red o destinos**. Las 78 celdas con edificio y sin tramo merecen contraste en campo. Una huella puede abarcar varias zonas y tener la entrada en otra. También hay campos deportivos, patios y reservas sin camino señalado. Conservar una celda sin trazo evita sugerir pasos por espacios sin evidencia.

## Cinco recorridos de control

Abre una unidad en [Mapas](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/), pulsa **Ruta**, selecciona los dos lugares y pulsa **Trazar**. La interfaz muestra metros enteros y estima el tiempo a 1.2 m/s, redondeado al minuto superior.

| Unidad | Origen → destino | Longitud del modelo | Pantalla |
| --- | --- | ---: | ---: |
| Azcapotzalco | Puerta 2 → Edificio T | 621.02 m | 621 m · 9 min |
| Cuajimalpa | Vasco de Quiroga → Torre III | 172.75 m | 172 m · 3 min |
| Iztapalapa | Caseta 4 → M · Cafetería | 181.22 m | 181 m · 3 min |
| Lerma | Las Garzas → B2 | 204.40 m | 204 m · 3 min |
| Xochimilco | Calzada de las Bombas → J · Biblioteca | 349.76 m | 349 m · 5 min |

### Qué comprobar en la visita

- **Azcapotzalco**. El paso bajo E conecta la banqueta de Puerta 2 con Plaza Roja y la galería de E. La entrada de B desde Puerta 4 llega recta a la galería. Falta documentar un recorrido más corto desde Puerta 2 que evite el estacionamiento de A. En H comprueba el paso frente a la escultura y el encuentro con la acera. Se ajustaron cinco nodos alrededor de J, L y el patio de T. La red incorpora las plazas de ajedrez de HO y HP, La piel del mar y la jardinera entre W, P y R. Verifica los puntos de llegada en el andador. Se conservan las puertas existentes y las referencias interiores. Para el Edificio T queda pendiente repetir el reconocimiento frente a la fachada.
- **Cuajimalpa**. Confirma el cruce vehicular junto a Vasco de Quiroga y la escalera hacia la cancha de básquetbol. La ruta hacia la cancha señala la escalera.
- **Iztapalapa**. Confirma los accesos de Caseta 4, NAO y Caseta 6 y sus horarios. Documenta cómo llegar a W antes de prolongar la red al sur.
- **Lerma**. Confirma la llegada exterior a B2 por el paso frente a B3 y la continuidad hacia C, D y E. La red actual deja estos tres últimos fuera.
- **Xochimilco**. Contrasta ambos accesos y el paso entre K e I. Se excluyen la entrada de servicio y los ingresos vehiculares.

Las cuatro redes nuevas llevan `aproximada: true` y mantienen `accesible: false` como precaución hasta comprobar rampas, anchos, pendientes y obstáculos. Este valor por sí solo no acredita la existencia de una barrera. El cálculo devuelve la menor distancia entre los tramos registrados. Desde fuera del campus, la app calcula el camino interior a partir de un acceso peatonal, sin indicaciones de calle hasta esa puerta.

## Pruebas de la integración

| Entorno | Resultado |
| --- | --- |
| Chromium | Se trazó un trayecto por sede en 2D y 3D a 375 y 1280 px de ancho. Se comprobaron búsqueda, limpieza y cambio de vista. Se activaron las 500 celdas y los botones de comparación a 390 y 1260 px. |
| iOS | Se compiló Release para iPhone 17 simulado, iOS 26.5. Se probaron los cinco ejemplos de la tabla. Los 35 recursos coincidieron con las fuentes, incluidos los 25 archivos públicos que comparte con la web. |
| Android KMP | En Pixel 9 emulado con Android 16 se probaron las cinco unidades, el cambio de sede y el aviso de escaleras. Las Garzas → A2 se salía del encuadre inicial en Lerma. Después de la corrección se ven los dos extremos en Mapa, 2D y 3D, tanto desde arriba como al inclinar. Los 35 recursos coinciden con las fuentes. |
| Flutter | Pasaron el análisis y las pruebas de lógica y widgets. Se comprobó el encuadre con tres tamaños de pantalla. El APK contiene los 30 recursos esperados. La vista WebView de Flutter queda pendiente de prueba manual. |

El encuadre automático ocurre al trazar. Después puedes mover la vista. **UAM** vuelve a la vista general. Las pruebas en simulador o emulador no miden el rendimiento en el teléfono del usuario ni comprueban el estado físico de las puertas.

## Método reproducible

1. Se conserva el encuadre de los cinco PNG, los GLB y sus georreferencias. Se divide la extensión vertical del predio en diez franjas A–J, de arriba abajo en el plano. Cada franja abarca la proyección horizontal del predio y sus umbrales peatonales. Se divide en diez columnas 1–10. Las 100 celdas por unidad intersectan el predio. `u0,v0,u1,v1` son sus límites normalizados en el PNG. Las dos versiones usan la misma división.
2. Cada tramo se corta en los límites horizontales y verticales. Su longitud se reparte en proporción a los fragmentos, sin duplicar tramos sobre un límite. Cada destino pertenece a la zona de su nodo. Los totales se comprueban antes de redondear a centímetros.
3. Se contrastan las [500 referencias del atlas visual anterior](AUDITORIA_500_ZONAS.md) con los segmentos más cercanos. En 483 casos hay posición en el plano. Se mide la distancia perpendicular o al extremo más próximo en el modelo. Cinco referencias quedan fuera de las franjas y conservan su medición. En 17 de Azcapotzalco falta posición cenital y se conserva la ficha sin inventar un punto. Una distancia vacía indica falta de red o de posición. La proximidad en línea recta puede atravesar obstáculos y no equivale a un recorrido.
4. Se verifican IDs, destinos, conectividad, metros, proyección geográfica, huellas de edificios y coincidencia entre los archivos de la app y Pages. En Azcapotzalco se comprueban también los pasos del GLB a 1, 1.8 y 2.2 m. El verificador web contrasta los 6,516 pares de origen y destino seleccionables del planificador mediante Dijkstra y Floyd–Warshall.
5. [KMP](../app-kmp/README.md) y [Flutter](../app-flutter/README.md) prueban las redes reales y el inicio desde fuera. El planificador de [Pages](../sitio-web/README.md) usa orígenes manuales y conserva el trazado al pasar de 2D a 3D.

Desde la raíz de la rama de desarrollo, con Node 22 o posterior y el historial que incluye `b8be20d`, ejecuta lo siguiente. Recurre a `--escribir` únicamente para regenerar los CSV y el JSON después de editar una red.

```sh
node verificar-rutas.mjs
node auditar-rutas.mjs --escribir
node auditar-rutas.mjs
node sitio-web/verificar.mjs
node sitio-web/construir.mjs
```

Las guías de cada unidad distinguen los trazos aproximados, las referencias del modelo y las fuentes externas. Datos derivados de © [colaboradores de OpenStreetMap](https://www.openstreetmap.org/copyright) bajo [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). [Versión de las tiendas y trabajo futuro](publicacion/0.6.1/PUBLICACION.md)
