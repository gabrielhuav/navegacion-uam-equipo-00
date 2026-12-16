// referencia-zona-1.js · Vegetación observada a mano en la franja x de -390 a -130 m del modelo (z de -150 a 170).
// Fuentes: vista satelital de Google Maps y Esri World Imagery, consultadas en diciembre de 2026, y fotos aéreas públicas.
// Sólo datos derivados (trazos y posiciones aproximadas en metros del modelo); las imágenes no se guardan. No es un inventario.
// Sólo afecta la vista del visor: nada de esto entra al GLB ni al plano 2D.

/** Hileras de árboles: [x0, z0, x1, z1, separación, radio de copa]. */
export const HILERAS = [
  [-136, 129.5, -256, 129.5, 8, 4.8],   // franja arbolada continua al norte (junto a la barda), detrás de F y C: fila del fondo
  [-140, 124.8, -252, 124.8, 8, 5.0],   // misma franja norte, fila del frente (la copa real llega hasta el estacionamiento)
  [-262, 128, -332, 128, 7.5, 4.6],     // franja arbolada al norte del estacionamiento nororiente: rellena huecos
  [-232, -65, -258, -65, 6.5, 4.8],     // copas densas entre el extremo poniente-sur de D y el estacionamiento sur
];

/** Árboles o grupos sueltos: [x, z, radio de copa]. */
export const ARBOLES = [
  [-138, -40, 5.0],   // arboleda cerrada al sur de E / oriente de D: la imagen no muestra pasto abierto aquí
  [-147, -44, 5.2],   // ídem
  [-155, -38, 4.8],   // ídem
  [-141, -50, 5.0],   // ídem
  [-151, -53, 4.6],   // ídem
];

/** Rectángulos [x0, z0, x1, z1] donde la imagen NO muestra árboles y el muestreo automático sí los puso. */
export const CLAROS = [
  [-319, -32, -268.5, 25],  // Edificio A en su sitio real (huella del modelo desde el 16 dic 2026: x −315.9…−271.6, z −25.3…21.7) con 3 m de margen: sin árboles
  [-293, 78.6, -205, 84.1], // andador de la Puerta 5 al norte de B, hasta la fachada de C (paths[9] desde el 16 dic 2026) con 1.2 m de margen: sin troncos
  [-361.5, 42.1, -356.4, 79.8], // enlace entre la Puerta 4 y la Puerta 5 junto a la reja (paths[10] desde el 16 dic 2026) con 1.2 m de margen: sin troncos
  [-341, 56, -328, 77],    // claro de tierra con andador al sur del estacionamiento nororiente
  [-362, 120, -336, 136],   // esquina nororiente: rampa y losa de concreto junto al puente, sin árboles
];

/** Setos bajos: [x0, z0, x1, z1, ancho, alto]. */
export const SETOS = [
  [-290, -72, -307, -72, 3.0, 1.2],   // seto recortado, largo y recto, entre el estacionamiento central-oriente y el carril sur
];
