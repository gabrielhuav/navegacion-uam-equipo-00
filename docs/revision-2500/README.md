# Revisión de 2,500 zonas de Salones UAM

**29 de diciembre de 2026 · 500 zonas por unidad.** La auditoría técnica compara planos, maquetas y recorridos de las cinco unidades. La revisión de Google Maps en Edge y los ajustes de esta ronda corresponden solo a **Azcapotzalco**. La distribución física de los cajones, los accesos restringidos y la accesibilidad de los recorridos requieren comprobación en sitio.

[Street View en AZC-170](index.html?vista=calle#AZC-170) · [Puerta 7](index.html#AZC-439) · [2,500 mediciones en CSV](zonas.csv) · [Resumen y huellas de archivos](resumen.json) · [Antes y después frente a R y W](azc/vialidad.svg) · [Antes y después de los estacionamientos](azc/estacionamientos-comparados.png)

## Qué cambió el 29 de diciembre

**Recorrido virtual.** Las [24 paradas en 3 min 40 s](../../campus/RECORRIDO_VIRTUAL_AZC.md) incluyen seis interiores. En la [última revisión de exteriores](azcapotzalco.md#exteriores-del-recorrido-virtual) cambiaron diez zonas de la maqueta frente a `e1031cf`. Busca las letras rojas de [C](index.html#AZC-194) y [G](index.html#AZC-177), los faroles entre las bancas de [Plaza Roja](index.html#AZC-201) y la cartelera frente a [J](index.html#AZC-279). En el gimnasio de [M](index.html#AZC-422) cambió el color de los aparatos. El atlas cuenta las diferencias de geometría y deja aparte los materiales y los interiores.

Las dos revisiones del recorrido abarcan 29 zonas distintas frente a `5916347`. Los dos PNG se conservaron. El acumulado de las ocho revisiones del día alcanza 128 zonas distintas frente a `aa60650`.

**Jardín de D.** La segunda parada muestra el jardín de cuatro árboles junto al cordón de la barda. El [contraste de `ad97bff` frente a `d92852d`](azcapotzalco.md#jardín-de-d-y-detalles-del-recorrido) registra siete zonas con diferencias en el plano y 19 en la maqueta. Incluye también las papeleras y los faroles de Plaza Roja y las ventanillas de T. Las primeras seis revisiones del día abarcaron 104 zonas distintas frente a `aa60650`.

**Patio de H · `8738e3d`.** En [AZC-267](index.html#AZC-267) se añadió el alcorque de la palmera, separado del anillo que ya había en el patio. Los dos GLB incorporan el borde y la tierra. Los PNG se conservaron en esa revisión. Las primeras cinco revisiones de Azcapotzalco del día sumaron **96 zonas distintas** frente a `aa60650`.

**Estacionamientos · `b6c6c06` frente a `1d595c8`.** En la [comparación de los estacionamientos](azcapotzalco.md#estacionamientos-de-puerta-2-a-puerta-7) el turquesa identifica los 23 autos simulados en los 34 cajones nuevos entre la barda de D y la calzada. Frente a W, otra línea amarilla separa el estacionamiento de la vía de doble sentido. Quedan 13 cajones del lado de la calzada y siete en sentido contrario junto al edificio. El acceso desde el ramal de R conserva una franja libre de 3,69 m en el modelo.

El ajuste de D y W alcanzó 20 zonas del plano y 19 de la maqueta, 20 distintas en conjunto. Frente a `4346aaa`, los estacionamientos, la fachada de P3 y el alcorque de H suman 84 zonas con cambios en la maqueta y 70 en el plano, 85 distintas. Hubo 15 218 píxeles distintos en el plano sin marca y 15 006 en el marcado.

Se conservan los 148 cajones oblicuos entre las 12 isletas de D y la fila junto al andador. En `1d595c8` los 79 cajones perpendiculares de ese borde se sustituyeron por 35 en cordón. Los 25 autos simulados de esa fila quedan paralelos al andador.

En la primera revisión, `4346aaa` frente a `aa60650`, cambiaron 38 zonas. Se ajustó el vado de Puerta 2, se enlazaron losas del andador de HP hacia San Pablo y se añadieron cabeceras de isletas, un bicicletero cubierto y mobiliario. La red peatonal conserva sus 113 destinos. [Cambios y prueba de píxeles](azcapotzalco.md#comparación-con-aa60650).

En esa primera revisión cambiaron 2 023 píxeles del plano sin marca de 32 de esas zonas. En 31 zonas hubo al menos un píxel con diferencia de 12 o más en un canal. El plano web cambió en 1 954 píxeles. Se conservaron el tamaño, la transparencia y la distribución de las marcas. Las cuatro unidades restantes conservan los resultados del 28 de diciembre.

## Cómo señalar una corrección

Abre `docs/revision-2500/index.html` desde el repositorio en tu navegador. Funciona sin servidor. En GitHub puedes consultar los informes y el CSV. El HTML interactivo requiere abrir el archivo local.

1. El atlas empieza en **[AZC-439](index.html#AZC-439), Puerta 7**, junto a Ferrocarriles Nacionales. Selecciona **Vialidad** en el filtro y **Ampliar zona**. En **Capas**, el violeta señala la calzada, el azul los cajones de W, el amarillo la guarnición y el dorado los otros estacionamientos. Alterna con **Plano web** para ver árboles, pintura y bordes.
2. Usa los accesos rápidos para seguir la calzada de doble sentido junto al gimnasio de R, el paso entre R y W, W, HP y D hasta **San Pablo · Puerta 2**. Anota dónde cambia el ancho, por dónde se cruza o dónde hay una entrada, un poste o una isleta. El [cotejo por franjas en Edge](maps-azc.md) documenta la referencia visual.
3. Para revisar las filas de un estacionamiento, selecciona **Estacionamiento**. Los puntos de la ampliación señalan trazos y topes. **Puerta 5 · Paño 4** lleva a [AZC-215](index.html#AZC-215), una explanada distinta del acceso por Puerta 7. Indica dónde empiezan y terminan las filas y hacia qué lado se estacionan los autos.
4. Puedes tocar el mapa, escribir un código o usar las flechas. **Descargar notas** guarda las observaciones de todas las unidades en un JSON con sus códigos. Las notas se quedan en el navegador, sujetas a su política de almacenamiento local. Descárgalas antes de cerrar la página si necesitas conservarlas. No se envían ni modifican el modelo.

En Azcapotzalco hay dos consultas con el norte arriba. **Cotejo ↑ N** muestra el [contraste satelital del 28 de diciembre](maps-azc.md), con 310 rasgos visibles, 164 vistas parciales y 26 ubicaciones por revisar. **Street View** abre las [fichas de calle](azc/streetview.csv) y enlaza las [vistas consultadas](azc/streetview-vistas.csv). En [AZC-170](index.html?vista=calle#AZC-170) se distingue el seto junto al cruce, pero una copa tapa parte de la señal. Los controles de los archivos se cuentan aparte.

Para repetir la búsqueda de esferas, abre [el patio de H](index.html?vista=calle#AZC-267) y despliega **Encuadres del barrido**. En **Mostrar**, los filtros **Zoom 21** distinguen las 335 zonas iniciales, las 24 con panoramas asociados y las que falta mostrar en pantalla. Los [107 encuadres de la capa](azc/streetview-barrido.csv) cubrieron las 335. Las 311 restantes sin panorama asociado pueden tener esferas que Maps no mostró. [Método y límites](maps-azc.md#cómo-reproducir-el-barrido).

## Resultados

**Acumulado frente a `49b030d`.** Incluye las revisiones anteriores y la del 29 de diciembre. Las zonas que cambiaron en más de una ronda se cuentan una sola vez por columna.

| Informe | Zonas | Destinos | Tramos | Zonas con ruta | Cambio 2D¹ | Cambio 3D² | Zonas con observaciones³ |
|---|---:|---:|---:|---:|---:|---:|---:|
| [Azcapotzalco](azcapotzalco.md) | 500 | 113 | 140 | 205 | 160 | 185 | 18 |
| [Cuajimalpa](cuajimalpa.md) | 500 | 10 | 54 | 107 | 0 | 69 | 29 |
| [Iztapalapa](iztapalapa.md) | 500 | 25 | 124 | 85 | 0 | 0 | 2 |
| [Lerma](lerma.md) | 500 | 22 | 101 | 70 | 3 | 85 | 31 |
| [Xochimilco](xochimilco.md) | 500 | 37 | 169 | 112 | 10 | 29 | 37 |
| **Total** | **2500** | **207** | **588** | **579** | **173** | **368** | **117** |

1. Al menos un píxel del plano sin marca con diferencia de 12 o más en algún canal de 8 bits. El CSV incluye también las diferencias menores. Los dos PNG de cada unidad conservan su tamaño y alfa.
2. Cambio del conjunto de centros de triángulos del GLB sin marca, en coordenadas de la escena redondeadas a centímetros. El orden de exportación, las texturas y el color quedan fuera de esta comparación. Los cambios de 2D y 3D pueden coincidir en una zona.
3. Zonas con un control específico documentado en los informes, incluidas correcciones y comprobaciones pendientes. Los autos simulados de Iztapalapa y Xochimilco pertenecen al visor. Sus cambios se contabilizan por separado en el CSV. Un cero en las columnas de imagen o geometría no descarta cambios en el visor.

En conjunto, **394 zonas distintas** muestran cambios en los planos al umbral indicado, en los triángulos de la maqueta o en los autos simulados de Iztapalapa y Xochimilco. El recuento excluye las variaciones exclusivas del visor de Lerma. Las 117 zonas con observaciones incluyen los puntos de comprobación en campo y las incidencias descritas en los controles específicos.

### Cambios y prioridades

- **Azcapotzalco.** En el [dibujo de la calzada de Puerta 7](azc/vialidad.svg), el corte frente al gimnasio R pasó de 3,85 a 5,63 m de ancho en la maqueta. El ancho mínimo del trazado es de 5,32 m y se alcanza más adelante, hacia la caseta. Se liberó el paso peatonal hacia R y se ajustaron las transiciones frente a W. En otra zona del plano se recuperaron 93 trazos de moto y 10 de autobuses y camiones. Los solapes de topes y fustes pasaron de 15 a cero. Falta comprobar las filas junto a Puerta 5 y las medidas de T, L, J y Cardio. La calzada perimetral y los cajones de W quedan separados de administrativos. [Informe de la vialidad y los ocho paños](azcapotzalco.md).
- **Cuajimalpa.** La comprobación 3D de fustes en superficies reservadas pasó de 41 a cero al excluir losas, gradas, caminos y superficies deportivas de la detección automática. [Informe](cuajimalpa.md).
- **Iztapalapa.** Se despejó la ruta de la caseta 4 en [IZT-244](index.html#IZT-244) e [IZT-246](index.html#IZT-246). Se retiraron cuatro coches del visor. Se conservaron los planos y ambas maquetas. [Informe](iztapalapa.md).
- **Lerma.** Se representaron tres volúmenes de contexto como cubiertas a la misma altura superior. Dos obstruían 405.36 m de ejes en el modelo. Se filtraron fustes en caminos y senderos, trazos de cajones y coches decorativos en conflicto. [Informe](lerma.md).
- **Xochimilco.** Se excluyeron 156 rayas y 124 autos decorativos que intersectaban edificios, volúmenes, andadores o la red. Se conservaron las matrices de los 375 autos restantes. [Informe](xochimilco.md).

## Qué mide cada registro

- La [malla](malla.py) divide recursivamente el predio por el lado largo de su envolvente. Cada recorte contiene 1/500 del área de la unidad, con tolerancia relativa de 0.1 %. Los rectángulos juntos cubren el PNG completo. Las franjas de margen se asignan a la celda de borde para no perder píxeles. La visualización de la cuadrícula se limita al predio.
- `rect` y `foco` están en píxeles del PNG, con origen en la esquina superior izquierda. El primero es el rectángulo de conteo y el segundo encuadra la porción del predio. En un borde común, un punto se asigna a la celda de la derecha o de abajo. Cada píxel se atribuye por su centro. Los triángulos se cuentan por su centro tras las transformaciones del GLB.
- `predio_m2`, `asfalto_m2` y `observado_m2` son áreas del modelo a la escala del plano. La superficie de estacionamiento modelada y la capa de suelo observada pueden superponerse. No se suman. En los informes específicos se indica cuándo se recorta una superficie al predio o se incluyen las conexiones viales.
- En Azcapotzalco, **Vialidad** abarca 95 zonas. La capa combina las conexiones y los vados del GLB con los carriles que comparten pavimento con los estacionamientos. Descuenta la isleta, las bases de casetas y las guarniciones modeladas en los accesos. En 82 zonas hay superficie compartida. La ficha indica qué parte ya se contó en el estacionamiento. Por eso una zona como [AZC-385](index.html#AZC-385) puede tener calzada y registrar cero en `asfalto_m2` del CSV general.
- `ruta_m` distribuye los metros declarados de cada arista entre los fragmentos que atraviesan las celdas. `ruta_sobre_firme_m` mide la parte del eje proyectada en un estacionamiento modelado. Puede corresponder a un cruce válido. Un mismo edificio o tramo puede tocar varias zonas. Los destinos se ubican en el nodo de llegada. Se comprueba la georreferencia de las cinco sedes. En AZC se admiten los ajustes documentados de T, L y J, dos andadores y cinco nodos respecto a `80ea8b1`. Las otras cuatro unidades conservan los datos de `49b030d`.
- Se reasignaron por coordenadas **483 referencias** de la [auditoría histórica](../AUDITORIA_500_ZONAS.md). Las otras 17 carecen de punto en el PNG. Los números de aquella auditoría y del [estudio de rutas](../AUDITORIA_RUTAS.md) corresponden a divisiones distintas. No se inventaron nuevas vistas de calle.
- El número de líneas, topes y autos describe elementos de la representación. No es una estimación de capacidad ni de ocupación real.

## Reproducir

Desde la raíz, usa Node 20 y Python 3.12 en un entorno aislado. El historial de Git debe incluir `49b030d48c3054dd788e819d9f6f8b8c2d3e61ff` para el atlas completo, `21e52d0` para Puerta 7, `80ea8b1` para las huellas y la calzada perimetral, `aa60650` para la primera revisión de calle, `4346aaa` para los estacionamientos y P3, `d9db794` para el cordón del andador de D, `1d595c8` para la fila de la barda y el frente de W, `b6c6c06` para el alcorque de H, `d92852d` para el jardín de D, `5916347` para ambas revisiones del recorrido y `e1031cf` para aislar la última.

```sh
python -m pip install -r docs/revision-2500/requirements.txt
python -B docs/revision-2500/azc/revisar.py --contrastar
python -B docs/revision-2500/azc/verificar-vialidad.py
python -B docs/revision-2500/azc/verificar_edificios.py
python -B docs/revision-2500/azc/comprobar-calzada.py
python -B docs/revision-2500/azc/verificar_detalles_sv.py
python -B docs/revision-2500/auditar.py
python -B docs/revision-2500/azc/streetview.py
node campus/verificar-recorrido.mjs
node auditar-rutas.mjs
node verificar-rutas.mjs
node verificar-alumbrado-uam.mjs
node sitio-web/verificar.mjs
```

La ejecución normal compara los resultados con los archivos guardados. Con `--escribir`, `auditar.py` regenera `resumen.json`, `zonas.csv`, `azc/maps.csv` y `datos.js`. Por separado, `azc/streetview.py --escribir` genera `azc/streetview.csv` y `azc/streetview.js` a partir del registro de consultas. La [metodología](../../campus/METODOLOGIA_MEJORA_IA.md) explica cómo revisar la evidencia en Edge. El plano web del atlas conserva la marca.

Para la segunda revisión de Cuajimalpa, Iztapalapa, Lerma y Xochimilco con coordenadas XYZ usa `python3 docs/revision-2500/xyz_unidades.py cotejo <unidad>`. Los registros están en `xyz/<unidad>/`.

## Apps de tienda

| Plano en Android | Maqueta en Android |
|---|---|
| <img src="plano-movil.png" width="270" alt="Vista 2D con los créditos juntos en el pie"> | <img src="maqueta-movil.png" width="270" alt="Vista 3D con un solo crédito del autor"> |


Las dos [fichas públicas](../tiendas/README.md) mostraban 0.6.2 el 28 de diciembre. La revisión y el cambio de créditos son posteriores. En las próximas compilaciones KMP el plano y la maqueta cargan las variantes sin marca repetida y el pie conserva una sola leyenda `copyright @gabrielhuav` junto a la atribución del mapa. Se conservan los créditos de fuentes y las marcas fijas en los visores web. [Prueba móvil](../../app-kmp/README.md).
