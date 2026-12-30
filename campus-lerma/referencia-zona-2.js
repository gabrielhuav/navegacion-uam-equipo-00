// referencia-zona-2.js · UAM Lerma · zona 2 (láminas zona_1C y zona_1D). Observado en Esri World Imagery z19 el 16 de diciembre de 2026.
// Sólo datos derivados para la capa de vista: no entran al GLB ni al plano 2D.
export const HILERAS = [
  // [x0, z0, x1, z1, paso entre árboles (m), radio de copa (m)]
  // Sin hileras evidentes fuera de lo que ya marca el muestreo automático.
];
export const ARBOLES = [
  // [x, z, radio de copa (m)]
  // Sin árboles sueltos claros sin círculo dentro del predio.
];
export const CLAROS = [
  // [x0, z0, x1, z1]
  [86, -226, 98, -216],             // rincón en sombra del estacionamiento de F: el círculo cae sobre pavimento sombreado
  [14, -213, 35, -197],             // huecos en sombra entre E y su anexo oriente: círculos sobre azoteas y patios, no árboles
  [300, -192, 362, -159],           // estacionamiento de G: círculos sobre autos en el borde oriente
];
export const SETOS = [
  // [x0, z0, x1, z1, ancho (m), alto (m)]
];
export const SUELOS = [
  // --- superficies grandes primero ---
  {tipo: 'concreto', color: '#9d978c', puntos: [[90, -220], [160, -220], [172, -209], [124, -153], [62, -157], [68, -170], [90, -192]]},   // explanada-estacionamiento de F: cuña de concreto claro entre el edificio y la vialidad, autos en fila junto a z≈-210
  {tipo: 'tierra', puntos: [[46, -243], [56, -243], [58, -200], [57, -174], [50, -174], [49, -200]]},                                    // brecha de terracería norte-sur entre el conjunto E y el ala poniente de F
  {tipo: 'tierra', puntos: [[330, -250], [344, -248], [356, -222], [357, -198], [343, -198], [343, -212], [331, -224]]},                // terracería ancha que rodea el remate oriente de G hacia el estacionamiento
  {tipo: 'tierra', puntos: [[190, -143], [245, -146], [250, -135], [236, -122], [195, -122]]},                                          // patio de tierra con casetas provisionales al sur de la vialidad
  {tipo: 'tierra', puntos: [[181, -143], [188, -143], [190, -110], [194, -91], [186, -91], [183, -110]]},                               // brecha de tierra que baja hacia el sur desde la vialidad
  {tipo: 'concreto', color: '#9d978c', puntos: [[353, -190], [362, -190], [362, -160], [353, -160]]},                                    // franja oriente del estacionamiento de G (autos fuera del rectángulo del modelo)
  {tipo: 'concreto', color: '#9d978c', puntos: [[306, -166], [353, -166], [353, -160], [306, -160]]},                                     // fila sur de cajones del estacionamiento de G
  {tipo: 'concreto', color: '#9d978c', puntos: [[304, -193], [353, -193], [353, -187], [304, -187]]},                                                      // franja de asfalto entre G y la primera fila de autos
  // --- andadores y plazoletas ---
  {tipo: 'pavimento', puntos: [[58, -172], [88, -197], [92, -193], [66, -166], [58, -166]]},                                            // andador techado blanco pegado a la fachada diagonal de F
  {tipo: 'pavimento', puntos: [[166, -170], [172, -164], [158, -151], [153, -156]]},                                                    // brazo diagonal que une la vialidad con la plazoleta 1
  {tipo: 'pavimento', puntos: [[180, -189], [191, -179], [177, -164], [165, -175]]},                                                    // plazoleta 1 girada 45° con elemento cuadrado al centro (x≈178, z≈-176)
  {tipo: 'pavimento', puntos: [[190, -184], [193, -181], [210, -200], [210, -218], [206, -218], [206, -201]]},                          // andador de la plazoleta 1 hacia el pórtico sur del edificio (x≈208)
  {tipo: 'pavimento', puntos: [[240, -218], [245, -218], [245, -200], [240, -200]]},                                                    // andador norte-sur del edificio a la plazoleta 2
  {tipo: 'pavimento', puntos: [[250, -198], [293, -198], [293, -194], [250, -194]]},                                                    // andador oriente-poniente entre plazoletas 2 y 3 y el bloque sur de G
  {tipo: 'pavimento', puntos: [[234, -200], [250, -200], [250, -174], [234, -174]]},                                                    // plazoleta 2 rectangular con elemento cuadrado en x≈240, z≈-180
  {tipo: 'pavimento', puntos: [[264, -204], [284, -204], [284, -190], [264, -190]]},                                                    // plazoleta 3, losa gris más oscura junto a G
  {tipo: 'pavimento', puntos: [[133, -140], [166, -140], [166, -130], [133, -130]]},                                                    // losa de concreto al sur de la vialidad
  {tipo: 'pavimento', puntos: [[313, -157], [325, -157], [325, -150], [313, -150]]},                                                    // losa gris al sur del estacionamiento de G
  // --- construcciones visibles que el modelo no trae ---
  {tipo: 'huella', puntos: [[18, -209], [31, -209], [31, -184], [18, -184]]},                                                           // cuerpo de azotea gris con equipos, adosado al oriente de E
  {tipo: 'huella', puntos: [[39, -208], [46, -208], [46, -174], [39, -174]]},                                                           // nave angosta de cubierta roja al oriente del conjunto E
  {tipo: 'huella', puntos: [[16, -241], [26, -241], [26, -228], [16, -228]]},                                                           // caseta de cubierta roja al norte de E
  {tipo: 'huella', puntos: [[291, -164], [298, -164], [298, -157], [291, -157]]},                                                       // caseta blanca en el acceso al estacionamiento de G
  {tipo: 'huella', puntos: [[192, -134], [209, -134], [209, -127], [192, -127]]},                                                       // nave/carpa blanca alargada (posible provisional)
  {tipo: 'huella', puntos: [[225, -134], [234, -134], [234, -125], [225, -125]]},                                                       // dos casetas blancas contiguas (posibles provisionales)
  {tipo: 'huella', puntos: [[235, -142], [242, -142], [242, -135], [235, -135]]},                                                       // caseta blanca (posible provisional)
];
