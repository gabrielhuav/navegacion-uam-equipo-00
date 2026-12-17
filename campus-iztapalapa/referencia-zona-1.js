// referencia-zona-1.js · UAM Iztapalapa · zona 1 (láminas zona_1A, zona_1B, zona_2A, zona_2B). Observado en Esri World Imagery z19 el 16 de diciembre de 2026.
// Sólo datos derivados para la capa de vista: no entran al GLB ni al plano 2D.
export const HILERAS = [
  // [x0, z0, x1, z1, paso entre árboles (m), radio de copa (m)]
  [-190, -462, -187, -290, 8, 4.5],   // cortina de árboles en sombra pegada a la barda poniente, tramo norte (casi sin círculos)
  [-189, -258, -187, -126, 9, 4],     // misma cortina junto al estacionamiento, al sur de la puerta vehicular
];
export const ARBOLES = [
  // [x, z, radio de copa (m)]
  [61, -332, 5],       // copa oscura aislada al oriente de la pista
  [-62, -266, 6],      // árbol grande al nororiente del acceso al estacionamiento
  [-16, -237, 5],      // copa oscura en el prado al sur de la pista
  [5, -236, 5],        // copa oscura vecina, mismo prado
  [-14, -157, 5.5],    // árbol grande en el jardín entre la cancha sur y el edificio M
  [-106, -160, 5],     // copa en la orilla oriente del estacionamiento
];
export const CLAROS = [
  // [x0, z0, x1, z1]  ← el pasto sintético se detecta como copa
  [-5, -387, 15, -378],      // campo de futbol del estadio, esquina norte
  [-10, -378, 42, -365],     // campo de futbol, franja 1
  [-14, -365, 35, -340],     // campo de futbol, franja 2
  [-22, -340, 27, -315],     // campo de futbol, franja 3
  [-29, -315, 19, -290],     // campo de futbol, franja 4
  [-20, -290, 14, -282],     // campo de futbol, remate sur
  [-75, -205, -40, -180],    // cancha sintética norte (futbol rápido)
  [-95, -165, -50, -143],    // cancha sintética sur
];
export const SETOS = [
  // sin setos lineales claros en esta zona
];
export const SUELOS = [
  // --- terrenos grandes primero ---
  {tipo: 'tierra', puntos: [[-176, -448], [-100, -441], [-50, -428], [-36, -405], [-47, -355], [-55, -335], [-90, -318], [-120, -328], [-172, -332], [-178, -390]]},   // baldío norponiente: pastizal seco y tierra, sin prado
  {tipo: 'tierra', puntos: [[65, -384], [100, -390], [148, -382], [150, -350], [142, -315], [125, -288], [88, -288], [70, -300], [64, -340]]},                         // baldío nororiente: terreno seco entre la pista y la barda oriente
  {tipo: 'estacionamiento', giro: 13, puntos: [[-181, -262], [-150, -262], [-100, -250], [-84, -240], [-86, -215], [-95, -195], [-100, -187], [-113, -172], [-126, -140], [-127, -124], [-183, -124]]},   // estacionamiento poniente; hileras de autos inclinadas ~13° (bajan hacia el oriente); orilla oriente recortada para no tapar la cancha del modelo
  {tipo: 'asfalto', puntos: [[-196, -279], [-165, -277], [-130, -270], [-100, -260], [-84, -250], [-80, -238], [-86, -236], [-92, -248], [-105, -254], [-135, -263], [-165, -268], [-196, -268]]},        // vialidad de acceso desde la puerta poniente (z≈-273), curva hacia el estacionamiento
  {tipo: 'huella', puntos: [[-163, -277], [-157, -277], [-157, -269], [-163, -269]]},   // caseta blanca de control en el acceso vehicular
  // --- estadio: pista en cuatro tramos (anillo alrededor del campo, sin taparlo) ---
  {tipo: 'tartan', puntos: [[-43.5, -299.5], [-40.6, -319.4], [-36.6, -339.3], [-31.6, -361.1], [-25.6, -381], [-32.4, -383], [-38.4, -362.9], [-43.4, -340.7], [-47.4, -320.6], [-50.5, -300.5]]},   // pista, recta poniente (se ve café rojizo oscuro)
  {tipo: 'tartan', puntos: [[-25.8, -380.5], [-18.2, -396.8], [-5.5, -406.8], [10.1, -410.5], [9.9, -417.5], [-8.5, -413.2], [-23.8, -401.2], [-32.2, -383.5]]},                                      // pista, curva norponiente
  {tipo: 'tartan', puntos: [[10.1, -410.5], [30.8, -407.7], [46.4, -397.6], [53.9, -382.4], [60.1, -385.6], [51.6, -402.4], [33.2, -414.3], [9.9, -417.5]]},                                          // pista, curva nororiente
  {tipo: 'tartan', puntos: [[53.5, -383.8], [54.5, -362.2], [50.6, -340.8], [44.6, -319], [38.7, -301.1], [45.3, -298.9], [51.4, -317], [57.4, -339.2], [61.5, -361.8], [60.5, -384.2]]},             // pista, recta oriente
  {tipo: 'tartan', puntos: [[38.8, -301.3], [30, -279.8], [18.1, -265.9], [-0.4, -259.5], [0.4, -252.5], [21.9, -260.1], [36, -276.2], [45.2, -298.7]]},                                              // pista, curva suroriente
  {tipo: 'tartan', puntos: [[-0.4, -259.5], [-18.9, -261.3], [-33.5, -270.5], [-41.7, -284.1], [-43.5, -300.4], [-50.5, -299.6], [-48.3, -281.9], [-38.5, -265.5], [-21.1, -254.7], [0.4, -252.5]]},  // pista, curva surponiente
  {tipo: 'cancha', puntos: [[-7, -393], [48, -379], [40, -353], [-15, -366]]},   // tramo norte del campo de futbol que el modelo no cubre (el campo real llega a z≈-393)
  // --- canchas al oriente (el modelo no trae ninguna) ---
  {tipo: 'pasto', puntos: [[8, -240], [72, -232], [70, -192], [8, -200]]},       // prado cercado que rodea las canchas de arena
  {tipo: 'tierra', puntos: [[21, -232], [43, -229], [43, -207], [21, -210]]},    // cancha de arena poniente (voleibol de playa)
  {tipo: 'tierra', puntos: [[45, -226], [66, -222], [66, -196], [45, -200]]},    // cancha de arena oriente
  {tipo: 'pavimento', puntos: [[110, -250], [114, -249], [104, -186], [100, -187]]},   // andador de concreto entre las dos columnas de canchas azules
  {tipo: 'duela', puntos: [[93, -254], [112, -251], [108, -224], [88, -227]]},   // cancha azul norponiente (basquetbol)
  {tipo: 'duela', puntos: [[85, -215], [106, -212], [100, -185], [79, -188]]},   // cancha azul surponiente
  {tipo: 'duela', puntos: [[114, -242], [125, -240], [122, -223], [111, -225]]}, // cancha azul nororiente (parcialmente tapada por copas)
  {tipo: 'duela', puntos: [[110, -209], [121, -207], [117, -188], [106, -190]]}, // cancha azul suroriente (parcialmente tapada por copas)
  // --- construcciones y patios que el modelo no trae ---
  {tipo: 'huella', puntos: [[71, -163], [104, -155], [101, -139], [66, -146]]},  // conjunto de tres techumbres blancas al sur de las canchas azules
  {tipo: 'estacionamiento', giro: 13, puntos: [[55, -137], [101, -129], [100, -124], [53, -124]]},   // franja con autos al sur de las techumbres (continúa hacia la zona 2)
  {tipo: 'huella', puntos: [[27, -138], [47, -134], [45, -124], [25, -126]]},    // cubierta oscura abovedada al oriente de M (continúa hacia la zona 2)
  {tipo: 'huella', puntos: [[-69, -184], [-56, -181], [-58, -168], [-71, -171]]},   // techumbre blanca entre las dos canchas sintéticas
  {tipo: 'pavimento', puntos: [[-20, -184], [-8, -186], [-6, -172], [-18, -170]]},  // plazoleta con velaria blanca en el jardín al poniente de M
];
