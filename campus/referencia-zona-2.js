// referencia-zona-2.js · Vegetación observada a mano en la franja x de -130 a 130 m del modelo (z de -150 a 170).
// Fuentes: vista satelital de Google Maps y Esri World Imagery, consultadas en diciembre de 2026, y fotos aéreas públicas.
// Sólo datos derivados (trazos y posiciones aproximadas en metros del modelo); las imágenes no se guardan. No es un inventario.
// Sólo afecta la vista del visor: nada de esto entra al GLB ni al plano 2D.

/** Hileras de árboles: [x0, z0, x1, z1, separación, radio de copa]. */
export const HILERAS = [
  [8, 131.5, 122, 131.5, 8, 4.5],     // copas continuas junto a la barda norte, detrás del patio de servicio de M y T
  [-58, 131.5, -128, 131.5, 8, 4.5],  // copas continuas junto a la barda norte, al norte del patio de tierra y del edificio G
  [110, 28, 110, 54, 7, 4.2],         // franja arbolada entre el poniente del edificio L y las naves P1 (tramo sur)
  [110, 77, 110, 98, 7, 4.2],         // misma franja entre L y P1 (tramo norte, hasta el costado de M)
];

/** Árboles o grupos sueltos: [x, z, radio de copa]. */
export const ARBOLES = [
  // Copas muy oscuras al norte del edificio G que el muestreo no detectó
  [-86, 123, 5.0],
  [-97, 126, 4.8],
  // Bosquete entre el oriente del edificio G y la explanada roja (la imagen muestra copa cerrada de x -52 a -88, z 12 a 90;
  // el modelo tiene ahí pavimento de la Plaza Roja). Se evitan la jardinera central, la estatua y el pedestal del modelo.
  [-85, 80, 4.5], [-77, 81, 4.5], [-61, 80, 4.5],
  [-76, 72, 4.2], [-60, 70, 4.2],
  [-62, 62, 4.0], [-77, 62, 4.0],
  [-87, 57, 4.2], [-78, 51, 4.5], [-86, 49, 4.0],
  [-69, 48, 4.3], [-79, 42, 4.0], [-66, 39, 4.0],
  [-87, 33, 4.5], [-63, 33, 4.5], [-77, 28, 4.5],
  [-85, 26, 4.0], [-60, 25, 4.2], [-68, 22, 4.0],
  // Franja arbolada entre la explanada roja y el norte del edificio H (z 17 a 33)
  [-9, 24, 4.0], [-18, 27, 4.5], [-26, 23, 4.5], [-35, 28, 4.2], [-42, 23, 4.5], [-49, 27, 4.3], [-52, 19, 4.0],
  // Borde poniente de la arboleda al sur del edificio E, junto a HO
  [-88, -14, 4.5], [-90, -24, 4.5], [-93, -34, 4.3],
];

/** Rectángulos [x0, z0, x1, z1] donde la imagen NO muestra árboles y el muestreo automático sí los puso. */
export const CLAROS = [
  [-82, 95, -66, 116.5],              // patio de tierra con cobertizo entre el edificio I y el G: suelo desnudo
];

/** Setos bajos: [x0, z0, x1, z1, ancho, alto]. */
export const SETOS = [
];
