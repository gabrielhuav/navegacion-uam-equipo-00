# Rutas peatonales de Cuajimalpa

[rutas.json](rutas.json) es la fuente editable de la red exterior. Conecta **10 destinos** mediante **53 nodos y 54 tramos** de doble sentido, con 655.34 m de recorrido si se cuenta cada tramo una vez. El punto de partida desde fuera de la unidad es el porche interior de Vasco de Quiroga, `ACCESO_PEATONAL_VASCO`.

La geometría es aproximada. Los puntos finales sirven para localizar fachadas, canchas o plazas. Los controles de ingreso, los horarios y los pasos habilitados deben consultarse en la unidad. Todos los tramos llevan `accesible: false` porque falta comprobar en campo pendientes, pavimento, anchos libres y cruces. Ese valor por sí solo tampoco indica que haya una barrera.

## Cómo se trazó cada sector

Se partió del [modelo editado](campus_editado.json), de los recorridos que construye [app.js](app.js) y del [registro de conexiones y evidencia fotográfica](PERIMETRO_Y_CONEXIONES_2026-11-28.md). Los números de vías corresponden al [extracto local de OpenStreetMap](../app-kmp/iosApp/planos-osm/datos/cuajimalpa.geojson) del 24 de diciembre de 2026.

| Sector | Nodos de referencia | Evidencia y criterio |
| --- | --- | --- |
| Portería y andador poniente | n1–n9 | Se usa la salida interior de `porteria_cuajimalpa` después de aplicar las ediciones del modelo. El eje de `cuajimalpaAccessPath` se aparta de los volúmenes observados junto al porche y de las columnas de la cubierta. La cancha de fútbol rápido se ubica desde el costado, en n7. |
| Auxiliar y andador entre canchas | n5, n14–n22 | La vista 0088 y las piezas `Union_interior_porteria_camino_en_medio`, `camino_en_medio` y `explanada_sur_canchas` sostienen el ramal rojo al sur de AUX_N. Se evita la hilera de coches, la techumbre de la banca y sus columnas. La función del auxiliar está por confirmar. |
| Franja transversal y frente de la sede | n9–n13, n9–n22, n22–n26, n13–n26 | La franja al sur de fútbol rápido enlaza ambos andadores. Las vías 1121566664, 1121566666 y 1121566667 orientan dos aproximaciones a la banqueta. Una rodea el extremo poniente de la jardinera larga y otra cruza por la separación entre jardineras. Hay circulación vehicular. Falta confirmar en sitio el paso peatonal señalizado. |
| Torre III y plaza trasera | n26–n30, n29, n31–n41 | n30 llega al atrio exterior. El andador lateral rodea la sede por oriente y llega a la plaza trasera por el remate sur. Se siguieron la foto de campo 4 y los polígonos de [plaza_trasera.js](plaza_trasera.js) y [agora.js](agora.js). Se bordea la jardinera y se termina frente al letrero y al foro, antes del desnivel. |
| Montecito y básquetbol | n29, n42–n53 | La meseta sigue las estaciones de `architecture.terrain` de `montecito_oriente`, con el desplazamiento del andador y sus descansos. La escalera n51–n52 se identifica como `tipo: escalera`. La llegada queda al borde de la cancha. El largo rodeo refleja el único enlace modelado hasta el descanso. |

Se dejan pendientes la continuidad hacia el gimnasio y los pasos alternativos a básquetbol. El [registro de accesos](PERIMETRO_Y_CONEXIONES_2026-11-28.md) recoge obras en el enlace a Puerta 2 y una habilitación temporal de Puerta 3. Hace falta confirmar su situación antes de añadirlas.

## Coordenadas y comprobación

El contrato es [rutas v1](../campus/RUTAS.md), con `unidad: cuajimalpa`, `aproximada: true` y `nivel: 0` para la circulación exterior. Los puntos están en X/Z del modelo. Para las piezas en `CU_FRAME` se aplica el giro de [app.js](app.js) alrededor de Y y se traslada el origen a X = −32, Z = 33. El PNG conserva su marco de −260 a 260 en X y de −250 a 250 en Z, a dos píxeles por metro.

El perímetro procede de los 38 vértices de `site`. Para nodos y perímetro se interpolan las tres esquinas de [georreferencia.json](georreferencia.json). Los metros se calculan con el criterio de [edgeMeters](../campus/route-space.js) sobre las coordenadas geográficas redondeadas a ocho decimales. Representan distancias en planta y omiten el desnivel.

Se inspeccionó la superposición sobre el PNG. Se comprobó que los tramos quedan dentro del predio, sin cruces sin nodo ni cortes de las huellas de los edificios. Se contrastaron los obstáculos con secciones del GLB y el recorrido elevado con la proyección de las mallas del andador, los descansos y los escalones. La red tiene un solo componente. Para repetir la auditoría de geometría y conectividad de las cinco unidades, ejecutar `node auditar-rutas.mjs` en la raíz.

| Desde Vasco de Quiroga hasta | Distancia calculada | Qué comprobar |
| --- | ---: | --- |
| `CANCHA_FUTBOL_RAPIDO` | 71.29 m | Llega a n7 por el andador poniente. |
| `TORRE_III` | 172.75 m | Pasa por la franja transversal y termina en n30, fuera de la fachada. |
| `CANCHA_BASQUETBOL` | 346.54 m | Pasa por n46 en la meseta e incluye la escalera. |
| `AGORA_CUAJIMALPA` | 351.45 m | Bordea la sede y llega a n41 por la plaza trasera. |

Datos derivados de © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) bajo [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Véanse [fuentes de la unidad](FUENTES.md) y [procedencia de los extractos](../app-kmp/iosApp/planos-osm/FUENTES.md).
