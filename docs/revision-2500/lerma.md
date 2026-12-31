# Lerma · pasos cubiertos, estacionamientos y Los Capulines

**28 de diciembre de 2026 · 500 zonas.** Dos cubiertas del modelo formaban bloques macizos hasta el suelo en 22 zonas. Su volumen encerraba **405,364 m de ejes peatonales en planta**. Ahora se ve el paso debajo de las cubiertas. Se conservan los puntos de la red y la altura superior que tenía cada techo.

[Abrir Las Garzas en el atlas](index.html#LER-032) · [Control por zona](cua-ler/control.csv) · [Mediciones generales](zonas.csv) · [Método](README.md)

## Qué se abrió en la maqueta

La [referencia del norte poniente](../../campus-lerma/referencia-zona-1.js) distingue una franja techada, un cobertizo y las velarias junto a las aulas. El [registro de rutas](../../campus-lerma/RUTAS.md) sitúa pasos bajo la franja y las velarias. El generador trataba las tres piezas como edificios cerrados. En una vista oblicua desde Las Garzas se veía el muro de las velarias detrás del cruce. La misma cámara muestra ahora el pavimento y el frente de las aulas por debajo de la cubierta.

| Pieza de contexto del GLB | Ubicación | Metros de eje que atravesaban el bloque |
|---|---|---:|
| 1 · Franja techada hacia F y G | [LER-015](index.html#LER-015), [LER-076](index.html#LER-076), [LER-142](index.html#LER-142) | 325,667 |
| 4 · Cobertizo del estacionamiento de acceso | [LER-026](index.html#LER-026), [LER-027](index.html#LER-027) | 0 |
| 5 · Velarias al norte de A1–A5 | [LER-032](index.html#LER-032), [LER-036](index.html#LER-036), [LER-047](index.html#LER-047) | 79,698 |

El total se calcula antes del redondeo por pieza. Las longitudes corresponden a la proyección X/Z de los tramos, que puede diferir de su longitud geográfica. En ambos GLB se conservan las 22 plantas y sus cotas superiores. En las tres piezas se usa una lámina simbólica de 25 cm, de Y = 3,35 a 3,60 m. No se conoce la altura libre real ni la posición de los apoyos. El modelo omite las columnas pendientes de localizar.

## Estacionamientos y árboles

- **Cajones.** De 137 rayas quedan 124. Dos atravesaban directamente el eje de una ruta. También se filtraron rayas que invadían el cobertizo. Las dos variantes del plano mantienen los 1800 × 1240 píxeles y el canal alfa. Cambiaron 40 píxeles en [LER-026](index.html#LER-026), 70 en [LER-027](index.html#LER-027) y 7 en [LER-171](index.html#LER-171).
- **Vehículos del visor.** Antes se contaron 17 coches decorativos sobre ejes de ruta y 15 pares superpuestos al combinar las dos capas de estacionamiento. En [LER-171](index.html#LER-171), frente a F, se veía una fila transversal de coches sobre el solado. El filtro reserva los pasos y evita ocupar por partida doble el asfalto editable. El visor pasa de 228 a 172 coches. Estas cantidades describen la simulación. Falta comprobar filas y pasillos de maniobra en sitio.
- **Árboles automáticos.** De 1752 fustes del GLB quedan 1742. Se corrigieron siete centros sobre el sendero interpretativo de Los Capulines, entre ellos [LER-319](index.html#LER-319), [LER-370](index.html#LER-370) y [LER-497](index.html#LER-497), y dos sobre los andadores de [Las Garzas](index.html#LER-032) y [F–G](index.html#LER-257). En [LER-107](index.html#LER-107) un fuste estaba a menos de medio metro de la red junto a n89. Los diez casos quedan despejados. El visor anterior generó 1750 árboles en la prueba local por diferencias del muestreo gráfico. Los controles por zona usan los GLB guardados.

## Comprobación y límites

La red conserva 91 nodos, 101 tramos y 22 destinos en 70 zonas con recorrido. La comparación geométrica del GLB sin marca detecta cambios en 85 zonas. El control específico suma 31 zonas distintas con bloque o fuste en conflicto. En [LER-032](index.html#LER-032) coinciden ambos problemas. [La investigación de la unidad](../../campus-lerma/INVESTIGACION.md) y [sus fuentes](../../campus-lerma/FUENTES.md) contextualizan las aproximaciones. Siguen pendientes los controles de entrada, el ancho útil y la separación de coches y peatones frente a F. El sendero interpretativo queda fuera de la red.

Desde la raíz, con las [dependencias](requirements.txt) y el historial de Git de `49b030d`.

```sh
python -B docs/revision-2500/cua-ler/verificar.py --detalle
node campus-lerma/verificar-perimetro.mjs
```

El control compara las dos variantes del GLB. Interseca cada tramo en planta con los volúmenes de contexto a Y = 1,80 m y con la proyección cenital de las cubiertas. Se conservan los 405,364 m cubiertos y la longitud dentro de bloques a esa altura pasa a cero. Esta prueba geométrica no certifica accesibilidad ni autorización de paso.
