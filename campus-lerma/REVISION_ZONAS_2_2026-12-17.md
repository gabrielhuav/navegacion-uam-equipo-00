# Lerma · revisión por zonas, segunda ronda · 17 diciembre 2026

Rama `feature/revision-zonas-2` (base `release/0.6.1`). Esri World Imagery no se pudo consultar desde el entorno de trabajo (red bloqueada): no se añadió ni se movió nada que dependa de verlo.

## Zonas

Rejilla de 5 × 3 sobre el área ocupada por edificios y arbolado (x −407…393, z −254…262; celdas de 160 × 172 m). Cada zona tiene cenital e inclinada; las cinco con edificio, también una vista a 1.7 m frente al mayor. Se tomaron antes y, como el modelo no cambia, no hay vistas después.

| Zona | Edificios | Revisión sin imagen aérea | Cambio |
|---|---|---|---|
| Z01 | A1–A7, B1, caseta | Sin troncos sobre azotea, cubierta ni cancha | — |
| Z02 | B2–B7, C | Sin problemas; 8 troncos en solados a ras de suelo | — |
| Z03 | D, E | Sin problemas | — |
| Z04 | F | Sin problemas | — |
| Z05 | G | Sin problemas | — |
| Z06 | — | 2 troncos cruzan los largueros de la malla perimetral (2.1 m) | Pendiente |
| Z07 | — | 2 troncos cruzan los largueros de la malla perimetral (2.1 m) | Pendiente |
| Z08–Z15 | — (Los Capulines y predio) | Sin problemas | — |

## Cambio

Ninguno en el modelo. El vedado compartido de `campus/vista-unidad.js` (ningún tronco observado bajo una azotea, bajo una cubierta ni sobre una cancha) no encuentra nada que quitar en Lerma: 1 750 árboles observados antes y después. Sólo se reconstruyó `Visor_UAM_autonomo.html` porque incluye ese módulo compartido.

## Evidencia

- Exportación de la base y de la rama en el mismo entorno: `campus_editado.json`, planos y los dos GLB (con y sin marca) idénticos byte a byte; por eso los GLB del repositorio no se tocan.
- Comprobadores: los de `ci.yml`, `verificar-perimetro.mjs`, alumbrado y `sitio-web/verificar.mjs` en 0. Fallan igual que en la base: `unittest` de `campus/validacion` y `auditar_estacionamientos.py` (numpy 2.5 en este entorno; CI fija 1.26.4) y `verificar-rutas.mjs` (109 contra 31).
- Visor autónomo reconstruido: abre con lienzo y sin errores de consola.

## Pendiente (requiere imagen aérea o fotos)

- Cuatro árboles observados quedan sobre la línea de la malla perimetral (x −386 y −376, z −62; x −171 y −167, z −59). O el árbol está junto a la malla o la malla pasa un poco corrida; sin la imagen no se mueve ninguno.
- Contrastar huellas, alturas, estacionamientos, construcciones de contexto y bordes zona por zona.
