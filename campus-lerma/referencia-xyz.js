// referencia-xyz.js · UAM Lerma · cotejo XYZ del 30 de diciembre de 2026: Google Maps, capas Mapa y Satélite, sólo como medida.
// Cada punto se leyó en la vista registrada en docs/revision-2500/xyz/lerma y se pasó a X/Z con la georreferencia de la unidad, redondeado a 0,5 m.
// Capa de vista: no cambia edificios, rutas, plano ni GLB. Los formatos de FILAS y CANCHAS están en campus/estacionados-unidad.js.
// La superficie verde al sur de A2 (x −392…−274, z −82…−66) sigue como estaba: tiene tres paños, dos pasillos claros y casetas encima, y no parece agua. La decide Gabriel.
export const HILERAS = [
  [-202, -62.8, -158, -62, 4.4, 3.2],   // seto alto del lindero sur, casi continuo
  [-154, -62, -67, -61.5, 4.4, 3.3],
  [-67, -61.5, 105, -58, 4.4, 3.3],
];
export const ARBOLES = [
  [-377.5, -228, 4],
  [-369, -228, 4],
  [-359.5, -232.5, 3.5],
  [-66, -112, 4],
  [-51.5, -122, 5],
  [-41, -124, 5],
  [-30.5, -123, 5],
  [-59.5, -95.5, 5],
  [-49, -95.5, 5.5],
  [-38, -93.5, 5.5],
  [-27.5, -90, 5],
  [-8, -112, 5.5],
  [-19.5, -108.5, 3.5],
  [-9, -131.5, 4],
  [10, -91, 5.5],
  [-65, -85, 3],
  [-26.5, -146, 3.5],
  [-5, -112, 4],
  [37.5, -121, 3],
  [40, -108.5, 4],
  [53, -104.5, 3],
  [74.5, -109, 1.8],
  [37.5, -89, 4],
  [111, -127.5, 2.2],
  [167, -114, 2.5],
  [166.5, -78.5, 3.5],
  [185, -55.5, 5.5],
  [114.5, -56.5, 4.5],
  [213.5, -93, 3],
  [233.5, -92.5, 2.4],
  [204.5, -85.5, 3.6],
  [212.5, -79.5, 4],
  [225.5, -77.5, 5],
  [200.5, -67.5, 5],
  [221.5, -66, 4],
  [227, -60, 3.5],
  [260, -77, 3.5],
  [279, -69.5, 4],
  [297.5, -74, 6],
  [302.5, -91, 2.8],
  [322.5, -88.5, 6],
  [346.5, -92, 4.5],
  [352.5, -115, 4],
  [364.5, -104.5, 5],
  [363, -116.5, 4.5],
  [367.5, -88.5, 5],
];
export const CLAROS = [];
export const SETOS = [];
export const SUELOS = [
  {tipo: 'concreto', color: '#9d978c', reemplaza: true, puntos: [[115.8, -216.5], [165, -212], [171, -206.5], [148, -184.5], [122.5, -154.5], [60, -152], [94, -190], [108.5, -206]]},   // estacionamiento de F: hileras en diagonal
  {tipo: 'concreto', color: '#9d978c', reemplaza: true, puntos: [[303, -185], [358, -187], [358.5, -157], [305, -158]]},   // estacionamiento de G
  {tipo: 'huella', base: 2.5, alto: 0.2, color: '#e8e6de', puntos: [[147.5, -187], [167.5, -206.5], [171, -203], [151, -183.5]]},
];
export const FILAS = [
  {a: [116.5, -212], b: [162, -211], lado: -1, ocupacion: 0.6},
  {a: [111.5, -189], b: [76, -155.5], ocupacion: 0.3},   // hileras en diagonal, paralelas a la fachada de F
  {a: [139, -193.5], b: [101.5, -158], ocupacion: 0.4},
  {a: [146.5, -182], b: [125, -161.5], lado: -1, ocupacion: 0.5},
  {a: [110, -211.5], b: [96, -197.5], lado: 1, ocupacion: 0.2, paso: 3.6},
  {a: [308.5, -184], b: [344, -184.5], lado: -1, ocupacion: 0.8},
  {a: [312, -170], b: [345, -170], cordon: true, ocupacion: 0.8},
  {a: [307, -158.8], b: [329, -158.8], lado: 1, ocupacion: 0.8},
  {a: [337, -158.8], b: [353, -158.8], lado: 1, ocupacion: 0.8},
  {a: [357.8, -184], b: [357.8, -167.5], lado: -1, ocupacion: 0.7},
];
export const CANCHAS = [];
export const SIN_ARBOLES = [
  [[-392, -252], [45, -252], [45, -172], [-392, -172]],   // patio de obra y baldío: pasto alto y tierra, sin copas
  [[201, -140.5], [290, -148], [341, -150.5], [342, -113], [293.5, -94], [246, -83], [197, -100]],   // prado al oriente de la terracería
  [[-72, -80], [-72, -152], [190, -140], [190, -66], [-72, -66]],   // los árboles de esta franja se situaron uno por uno
];
export const OCULTAR = [];
