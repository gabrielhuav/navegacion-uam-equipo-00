# Cuajimalpa · revisión por zonas, segunda ronda · 17 diciembre 2026

Rama `feature/revision-zonas-2` (base `release/0.6.1`). Esri World Imagery no se pudo consultar desde el entorno de trabajo (red bloqueada): no se añadió ni se movió nada que dependa de verlo.

## Zonas

Rejilla de 2 × 2 sobre el área ocupada por edificios y arbolado (x −122…135, z −139…129; celdas de 128 × 134 m). Cada zona tiene cenital, inclinada y una vista a 1.7 m frente al edificio mayor de la zona, tomadas antes y después con la misma cámara.

| Zona | Contenido | Revisión sin imagen aérea | Cambio |
|---|---|---|---|
| Z01 | Calle frente a la sede, acceso poniente | Sin problemas en el modelo | — |
| Z02 | Canchas, AUX_N, portería, muro del montecito | 12 troncos sobre el pasto sintético de la cancha de fútbol (8 dentro, 4 en su orilla). 14 troncos caen sobre la corona del muro de contención: sin la imagen no se sabe si el árbol real está arriba o al pie del muro | Se quitan los 12; los del muro quedan pendientes |
| Z03 | Torre III, Ágora | Sin troncos sobre azotea ni cubierta | — |
| Z04 | Ladera oriente | Sin troncos sobre azotea, cubierta ni cancha | — |

## Cambio

`campus/vista-unidad.js` pasa a `vida.plantar()` un `vedado`: ningún tronco observado bajo una azotea (más de 2.5 m sobre el terreno; setos y jardineras no cuentan), bajo una cubierta ni sobre una superficie deportiva. 257 → 245 árboles observados. Los demás árboles no se mueven.

## Evidencia

- Exportación de la base y de la rama en el mismo entorno: `campus_editado.json`, `plano_2d.png` y `plano_2d_sin_marca.png` idénticos byte a byte.
- GLB con marca 1 480 nodos y sin marca 1 469 en ambas; mismas transformaciones. Sólo cambian los vértices de `Troncos_observados` (2 056 → 1 960) y de 11 mallas `Copas_observadas_*`.
- Comprobadores: los de `ci.yml`, `verificar-empalmes.mjs` (con y sin marca), alumbrado y `sitio-web/verificar.mjs` en 0. Fallan igual que en la base: `unittest` de `campus/validacion` y `auditar_estacionamientos.py` (numpy 2.5 en este entorno; CI fija 1.26.4) y `verificar-rutas.mjs` (109 contra 31).
- Visor autónomo abierto sin errores de consola.

## Pendiente (requiere imagen aérea o fotos)

- Contrastar huellas, alturas, estacionamientos, construcciones de contexto y bordes zona por zona.
- Decidir si los 14 troncos de la corona del muro de contención (Z02) van arriba o al pie del muro.
- Confirmar si hay árboles reales junto a la orilla oriente de la cancha (se quitaron por caer sobre el pasto sintético del modelo).
