// referencia-zona-3.js · UAM Xochimilco · zona 3 (láminas 4A, 4B, 5A, 5B). Observado en Esri World Imagery z19 el 16 de diciembre de 2026.
// Sólo datos derivados para la capa de vista: no entran al GLB ni al plano 2D.
export const HILERAS = [
  // [x0, z0, x1, z1, paso entre árboles (m), radio de copa (m)]
];
export const ARBOLES = [
  // [x, z, radio de copa (m)]
  [14, 248, 5],                     // jacaranda morada en el borde poniente del estacionamiento central (4A/4B)
  [48, 243, 5],                     // jacaranda morada dentro del estacionamiento central (4B)
  [22, 289, 6],                     // jacaranda morada grande al oriente de P (4B/5B)
  [33, 291, 4.5],                   // jacaranda morada contigua a la anterior (5B)
  [-15, 415, 5.5],                  // copa oscura en el jardín al sur de S (5A), en sombra
  [-25, 438, 5.5],                  // copa oscura en el jardín al sur de S (5A)
  [-36, 440, 5],                    // copa oscura junto a la esquina oriente de N (5A)
  [33, 427, 4],                     // árbol aislado sobre el prado suroriente (5B), repuesto tras el claro
  [11, 428, 3.5],                   // árbol/palma junto a la techumbre blanca (5B), repuesto tras el claro
  [45, 410, 5],                     // grupo de copas oscuras al oriente del prado (5B), repuesto tras el claro
  [22, 400, 4.5],                   // copa al norte del prado (5B), repuesto tras el claro
];
export const CLAROS = [
  // [x0, z0, x1, z1]
  [12, 395, 52, 447],               // prado verde brillante al oriente de S: el pasto se detecta como copa (5B)
  [-31, 294, -6, 322],              // claustro de CyAD entre O, P y Q: prado con andador curvo y plazoleta, sin copas; el pasto se detecta como copa (5A, revisión de conjunto)
];
export const SETOS = [
  // [x0, z0, x1, z1, ancho (m), alto (m)]
];
export const SUELOS = [
  // {tipo, puntos: [[x, z], …]}
  {tipo: 'estacionamiento', giro: 90, puntos: [[79, 97], [103, 97], [97, 215], [78, 215]]},          // franja de autos norte-sur entre I/edificio sin huella y la vialidad perimetral oriente (4B), bajo arbolado
  {tipo: 'asfalto', puntos: [[59, 212], [73, 212], [72, 300], [59, 300]]},                            // vialidad interna norte-sur al oriente del estacionamiento central, con autos (4B)
  {tipo: 'estacionamiento', giro: 90, puntos: [[59, 300], [72, 300], [70, 422], [58, 422]]},          // carril con autos y camiones estacionados en fila al oriente de AC/AB y del prado (5B)
  {tipo: 'estacionamiento', giro: 0, puntos: [[18, 290], [60, 290], [60, 312], [18, 312]]},           // filas de autos al norte de AC, entre P y la vialidad (4B/5B)
  {tipo: 'asfalto', puntos: [[-107, 185], [-100, 185], [-98, 225], [-97, 262], [-95, 300], [-101, 300], [-104, 262], [-106, 225]]}, // carril de servicio pegado a la barda poniente, con un autobús a la altura de CÓMPUTO (4A)
  {tipo: 'pavimento', puntos: [[-50, 174], [-36, 170], [-25, 176], [-26, 187], [-42, 188], [-50, 182]]}, // explanada gris con trazos curvos al suroriente de U (4A)
  {tipo: 'pavimento', puntos: [[-64, 352], [-51, 352], [-51, 366], [-58, 369], [-64, 364]]},          // plazoleta/escalinata de concreto entre R y S (5A)
  {tipo: 'huella', puntos: [[54, 166], [77, 166], [77, 211], [36, 211], [36, 176], [54, 176]]},       // edificio de teja roja al sur de I que el modelo no tiene (4B)
  {tipo: 'huella', puntos: [[21, 186], [36, 186], [36, 207], [21, 207]]},                             // carpa blanca adosada al poniente de ese edificio (4B)
  {tipo: 'huella', puntos: [[6, 358], [12, 358], [12, 448], [6, 448]]},                               // techumbre blanca alargada norte-sur al oriente de S (5A/5B)
];
