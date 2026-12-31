// referencia-zona-1.js · UAM Lerma · zona 1 (láminas zona_1A y zona_1B). Observado en Esri World Imagery z19 el 16 de diciembre de 2026.
// La capa de vista también viaja en el GLB ligero. El plano no la incluye.
export const HILERAS = [
  // [x0, z0, x1, z1, paso entre árboles (m), radio de copa (m)]
  // Sin hileras evidentes fuera de lo que ya marca el muestreo automático.
];
export const ARBOLES = [
  // [x, z, radio de copa (m)]
  // Sin árboles sueltos evidentes sin círculo.
];
export const CLAROS = [
  // [x0, z0, x1, z1]
  [-374, -246, -238, -184],   // baldío norponiente: matorral y tular bajos, no arbolado
  [-394, -82, -282, -71],     // estanque verde al sur de A2: el agua se detecta como copa
  [-139, -150, -92, -84],     // campo de tierra (cancha del modelo): sin árboles dentro
  [-104, -260, -86, -249],    // sombra de la torre de C sobre la vialidad norte
  [-104, -236, -74, -216],    // sombras entre C y D sobre plataforma de concreto
  [-56, -214, -44, -204],     // sombra en el entrante de D
  [-34, -222, -18, -196],     // sombra al poniente de E
];
export const SETOS = [
  // [x0, z0, x1, z1, ancho (m), alto (m)]
];
export const SUELOS = [
  // Superficies grandes primero.
  {tipo: 'pasto', puntos: [[-372, -246], [-250, -246], [-250, -200], [-240, -182], [-265, -181], [-350, -176], [-378, -192]]},   // baldío con matorral y vegetación de humedal entre la vialidad norte y el andador techado
  {tipo: 'tierra', puntos: [[-250, -247], [-138, -247], [-138, -214], [-86, -214], [-86, -198], [-33, -198], [-33, -186], [-8, -186], [-8, -181], [-240, -181], [-250, -200]]},   // patio de obra de tierra con escombro y brechas, al sur de la vialidad norte y alrededor de C, D y E
  {tipo: 'tierra', puntos: [[-402, -236], [-376, -236], [-376, -190], [-402, -190]]},   // franja de tierra clara junto a la barda poniente, al norte de la caseta
  {tipo: 'asfalto', puntos: [[-392, -188], [-360, -186], [-346, -174], [-392, -174]]},   // explanada de asfalto del acceso, al norte de la caseta
  {tipo: 'adoquin', puntos: [[-342, -162], [-270, -162], [-270, -156], [-342, -156]]},   // banqueta rojiza al sur del estacionamiento del acceso
  {tipo: 'estacionamiento', giro: 0, puntos: [[-135, -167], [-90, -167], [-90, -158], [-135, -158]]},   // cajones pintados que prolongan el estacionamiento al oriente, frente al campo
  {tipo: 'asfalto', puntos: [[-299, -115], [-281, -115], [-281, -140], [-275, -140], [-275, -88], [-299, -88]]},   // patio con autos estacionados entre A6/A7 y B1
  {tipo: 'tierra', puntos: [[-90, -157], [-78, -157], [-78, -88], [-8, -88], [-8, -80], [-90, -80]]},   // brecha de tierra al oriente del campo y camino que sigue al oriente
  {tipo: 'agua', puntos: [[-394, -84], [-282, -84], [-282, -71], [-394, -71]]},   // estanque de agua verde al sur de A2 (borde norte; sigue al sur de la lámina)
  // Plataformas y cuerpos anexos de concreto claro junto a C, D y E (fuera de las huellas cian).
  {tipo: 'pavimento', puntos: [[-137, -242], [-130, -242], [-130, -216], [-137, -216]]},   // cuerpo/plataforma clara al poniente de C
  {tipo: 'pavimento', puntos: [[-103, -234], [-84, -234], [-84, -226], [-74, -226], [-74, -216], [-103, -216]]},   // plataforma y pasos de concreto entre C y D
  {tipo: 'pavimento', puntos: [[-85, -216], [-74, -216], [-74, -200], [-85, -200]]},   // plataforma al poniente de D
  {tipo: 'pavimento', puntos: [[-46, -226], [-32, -226], [-32, -200], [-46, -200]]},   // cuerpo/plataforma clara al oriente de D
  {tipo: 'pavimento', puntos: [[-32, -211], [-18, -211], [-18, -194], [-32, -194]]},   // plataforma al poniente de E
  // Construcciones visibles que el modelo no trae.
  // Techumbres de contexto. Se conserva su coronamiento estimado a 3,60 m.
  // El espesor es simbólico. No hay datos para ubicar columnas o cerramientos.
  {tipo: 'huella', base: 3.35, alto: .25, puntos: [[-352, -175], [-265, -180], [-197, -179], [-8, -178], [-8, -171], [-197, -172], [-265, -173], [-352, -168]]},   // franja blanca continua de ~7 m (andador techado o cubierta) desde el acceso hacia el oriente
  {tipo: 'huella', puntos: [[-387, -249], [-369, -249], [-369, -238], [-387, -238]]},   // edificio de techo rojo en la esquina norponiente
  {tipo: 'huella', puntos: [[-394, -254], [-388, -254], [-388, -249], [-394, -249]]},   // caseta blanca junto al edificio de techo rojo
  {tipo: 'huella', base: 3.35, alto: .25, puntos: [[-322, -166], [-288, -166], [-288, -158], [-322, -158]]},   // cobertizo oscuro alargado (parada/techumbre) dentro del estacionamiento del acceso
  {tipo: 'huella', base: 3.35, alto: .25, puntos: [[-388, -149], [-316, -149], [-316, -140], [-388, -140]]},   // hilera de velarias blancas al norte de A1–A5
  {tipo: 'huella', puntos: [[-338, -156], [-330, -156], [-330, -148], [-338, -148]]},   // caseta blanca al norte de las velarias
  {tipo: 'huella', puntos: [[-197, -190], [-166, -190], [-166, -181], [-197, -181]]},   // nave blanca alargada (provisional) al norte de la franja blanca
  {tipo: 'huella', puntos: [[-197, -200], [-186, -200], [-186, -192], [-197, -192]]},   // caseta blanca del patio de obra
  {tipo: 'huella', puntos: [[-164, -189], [-152, -189], [-152, -184], [-164, -184]]},   // módulo blanco junto a la nave provisional
  {tipo: 'huella', puntos: [[-76, -149], [-65, -149], [-65, -123], [-76, -123]]},   // invernadero de cubierta curva translúcida al oriente del campo
  {tipo: 'huella', puntos: [[-90, -147], [-82, -147], [-82, -140], [-90, -140]]},   // caseta blanca entre el campo y el invernadero
];
