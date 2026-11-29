# Azcapotzalco · revisión de diez zonas por sector

Base de comparación: `5d9c817` del PR #23. Esta pasada amplía el [recorrido de 50 zonas](REVISION_50_ZONAS_AZC_2026-11-22.md) y el [muestreo 360°](RECORRIDO_360_AZC_2026-11-22.md). El selector **Sectores del campus** mantiene las vistas generales y agrega diez encuadres de detalle agrupados por sector.

Las comparativas son renders de la maqueta con la misma cámara, objetivo y campo visual antes y después. Los números corresponden a los archivos `imagen_NNNN` de los corpus locales. Las fotos se usaron como referencia y no se distribuyen con el modelo.

| Sector y zona | Cambio en el modelo | Evidencia y pendiente |
|---|---|---|
| Poniente · CICTE | Se sustituye el paño plano de obra por dieciocho piezas corrugadas y plegadas sobre el mismo tapial. | Fotos locales 0050 y 0051, con referencia al estado de obra documentado el 4 de noviembre. El tapial representa un estado de obra. Falta verificar su vigencia y modulación medida. |
| Poniente · jardín B–D | Se reconoce la transición irregular de tierra apisonada a césped alrededor de las dos mesas, sin mover mesas, árboles ni escultura. | Fotos 0017 y 0028, referidas a la escultura azul, el árbol y las mesas. El segundo paño y el tono estacional son interpretativos. |
| Poniente · Plaza Roja | Las ocho papeleras existentes conservan sus bases y adquieren tapas inclinadas, abertura oscura y placa de contraste. | Fotos 0025 y 0040, ubicadas con el borde del jardín y su pavimento. Proporciones estimadas. No se añadieron papeleras a la franja de paso. |
| Centro · patio de H | Dentro del arriate existente se cambia una copa genérica por una palma de tronco alto y pencas abiertas. | [Foto histórica del patio](https://sandrocohen.blogspot.com/2007/09/). El segundo corpus muestra interiores de H, no confirma la vegetación actual del patio. |
| Centro · plaza de ajedrez de HP | Bajo la cubierta se agrega un despiece de loseta con dos franjas terracota, sin levantar umbrales ni mover bancas. | [Foto del tablero, cubierta y bancas](https://bertely.wordpress.com/wp-content/uploads/2009/05/plazas-del-ajedrez-noche-01.jpg). El despiece se aproxima, no es un levantamiento ni confirma el acabado actual. |
| Centro · galería alta de T | Se distingue el arriostramiento rojo en X bajo la cubierta sobre los arcos y apoyos existentes. | Fotos 0063, 0107 y 0140, contrastadas con los apoyos y la escalera de T. Perfiles y separaciones no medidos. |
| Oriente · anexo P3 | Se distingue el zócalo claro y el ritmo de juntas alternadas del tabique bajo los vanos. | Fotos 0015, 0022, 0027 y 0035, comparadas con vanos y marcos. Medidas y remates a confirmar en sitio. |
| Oriente · cancha natural | Se modela una transición mate entre hierba rala y tierra parda bajo las líneas, dentro del campo existente. | Fotos 0074 y 0075 con el andador vecino. La distribución de parches y la intensidad de los tonos cambian por temporada. |
| Oriente · multicanchas | Se distinguen los paños azul mate y el borde terracota sin cambiar huellas, rayas ni acceso. | Foto 0096 y [ortofoto Esri](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/233172/117687). Tonos interpretativos. |
| Oriente · gradas de Fútbol 7 | Travesaños blancos y correas visibles bajo la cubierta abierta de las gradas. Se mantienen los accesos a la escalera. | Fotos 0072 y 0073. Se reconoce la estructura por la cubierta, el reverso blanco y la escalera. Falta medir perfiles y separaciones. |

No se recabaron panoramas nuevos de Street View ni se reprodujo de nuevo el video 360° para esta pasada. Esas observaciones quedan en los dos registros previos. El Caracol continúa en la plazuela junto a Cafetería J. Ambas canchas de fútbol permanecen dentro del predio. Puertas 2, 4, 5 y 6 continúan unidas desde el vano a la red peatonal y la 7 al carril vehicular. Puerta 2 conserva el tramo aproximado entre estacionamientos. El paso J–K continúa por fuera hasta confirmar ambos extremos y en Q hace falta una toma que muestre juntos el rótulo de pesas y la puerta.


## Antes y después

- [CICTE](../docs/capturas/azc-cicte-tapial-antes-despues.jpg)
- [Jardín B–D](../docs/capturas/azc-bd-mesas-antes-despues.jpg)
- [Plaza Roja](../docs/capturas/azc-roja-papeleras-antes-despues.jpg)
- [Patio de H](../docs/capturas/azc-patio-h-antes-despues.jpg)
- [Plaza de ajedrez](../docs/capturas/azc-ajedrez-hp-antes-despues.jpg)
- [Cubierta de T](../docs/capturas/azc-cubierta-t-antes-despues.jpg)
- [Anexo P3](../docs/capturas/azc-p3-tabique-antes-despues.jpg)
- [Cancha natural](../docs/capturas/azc-campo-natural-antes-despues.jpg)
- [Multicanchas](../docs/capturas/azc-multicanchas-antes-despues.jpg)
- [Gradas de Fútbol 7](../docs/capturas/azc-gradas-f7-antes-despues.jpg)

## Verificación

- Ambos PNG RGBA conservan el encuadre de 1560 × 640 y exactamente la misma máscara alfa. Cambiaron 21 516 píxeles de color en la variante con marca y 23 966 en la variante sin marca.
- Ambos GLB preservan los 26 edificios, siete estacionamientos y la georreferencia. Las dos superficies de fútbol registran cero área fuera del predio y cero intersección con la vía.
- La red permanece en un componente con 129 nodos, 136 tramos y 109 destinos. En cada GLB se auditaron 195 instancias nuevas o desplazadas y dos superficies de HP que solo cambiaron de color. No se detectaron contactos con la red ni con los accesos en las sondas de 1, 1,8 y 2,2 m de altura y con un corredor de 1,8 m. La prueba no certifica accesibilidad.
- Pasaron ocho verificaciones de Node y las dieciséis pruebas geométricas de Python. Se reconstruyó el visor autónomo y su selector activó los diez encuadres. Las láminas se rasterizaron localmente. No se realizaron pruebas en un teléfono.
