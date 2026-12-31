// referencia-zona-2.js · UAM Xochimilco · zona 2 (láminas zona_3A y zona_3B). Observado en Esri World Imagery z19 el 16 de diciembre de 2026.
// Sólo datos derivados para la capa de vista: no entran al GLB ni al plano 2D.
export const HILERAS = [
  // [x0, z0, x1, z1, paso entre árboles (m), radio de copa (m)]
  // Sin entradas: el muestreo automático ya cubre el arbolado visible de la zona.
];
export const ARBOLES = [
  // [x, z, radio de copa (m)]
  // Sin entradas: no se vieron copas evidentes sin círculo.
];
export const CLAROS = [
  // [x0, z0, x1, z1]
  [27, -29, 87, 12],                // interior del estacionamiento central (entre C y K): los círculos caen sobre hileras de autos y asfalto
];
export const SETOS = [
  // [x0, z0, x1, z1, ancho (m), alto (m)]
  // Sin entradas: no se distinguen setos lineales con claridad.
];
export const SUELOS = [
  // {tipo, puntos: [[x, z], …]}
  {tipo: 'asfalto', puntos: [[-110, -98], [-84, -98], [-90, -45], [-114, -45]]},                          // patio de servicio poniente entre ALMACEN y H: asfalto gris con vehículos
  {tipo: 'asfalto', puntos: [[-116, -45], [-90, -45], [-90, -28], [-107, -24], [-114, -24]]},             // continuación sur del patio de servicio hasta el remate de H
  {tipo: 'estacionamiento', giro: 90, puntos: [[-97, -98], [-86, -98], [-91, -45], [-99, -45]]},          // fila de camionetas blancas estacionadas pegadas al costado poniente de H
  {tipo: 'estacionamiento', giro: 90, puntos: [[-125, -10], [-106, -10], [-105, 36], [-122, 36]]},        // estacionamiento poniente junto a la barda: autos en columna sobre el lindero
  {tipo: 'pavimento', puntos: [[-124, -24], [-107, -24], [-107, -11], [-123, -11]]},                      // plancha de concreto claro al sur de las carpas
  {tipo: 'huella', puntos: [[-126, -52], [-116, -52], [-114, -25], [-124, -25]]},                         // carpas/cubiertas blancas alineadas al sur de ALMACEN, junto a la barda
  {tipo: 'pavimento', puntos: [[-46, -98], [-34, -98], [-33, -94], [-36, -89], [-44, -89], [-47, -94]]},  // mitad sur de la glorieta circular pavimentada del jardín entre H y M (centro aprox. -40, -95)
  {tipo: 'tierra', puntos: [[40, -46], [86, -46], [88, -34], [38, -34]]},                                 // franja de tierra/pasto seco entre C y el estacionamiento central
  {tipo: 'huella', puntos: [[87, -89], [101, -89], [100, -48], [86, -48]]},                               // edificio de azotea plana gris-beige adosado al oriente de C
  {tipo: 'estacionamiento', giro: 90, puntos: [[88, 58], [96, 58], [91, 97], [83, 97]]},                  // autos en batería al oriente de K, sobre la vialidad interna
];
