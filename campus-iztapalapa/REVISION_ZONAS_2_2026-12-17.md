# Iztapalapa · revisión por zonas, segunda ronda · 17 diciembre 2026

Rama `feature/revision-zonas-2` (base `release/0.6.1`). Esri World Imagery no se pudo consultar desde el entorno de trabajo (red bloqueada): no se añadió ni se movió nada que dependa de verlo.

## Zonas

Rejilla de 3 × 5 sobre el área ocupada por edificios y arbolado (x −202…170, z −438…347; celdas de 124 × 157 m). Cada zona tiene cenital e inclinada; las que tienen edificio, también una vista a 1.7 m frente al mayor. Todas se tomaron antes; después, sólo las que cambian (Z04, Z06, Z13; Z11 se repitió como control) (en las demás el arbolado es idéntico árbol por árbol).

| Zona | Edificios | Revisión sin imagen aérea | Cambio |
|---|---|---|---|
| Z01–Z03 | — (lindero sur) | Sin troncos sobre azotea, cubierta ni cancha | — |
| Z04 | — | 1 tronco bajo una cubierta ligera; 1 sobre la cancha aproximada 2 | Se quita el primero; el de la cancha y uno vecino se corren < 1 m al verde |
| Z05 | M | Sin problemas | — |
| Z06 | — | 1 tronco bajo la cubierta ligera esquemática | Se quita |
| Z07–Z10 | F, C, M_CAF, E, D, T, AT, I, P | Sin problemas | — |
| Z11 | B, L, G, R | 13 troncos dentro del conjunto de L: 12 en su plaza a nivel de piso y 1 en la jardinera junto al seto; se conservan | — |
| Z12 | A, H | Sin problemas | — |
| Z13 | W | 1 tronco sobre la azotea de W (9 m) | Se quita |
| Z14–Z15 | AS | Sin problemas | — |

Otros troncos caen sobre pavimentos de plazas y atrios (explanadas, casetas, atrios de F, L y Cuicacalli). En plazas reales hay árboles en cajete, así que sin la imagen no se tocaron.

## Cambio

`campus/vista-unidad.js` pasa a `vida.plantar()` un `vedado`: ningún tronco observado bajo una azotea (más de 2.5 m sobre el terreno; setos y jardineras no cuentan), bajo una cubierta ni sobre una superficie deportiva. 2 283 → 2 280 árboles observados.

## Evidencia

- Exportación de la base y de la rama en el mismo entorno: `campus_editado.json`, `plano_2d.png` y `plano_2d_sin_marca.png` idénticos byte a byte.
- GLB con marca 3 086 nodos y sin marca 3 030 en ambas; mismas transformaciones. Sólo cambian los vértices de `Troncos_observados` (18 264 → 18 240) y de 3 mallas `Copas_observadas_*`.
- Comprobadores: los de `ci.yml`, `verificar-perimetro.mjs`, alumbrado y `sitio-web/verificar.mjs` en 0. Fallan igual que en la base: `unittest` de `campus/validacion` y `auditar_estacionamientos.py` (numpy 2.5 en este entorno; CI fija 1.26.4) y `verificar-rutas.mjs` (109 contra 31).
- Ninguna vista fija deja el ojo dentro de una copa. En 9 vistas una copa real queda entre la cámara y su objetivo (cuicacalli, cafeteria, galeria-d, plaza-f, servicios-m, rectoria-archivo, teatro-fuego-nuevo, escultura-plaza-g, perimetro-izt-purisima); no se cambiaron.

## Pendiente (requiere imagen aérea o fotos)

- Contrastar huellas, alturas, estacionamientos, construcciones de contexto y bordes zona por zona.
- Confirmar qué troncos sobre pavimento de plazas son árboles en cajete y cuáles copas que sólo cubren el pavimento.
