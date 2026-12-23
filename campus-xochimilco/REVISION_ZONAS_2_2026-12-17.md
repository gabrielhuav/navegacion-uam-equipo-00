# Xochimilco · revisión por zonas, segunda ronda · 17 diciembre 2026

Rama `feature/revision-zonas-2` (base `release/0.6.1`). Esri World Imagery no se pudo consultar desde el entorno de trabajo (red bloqueada): no se añadió ni se movió nada que dependa de verlo.

## Zonas

Rejilla de 2 × 6 sobre el área ocupada por edificios y arbolado (x −158…154, z −446…477; celdas de 156 × 154 m). Cada zona tiene cenital e inclinada; las que tienen edificio, también una vista a 1.7 m frente al mayor. Antes se tomaron todas las vistas de las zonas que cambian y la cenital de las demás; después, sólo las que cambian (Z01, Z02, Z06, Z10, Z12; en las demás el arbolado es idéntico árbol por árbol).

| Zona | Edificios | Revisión sin imagen aérea | Cambio |
|---|---|---|---|
| Z01 | — (lindero sur) | 1 tronco sobre la cancha aproximada 0 | Se quita |
| Z02 | AP_1, AP_2, AP_4, AP_5 | 1 tronco bajo la cubierta del pórtico de Bombas (3.5 m) | Se quita |
| Z03–Z05 | Z, BA_BB, T, J, AP_3, Velaria, E, H, Almacén, A | Sin troncos sobre azotea, cubierta ni cancha | — |
| Z06 | C, M | 13 troncos sobre el cuerpo bajo de C con tragaluces (6.7–7.7 m), en una franja de unos 11 m | Se quitan; ver pendientes |
| Z07–Z09 | D, G, W bis, U, B, K, I, V, F, W, Cómputo, O | Sin problemas | — |
| Z10 | P | 1 tronco bajo el paño volado de «Árbol de peces» en F (13.8 m) | Se quita |
| Z11 | N, R, Máquinas, S, Q | Sin problemas | — |
| Z12 | AC, AB | 1 tronco bajo la cubierta del pórtico norte (5.5 m) | Se quita |

Otros troncos caen sobre pavimentos (andadores, bordillos, remansos, partes bajas de los grupos de J, B, AP_5 y Máquinas a menos de 2.5 m). En plazas y andadores reales hay árboles en cajete, así que sin la imagen no se tocaron.

## Cambio

Lo comparte con las otras unidades: `campus/vista-unidad.js` pasa a `vida.plantar()` un `vedado`: ningún tronco observado bajo una azotea (más de 2.5 m sobre el terreno; setos y jardineras no cuentan), bajo una cubierta ni sobre una superficie deportiva. 1 936 → 1 919 árboles observados.

## Evidencia

- Exportación de la base y de la rama en el mismo entorno: `campus_editado.json`, `plano_2d.png` y `plano_2d_sin_marca.png` idénticos byte a byte.
- GLB: mismos nodos y transformaciones con y sin marca. Sólo cambian los vértices de `Troncos_observados` (15 488 → 15 352) y de las mallas `Copas_observadas_*` que contenían esos árboles. `verificar-compactacion.mjs` en 0.
- Comprobadores: los de `ci.yml`, `verificar-perimetro.mjs`, `verificar-compactacion.mjs`, alumbrado y `sitio-web/verificar.mjs` en 0. Fallan igual que en la base: `unittest` de `campus/validacion` y `auditar_estacionamientos.py` (numpy 2.5 en este entorno; CI fija 1.26.4) y `verificar-rutas.mjs` (109 contra 31).
- Visor autónomo reconstruido: abre con lienzo y sin errores de consola.

## Pendiente (requiere imagen aérea, fotos o decisión de Gabriel)

- **C (Z06):** 13 árboles observados caen sobre el cuerpo bajo de C con tragaluces. O ese cuerpo está más grande de lo real, o ahí hay un patio o jardín que el modelo no tiene, o las copas reales sólo lo cubren desde fuera. Mover o recortar la huella no es decisión mía: queda para Gabriel con esta evidencia (troncos entre z −105 y −94, x 47–81; azotea a 6.7–7.7 m).
- Contrastar huellas, alturas, estacionamientos, construcciones de contexto y bordes zona por zona.
- Confirmar qué troncos sobre pavimento son árboles en cajete.
