# Rutas peatonales de Iztapalapa

[rutas.json](rutas.json) es la fuente editable de la red exterior. Sus **116 nodos y 124 tramos** de doble sentido conectan **25 destinos**. Suman 1 977.05 m al contar una vez cada tramo. La red cubre tres accesos peatonales, 17 de las 18 huellas del modelo, cuatro plazas y el Teatro del Fuego Nuevo.

Las llegadas son aproximaciones exteriores. La red no lleva a aulas ni comprueba horarios o permisos de ingreso. Todos los tramos llevan `accesible: false` porque falta verificar en campo pendientes, escalones, anchos, estado del suelo y cruces. El dato indica que la accesibilidad queda sin confirmar.

## Accesos y recorridos

La [documentación de las entradas](FUENTES.md) y las [referencias 22 a 33 del contraste de la unidad](CONTRASTE_MAPS_100_ZONAS.md) distinguen los accesos peatonales de la caseta 5, El Gallito, destinada al tránsito vehicular. Los tres inicios quedan dentro de los respectivos vanos de [perimetro.js](perimetro.js).

| Identificador | Lugar | Nodo |
| --- | --- | --- |
| `ACCESO_PEATONAL_CASETA_4` | Michoacán | n1 |
| `ACCESO_PEATONAL_NAO` | La Purísima y calle 8 | n68 |
| `ACCESO_PEATONAL_CASETA_6` | Ferrocarril San Rafael Atlixco | n88 |

Para definir los recorridos se superpusieron las sendas del modelo y el [extracto local de OpenStreetMap](../app-kmp/iosApp/planos-osm/datos/iztapalapa.geojson) del 24 de diciembre de 2026. Las vías y relaciones de la tabla son referencias del trazado. Se ajustaron los ejes que atravesaban fachadas, volúmenes observados, árboles y jardineras. Las [diferencias conocidas entre el croquis y las observaciones](README.md) aconsejan confirmar primero los tramos del norte y el sur.

| Sector y nodos de referencia | Fuentes y criterio de recorrido |
| --- | --- |
| Michoacán, n1–n12, n25–n27 | La senda `caseta_4_a_campus` encuentra construcciones de la capa observada en el tramo norte. El recorrido bordea los volúmenes por el sector de la vía 392206402 y vuelve a la explanada por la 1023085768. En campo hay que confirmar el paso habilitado junto al estacionamiento. |
| Servicios, n2 y n13–n21 | Las vías 392206397, 393060300 y 392183319 permiten aproximarse desde el norte. Se rodea el volumen junto a la caseta y se termina en el cruce con 532609749. El enlace aparente entre M y la Cafetería atraviesa una construcción observada y queda pendiente. Esto alarga el recorrido desde el sur. |
| Plaza del Estudiante y Cafetería, n22–n26 | La vía 392653913 desemboca en la plaza de la relación 5878203. El extremo junto a la fachada corresponde a `M_CAF`. El destino `M` corresponde al cuerpo de Servicios. |
| E, F, G y Biblioteca, n29–n54 y n96–n98 | Se siguen `eje_de_explanadas`, `umbral_F`, `portico_Cuicacalli` y `portico_Biblioteca`. Para E se llega desde la explanada de la relación 5878507 hasta el borde de la fachada. La vía 305741416 se interrumpe ante el edificio. |
| B, C, D y Teatro, n42, n44, n55–n63, n75 y n76 | Las vías 392653905, 392206405, 392530346 y 307194002 orientan los ejes entre los bloques. Se llega a C y D desde el espacio que comparten. El cruce de un lado al otro de C se hace por el extremo poniente. La posición de la puerta amarilla del teatro procede de [arquitectura-fotografica.js](arquitectura-fotografica.js). |
| H y NAO, n61, n64–n74 | Se enlazan el corredor poniente de H, las vías 970514995 y 305656537 y la senda `nao_a_explanada`. El paso junto al acceso se desplaza al norte de una construcción observada. Se deja margen entre la línea y H por el desfase de la huella. |
| Rectoría y Explanada principal, n72–n73 y n77–n84 | Las vías 1023085770 y 1023085775 bordean la explanada de la relación 5878504. La llegada a A queda ante el vano poniente entre los espejos de agua del modelo. |
| R y AS, n79 y n85–n87 | Se sigue el lado poniente por la vía 305656540 hasta las transversales 392797382 y 391794444. Se detiene la ruta antes de entrar en la huella de AS. |
| San Rafael Atlixco, I, P y L, n88–n111 | La senda `caseta_6_a_explanada` y las vías 305741414, 305741422, 305741427 y 392530347 orientan los ramales a Laboratorio central y Posgrado. Se rodean el saliente poniente de P y las jardineras de L. La vía 392206399 enlaza con el eje central. |
| T y AT, n52 y n112–n116 | Desde la plaza de la Biblioteca se llega al costado de T por la vía 406521621. La aproximación a AT se aparta de la vía 392653911 para bordear el cuerpo observado entre ambos edificios. |

**Pendiente de campo**. El [contraste de W](CONTRASTE_MAPS_100_ZONAS.md) localiza el edificio y recoge una referencia interior a W-106. Faltan evidencias de un andador continuo en el brazo sur entre los volúmenes observados. Se conserva la huella de W en el plano y se deja su ruta pendiente.

## Plano 2D de la red

El [control de alineación del 27 de diciembre](../docs/iztapalapa-2d/README.md) cubre el acceso de Caseta 4, el ramal a M y la llegada a la Cafetería. En el plano 2D los trazos color arena representan los tramos exteriores de esta red aproximada. La senda gris original de la maqueta no contiene todos esos ramales. La línea verde sigue la ruta elegida y se puede quitar sin ocultar la red.

## Coordenadas y comprobación

El contrato es [rutas v1](../campus/RUTAS.md), con `unidad: iztapalapa`, `aproximada: true` y `nivel: 0`. X/Z se calculan respecto del origen del [modelo editado](campus_editado.json) en (895, 390). Se conserva el marco del PNG de −480 a 480 en X y de −500 a 500 en Z, a dos píxeles por metro. Los 55 vértices de `site` y los nodos se proyectan interpolando las tres esquinas de [georreferencia.json](georreferencia.json). Las distancias en planta siguen [edgeMeters](../campus/route-space.js) sobre coordenadas geográficas redondeadas a ocho decimales.

Se revisó la superposición del trazado sobre el PNG y se compararon los segmentos con secciones horizontales del GLB. Los tramos quedan dentro del predio, sin cortes de las huellas ni cruces sin nodo. Todos los destinos pertenecen al mismo componente. Para repetir la auditoría de geometría y conectividad de las cinco unidades, ejecutar `node auditar-rutas.mjs` en la raíz.

| Origen | Destino | Distancia calculada | Llegada |
| --- | --- | ---: | --- |
| Caseta 4 | `M` | 138.38 m | n21, Servicios |
| Caseta 4 | `M_CAF` | 181.22 m | n24, Cafetería |
| NAO | `A` | 127.55 m | n81, Rectoría |
| NAO | `TEATRO_FUEGO_NUEVO` | 166.31 m | n58, fachada norte de B |
| Caseta 6 | `L` | 154.89 m | n98, pórtico de la Biblioteca |
| Caseta 6 | `T` | 169.97 m | n113, Carlos Graef |

Datos derivados de © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) bajo [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Véanse [fuentes de la unidad](FUENTES.md) y [procedencia de los extractos](../app-kmp/iosApp/planos-osm/FUENTES.md).
