// referencia-zona-1.js · UAM Cuajimalpa · zona 1 (láminas 1A, 1B, 2A, 2B). Observado en Esri World Imagery z19 el 16 de diciembre de 2026.
// Sólo datos derivados para la capa de vista: no entran al GLB ni al plano 2D.
export const HILERAS = [
  // [x0, z0, x1, z1, paso entre árboles (m), radio de copa (m)]
  // Sin entradas: todo el arbolado evidente dentro del predio ya lo marca el muestreo automático.
];
export const ARBOLES = [
  // [x, z, radio de copa (m)]
  // Sin entradas: los árboles sueltos junto a las canchas y en la isleta de acceso ya están en el modelo.
];
export const CLAROS = [
  // [x0, z0, x1, z1]  ← la sombra de la Torre III sobre la explanada/vialidad del lado noroeste se detecta como copas;
  // en la imagen se ven las juntas del pavimento bajo la sombra. Escalonados para seguir la diagonal de la fachada.
  [-48, -40, -38, -26],             // sombra de la torre sobre pavimento, extremo poniente
  [-38, -34, -28, -18],             // sombra de la torre sobre pavimento
  [-28, -28, -18, -11],             // sombra de la torre sobre pavimento
  [-18, -22, -8, -4],               // sombra de la torre sobre pavimento
  [-8, -16, 2, 3],                  // sombra de la torre sobre pavimento
  [2, -12, 8, 2],                   // sombra de la torre sobre pavimento, extremo oriente
  [-70, 76, -25, 104],              // revisión de conjunto: los árboles de esta franja son reales, pero tapaban la celosía, el Ágora y las letras «soy uam» desde la vista documentada «Fachada · celosía»; quedan los del modelo
];
export const SETOS = [
  // [x0, z0, x1, z1, ancho (m), alto (m)]
];
export const SUELOS = [
  // {tipo, puntos: [[x, z], …]}
  {tipo: 'estacionamiento', giro: 42, color: '#96705c', puntos: [[22, -102], [28, -106], [41, -100], [37, -94], [31, -90], [24, -97]]},   // autos estacionados sobre piso rojizo/tierra entre el techo blanco en L y la cancha poniente; el plano trae pasto. Hilera de autos de (28,-104) a (37,-96), girada de +x hacia +z
  {tipo: 'pavimento', puntos: [[-65, 94], [-72, 99], [-74, 107], [-67, 117], [-62, 112], [-68, 106], [-67, 100], [-60, 96]]},   // andador serpenteante de concreto (≈4 m) que baja del Ágora al jardín sur, tramo alto
  {tipo: 'pavimento', puntos: [[-67, 117], [-56, 121], [-50, 129], [-47, 136], [-42, 134], [-45, 126], [-51, 118], [-62, 112]]},   // mismo andador, tramo bajo hasta las construcciones de la punta sur
  {tipo: 'huella', puntos: [[35, -131], [40, -128], [35.5, -119], [30.5, -122]]},     // techo blanco alargado (≈6×11 m) al sur de la caseta de acceso norte
  {tipo: 'huella', puntos: [[35, -134], [39, -137], [46, -131.5], [42, -128]]},       // caseta de acceso norte: techos gris y verde oscuro pegados al lindero
  {tipo: 'huella', puntos: [[98, -103], [104, -100], [96, -87.5], [90.5, -91]]},      // edificio de techo de teja roja (≈7×15 m) al oriente de la cancha de basquetbol, junto al lindero norte
  {tipo: 'huella', puntos: [[-45.5, 117.5], [-38.5, 112.5], [-34, 118], [-41, 124]]}, // techo blanco a dos aguas (≈8×8 m) en el jardín sur, al sureste del arriate circular
  {tipo: 'huella', puntos: [[-55.5, 135.5], [-49, 134], [-46, 141], [-52, 144.5]]},   // construcción de techo claro en la punta sur del predio
  {tipo: 'huella', puntos: [[-48.5, 134.5], [-38, 133], [-37, 136], [-47, 138.5]]},   // segunda construcción baja de techo claro en la punta sur
];
