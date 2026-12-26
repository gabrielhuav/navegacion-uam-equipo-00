# Rutas peatonales de UAM Lerma

La [red editable](rutas.json) permite iniciar en **Las Garzas**, ir a la biblioteca de **B2** o al pórtico de **G** y calcular trayectos entre los demás destinos. Hay 22 destinos, 91 nodos y 101 tramos exteriores en un componente. La longitud de la red, contando cada tramo una sola vez, es de 1 820,27 m.

**Trazado aproximado, pendiente de recorrido en campo.** Cada llegada corresponde a un punto exterior. Por ejemplo, la ruta a B2 termina en el paso frente a B3. La ubicación de la puerta de la biblioteca y el recorrido interior siguen pendientes.

## Trazado y evidencia

El [mapa institucional de septiembre de 2026](https://www.ler.uam.mx/UAML/wp-content/uploads/2026/09/mapaUAML.pdf) y el [Directorio de Espacios](https://www.ler.uam.mx/DirectorioUAML/directorioservicios/) orientan los nombres y las relaciones entre espacios. Las letras vigentes prevalecen sobre las antiguas. F y G son los conjuntos antes llamados O y P. La biblioteca corresponde a B2, antes M. Véanse [INVESTIGACION.md](INVESTIGACION.md) y [FUENTES.md](FUENTES.md).

Se cotejaron las huellas, plataformas y canchas de [campus_editado.json](campus_editado.json), los firmes de [architecture.js](architecture.js) y las vías peatonales del [extracto local de OpenStreetMap](../app-kmp/iosApp/planos-osm/datos/lerma.geojson). Los números de vía en la tabla son identificadores de OSM. Los nodos permiten localizar cada decisión en el JSON.

| Sector | Nodos de referencia | Evidencia y decisión |
| --- | --- | --- |
| Entrada y caseta | n1–n5, n23–n26, n47 | `acceso_garzas`, `Andador_peatonal_de_Las_Garzas`, cruce pintado y umbral de la caseta. Las vías 374599024 y 1288125410 apoyan el enlace. El inicio queda dentro del paso peatonal, separado del portón vehicular. |
| Aulas, laboratorios y kiosco | n5–n12, n56–n77 | Plataformas de A y B y vías 374599023, 1288125404, 1288125405 y 1288125407–1288125409. El eje norte libra la pequeña caseta junto a las velarias. El transversal se ajusta al borde poniente de la plataforma para librar B1. A2 se alcanza por la plataforma sur. |
| B1 a B6 | n12–n21, n77–n89 | Vías 374595643 y 1288125411–1288125414. Los ramales cortos usan las superficies frente a las fachadas norte. El paso transversal llega al lado norte de B2 entre los módulos. |
| Deportes, B7 y enlace al oriente | n20–n22, n30, n50–n55, n89–n91 | Vías 374595643, 1288125416, 1288125418 y 1293704100. Se rodean las superficies de juego por los costados y el paso entre canchas y B7. El enlace al andador de F y G bordea el estacionamiento. Confirmar el cruce del circuito interno junto a n50. |
| F, G y letras SOY uam | n26–n46, n48–n49 | Vía 1287821139 y pavimentos `Andador_F_G`, `Solado_del_retorno_F_y_entrega_a_G` y `Pavimento_continuo_de_la_explanada_G`. El giro sigue el borde exterior del retorno diagonal de F y el tramo final bordea la jardinera de G. |

La franja techada y las velarias de [zona 1](referencia-zona-1.js) coinciden con pasos representados. Para la explanada de F se siguió el solado modelado dentro de la superficie amplia de estacionamiento de [zona 2](referencia-zona-2.js). Conviene revisar en sitio la separación entre coches y paso peatonal, las columnas y el ancho útil.

Quedan fuera **C, D y E** hasta comprobar su habilitación y sus conexiones desde el andador. Tampoco se ofrece continuidad al huerto, Los Capulines, el observatorio o el espacio lúdico. Los hitos esquemáticos y las vialidades de servicio no bastan para situar un camino peatonal continuo.

## Coordenadas y comprobaciones

- Contrato v1, `unidad = lerma`, `aproximada = true`, nivel 0 y aristas bidireccionales. El único origen de acceso es `ACCESO_PEATONAL_LAS_GARZAS`, de tipo `acceso`. `accesible = false` indica que el tramo queda fuera de cualquier selección de itinerarios sin barreras hasta medir pendientes, escalones y anchos.
- La fuente editable es [rutas.json](rutas.json). El contorno procede de `site`. En el marco del editor, `x = px - 895` y `z = py - 390`. Para el PNG de 1800 × 1240, `u = (x + 450) / 900` y `v = (z + 310) / 620`. La [georreferencia](georreferencia.json) da la esquina superior izquierda y los dos vectores hacia la derecha y hacia abajo. Cada punto se obtiene sumando a la esquina esos vectores multiplicados por u y v. El ajuste interno de 1,40 m tiene una incertidumbre absoluta orientativa de 5–15 m.
- Se revisaron los trazados sobre las huellas y los pasos del modelo. Las 101 aristas quedan dentro del predio, sin cortar ninguna de las 20 huellas de edificios ni cruzarse fuera de un nodo compartido. Dijkstra conectó los **231 pares** en ambos sentidos. La diferencia entre cada longitud y el cálculo geodésico es inferior a 0,01 m por redondeo. Esto mide la coherencia de los datos.
- Desde la raíz, `node auditar-rutas.mjs` comprueba las redes y contrasta el registro de las 100 zonas de cada unidad.

| Prueba | Distancia calculada | Tiempo a 1,2 m/s |
| --- | ---: | ---: |
| Las Garzas → B2 | 204,40 m | 3 min |
| Las Garzas → G | 670,81 m | 10 min |
| B6 → F | 268,58 m | 4 min |
| A2 → Campo deportivo | 266,72 m | 4 min |

Datos cartográficos © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Véase la [procedencia del extracto](../app-kmp/iosApp/planos-osm/FUENTES.md).
