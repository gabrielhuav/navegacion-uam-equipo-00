// referencia-zona-3.js · UAM Iztapalapa · zona 3 (láminas 4A, 4B, 5A, 5B). Observado en Esri World Imagery z19 el 16 de diciembre de 2026.
// Sólo datos derivados para la capa de vista: no entran al GLB ni al plano 2D.
export const HILERAS = [
  // [x0, z0, x1, z1, paso entre árboles (m), radio de copa (m)]
];
export const ARBOLES = [
  // [x, z, radio de copa (m)]
  [-12, 122, 5],                    // masa de copas oscuras al sur de la explanada (entre L y R), sin círculo
  [-2, 127, 5],                     // misma masa arbolada
  [8, 122, 5],                      // misma masa arbolada
  [16, 130, 4.5],                   // extremo oriente de la masa arbolada
];
export const CLAROS = [
  // [x0, z0, x1, z1]
  [6, 90, 44, 110],                 // explanada oscura al poniente de A: superficie lisa detectada como copas
  [-138, 136, -76, 152],            // azotea verdosa del cuerpo sur de T: los círculos caen sobre la azotea
  [-82, 338, -64, 372],             // nave de cubierta abovedada con musgo al sur: azotea detectada como copa
  [-76, 126, -44, 150],             // frente oriente de T: la imagen muestra andador diagonal claro y la esquina del cuerpo blanco, no copas (revisión de conjunto)
];
export const SETOS = [
  // [x0, z0, x1, z1, ancho (m), alto (m)]
];
export const SUELOS = [
  // --- Superficies grandes primero ---
  {tipo: 'asfalto', puntos: [[-186, 60], [-176, 60], [-174, 110], [-148, 165], [-156, 172], [-184, 125]]},          // vialidad interna poniente con autos estacionados, baja en diagonal hacia AT
  {tipo: 'concreto', puntos: [[-20, 88], [46, 84], [46, 112], [-20, 112]]},                                         // explanada gris entre L y A, bajo sombra de árboles; lisa y sin autos: se toma como plaza de concreto y no como asfalto (revisión de conjunto)
  {tipo: 'estacionamiento', giro: 107, puntos: [[73, 142], [105, 150], [82, 240], [66, 236]]},                      // estacionamiento al oriente de R y AS, hileras paralelas al lindero
  {tipo: 'asfalto', puntos: [[131, 58], [143, 58], [86, 251], [73, 247]]},                                          // vialidad a lo largo del lindero oriente, con autos en batería
  {tipo: 'estacionamiento', giro: 15, puntos: [[-80, 264], [-66, 264], [-66, 278], [-44, 280], [-46, 298], [-52, 320], [-86, 318]]},   // estacionamiento central del sector sur, al oriente de W
  {tipo: 'estacionamiento', giro: 100, puntos: [[-27, 248], [-17, 248], [-20, 290], [-31, 290]]},                   // franja de cajones junto al lindero oriente del sector sur
  {tipo: 'estacionamiento', giro: 100, puntos: [[-58, 345], [-49, 347], [-56, 384], [-65, 382]]},                   // cajones entre la nave abovedada y el edificio alargado del extremo sur
  {tipo: 'pasto', puntos: [[-64, 259], [-30, 262], [-31, 276], [-64, 274]]},                                        // rectángulo verde al sur del edificio grande (prado o azotea verde)
  {tipo: 'pavimento', puntos: [[-53, 104], [-48, 106], [-66, 170], [-71, 168]]},                                    // andador claro ancho en diagonal entre la plaza de L y el conjunto de techo rojo
  // --- Construcciones visibles que el modelo no tiene ---
  {tipo: 'huella', puntos: [[-158, 58], [-134, 58], [-134, 70], [-143, 70], [-143, 84], [-158, 84]]},               // edificio de varios cuerpos al poniente de P (sigue al norte de z58)
  {tipo: 'huella', puntos: [[-40, 151], [-1, 162], [-15, 217], [-54, 201]]},                                        // edificio grande de azotea roja con lucernario blanco, entre AT y R
  {tipo: 'huella', puntos: [[-57, 141], [-44, 146], [-57, 194], [-71, 190]]},                                       // cuerpo alargado de techo blanco adosado al poniente del de azotea roja
  {tipo: 'huella', puntos: [[115, 84], [124, 86], [122, 95], [113, 93]]},                                           // construcción pequeña blanca junto a la vialidad oriente, al sur de H
  {tipo: 'huella', puntos: [[-175, 199], [-164, 199], [-164, 217], [-175, 217]]},                                   // edificio pequeño de techo blanco junto al lindero poniente
  {tipo: 'huella', puntos: [[-163, 217], [-146, 217], [-146, 236], [-163, 236]]},                                   // edificio de techo blanco
  {tipo: 'huella', puntos: [[-124, 215], [-107, 218], [-112, 244], [-129, 241]]},                                   // edificio de techo blanco, algo girado
  {tipo: 'huella', puntos: [[-82, 219], [-70, 219], [-70, 233], [-82, 233]]},                                       // construcción pequeña de techo rojizo
  {tipo: 'huella', puntos: [[-71, 222], [-31, 222], [-31, 246], [-40, 260], [-73, 258]]},                           // edificio grande de techo claro al sur del de azotea roja
  {tipo: 'huella', puntos: [[-13, 243], [-3, 246], [-8, 266], [-17, 263]]},                                         // cuerpo de techo blanco pegado al lindero oriente
  {tipo: 'huella', puntos: [[-157, 244], [-148, 244], [-148, 261], [-157, 261]]},                                   // construcción pequeña de cubierta azulada (posible invernadero)
  {tipo: 'huella', puntos: [[-134, 250], [-112, 253], [-113, 267], [-135, 264]]},                                   // edificio bajo de techo beige
  {tipo: 'huella', puntos: [[-101, 259], [-88, 261], [-89, 278], [-102, 276]]},                                     // edificio de azotea gris
  {tipo: 'huella', puntos: [[-141, 273], [-132, 274], [-132, 290], [-141, 288]]},                                   // cuerpo oscuro adosado a la nave blanca
  {tipo: 'huella', puntos: [[-132, 276], [-109, 279], [-110, 296], [-132, 291]]},                                   // nave de cubierta blanca curva al norte de W (recortada para no tocar W)
  {tipo: 'huella', puntos: [[-88, 323], [-72, 326], [-76, 343], [-90, 340]]},                                       // cuerpo de azotea gris oscuro al oriente de W
  {tipo: 'huella', puntos: [[-72, 326], [-54, 330], [-70, 392], [-88, 388]]},                                       // nave larga de cubierta abovedada verdosa (extremo sur)
  {tipo: 'huella', puntos: [[-50, 354], [-40, 356], [-46, 387], [-56, 385]]},                                       // edificio alargado de techo claro junto al lindero suroriente
  {tipo: 'huella', puntos: [[-40, 333], [-31, 335], [-35, 352], [-44, 350]]},                                       // construcción de techo rojo junto al lindero suroriente
  {tipo: 'huella', puntos: [[-9, 295], [36, 309], [31, 329], [-15, 315]]},                                          // nave de techo blanco que ocupa el brazo suroriente del predio (ver dudas)
];
