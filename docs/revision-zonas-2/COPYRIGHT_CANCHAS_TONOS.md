# Copyright en todas las cámaras, árboles fuera de canchas y tonos de azotea (22 dic 2026)

Tres reportes de Gabriel sobre los mapas publicados.

## 1. El copyright se quitaba al elegir una cámara

- **Dónde pasaba:** sólo en Azcapotzalco. Sus 21 cámaras de detalle (Plaza Roja, T · Escalera, W · Pórtico, esculturas…) ocultaban la marca dentro de la maqueta; sólo quedaba el rótulo de la esquina.
- **Arreglo:** `campus/app.js` ya no oculta `Marca_copyright_modelo` en esas cámaras. El rótulo de esquina sigue fijo.
- Revisados sin falla: las otras cuatro unidades UAM, ESCOM y los 7 planteles de Salones IPN.

## 2. Árboles sobre canchas

- Búsqueda automática en las 5 unidades: troncos y borde de copa (8 puntos al 70 % del radio) contra las superficies de juego.
- En lo publicado, Cuajimalpa tenía árboles sobre la cancha de pasto sintético. Eso ya estaba corregido en esta rama (12 árboles, 17 dic).
- Nuevo: ningún tronco caía sobre una cancha, pero copas del arbolado observado invadían canchas en las 5 unidades. Ahora el tronco debe quedar a más de 1,1 veces el radio de su copa de cualquier cancha (`vida-vista.js`, `vista-unidad.js`, `campus/app.js`). También cuentan las canchas y duelas del suelo observado (Iztapalapa, Xochimilco).
- Cuajimalpa: tres árboles de la hilera del camino entre canchas se corrieron 2–3 m (`campus_editado.json`).
- Resultado: 0 troncos y 0 copas sobre canchas en las 5 unidades.

## 3. Colores que cambiaban en Xochimilco

- **Causa:** el tono de azotea que pinta la vista sale de la imagen aérea. En varios edificios no coincidía con el color de techo del modelo: AP_3 y AP_5 rojizos junto a AP claros, B pardo oscuro entre techos rojos, AC cremas con techo rojo.
- **Arreglo:** `tonoAzotea()` en `acabado-vista.js` usa el tono observado sólo si es de la misma familia que el techo del modelo; si no, usa el del modelo. Se aplica en las 5 unidades.
- Edificios que cambian al color del modelo: Xochimilco 9 (B, F, COMPUTO, ALMACEN, AC_SECTOR_F, AP_3, AP_5, VELARIA, AC), Iztapalapa 4 (L, M, W, E), Cuajimalpa 1 (AUX_N), Lerma 0.

GLB con y sin marca reexportados en las 5 unidades y visores autónomos reconstruidos. Huellas, IDs, PNG y georreferencia sin cambio.
