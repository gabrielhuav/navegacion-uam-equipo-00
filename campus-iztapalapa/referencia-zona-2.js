// referencia-zona-2.js · UAM Iztapalapa · zona 2 (láminas zona_3A y zona_3B). Observado en Esri World Imagery z19 el 16 de diciembre de 2026.
// Sólo datos derivados para la capa de vista: no entran al GLB ni al plano 2D.
export const HILERAS = [
  // [x0, z0, x1, z1, paso entre árboles (m), radio de copa (m)]
  [-62, -71, -42, -66, 7, 3.5],     // copas oscuras entre la vialidad diagonal y la fachada norte de E
];
export const ARBOLES = [
  // [x, z, radio de copa (m)]
  [-38, 15, 6],                     // árbol grande al sur de la plaza oriente de F, junto a G
  [11, -91, 4.5],                   // masa de copas al oriente de M_CAF (norte)
  [15, -82, 4.5],                   // masa de copas al oriente de M_CAF (centro)
  [10, -74, 4],                     // masa de copas al oriente de M_CAF (sur), junto a la vialidad
  [42, -2, 4.5],                    // jacaranda morada entre D y C
  [49, 2, 4],                       // jacaranda morada entre D y C
  [-12, 30, 4.5],                   // jacaranda morada al poniente de C
];
export const CLAROS = [
  // [x0, z0, x1, z1]
  [-155, -10, -126, 6],             // azotea con paneles del edificio cuadrado poniente: se detecta como copa
];
export const SETOS = [];
export const SUELOS = [
  // {tipo, puntos: [[x, z], …]}
  {tipo: 'tierra', puntos: [[-178, -100], [-150, -98], [-150, -60], [-160, -50], [-164, 5], [-180, 5]]},   // franja de terreno desnudo con rocas entre la barda poniente y los edificios
  {tipo: 'estacionamiento', giro: 12, puntos: [[-176, -123], [-116, -123], [-114, -100], [-124, -97], [-176, -108]]},   // extremo sur del estacionamiento norponiente (sigue en zona 1)
  {tipo: 'estacionamiento', giro: 108, puntos: [[60, -123], [105, -123], [85, -50], [48, -58], [47, -90], [60, -93]]},   // estacionamiento oriente junto a la barda; hileras paralelas a la barda
  {tipo: 'asfalto', puntos: [[-122, -103], [-88, -93], [-38, -80], [10, -67], [48, -58], [84, -49], [80, -41], [46, -50], [10, -58], [-38, -72], [-88, -86], [-122, -96]]},   // vialidad interna diagonal: une los dos estacionamientos pasando al sur de M_CAF, con autos en batería
  {tipo: 'asfalto', puntos: [[86, -43], [168, -26], [166, -16], [128, -24], [86, -35]]},   // calle interna con autos entre la barda nororiente y la fachada norte de D
  {tipo: 'asfalto', puntos: [[158, -22], [170, -22], [163, 6], [156, 11], [147, 42], [144, 58], [136, 58], [140, 40], [148, 8], [153, -2]]},   // carril de servicio junto a la barda oriente, con camionetas estacionadas, al oriente de H
  {tipo: 'pavimento', puntos: [[-112, -45], [-98, -42], [-106, 8], [-100, 24], [-121, 27], [-121, 14]]},   // plaza de concreto claro entre el edificio cuadrado poniente y F
  {tipo: 'pavimento', puntos: [[-160, 6], [-121, 15], [-121, 27], [-160, 18]]},   // explanada con mesas al sur del edificio cuadrado poniente
  {tipo: 'pavimento', puntos: [[-63, 12], [-45, 12], [-44, 30], [-59, 32]]},   // prolongación sur de la plaza oriente de F (concreto claro)
  {tipo: 'duela', puntos: [[-49, -13], [-36, -11], [-38, 3], [-51, 1]]},   // cancha de concreto con trazos pintados en la plaza oriente de F
  {tipo: 'huella', puntos: [[-127, -98], [-66, -79], [-73, -39], [-131, -57]]},   // edificio grande con tragaluces azules al norponiente de E; el modelo no lo tiene
  {tipo: 'huella', puntos: [[-147, -92], [-133, -95], [-138, -48], [-147, -52]]},   // cuerpo anexo poniente del edificio de tragaluces
  {tipo: 'huella', puntos: [[-148, -53], [-112, -46], [-121, 14], [-162, 3]]},   // edificio cuadrado con patio/tragaluz central y paneles solares, al poniente de F; el modelo no lo tiene
  {tipo: 'huella', puntos: [[-103, -119], [-52, -109], [-53, -93], [-107, -99]]},   // dos naves largas de cubierta ocre al poniente de M_CAF (¿techumbres?)
  {tipo: 'huella', puntos: [[11, -117], [44, -112], [42, -98], [10, -103]]},   // cubierta gris reticulada (pérgola o invernadero) al oriente de M
  {tipo: 'huella', puntos: [[46, -107], [58, -105], [57, -92], [45, -94]]},   // caseta blanca en la orilla poniente del estacionamiento oriente
  {tipo: 'huella', puntos: [[-17, -17], [-7, -17], [-7, -9], [-17, -9]]},   // cubierta blanca pequeña (carpa o quiosco) al oriente de la plaza de F
];
