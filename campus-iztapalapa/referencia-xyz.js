// referencia-xyz.js · UAM Iztapalapa · cotejo XYZ del 30 de diciembre de 2026: Google Maps, capas Mapa y Satélite, sólo como medida.
// Cada punto se leyó en la vista registrada en docs/revision-2500/xyz/iztapalapa y se pasó a X/Z con la georreferencia de la unidad, redondeado a 0,5 m.
// Capa de vista: no cambia edificios, rutas, plano ni GLB. Los formatos de FILAS y CANCHAS están en campus/estacionados-unidad.js.
export const HILERAS = [];
export const ARBOLES = [];
export const CLAROS = [];
export const SETOS = [
  [-127.5, -219.1, -99.5, -211.4, 1.3, 1.1],
  [-132, -205.6, -104, -197.9, 1.3, 1.1],
  [-136.5, -191.1, -107.5, -183.4, 1.3, 1.1],
  [-141.5, -175.6, -113.5, -167.4, 1.3, 1.1],
  [-147, -159.1, -119, -150.9, 1.3, 1.1],
  [-153.5, -143.6, -125, -135.4, 1.3, 1.1],
  [-158, -127.6, -129.5, -119.4, 1.3, 1.1],
  [-120.5, -249.6, -88, -240.4, 1.3, 1.1],
  [-124.5, -234.6, -94.5, -226.4, 1.3, 1.1],
  [-156, -264.6, -127, -256.4, 1.3, 1.1],
  [-168, -251.6, -135.5, -242.4, 1.3, 1.1],
  [-172, -235.6, -140.5, -226.9, 1.3, 1.1],
  [-172, -217.6, -143.5, -209.4, 1.3, 1.1],
  [-171, -202.1, -146.5, -194.4, 1.3, 1.1],
  [-171.5, -184.6, -152.5, -178.4, 1.3, 1.1],
];
export const SUELOS = [
  {tipo: 'concreto', color: '#a49e92', puntos: [[-178.5, -262], [-156, -271], [-78, -247], [-81.5, -226.5], [-119, -112], [-120.5, -100], [-176.5, -113.5]]},   // estacionamiento de la Puerta 5: concreto claro, con hileras inclinadas y camellones plantados
  {tipo: 'pasto', puntos: [[-129.3, -218.2], [-98.3, -209.7], [-97.7, -212.3], [-128.7, -220.8]]},
  {tipo: 'pasto', puntos: [[-133.8, -204.7], [-102.8, -196.2], [-102.2, -198.8], [-133.2, -207.3]]},
  {tipo: 'pasto', puntos: [[-138.3, -190.2], [-106.3, -181.7], [-105.7, -184.3], [-137.7, -192.8]]},
  {tipo: 'pasto', puntos: [[-143.4, -174.8], [-112.4, -165.8], [-111.6, -168.2], [-142.6, -177.2]]},
  {tipo: 'pasto', puntos: [[-148.9, -158.3], [-117.9, -149.3], [-117.1, -151.7], [-148.1, -160.7]]},
  {tipo: 'pasto', puntos: [[-155.4, -142.8], [-123.9, -133.8], [-123.1, -136.2], [-154.6, -145.2]]},
  {tipo: 'pasto', puntos: [[-159.9, -126.8], [-128.4, -117.8], [-127.6, -120.2], [-159.1, -129.2]]},
  {tipo: 'pasto', puntos: [[-122.4, -248.7], [-86.9, -238.7], [-86.1, -241.3], [-121.6, -251.3]]},
  {tipo: 'pasto', puntos: [[-126.3, -233.7], [-93.3, -224.7], [-92.7, -227.3], [-125.7, -236.3]]},
  {tipo: 'pasto', puntos: [[-157.9, -263.7], [-125.9, -254.7], [-125.1, -257.3], [-157.1, -266.3]]},
  {tipo: 'pasto', puntos: [[-169.9, -250.7], [-134.4, -240.7], [-133.6, -243.3], [-169.1, -253.3]]},
  {tipo: 'pasto', puntos: [[-173.8, -234.7], [-139.3, -225.2], [-138.7, -227.8], [-173.2, -237.3]]},
  {tipo: 'pasto', puntos: [[-173.9, -216.8], [-142.4, -207.8], [-141.6, -210.2], [-173.1, -219.2]]},
  {tipo: 'pasto', puntos: [[-172.9, -201.3], [-145.4, -192.8], [-144.6, -195.2], [-172.1, -203.7]]},
  {tipo: 'pasto', puntos: [[-173.4, -183.8], [-151.4, -176.8], [-150.6, -179.2], [-172.6, -186.2]]},
  {tipo: 'asfalto', puntos: [[66, -137.5], [102.5, -136], [86.5, -94], [64, -51], [41, -56.5], [50.5, -89.5]]},   // estacionamiento oriente
  {tipo: 'pasto', puntos: [[36.5, -167.5], [65.5, -160], [56.5, -123.5], [31, -137]]},   // campo de pasto al oriente del gimnasio
];
export const FILAS = [
  {a: [-129, -219.5], b: [-98, -211], hueco: .8, fondo: 4.7, ocupacion: 0.3},
  {a: [-133.5, -206], b: [-102.5, -197.5], hueco: .8, fondo: 4.7, ocupacion: 0.3},
  {a: [-138, -191.5], b: [-106, -183], hueco: .8, fondo: 4.7, ocupacion: 0.3},
  {a: [-143, -176], b: [-112, -167], hueco: .8, fondo: 4.7, ocupacion: 0.3},
  {a: [-148.5, -159.5], b: [-117.5, -150.5], hueco: .8, fondo: 4.7, ocupacion: 0.3},
  {a: [-155, -144], b: [-123.5, -135], hueco: .8, fondo: 4.7, ocupacion: 0.3},
  {a: [-159.5, -128], b: [-128, -119], hueco: .8, fondo: 4.7, ocupacion: 0.3},
  {a: [-122, -250], b: [-86.5, -240], hueco: .8, fondo: 4.7, ocupacion: 0.3},
  {a: [-126, -235], b: [-93, -226], hueco: .8, fondo: 4.7, ocupacion: 0.3},
  {a: [-157.5, -265], b: [-125.5, -256], hueco: .8, fondo: 4.7, ocupacion: 0.3},
  {a: [-169.5, -252], b: [-134, -242], hueco: .8, fondo: 4.7, ocupacion: 0.3},
  {a: [-173.5, -236], b: [-139, -226.5], hueco: .8, fondo: 4.7, ocupacion: 0.3},
  {a: [-173.5, -218], b: [-142, -209], hueco: .8, fondo: 4.7, ocupacion: 0.3},
  {a: [-172.5, -202.5], b: [-145, -194], hueco: .8, fondo: 4.7, ocupacion: 0.3},
  {a: [-173, -185], b: [-151, -178], hueco: .8, fondo: 4.7, ocupacion: 0.3},
  {a: [79.5, -134.5], b: [63, -64], hueco: 0.5, ocupacion: 0.4},
  {a: [63, -131], b: [43.5, -60], lado: 1, ocupacion: 0.4},
  {a: [99.5, -131], b: [68, -56], lado: -1, ocupacion: 0.4},
];
export const CANCHAS = [
  {tipo: 'futbol', centro: [4.3, -330.8], ancho: 51, largo: 105, giro: -17.5, margen: 1.5, color: '#3b6f58'},   // campo del estadio, dentro de la pista
  {tipo: 'futbolrapido', centro: [-54.5, -189.5], ancho: 30, largo: 57, giro: 73.4, margen: 1, color: '#35564b'},   // cancha sintética norte
  {tipo: 'futbolrapido', centro: [-67.8, -147], ancho: 29.5, largo: 56, giro: 73.4, margen: 1, color: '#35564b'},   // cancha sintética sur
  {tipo: 'basquet', centro: [103.8, -234.8], ancho: 15.5, largo: 31.5, giro: -15, margen: 0.8, color: '#4f6796'},
  {tipo: 'tenis', centro: [121.4, -230], ancho: 13.5, largo: 31, giro: -15, margen: 1.5, color: '#4f6796'},
  {tipo: 'basquet', centro: [91.3, -197.5], ancho: 13.5, largo: 36, giro: -15, margen: 0.8, color: '#4f6796'},
  {tipo: 'basquet', centro: [109.4, -192.6], ancho: 14, largo: 35.5, giro: -15, margen: 0.8, color: '#4f6796'},
  {tipo: 'arena', centro: [31, -214.5], ancho: 19, largo: 27, giro: -14, color: '#b59b6c'},   // voleibol de playa
  {tipo: 'arena', centro: [55.3, -208.6], ancho: 17.5, largo: 24.5, giro: -16, color: '#b59b6c'},
];
export const SIN_ARBOLES = [
  [[-50, -300], [-47, -321], [-38, -363], [-32, -383], [-24, -401], [-8, -413], [10, -417], [33, -414], [52, -402], [61, -385], [61, -362], [57, -339], [45, -299], [36, -276], [22, -260], [0, -252], [-21, -255], [-38, -265], [-48, -282]],   // óvalo: pista y campo sin copas encima
  [[-178.5, -262], [-156, -271], [-78, -247], [-81.5, -226.5], [-119, -112], [-120.5, -100], [-176.5, -113.5]],   // el estacionamiento sólo tiene arbustos en los camellones
  [[36.5, -167.5], [65.5, -160], [56.5, -123.5], [31, -137]],
];
export const OCULTAR = ['Cancha_aproximada_0', 'Cancha_aproximada_1', 'Cancha_aproximada_2', 'Campo_norte_marcaje_esquematico'];   // sustituidas por las canchas medidas
