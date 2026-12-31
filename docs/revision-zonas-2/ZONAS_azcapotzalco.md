# Azcapotzalco · revisión por zonas, segunda ronda · 17 diciembre 2026

Rama `feature/revision-zonas-2` (base `release/0.6.1`). Método de doce zonas, cada una con vista cenital, inclinada y a nivel de piso, tomadas **antes** de tocar nada y repetidas **después** con las mismas cámaras. Las capturas y el JSON de encuadres quedan fuera del repositorio (entrega de la revisión). La imagen aérea Esri **no se pudo consultar en esta ronda** (red bloqueada): no se añadió ni se movió nada que dependa de verla.

## Zonas (metros del modelo)

| Zona | x | z | Contenido principal |
|---|---|---|---|
| Z01 | −370…−247 | −140…0 | A (CICTE), Puerta 2, estacionamientos de San Pablo |
| Z02 | −247…−123 | −140…0 | D, estacionamiento largo |
| Z03 | −123…0 | −140…0 | H, HO, Plaza de Egresados |
| Z04 | 0…123 | −140…0 | HP, estacionamiento de K |
| Z05 | 123…247 | −140…0 | W, R, jardinera W–P–R |
| Z06 | 247…370 | −140…0 | multicanchas, Puerta 7 |
| Z07 | −370…−247 | 0…140 | B, Puertas 4 y 5 |
| Z08 | −247…−123 | 0…140 | C, E, F |
| Z09 | −123…0 | 0…140 | G, Plaza Roja, I, COSEI |
| Z10 | 0…123 | 0…140 | J, K, L, T |
| Z11 | 123…247 | 0…140 | M, P1–P4, S, O |
| Z12 | 247…370 | 0…140 | Q, campo de futbol, Futbol 7 |

## Cambios (sólo capa de vista y arbolado observado del GLB)

Regla del encargo: ningún tronco sobre edificios, canchas ni carriles, y ninguna cámara fija dentro de una copa.

1. **Troncos fuera de huellas y canchas.** `vida.plantar()` acepta `vedado(x, z)`; Azcapotzalco lo arma con las huellas de los 26 edificios y un rayo vertical contra las superficies de cancha (`Cancha_*`, `Campo_futbol`, `Campo_transicion*`, `Multicanchas_*`). Un árbol observado que cae ahí se corre al verde más cercano (≤ 4.5 m) o se omite. Salen: 1 dentro de HO (−88, −14), 5 sobre el campo de futbol, 1 sobre Futbol 7 y los automáticos que caían en esas superficies.
2. **Hileras sobre pavimento.** Las hileras de `referencia-zona-*.js` son trazos aproximados; si un árbol de hilera no cae en verde se corre hasta 3 m al verde. Caso principal: la hilera de z ≈ 124.8 (x −252…−140) caía sobre el asfalto del estacionamiento; 10 de 15 quedan en la franja verde junto a la barda (≈ 1.5 m) y 5 se omiten porque ese verde ya tiene árbol. También se corren ≤ 1 m las hileras de z ≈ −9.5 (K) y z ≈ −8.5 (P).
3. **Cámaras sin copa encima.** `vida.plantar()` acepta `camaras` (ojos de las 130 vistas de zonas y sectores) y omite el árbol cuya copa envolvería el ojo. Antes había 6 vistas con el ojo dentro de una copa (zona-11, zona-20, zona-23, zona-45, hoEgresados, kEstacionamiento); después, ninguna.

Total del arbolado observado: 1 189 → 1 158 árboles. Las demás unidades usan `vida-vista.js` por `vista-unidad.js` y no pasan `vedado` ni `camaras`, así que no cambian.

## Evidencia

- Exportación completa con «Guardar cambios» en este entorno, base y rama servidas aparte: `campus_editado.json`, `rutas.json`, `plano_2d.png` y `plano_2d_sin_marca.png` **idénticos byte a byte**. En los dos GLB el número de nodos no cambia (18 430 sin marca, 18 464 con marca) y ningún nodo cambia de transformación; sólo cambian los vértices de `Troncos_observados` (9 512 → 9 264, 8 por árbol) y de 14 mallas `Copas_observadas_*`. Los planos versionados se dejan como estaban (los de este entorno difieren por la GPU).
- Diagnóstico local (gancho fuera del repositorio): árboles observados sobre edificios 1 → 0; sobre canchas 7 → 0; vistas con el ojo dentro de una copa 6 → 0.
- Comprobadores: ver `MEMORIA_COMPARTIDA_CAMPUS.md`, entrada del 17 de diciembre.

## Para decidir (no se movió nada: requiere la palabra de Gabriel)

Veredictos de la verificación del 16 dic con Esri z19 y Maps (±3–5 m), consolidados aquí:

| Elemento | Veredicto | Evidencia | Propuesta |
|---|---|---|---|
| Talleres P, P1, P2, P3, W | Confirmado | Esri: 6–10 m más al norte que sus huellas; el bloque poniente coincide a ±3 m | Mover el bloque completo, no edificio por edificio |
| R | Confirmado | ~6 m al norte y ~10 m al poniente; donde el modelo lo termina hay autos | Con el bloque de talleres |
| M | Confirmado, menor | ~3 m | Dentro del error de georreferencia (~6 m) |
| J | Confirmado | Techo real x 3…35, z 20…62 (modelo z 43…72) | Correr y alargar huella |
| L | Confirmado | Techo real x 57…100; a la huella le sobran ~18 m hacia −x | Recortar huella |
| Plaza Roja | Probable | Zona roja visible x −42…−8, z 40…62 (modelo x −92…6, z 12…85); bajo copas no se distingue | Verificar en sitio antes de recortar |
| Biblioteca I | Parcial | Cuatro cuerpos escalonados hasta z ≈ 62 (modelo tres, hasta z ≈ 83) | Verificar en sitio |
| Faltantes | Confirmados | Cuarta cancha azul (x 258…272, z −20…0); construcción de techo claro (x 255…272, z −48…−28); construcciones al norte de M (x 118…172, z 122…135) | Añadir huellas |
| O | Probable | En su lugar se ve un patio con un árbol | Verificar en sitio |
| Isletas de estacionamientos, vía férrea, patio al norte de M/T | Sin verificar | — | Requiere Esri |

## Pendientes de esta ronda

- **Equipos de azotea de J, S, W, M y O** y **variación de fachadas por edificio**: no se añadieron porque requieren ver Esri (azoteas) o fotos por edificio (fachadas); inventarlos iría contra la regla del encargo.
- **13 vistas fijas** tienen una copa real entre la cámara y su objetivo (por ejemplo `llegadaD`, `jardinJK`, `explanadaCosei`); se dejan así porque los árboles son observados. Si se prefiere, se puede ajustar la cámara de esas vistas.
- Pruebas de Python con `numpy` 2.5 del entorno: `unittest` (12 errores) y `auditar_estacionamientos.py` fallan igual en la base; CI usa `numpy` 1.26.4.
