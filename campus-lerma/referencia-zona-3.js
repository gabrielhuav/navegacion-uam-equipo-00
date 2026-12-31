// referencia-zona-3.js · UAM Lerma · zona 3 (láminas 2C, 2D, 3C, 3D). Observado en Esri World Imagery z19 el 16 de diciembre de 2026.
// Sólo datos derivados para la capa de vista: no entran al GLB ni al plano 2D.
export const HILERAS = [
  // [x0, z0, x1, z1, paso entre árboles (m), radio de copa (m)]
  [258, 245, 372, 247, 9, 5],       // cortina de árboles altos y oscuros sobre el lindero sur (en sombra, sin círculo)
  [255, 235, 285, 236, 10, 5],      // segunda fila de copas oscuras al norte de la cortina sur
];
export const ARBOLES = [
  // [x, z, radio de copa (m)]
  [162, 238, 6],                    // macizo de árboles grandes al pie del camino de terracería, lindero sur
  [172, 231, 6],                    // mismo macizo, copa norte
  [175, 245, 5.5],                  // mismo macizo, copa sur
  [187, 236, 5],                    // árbol grande donde termina el camino de terracería
];
export const CLAROS = [
  // [x0, z0, x1, z1]
  [230, -60, 274, -30],             // pradera verde al nororiente: el pasto se detecta como copa
  [124, 132, 174, 175],             // pradera verde/humedal al surponiente: el pasto se detecta como copa
  [186, 148, 202, 174],             // franja de pasto verde al oriente del camino de terracería
];
export const SETOS = [
];
export const SUELOS = [
  // Claros de suelo desnudo y praderas (grandes primero)
  {tipo: 'tierra', puntos: [[253, -23], [308, -25], [312, -5], [308, 14], [268, 14], [262, -4]]},        // gran claro de tierra clara al centro del brazo, sin árboles
  {tipo: 'tierra', puntos: [[320, 17], [352, 13], [358, 28], [325, 31]]},                               // prolongación suroriente del claro de tierra
  {tipo: 'tierra', puntos: [[313, -81], [340, -82], [343, -66], [318, -63]]},                           // claro de tierra al nororiente
  {tipo: 'tierra', puntos: [[135, 3], [165, 0], [168, 18], [158, 30], [138, 28]]},                      // claro de tierra con matorral ralo al poniente del camino
  {tipo: 'tierra', puntos: [[278, 135], [310, 130], [318, 150], [312, 175], [290, 172], [280, 158]]},   // claro de pastizal seco/tierra en el cuadrante sur
  {tipo: 'tierra', puntos: [[185, 131], [207, 131], [207, 146], [185, 146]]},                           // mancha de suelo blanquecino junto al camino
  {tipo: 'pasto', puntos: [[228, -60], [285, -62], [280, -40], [268, -28], [248, -28], [235, -40]]},    // pradera verde intensa (posible humedal estacional)
  {tipo: 'pasto', puntos: [[122, 131], [175, 129], [175, 176], [122, 176]]},                            // pradera verde intensa al surponiente (posible humedal estacional)
  {tipo: 'pasto', puntos: [[185, 148], [202, 146], [202, 174], [185, 176]]},                            // franja verde al oriente del camino
  {tipo: 'tierra', puntos: [[186, 84], [198, 84], [198, 104], [186, 104]]},                             // patio de tierra al poniente de la construcción de techo azulado
  // Caminos de terracería
  {tipo: 'tierra', puntos: [[-28, -77], [40, -76], [80, -77], [100, -81], [140, -82.5], [190, -82], [190, -78], [140, -78.5], [100, -77], [80, -73], [40, -72], [-28, -73]]},   // camino de terracería oriente-poniente al norte del lindero interior de la «L»
  {tipo: 'tierra', puntos: [[181, -91], [190, -71], [190, -46], [188, -21], [185.5, 41], [187, 68], [191, 68], [189.5, 41], [192, -21], [194, -46], [194, -71], [185, -91]]},    // camino de terracería norte-sur, tramo norte
  {tipo: 'tierra', puntos: [[184, 72], [179, 90], [178, 136], [178, 186], [177, 230], [181, 230], [182, 186], [182, 136], [183, 90], [188, 72]]},                               // camino de terracería norte-sur, tramo sur (muere en los árboles del lindero)
  {tipo: 'tierra', puntos: [[118, 68], [262, 69], [262, 72], [118, 71]]},                               // brecha oriente-poniente que cruza el camino a la altura de z 70
  {tipo: 'tierra', puntos: [[368, 26], [372, 26], [372, 104], [371, 190], [367, 190], [368, 104]]},     // brecha clara paralela al lindero oriente, entre dos filas de árboles
  // Construcciones que el modelo no tiene
  {tipo: 'huella', puntos: [[138, -56], [172, -56], [172, -47], [138, -47]]},                           // nave larga de cubierta blanca (tipo invernadero)
  {tipo: 'huella', puntos: [[189, 23], [203, 23], [203, 33], [189, 33]]},                               // construcción pequeña de cubierta gris junto al camino
  {tipo: 'huella', puntos: [[198, 82], [212, 82], [212, 103], [198, 103]]},                             // construcción de techo de lámina azulada
  {tipo: 'huella', puntos: [[225, 232], [231, 232], [231, 238], [225, 238]]},                           // caseta blanca cerca del lindero sur
];
