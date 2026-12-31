// referencia-zona-1.js · UAM Xochimilco · zona 1 (láminas 1A, 1B, 2A, 2B). Observado en Esri World Imagery z19 el 16 de diciembre de 2026.
// Sólo datos derivados para la capa de vista: no entran al GLB ni al plano 2D.
export const HILERAS = [
  // [x0, z0, x1, z1, paso entre árboles (m), radio de copa (m)]
];
export const ARBOLES = [
  // [x, z, radio de copa (m)]
  [-151, -455, 4],                  // esquina noroeste: copa oscura pegada a la barda, sin círculo
  [-144.5, -451.5, 4],              // esquina noroeste: segunda copa del mismo macizo
  [-138, -450, 3.5],                // esquina noroeste: tercera copa, junto a la barda norte
  [-70, -345, 4],                   // árbol aislado en el campo, al suroeste de la cancha enrejada oscura
  [44, -326, 4.5],                  // macizo entre el pasillo techado blanco y AP_1, hueco sin círculos
  [51, -319, 4],                    // mismo macizo, copa contigua a AP_1
];
export const CLAROS = [
  // [x0, z0, x1, z1]
  [-142, -426, -76, -318],          // campo de futbol poniente: pasto detectado como copas
  [-58, -402, -36, -349],           // cancha enrejada oscura (ya existe en el modelo): no es arbolado
  [-22, -384, 2, -340],             // campo de pasto al oriente de la cancha enrejada
  [2, -372, 22, -340],              // esquina nororiente del campo, dentro de la trotapista
  [-58, -349, 22, -340],            // franja de pasto bajo la cancha enrejada
  [-66, -340, 22, -226],            // campo de futbol central y oriente: pasto detectado como copas
  [-24, -226, 14, -214],            // borde sur del campo, antes de la curva de la trotapista
  [-133, -245, -77, -211],          // tres canchas azules de basquetbol/usos múltiples
  [-76, -222, -49, -200],           // cancha rosa con interior azul claro y cancha azul oscuro
  [-46, -210, -38, -199],           // cancha azul chica (mitad poniente; al oriente la cubre un árbol real)
];
export const SETOS = [
  // [x0, z0, x1, z1, ancho (m), alto (m)]
];
export const SUELOS = [
  // {tipo, puntos: [[x, z], …]}
  {tipo: 'asfalto', puntos: [[78, -268], [124, -268], [124, -203], [78, -203]]},                  // estacionamiento arbolado al sur de las aulas provisionales AP: autos en hileras oriente-poniente, asfalto bajo las copas
  {tipo: 'tierra', puntos: [[-151.5, -426], [-147.5, -426], [-139, -264], [-143, -264]]},                           // trotapista perimetral, tramo poniente junto a la barda (franja café)
  {tipo: 'tierra', puntos: [[-151.5, -426], [-146, -433], [-78, -431], [-78, -427], [-144, -429], [-147.5, -426]]}, // trotapista, curva noroeste y tramo norte casi horizontal
  {tipo: 'tierra', puntos: [[-78, -431], [22, -379], [22, -374.5], [-78, -426.5]]},                                 // trotapista, tramo diagonal paralelo a la barda norte
  {tipo: 'tierra', puntos: [[22, -379], [28, -375], [31, -366], [30, -356], [26, -356], [26.5, -365], [25, -371], [22, -374.5]]}, // trotapista, curva nororiente
  {tipo: 'tierra', puntos: [[26, -356], [30, -356], [19.5, -215], [15.5, -215]]},                                   // trotapista, tramo oriente pegado al pasillo techado (franja en sombra, menos nítida)
  {tipo: 'tierra', puntos: [[19.5, -215], [15, -202], [6, -194], [-17, -189.5], [-30, -190], [-30, -194], [-17, -193.5], [4, -198], [11.5, -205.5], [15.5, -215]]}, // trotapista, curva suroriente hasta el andador al norte de T
  // cancha poniente, ahora con sus marcas en referencia-xyz.js
  {tipo: 'duela', puntos: [[-134, -244.5], [-119.5, -244.5], [-119.5, -211.5], [-134, -211.5]]},                    // tercera cancha azul (la más poniente), que el modelo no trae
  {tipo: 'pavimento', puntos: [[-134, -251], [-76, -251], [-76, -246.5], [-134, -246.5]]},                          // andador de concreto entre el edificio Z y las canchas azules
  {tipo: 'huella', puntos: [[32, -356], [41, -364], [40, -356], [27.5, -205], [26, -172], [20, -172], [21, -211]]}, // pasillo techado blanco (lona/velaria lineal) del acceso norte hasta el edificio T, ~7 m de ancho
  {tipo: 'huella', puntos: [[28, -204], [57, -204], [57, -198.5], [28, -198.5]]},                                   // ramal oriente-poniente del mismo pasillo techado, al sur de la VELARIA
  {tipo: 'huella', puntos: [[38, -145], [47, -145], [47, -129], [38, -129]]},                                       // carpa blanca chica adosada al costado poniente de J
];
