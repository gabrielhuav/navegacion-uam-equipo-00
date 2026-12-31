const llegada = [
  [1332,664], [1355,664], [1361,669], [1372,669], [1382,675],
  [1393,678], [1399,684], [1392,691], [1378,695], [1332,695],
];

const jardines = [
  [[1356,600], [1372,598], [1386,604], [1393,613], [1388,627], [1378,638],
    [1368,656], [1356,662]],
  [[1395,624], [1407,616], [1423,619], [1429,633], [1427,650], [1419,661],
    [1424,676], [1429,685], [1424,694], [1401,694], [1404,679], [1396,668],
    [1400,653], [1390,642]],
];

const arboles = [
  [1376,610,1.04], [1368,628,1.17], [1365,648,1.06],
  [1408,635,1.19], [1415,651,.95], [1416,685,1.12],
  [1317,679,.93], [1321,688,1.04],
];

// Croquis de Gabriel, 30 de diciembre de 2026. Encuadre de 1725 × 699
// a 5 px/m. El origen del recorte es X = −95,4 m y Z = −2,2 m.
// Las dos franjas entre T y L y entre L y M miden 7 unidades del croquis.
// Dejamos un margen a las fachadas y a la bajante de M. Las losas comparten
// cantos para que los giros y la unión en T no tengan huecos ni caras dobles.
const principal = 5.5, ramal = 3.5;
const giroT = 1018.5, frenteT = 549.9, frenteM = 615.4, acceso = 1337.4, haciaK = 1121.1;
const a = principal / 2, b = ramal / 2;
export const tramosPuerta6 = [
  ['Entrada', [acceso-a, frenteM-a, acceso+a, 690]],
  ['Frente_M', [giroT+a, frenteM-a, acceso-a, frenteM+a]],
  ['Entre_T_y_L', [giroT-a, frenteT-a, giroT+a, frenteM+a]],
  ['Enlace_J_T', [984.75, frenteT-a, giroT-a, frenteT+a]],
  ['Ramal_K', [haciaK-b, 413, haciaK+b, frenteM-a]],
];

export function sobreAndadorPuerta6(x,z) {
  return tramosPuerta6.some(([, [x0,z0,x1,z1]]) =>
    x >= x0-1 && x <= x1+1 && z >= z0-1 && z <= z1+1);
}

function construirAndadores({THREE,world,slab,S}) {
  const grupo = new THREE.Group();
  grupo.name = 'Andador_Puerta_6_hacia_T_y_ramal_K';
  grupo.userData = {
    approximate: true,
    reference: 'Trazo de Gabriel sobre la vista cenital de la maqueta, 30 de diciembre de 2026',
    anchoPrincipal: principal*S(), anchoRamal: ramal*S(),
  };
  world.add(grupo);
  for (const [id, rect] of tramosPuerta6) {
    const [x0,z0,x1,z1] = rect;
    const secundario = id === 'Ramal_K';
    const losa = slab(grupo,rect,secundario?'#bcb7a6':'#d1c5ae',.2355,.24,'Paso_P6_'+id);
    losa.userData.ancho = (secundario?ramal:principal)*S();
    // Juntas de concreto, como las del andador de llegada a L.
    const horizontal = x1-x0 > z1-z0;
    const largo = horizontal ? x1-x0 : z1-z0;
    const modulos = Math.round(largo*S() / (secundario?2.5:3.4));
    const mitad = .023 / S();
    for (let i=1; i<modulos; i++) {
      const t = (horizontal?x0:z0) + largo*i/modulos;
      const junta = horizontal ? [t-mitad,z0,t+mitad,z1] : [x0,t-mitad,x1,t+mitad];
      slab(grupo,junta,'#a29e90',.357,.005,'Junta_P6_'+id);
    }
  }
}

// Las copas representadas sustituyen el arbolado genérico en el detalle.
export function excluirArboladoAmbientalPuerta6(x,z) {
  return (x>=1310 && x<=1431 && z>=599 && z<=695);
}

export function construirLlegadaPuerta6({THREE,world,meshPoly,tree,slab,S}) {
  const grupo = new THREE.Group();
  grupo.name = 'Llegada_y_jardines_Puerta_6';
  grupo.userData = {
    approximate: true,
    reference: 'UAM Azcapotzalco, Plano con puntos de reunión y Sendero Interpretativo 4; ortofoto Esri registrada',
  };
  world.add(grupo);

  // El ensanche de suelo claro documentado se encuentra junto al andador del croquis.
  // Los límites bajo las copas son aproximados.
  meshPoly(grupo,llegada,.321,'#c7bea6','Explanada_de_llegada_Puerta_6');
  meshPoly(grupo,[[1332,574],[1355,574],[1355,664],[1332,664]],
    .321,'#c7bea6','Andador_existente_Puerta_6');
  meshPoly(grupo,[[1332,691],[1346,691],[1346,700],[1329,700]],
    .320,'#c7bea6','Umbral_visual_Puerta_6');

  // Jardines planos. La señal de itinerario del Sendero 4 sólo indica las estaciones.
  meshPoly(grupo,jardines[0],.225,'#819359','Jardin_interior_Puerta_6');
  meshPoly(grupo,jardines[1],.225,'#738955','Jardin_lado_deportivo_Puerta_6');
  meshPoly(grupo,[[1359,603],[1371,601],[1385,608],[1386,620],[1377,630],[1360,625]],
    .23,'#8f9468','Claro_entre_copas_Puerta_6');
  meshPoly(grupo,[[1401,656],[1413,661],[1420,674],[1413,677],[1405,675],[1399,669]],
    .23,'#8d9165','Claro_entre_copas_Puerta_6');
  for (const [x,z,tamano] of arboles) tree(x,z,tamano,false,.225);
  construirAndadores({THREE,world,slab,S});
  return grupo;
}
