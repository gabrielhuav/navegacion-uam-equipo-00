// referencia-xyz.js · UAM Xochimilco · cotejo XYZ del 30 de diciembre de 2026: Google Maps, capas Mapa y Satélite, sólo como medida.
// Cada punto se leyó en la vista registrada en docs/revision-2500/xyz/xochimilco y se pasó a X/Z con la georreferencia de la unidad, redondeado a 0,5 m.
// Capa de vista: no cambia edificios, rutas, plano ni GLB. Los formatos de FILAS y CANCHAS están en campus/estacionados-unidad.js.
// Al sur del edificio S el inventario trae un estacionamiento; Mapa y Satélite muestran el Jardín Ometéotl (prado, árboles y andador techado).
export const HILERAS = [];
export const ARBOLES = [
  [17, 217.5, 6],
  [19, 236, 6],
  [30, 237.5, 6],
  [50.5, 240.5, 6],
  [16.5, 257, 6],
  [28, 256.5, 6],
  [49.5, 258, 6],
  [61.5, 259, 6],
  [25.5, 275.5, 6],
  [39.5, 276.5, 6],
  [62.5, 278.5, 6],
  [23, 293, 6],
  [31.5, 294, 6],
  [44, 295, 6],
  [56.5, 296, 6],
  [23, 366.5, 5],
  [31, 364, 3.5],
  [19.5, 373, 5],
  [31, 373.5, 3.5],
  [49.5, 365, 4.5],
  [53.5, 374, 5],
  [39, 388, 5.5],
  [50, 393.5, 5.5],
  [18, 391.5, 6],
  [28.5, 400, 5.5],
  [21.5, 410.5, 5.5],
  [44.5, 404, 6],
  [28.5, 425, 2.5],
  [14, 429, 3],
  [48, 434, 4],
  [51.5, 421.5, 3.5],
  [32, 433.5, 3.5],
  [13.5, 451, 4.5],
  [-36, 418, 4],
  [-26.5, 418.5, 4.5],
  [-15.5, 431.5, 6],
  [-8.5, 426.5, 6],
  [-5, 418.5, 5],
  [-22.5, 442, 4],
  [-26, 454, 5],
  [-15.5, 447.5, 6.5],
  [90, -250, 5.5],
  [88.5, -229, 5],
  [108, -255, 5.5],
  [107, -232, 5.5],
  [106, -213, 5],
];
export const CLAROS = [];
export const SETOS = [];
export const SUELOS = [
  {tipo: 'pasto', reemplaza: true, puntos: [[14.5, 360.5], [56.5, 366], [55.5, 456], [-38.5, 456], [-39.5, 416.5], [14, 416.5]]},   // Jardín Ometéotl y prado al sur de S, donde el inventario trae cajones
  {tipo: 'pavimento', puntos: [[-39, 417], [-33.5, 417], [-28, 424], [-25.5, 433], [-29, 443], [-38, 445]]},
  {tipo: 'asfalto', reemplaza: true, puntos: [[30.5, -32], [99, -24], [95.5, 24], [28, 17.5]]},   // estacionamiento principal
  {tipo: 'asfalto', reemplaza: true, puntos: [[8.5, 211], [74, 214.5], [69.5, 312], [12, 311.5]]},   // estacionamiento arbolado entre L y AB
];
export const FILAS = [
  {a: [48.5, -18], b: [46, 15], ocupacion: 0.8},   // tres hileras dobles y dos sencillas, norte-sur
  {a: [65.5, -18], b: [63, 16], ocupacion: 0.8},
  {a: [82, -14.5], b: [79.5, 17], ocupacion: 0.8},
  {a: [31.5, -21], b: [29, 16], lado: 1, ocupacion: 0.8},
  {a: [97, -20], b: [94.7, 17], lado: -1, ocupacion: 0.8},
  {a: [54, -30], b: [90, -26], lado: -1, ocupacion: 0.8},
  {a: [24.5, 221], b: [67, 224.4], ocupacion: 0.9},   // hilera doble al norte; las demás van inclinadas entre los árboles
  {a: [15, 238], b: [66, 240.8], giro: 38, ocupacion: 0.7},
  {a: [15, 256], b: [66, 258.8], giro: 38, ocupacion: 0.7},
  {a: [15, 275.5], b: [66, 278.3], giro: 38, ocupacion: 0.7},
  {a: [47, 294.8], b: [66, 295.8], giro: 38, ocupacion: 0.7},
  {a: [47, 312], b: [61, 313], lado: 1, ocupacion: 0.8},
  {a: [81, -265], b: [79.5, -206], lado: 1, giro: 30, ocupacion: 0.7},   // estacionamiento norte, bajo los árboles
  {a: [99, -265], b: [97, -206], giro: 30, ocupacion: 0.7},
  {a: [121, -262], b: [117, -206], lado: -1, giro: 30, ocupacion: 0.7},
];
export const CANCHAS = [
  {tipo: 'futbol', centro: [-105.7, -370.7], ancho: 56, largo: 106, giro: -5, margen: 1, color: '#4f8a4a'},   // Axolotl
  {tipo: 'futbol', centro: [-12.5, -281.6], ancho: 62, largo: 105, giro: -5, margen: 2, color: '#64934f'},   // Ehécatl
  {tipo: 'futbolrapido', centro: [-47.3, -374.4], ancho: 23.5, largo: 55, y: .37, giro: -4.5, margen: 0.8, color: '#33544a'},   // Tzompantli
  {tipo: 'basquet', centro: [-126.8, -228], ancho: 14.5, largo: 32, giro: -4, margen: 0.8, color: '#54719f'},
  {tipo: 'voley', centro: [-68.3, -207.8], ancho: 16, largo: 22.5, y: .37, giro: -4, margen: 2.6, color: '#c07b74'},   // Kueyatl
  {tipo: 'voley', centro: [-55.4, -207.3], ancho: 10.8, largo: 20.5, y: .375, giro: -4, margen: 1, color: '#465680'},
  {tipo: 'voley', centro: [-41, -202.5], ancho: 13, largo: 31.5, y: .37, giro: 86, margen: 1, color: '#5a78ab'},
];
export const SIN_ARBOLES = [];
export const OCULTAR = [
  'Campo_y_pista', 'Cancha_aproximada_0', 'Estacionamiento_editable_parking_2',   // el campo único y su pista cerrada, y los cajones del jardín
];
