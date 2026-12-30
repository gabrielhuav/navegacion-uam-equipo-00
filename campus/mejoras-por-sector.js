// Mantener los extremos de la escena en teléfonos más estrechos que 9:16.
export function encuadreCercano(vista,aspecto) {
  const toma=aspecto<1 && vista.vertical || vista;
  if(!toma.aspectoMinimo || aspecto>=toma.aspectoMinimo)return toma;
  const tan=Math.tan(toma.fov*Math.PI/360)*toma.aspectoMinimo/Math.max(.25,aspecto);
  return {...toma,fov:Math.min(105,Math.atan(tan)*360/Math.PI)};
}

// Cámaras fijas de las revisiones por sector.
export const mejorasPorSector = [
  {sector:"Villa Miau y camino a Plaza Roja",vistas:[
    {rasante:true,id:"villa-miau",title:"Villa Miau · Jardín frente a H",target:[795.37,.64,155.73],offset:[.12,.76,3.14],fov:40,aspectoMinimo:16/9,
      vertical:{target:[795.66,.68,155.73],offset:[.23,.72,3.61],fov:78,aspectoMinimo:9/16}},
    {rasante:true,id:"pasillo-e",title:"Del estacionamiento al edificio E",target:[558.88,1.40,283.93],offset:[.23,.58,-14.70],fov:56},
    {rasante:true,id:"bajo-e",title:"Bajo E · Salida a Plaza Roja",target:[559.65,1.62,405.80],offset:[0,.36,-11.75],fov:69},
    {rasante:true,id:"regreso-e",title:"De E al estacionamiento",target:[559.57,1.05,239.93],offset:[-.46,.93,10.35],fov:58},
    {rasante:true,id:"ho-desde-h",title:"HO · Vista desde H",target:[730,6.4,350],offset:[10.635,1.85,3.545],fov:77,
      vertical:{target:[730,6.4,350],offset:[10.635,1.85,3.545],fov:89}},
    {rasante:true,id:"caseta-eh",title:"E y H · Pluma y doble sentido",target:[603,1.5,222],offset:[-16.84,4.5,-2.66],fov:61},
    {rasante:true,id:"paso-san-pablo",title:"Av. San Pablo · Pasillo hacia B",target:[168,1.75,482],offset:[-43.87,.27,0],fov:64}
  ]},
  {sector:"Edificio B y salida a San Pablo",vistas:[
    {rasante:true,id:"b-desde-c",title:"De C a B · Inicio del pasillo",target:[396,1.72,474],offset:[15.07,.17,0],fov:62,
      vertical:{target:[396,.22,474.7],offset:[15.66,1.67,-.19],fov:77,aspectoMinimo:.72}},
    {rasante:true,id:"b-salida",title:"Pasillo de B · Hacia San Pablo",target:[179,1.74,476],offset:[16.84,.18,-.91],fov:61,
      vertical:{target:[179,1.25,476],offset:[16.84,.67,-.91],fov:77,aspectoMinimo:.65}},
    {rasante:true,id:"b-cubierta",title:"Puerta 4 · Salida cubierta",target:[113,1.57,482],offset:[26,.35,0],fov:56,aspectoMinimo:1.12}
  ]},
  {sector:"Estacionamientos y llegadas",vistas:[
    {"id":"integracion-principal","title":"Estacionamientos · Vista de conjunto","target":[840,3,400],"offset":[-72,282,-325],"fov":56},
    {"id":"integracion-norte","title":"Estacionamientos · Eje norte","target":[664,4.5,271],"offset":[-96,202,-202],"fov":48},
    {"id":"integracion-puerta-2","title":"Puerta 2 · Llegada desde San Pablo","target":[105,0.65,215],"offset":[-30,21,25],"fov":52},
    {"id":"integracion-poniente","title":"Poniente · Encuentro de estacionamientos","target":[227,0.45,212],"offset":[-15,34,28],"fov":46},
    {rasante:true,id:"integracion-h-hp",title:"H y HP · Estacionamiento y andadores",target:[841,.6,247],offset:[0,72,-34],fov:54,aspectoMinimo:1.45,
      vertical:{target:[839,.6,252],offset:[-33,94,0],fov:75,aspectoMinimo:9/16}},
    {rasante:true,id:"estacionamiento-k",title:"K · Estacionamiento de profesores y trabajadores",target:[1063,.5,262],offset:[65,70,-27],fov:57,aspectoMinimo:1.45,
      vertical:{target:[1060,.5,266],offset:[80,100,-11],fov:70,aspectoMinimo:9/16}},
    {rasante:true,id:"cierre-k-w",title:"K y W · Isletas y separación amarilla",target:[1134,.5,237],offset:[-6,42,17],fov:55,aspectoMinimo:1.45,
      vertical:{target:[1137,.5,236],offset:[-6,57,16],fov:64,aspectoMinimo:9/16}},
    {rasante:true,id:"muro-w",title:"W · Cajones junto al muro y acceso",target:[1162,.5,299],offset:[-33,39,3],fov:53,aspectoMinimo:1.45,
      vertical:{target:[1161,.5,297],offset:[-30,64,3],fov:66,aspectoMinimo:9/16}},
    {"id":"integracion-sur","title":"Sur · Encuentro de los dos paños","target":[382,0.45,628],"offset":[-20,42,42],"fov":49},
    {"id":"integracion-w-r","title":"W y R · Paño junto a los edificios","target":[1318,0.45,352],"offset":[-26,26,-28],"fov":46},
    {"id":"integracion-puerta-7","title":"Puerta 7 · Vado y caseta","target":[1469,0.45,229],"offset":[12,19,-15],"fov":47}
  ]},
  {sector:"Mejoras de Poniente",vistas:[
    {"id":"cicte-tapial","title":"CICTE · tapial corrugado de la obra","target":[213,1.25,332.35],"offset":[3,1.85,-11.8],"fov":43,"focus":"Refinar_poniente_tapial_CICTE"},
    {"id":"bd-mesas","title":"Jardín B–D · encuentro de la tierra y el césped","target":[359,0.42,426],"offset":[4,4,-6],"fov":42,"focus":"Refinar_poniente_suelo_mesas_B_D"},
    {"id":"roja-papeleras","title":"Plaza Roja · papeleras junto al borde del jardín","target":[508.25,0.73,432],"offset":[3,1.46,4.8],"fov":43,"focus":"Refinar_poniente_papeleras_Plaza_Roja"}
  ]},
  {sector:"Mejoras de Centro",vistas:[
    {"id":"patio-h","title":"H · palmera en el arriate del patio","target":[816,2.65,360],"offset":[-4.5,2.5,-5.5],"fov":48},
    {"id":"ajedrez-hp","title":"HP · franjas de loseta en la plaza de ajedrez","target":[906,0.75,371],"offset":[-5.3,4.6,-4.4],"fov":45},
    {"id":"cubierta-t","title":"T · arriostramiento de la cubierta alta","target":[977,5.5,614.8],"offset":[-0.2,2.45,-10.3],"fov":41}
  ]},
  {sector:"Mejoras de Oriente",vistas:[
    {"id":"p3-tabique","title":"P3 · Tabique bajo los vanos","target":[1384,1.35,459],"offset":[-3.8,2.7,7],"fov":44},
    {"id":"campo-natural","title":"Campo natural · Transición de hierba y tierra","target":[1499,0.36,551],"offset":[-18,56,39],"fov":55},
    {"id":"multicanchas","title":"Multicanchas · Pintura azul y terracota","target":[1517,0.5,445],"offset":[-11,17,16],"fov":57},
    {"id":"gradas-f7","title":"Fútbol 7 · Armazón posterior de las gradas","target":[1600,3.1,670],"offset":[-10,3.7,7],"fov":58}
  ]},
  {sector:"Ronda ampliada · Poniente",vistas:[
    {"id":"f-antepechos","title":"F · Antepechos altos hacia Plaza Roja","target":[566,8.42,564.4],"offset":[-4,3.2,-15.4],"fov":46},
    {"id":"g-refuerzos","title":"G · Placas de los refuerzos","target":[648.1,8.3,480],"offset":[-20.4,5.35,-4.4],"fov":44}
  ]},
  {sector:"Ronda ampliada · Centro",vistas:[
    {"id":"ho-revestimiento","title":"HO · Paños rojos del frente curvo","target":[718,6.15,337],"offset":[-15.3,3.7,-15.4],"fov":44},
    {"id":"i-testero","title":"Biblioteca I · Testero hacia COSEI","target":[867.9,4.18,578],"offset":[-4.3,3.6,-13.1],"fov":42},
    {"id":"j-caracol-adoquin","title":"Cafetería J · Adoquín del Caracol","target":[894,0.5,462],"offset":[8,10,-12],"fov":40},
    {"id":"t-escalera","title":"T · Escalera exterior del patio","target":[947.1,1.65,608.5],"offset":[-4.2,3.1,-11.2],"fov":49},
    {"id":"t-jardineras","title":"T · Jardineras circulares del patio","target":[955,0.47,587],"offset":[-3.5,2,-5.4],"fov":42}
  ]},
  {sector:"Ronda ampliada · Oriente",vistas:[
    {"id":"m-esquina","title":"M · Remate terracota de la esquina","target":[1325.5,5.38,621.4],"offset":[10.8,3,-10.8],"fov":44},
    {"id":"w-descansos","title":"W · Descansos curvos del atrio","target":[1195.8,3.75,284.4],"offset":[-8.6,2.9,-7.65],"fov":46},
    {"id":"p2-persiana","title":"P2 · Persiana roja del anexo","target":[1292.5,1.82,580.4],"offset":[-2.1,2.05,7.8],"fov":43},
    {"id":"p4-cancel","title":"P4 · Cancel del patio de estudio","target":[1338.58,2.05,459.32],"offset":[-5.8,1.28,2.75],"fov":43},
    {"id":"r-testero","title":"R · Concreto del testero del gimnasio","target":[1308,5.45,280.5],"offset":[-14.5,5.7,17.1],"fov":47}
  ]},
  {sector:"Perímetro y entradas",vistas:[
    {"id":"perimetro-puerta-2","title":"Puerta 2 · Banqueta y paso al estacionamiento","target":[65,1.03,217],"offset":[-8,6.7,-4.3],"fov":47},
    {"id":"perimetro-puerta-4","title":"Puerta 4 · Retornos y umbral","target":[64,1.1,482],"offset":[-7.3,4.6,-1.9],"fov":48},
    {"id":"perimetro-puerta-5","title":"Puerta 5 · Encuentro con la banqueta","target":[64,1.1,574],"offset":[-9.6,4.8,3],"fov":49},
    {"id":"perimetro-puerta-6","title":"Puerta 6 · Banqueta y llegada del Sendero 4","target":[1335,0.84,700],"offset":[-2,4.3,7],"fov":52},
    {"id":"perimetro-puerta-7","title":"Puerta 7 · Vado y continuidad vehicular","target":[1487,0.74,221],"offset":[-5,8.1,-10],"fov":49},
    {"id":"perimetro-cicte","title":"CICTE · Encuentro de travesaños con la reja","target":[60,0.92,332],"offset":[-5.5,2.2,-2.3],"fov":49},
    {"id":"perimetro-futbol-7","title":"Fútbol 7 · Vuelta del cierre exterior","target":[1643,1.28,710],"offset":[11,17,15],"fov":49},
    {"id":"perimetro-esquina-san-pablo","title":"San Pablo y Eje 5 · Cambio de frente","target":[61,0.88,699],"offset":[-5,4.35,5.5],"fov":48}
  ]}
];
