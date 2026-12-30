# Salones UAM · continuidad del trabajo

## Revisar las 500 zonas de Azcapotzalco en Edge

**Puerta 2 y edificios A a E.** Empieza en **Sectores del campus → Puerta 2 · Llegada desde San Pablo**. La banqueta sigue recta hacia D y E. El portón desemboca en dos carriles. Comprueba los dos cruces frente a A, las cuatro isletas añadidas y la fila sin pintura junto a la barda. Las dos casetas se recorrieron una isleta hacia San Pablo. El tramo de profesores entre el control y la siguiente batería queda libre de autos en cordón. Usa el [procedimiento con XYZ](#cómo-situar-una-zona-de-azcapotzalco-con-xyz) antes de modificar el croquis.

**Maqueta publicada el 30 de diciembre de 2026.** Abre [Azcapotzalco en Pages](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=4592e38) y pulsa **Recorrido virtual**. Son 31 paradas en 4 min 50 s. Para caminar, toca una fachada o su etiqueta y entra. También puedes pulsar **Caminar** desde una parada interior. [Prueba directa en Incalli](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=4592e38&explorar=interior-incalli). Pulsa el contador para elegir una toma o entra directamente al [puente E–H](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=4592e38&parada=interior-refuerzos-g), la [sala de lectura](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=4592e38&parada=interior-biblioteca) o el [comedor](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=4592e38&parada=interior-cafeteria). En el [visor compartido con iOS](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/ios/azcapotzalco/?v=4592e38) selecciona **3D → Recorrido**. La fuente es `7d07853` y la salida de `gh-pages` es `4592e38`. Esta revisión no se ha enviado a las tiendas.

**Marcas de Gabriel en B, C, D y E, 30 de diciembre.** Coteja los dos recortes. El segundo agrega el rectángulo azul junto a la salida a Av. San Pablo. Ahí va la lámina terracota que se quitó de la azotea de B. El rosa indica una caseta de vigilancia independiente de la de administrativos, trasladada con la guarnición amarilla y las dos plumas. Sigue el [video desde 0:36 hasta 1:22](https://www.youtube.com/watch?v=rU-4eFuBX2g&t=36s). Desde C, el sendero de concreto con faroles rojos y setos llega al vestíbulo de D. La escuadra de tabique toma el material de Plaza Roja. El otro camino rojo pasa por debajo de E y sale por un claro de la fila en cordón. [Evidencia, medidas y pruebas](../MEMORIA_COMPARTIDA_CAMPUS.md#30-de-diciembre-de-2026--andadores-de-c-d-y-e-lámina-de-san-pablo-y-casetas). Gabriel confirmó el acabado de tabique de E y el recorrido por debajo de B. La nueva red une Puerta 2 con Plaza Roja por el paso bajo E. Queda por confirmar si hay otra hilera central y qué otros espacios se usan sin pintura.

**Puerta 6, 30 de diciembre.** La llegada desde Ferrocarriles Nacionales corresponde al acceso peatonal P3 del croquis. El camino principal continúa frente a M y entre T y L, hasta el andador de J y T. El ramal angosto conecta con K. Conserva la distinción entre Plaza COSEI, visible a la izquierda del recorte, y Plaza Roja, fuera del encuadre. Queda por confirmar la continuación antes de ajustar las rutas. [Detalle de los andadores](../campus/llegada-puerta6.js).

**Qué revisar primero.** El modelo de interiores usa 13 grupos separados del campus y 95 tramos de paseo. C da acceso a la escalera, Incalli, la librería y la Galería del Tiempo. D, E, F, G, I, J, L, R y W tienen una entrada cada uno. En D solo está documentado el acceso a D-102. Comprueba tanto el toque en la geometría como el de la etiqueta y el regreso a la cámara o a la parada en pausa. Nunca traslades sus posiciones locales al grafo. Revisa el rótulo de H al fondo del puente, la vuelta a exteriores y la restauración de la cámara al salir. En el [atlas](../docs/revision-2500/azcapotzalco.md) cambiaron 29 zonas exteriores frente a `5916347`. Los PNG y los resultados de calle permanecen intactos. Se procesaron los 132 853 cuadros de los cuatro videos. La inspección visual abarcó 746 muestras más ampliaciones puntuales. [La bitácora](../campus/RECORRIDO_VIRTUAL_AZC.md) recoge minutos, huellas y límites. Conserva el ID histórico del puente. La puerta E-112 y la señal del primer piso corrigen su origen a E. La [metodología](../campus/METODOLOGIA_MEJORA_IA.md) distingue el análisis automático de la inspección visual y de la visita de campo.

**Cómo contrastar los videos.** Sigue la [tabla de tiempos y referencias](../campus/RECORRIDO_VIRTUAL_AZC.md). Registra qué se ve, el minuto, el elemento fijo que permite ubicarlo y qué parte de la geometría es aproximada. Compara la escena en pausa y en movimiento. Una cámara libre de colisiones aún puede mirar a una azotea o pasar tras un tronco. En J y T fue necesario cambiar el punto de vista. Mantén las observaciones de video separadas de las consultas satelitales y de Street View.

**Jardín junto a la barda.** Gabriel confirmó un jardín angosto con pocos árboles separados. Se conservan los cajones y la calzada. Los cuatro ejemplares son ilustrativos, pendientes de conteo en campo. Usa la parada 2 para el conjunto y **Sectores del campus** para las comprobaciones siguientes.

- **D · Fila junto a la barda en turquesa** permite a Gabriel identificar la propuesta del lado opuesto al andador. Solo en esta vista se resaltan 23 autos en 34 cajones en cordón. Otra cámara devuelve los colores normales. Conserva la calzada de doble sentido, los 34 cajones longitudinales que quedan al liberar el paso de E y los 148 oblicuos del centro. El número de autos es ilustrativo. [Comparación de D y W](../docs/revision-2500/azc/estacionamientos-comparados.png).
- **W · Dos filas y separación amarilla** muestra 13 cajones del lado de la calzada y siete frente a ellos, junto a la fachada. Gabriel confirmó que la segunda línea amarilla va entre la calzada y los cajones de W. Conserva el acceso desde R y la guarnición de administrativos.
- **H · palmera en el arriate del patio** muestra un aro con tierra al pie de la palmera. En la [esfera de noviembre de 2016](../docs/revision-2500/maps-azc.md#patio-de-h-en-noviembre-de-2016) se distinguen dos alcorques. Se mantuvieron los ejes existentes. Verificar en campo su separación y el estado actual de la torre antes de desplazar piezas o cambiar la fachada.

**Resultado de calle.** En las [500 fichas](../docs/revision-2500/index.html?vista=calle#AZC-267) hay 28 zonas con un rasgo visible, 136 parciales, 25 sin vista útil y 311 sin trazo azul ni panorama asociado. El registro reúne 229 encuadres de 115 panoramas. La segunda búsqueda cubrió en pantalla las 335 zonas de SV900 mediante [107 encuadres de Google Maps en Edge](../docs/revision-2500/azc/streetview-barrido.csv) a zoom 21. Se revisaron 30 ángulos de siete esferas, incluida una nueva en H. De las 335, 24 tienen ahora una observación específica. En una se ve el rasgo, en 22 se ve parte y en una la vista no sirve para confirmarlo. [Alcance y fechas](../docs/revision-2500/maps-azc.md#barrido-de-street-view-del-29-de-diciembre).

**Método actualizado el 30 de diciembre de 2026.** Esta ronda cubre solo UAM Azcapotzalco. De la [guía de Salones IPN](https://github.com/gabrielhuav/Salones-IPN/blob/ef76985bef5f62a53ded6183b8b1131829ea923a/README%20for%20IAS/README.md) tomamos la revisión por elemento, las vistas de detalle y el registro separado de satélite y calle. Usa la [guía de entrada](../README_PARA_IAS.md) para elegir la rama y la [metodología de campus](../campus/METODOLOGIA_MEJORA_IA.md) para preparar y comprobar los cambios.

1. Identifica primero la zona en la capa Mapa y registra los [puntos de control en XYZ](#cómo-situar-una-zona-de-azcapotzalco-con-xyz). Abre en Microsoft Edge la copia local del [atlas en Puerta 7](../docs/revision-2500/index.html#AZC-439). Usa **Ampliar zona** y **Cotejo ↑ N**. Ubica el mismo objeto en Google Maps con dos referencias, por ejemplo la esquina de R y el giro de la barda. El [cotejo satelital del 28 de diciembre](../docs/revision-2500/maps-azc.md) reúne 135 encuadres para 500 zonas. Hay 310 rasgos visibles, 164 parciales y 26 ubicaciones por revisar. Estas cifras solo describen el satélite.
2. Cambia a **Street View** en el atlas. Recorre las 500 zonas por sectores contiguos. En Maps activa la cobertura y abre las panorámicas disponibles de cada sector, incluidas las esferas interiores. Si una barda oculta el objeto, busca una toma desde el otro lado. Amplía entradas, cruces, plazas y fachadas sin cambiar los ID. Completa con fotos identificables y planos de la UAM.
3. Anota cada [encuadre de calle](../docs/revision-2500/azc/streetview-vistas.csv) con fuente, enlace, rumbo, fechas de consulta y captura, rasgo y límite. Vincula solo las zonas que puedas identificar. En las [fichas por zona](../docs/revision-2500/azc/streetview.csv) distingue **Rasgo visible**, **Parcial**, **Sin vista útil**, **Sin trazo azul** en la franja examinada y **Pendiente** si falta comprobar. Usa **Descargar notas** antes de cerrar el atlas. Las notas del navegador no actualizan los CSV.
4. Vuelve a la capa Satélite para comprobar el trazado completo. Compara el plano anterior y el nuevo a igual escala y orientación. En un estacionamiento, revisa el contorno, el eje de cada hilera, las isletas y los pasillos antes de añadir pintura, faroles o vegetación. Mira luego el GLB con autos desde la misma posición que la foto de referencia. Comprueba la dirección de las carrocerías, los topes y las rayas, el paso libre y las conexiones por ambos extremos. La primera pasada en D había dejado sin modelar las hileras centrales y la segunda aún tenía la fila lateral girada.
5. Compara la llegada y el regreso en el plano y el GLB. Indica qué probaste en móvil y en Pages y qué falta verificar en campo. En [Puerta 7](../docs/revision-2500/azc/puerta-7.png), por ejemplo, la señal del paso central se ve desde Hanói. Sigue pendiente verificar su conexión interior antes de habilitar una ruta peatonal por V3.

**Para retomar la revisión**, ejecuta `py -3.12 -X utf8 -B docs/revision-2500/azc/streetview.py` desde la raíz en Windows. En **Mostrar → Zoom 21 · Selección inicial** deben aparecer las 335 zonas originales. **Con panoramas** da 24 y **Por completar** da cero. Este último filtro solo mide el área de pantalla pendiente. Para repetir el barrido, activa la capa de Street View a máximo aumento, oculta el panel, recorre franjas solapadas y comprueba los huecos entre encuadres. Abre los círculos aislados, gira la cámara, verifica dos referencias y distingue el punto de captura de lo que se ve desde allí. Conserva SV900 aunque se reclasifiquen zonas. [Método y comprobaciones](../campus/METODOLOGIA_MEJORA_IA.md#cierre-de-la-revisión).

Prioriza las 25 zonas sin vista útil y las 136 parciales. Revisa las 311 restantes si aparecen círculos o fotos nuevas y vuelve a comprobar SV006–010. La ausencia de una línea en pantalla no descarta una esfera.

Conserva enlaces y descripciones propias. No guardes capturas de Maps en el repositorio ni uses sus fotos para medir, calcar, texturizar o entrenar. Documenta las decisiones en la [memoria de campus](../MEMORIA_COMPARTIDA_CAMPUS.md).

## Cómo situar una zona de Azcapotzalco con XYZ

**Actualizado el 30 de diciembre de 2026.** Usa primero la vista **Mapa** en Edge. Identifica los carriles, el orden de los ramales y dónde da vuelta cada uno. Selecciona con el botón derecho un punto reconocible al nivel del suelo y anota la primera línea del menú. Las coordenadas de la URL corresponden al centro de la pantalla. En el estacionamiento de A, por ejemplo, anota por separado el acceso, los dos cruces y los retornos.

Desde la raíz del repositorio, el primer comando convierte una referencia de la llegada a E y el segundo verifica la conversión sobre todos los nodos.

```powershell
node campus/ubicar-azc.mjs 19.502238 -99.186021 20 0.362
node campus/verificar-ubicacion-azc.mjs
```

| Resultado | Cómo leerlo en este ejemplo |
| --- | --- |
| Google Maps | Latitud 19.502238, longitud −99.186021. El zoom 20 identifica la escala de consulta. |
| Tesela XYZ | X 235387, Y 466353, Z 20. Es la referencia de cuadrícula Web Mercator, calculada sin descargar imágenes. |
| Modelo 3D | X −138,09 m, Y 0,362 m, Z −72,05 m. X y Z ubican el suelo. Y es la altura local que indicaste. Si la omites vale 0. |
| Croquis de edición | (583,36, 227,39) en píxeles del croquis. La escala es `metersPerPixel` de [campus_editado.json](../campus/campus_editado.json). |
| Plano de la app | (503,82, 155,89) en el PNG de 1560 × 640. El origen está arriba a la izquierda. Comprueba `png.dentro` antes de dibujar. |

### De la referencia al cambio en la maqueta

1. Registra unidad, zona del atlas, elemento, fecha, capa, zoom, coordenadas del punto, altura usada y procedencia de esa altura. En Street View añade fecha de la toma y rumbo. La posición de la cámara solo sitúa al observador. Comprueba por separado el objeto que está mirando.
2. Contrasta tres puntos fijos repartidos por el sector y reserva otro para comprobar el ajuste. Evita alinear con copas, coches o el borde aparente de una azotea. Los [ejes del modelo](../campus/route-space.js) están girados respecto al norte. La [georreferencia](../campus/georreferencia.json) declara unos 6 m de error típico. El error de ida y vuelta del comando solo cuantifica el redondeo del cálculo.
3. Para cada referencia calcula la separación horizontal en metros con `hypot(X_proyectada − X_modelo, Z_proyectada − Z_modelo)`. Si la diferencia supera el ancho del paso, los puntos cambian de orden o el desfase varía entre extremos, vuelve a identificar el lugar. Conserva las puertas, los IDs y el marco del PNG. Registra la discrepancia y utiliza el croquis confirmado para los detalles que la imagen oculta.
4. En un recorte de la maqueta, recupera desplazamiento, resolución, escala y giro antes de leer un píxel. Para la anotación de **3319 × 1865** de San Pablo, suma (146, 78) al píxel marcado (u, v) para volver a la vista de 3465 × 2115. En esa vista concreta, `X = (u + 146)/9 − 390` y `Z = (v + 78)/9 − 150`. Luego `px = 895 + X/s` y `py = 390 + Z/s`, donde `s = 740/1670`. El resultado en otra captura requiere su propio encuadre.
5. Coteja al final con **Satélite** al mayor acercamiento útil. Comprueba isletas, cruces, jardín, sentido de los autos y llegada del sendero. Separa lo visible, lo confirmado por Gabriel y lo inferido. Si la vegetación o una cubierta oculta un tramo, déjalo registrado. El zoom o la distancia de cámara que indica Maps no proporcionan una altura de construcción.
6. Repite el encuadre 2D con y sin árboles y recorre el eje en ambos sentidos a altura de peatón. Comprueba los dos GLB, las rutas y los archivos servidos por Pages. Anota aparte los pasos que requieren verificación física. [Controles y resultados de San Pablo](../campus/RUTAS.md#san-pablo-y-paso-bajo-e--30-de-diciembre-de-2026).

### Puntos de control de San Pablo

Lecturas manuales de [Google Maps en Edge](https://www.google.com/maps/@19.5020119,-99.1844674,20z). Cada par X/Z indica la **proyección inicial** en metros. Las posiciones que eligió el modelo se documentan en la [memoria del campus](../MEMORIA_COMPARTIDA_CAMPUS.md#30-de-diciembre-de-2026--san-pablo-y-coordenadas-xyz).

| Referencia | Latitud | Longitud | Zoom | X | Z |
| --- | ---: | ---: | ---: | ---: | ---: |
| Entorno del portón, calzada | 19.501822 | −99.183912 | 20 | −345,41 | −81,08 |
| Primer ramal hacia A | 19.501855 | −99.184097 | 20 | −327,28 | −80,64 |
| Segundo ramal hacia A | 19.501884 | −99.184264 | 20 | −310,93 | −80,33 |
| Enlace al extremo de D | 19.501939 | −99.184557 | 20 | −282,18 | −79,35 |
| Retorno hacia A | 19.502265 | −99.184487 | 20 | −283,43 | −45,39 |
| Retorno hacia San Pablo | 19.502146 | −99.183855 | 20 | −345,46 | −47,53 |
| Andador de E junto al estacionamiento | 19.502238 | −99.186021 | 20 | −138,09 | −72,05 |
| Extremo de B junto a la salida | 19.502967 | −99.184057 | 21 | −312,67 | 32,10 |

El primer par de ramales queda a 16,35 m entre sí al proyectarlo. El modelo deja 21,27 m entre sus ejes para respetar el andador intermedio. El punto del portón difiere unos 22,7 m del eje de V1 y el de E unos 10,9 m de la boca modelada. Son referencias para comprobar el orden y la continuidad. La alineación fina de la entrada queda pendiente de medición en campo.

## Historial privado de Salones UAM

En Windows, `Salones-UAM.zip` y `Salones-UAM.sha256` están en esta carpeta y se excluyen de Git. Comprueba el archivo local con `Get-FileHash -Algorithm SHA256 '.\Salones-UAM.zip'` y compara el resultado con el archivo de control. El ZIP contiene el inventario con huellas SHA-256, las dos conversaciones en JSONL y 109 sesiones auxiliares vinculadas. En cada línea, `timestamp` indica la fecha e `item.content` contiene el mensaje completo. Tres auxiliares interrumpidas sin respuesta propia tienen un registro de actividad. Se recuperó el adjunto de imagen disponible.

El inventario cubre 112 segmentos de Codex, con 115 mensajes de usuario y 801 mensajes de asistentes. Incluye los cambios de archivos registrados. Se conservan los mensajes de la conversación y se excluyen la caché de ejecución, los registros internos y las salidas temporales de herramientas. No incluye la conversación actual ni hilos de otros proyectos. Los tres chats antiguos de ChatGPT ya no estaban disponibles. Consulta los acuerdos vigentes en la [guía para IAs](../README_PARA_IAS.md).
