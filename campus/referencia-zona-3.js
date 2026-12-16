// referencia-zona-3.js · Vegetación observada a mano en la franja x de 130 a 390 m del modelo (z de -150 a 170).
// Fuentes: vista satelital de Google Maps y Esri World Imagery, consultadas en diciembre de 2026, y fotos aéreas públicas.
// Sólo datos derivados (trazos y posiciones aproximadas en metros del modelo); las imágenes no se guardan. No es un inventario.
// Sólo afecta la vista del visor: nada de esto entra al GLB ni al plano 2D.
// Nota: en talleres (P, R, W, S) el modelo queda 5–12 m al sur de la imagen; ahí las posiciones se ajustaron a las
// franjas y banquetas del modelo, no a la coordenada cruda de la imagen.

/** Hileras de árboles: [x0, z0, x1, z1, separación, radio de copa]. */
export const HILERAS = [
  [349, 140, 335, 101, 6.5, 4.5], // arbolado continuo al oeste de la cancha de pasto sintético, entre la cancha y la vía
  [326, 96, 324, 66, 7, 4],       // copas pegadas a la fachada oeste del edificio Q
  [206, -8.5, 136, -8.5, 8, 4.6], // franja arbolada continua a lo largo de la fachada sur de P (talleres), frente a W y R
  [229, -26, 212, -26, 6, 3.8],   // árboles en la franja verde al norte de R, al oeste del quiosco
];

/** Árboles o grupos sueltos: [x, z, radio de copa]. */
export const ARBOLES = [
  [152, -61.5, 2.6], // palma/arbusto alto en la jardinera frente a la fachada sur de W
  [146, -61.5, 2.6], // ídem, jardinera sur de W
  [135, -61.5, 3],   // mancha verde en el extremo este de la jardinera sur de W
];

/** Rectángulos [x0, z0, x1, z1] donde la imagen NO muestra árboles y el muestreo automático sí los puso. */
export const CLAROS = [
  [308, 101, 333.5, 118], // cancha de pasto sintético (verde oscuro liso): el muestreo la tomó por copas
  [253, -43, 266, -29],   // techo claro de una construcción pequeña al oeste de R (no hay árboles encima)
];

/** Setos bajos: [x0, z0, x1, z1, ancho, alto]. */
export const SETOS = [
];
