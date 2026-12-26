# Rutas peatonales de UAM Xochimilco

La [red editable](rutas.json) enlaza los accesos peatonales de **Calzada de las Bombas** y **Calzada del Hueso** con la biblioteca J, la cafetería C, el gimnasio Z, los jardines, los talleres y el claustro de CyAD. Sus 37 destinos incluyen accesos, edificios y lugares abiertos. Los 163 nodos y 169 tramos exteriores forman un componente de 2 432,89 m, contando cada tramo una sola vez.

**Trazado aproximado, pendiente de recorrido en campo.** Las llegadas indican una fachada, un patio o un andador cercano. La ruta a la biblioteca J termina al pie de la escalinata. Para A hay dos aproximaciones distintas, una por el costado oriente y otra desde el Jardín Zapata. No hay un paso por dentro de A que las una.

## Trazado y evidencia

Se contrastaron el [plano de conjunto de Protección Civil](https://proteccioncivil.xoc.uam.mx/archivos/UAM-PUNTOS-DE-REUNION.pdf), el [mapa institucional de ubicación](https://www.xoc.uam.mx/wp-content/uploads/2024/06/MAPA.pdf) y las referencias de [FUENTES.md](FUENTES.md). Sirven para reconocer sectores, accesos y usos. Las distancias proceden de la georreferencia del modelo. J figura como biblioteca en el plano de conjunto y en el registro de su fachada.

La red sigue las huellas de [campus_editado.json](campus_editado.json), los recorridos de [perimetro-xochimilco.js](perimetro-xochimilco.js) y las vías peatonales del [extracto local de OpenStreetMap](../app-kmp/iosApp/planos-osm/datos/xochimilco.geojson). Los números de vía en la tabla corresponden a OSM. Se ajustaron los ejes al espacio libre del modelo. Los nodos indican dónde revisar cada decisión.

| Sector | Nodos de referencia | Evidencia y decisión |
| --- | --- | --- |
| Bombas, aulas provisionales y Velaria | n1–n13, n27–n29 | `Bombas_peatonal` y `Circuito_Centro_Cultural`. Se aproxima el paso al borde del estacionamiento de [zona 1](referencia-zona-1.js) junto a AP 5, 4 y 3. La llegada a la Velaria libra el árbol del distribuidor. Verificar la vuelta entre AP 4 y AP 3. |
| J, C, M y frente oriental de A | n13–n21, n30–n36 | `Corredor_entre_J_y_C`, `Biblioteca_y_patio` y vías 622812328, 317608842 y 317608845. La biblioteca se alcanza por la explanada sur y C por el patio. El eje junto a A se repliega al borde poniente del estacionamiento. |
| B, Edén y D | n21–n26, n37–n45 | `Conector_exterior_B`, `Acceso_Ruta_de_la_Palabra`, `Enlace_Eden` y [senderos del Edén](hitos-xochimilco.js). El paseo entre las bancas llega a las galerías de D por su lado norte. |
| T, Z, canchas y jardín Zapata | n14, n46–n83 | Vías 557781532, 557781534, 557781547, 317608847–317608849, 557781548, 557781549 y 557781537. Se rodea el campo por el andador al norte de T. El ramal de H y E continúa por la glorieta y llega al frente norte de A. |
| K, I y conexión central | n25–n26, n84–n96 | Vías 317609198, 317609196 y 622819334. El eje recto del croquis intercepta I y D. Se enlazan el paso al sur de K y el borde oriental de I para volver al poniente por el lado sur de I. Se evita el edificio de teja y la carpa registrados en [zona 3](referencia-zona-3.js). |
| V, F, G, U y Cómputo | n94–n106, n108–n125 | Vías 622819334, 317609197, 557781539, 317804972, 317609193, 317607752 y 317607753. Se bordea F por el oriente junto al Árbol de peces. El ramal de G sigue el borde sur de D y el de Cómputo llega por el costado oriental. |
| Hueso, N y Picnic | n126–n134, n151–n157 | `Hueso_peatonal`, `Borde_sur_y_Estacionamiento`, `Enlace_Jardin_Picnic` y vía 317607751. El paso hacia CyAD se ajusta al poniente de la fila de coches observada junto al jardín. Confirmar el cruce lateral a Picnic. |
| Espacio Sonoro, CyAD, R y S | n106–n107, n135–n150, n158–n163 | `Enlace_CyAD`, vías 317607754, 556047607 y 622819333 y [plazas modeladas](segunda-ronda-xochimilco.js). El eje rodea la estructura del Espacio Sonoro y el árbol de la plazoleta entre O, P y Q. El ramal de S llega al paso entre Q y los talleres. |

**Prioridad de campo.** Confirmar el enlace n25–n84 entre el andador de B y el tramo al sur de K, el ancho del paso n86–n89 entre I y la fila de coches, y la vuelta hacia V. Son aproximaciones entre trazas peatonales y huellas. La continuidad real, los portones y los desniveles siguen por comprobar. El desvío puede alargar los recorridos entre norte y sur.

Solo se utilizan los dos umbrales peatonales identificados en el cerramiento del modelo. La entrada de servicio de Hacienda de los Morales y los ingresos vehiculares quedan fuera. **BA y BB**, **E**, **U** y **Cómputo** conservan su carácter provisional. Faltan referencias suficientes para ofrecer un punto de llegada individual a AP 1 y 2, AC, AB, el anexo AC del sector F, W, WBIS, el almacén y el cuarto de máquinas.

## Coordenadas y comprobaciones

- Contrato v1, `unidad = xochimilco`, `aproximada = true`, nivel 0 y aristas bidireccionales. Los destinos `ACCESO_PEATONAL_BOMBAS` y `ACCESO_PEATONAL_HUESO` corresponden a nodos de tipo `acceso`. Con `accesible = false`, los tramos quedan fuera de cualquier selección de itinerarios sin barreras hasta comprobarlos en campo.
- La fuente editable es [rutas.json](rutas.json). El contorno procede de `site`. Desde el editor, `x = px - 895` y `z = py - 390`. Para el PNG de 800 × 2120, `u = (x + 200) / 400` y `v = (z + 530) / 1060`. Se parte de la esquina superior izquierda de [georreferencia.json](georreferencia.json) y se suman los vectores hacia la derecha y hacia abajo multiplicados por u y v. El ajuste interno es de 2,18 m, con incertidumbre absoluta orientativa de 5–15 m.
- Se revisaron las líneas sobre las huellas y los pasos del modelo. Los 169 tramos quedan dentro del predio, sin cortar ninguna de las 37 huellas de edificios ni cruzarse fuera de un nodo compartido. Dijkstra conectó los **666 pares** en ambos sentidos. Cada longitud difiere en menos de 0,01 m del cálculo geodésico por redondeo. Esta comprobación describe la coherencia de los datos.
- Desde la raíz, `node auditar-rutas.mjs` comprueba las redes y contrasta el registro de las 100 zonas de cada unidad.

| Prueba | Distancia calculada | Tiempo a 1,2 m/s |
| --- | ---: | ---: |
| Bombas → J | 349,76 m | 5 min |
| Bombas → Z | 428,81 m | 6 min |
| Hueso → S | 332,43 m | 5 min |
| Hueso → B | 544,81 m | 8 min |
| C → Q | 621,30 m | 9 min |
| Bombas → Hueso | 1 043,81 m | 15 min |

Datos cartográficos © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Véase la [procedencia del extracto](../app-kmp/iosApp/planos-osm/FUENTES.md).
