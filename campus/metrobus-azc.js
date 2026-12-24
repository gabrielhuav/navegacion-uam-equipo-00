import * as THREE from 'three';

export const BORDE_EJE_5 = [
  [30,706],[1210,706],[1240,709],[1275,718],[1310,730],[1350,738],[1410,740],
  [1500,741],[1550,744],[1600,749],[1640,752],[1680,754],[1770,754],
];
export const bordeExteriorEje5 = z => Math.min(762, z + 30);

export function carrilesEje5(X, Z) {
  // La última curva se angosta y ya no cabe el encuentro de dos vehículos.
  const tramo = BORDE_EJE_5.filter(([x]) => x <= 1600);
  const carril = lado => tramo.map(([x, z]) => [X(x), Z(THREE.MathUtils.lerp(z, bordeExteriorEje5(z), lado))]);
  return {aVilla: carril(.25).reverse(), aRosario: carril(.75)};
}

const ESCALA_AZC = 740 / 1670;
export const caminosMetrobusAzc = carrilesEje5(x => (x - 895) * ESCALA_AZC, z => (z - 390) * ESCALA_AZC);
export const ESTACION_METROBUS_AZC = {lat: 19.5039318, lon: -99.1837294}; // OpenStreetMap, nodo 5008303354

const CARRIL = 3.2;
const ANDEN = 3.64;
const MEDIO_CORREDOR = 2 * CARRIL + ANDEN / 2;
const COTA_VIAL = .16;
const CENTRO_ORIENTE = (706 - 390) * ESCALA_AZC + MEDIO_CORREDOR;
// El eje ilustrativo parte de la calle canónica y se abre hacia el exterior.
// Al poniente enlaza los andenes y cruces OSM sin desplazar el límite del campus.
const ejeCorredor = new THREE.CatmullRomCurve3([
  [(30 - 895) * ESCALA_AZC, CENTRO_ORIENTE],
  [-305.08, CENTRO_ORIENTE], [-110, CENTRO_ORIENTE],
  [75, CENTRO_ORIENTE + .7], [111, 152.66], [120, 152.98],
  [157.67, 154.32], [195, 155.65], [215.82, 156.39], [232, 156.97],
].map(([x, z]) => new THREE.Vector3(x, 0, z)));
const muestrasCorredor = ejeCorredor.getSpacedPoints(160);
export const DESPLAZAMIENTOS_EJE_5 = Object.freeze({
  autoVilla: -(ANDEN / 2 + CARRIL * 1.5),
  busVilla: -(ANDEN / 2 + CARRIL / 2),
  busRosario: ANDEN / 2 + CARRIL / 2,
  autoRosario: ANDEN / 2 + CARRIL * 1.5,
});

function puntoDelCorredor(x) {
  const fin = muestrasCorredor.findIndex(punto => punto.x >= x);
  const a = muestrasCorredor[Math.max(0, fin - 1)];
  const b = muestrasCorredor[Math.max(1, fin)];
  return {x, z: THREE.MathUtils.lerp(a.z, b.z, (x - a.x) / (b.x - a.x)), giro: Math.atan2(b.z - a.z, b.x - a.x)};
}

function caminosDelCorredor(ladoVilla, ladoRosario) {
  const carril = lado => muestrasCorredor.map(({x, z}) => [x, z + lado]);
  return {aVilla: carril(ladoVilla).reverse(), aRosario: carril(ladoRosario)};
}

export const caminosCorredorAzc = caminosDelCorredor(DESPLAZAMIENTOS_EJE_5.busVilla, DESPLAZAMIENTOS_EJE_5.busRosario);
export const caminosAutosAzc = caminosDelCorredor(DESPLAZAMIENTOS_EJE_5.autoVilla, DESPLAZAMIENTOS_EJE_5.autoRosario);

// Centros longitudinales de los andenes OSM 1490821375 y 1490793012,
// proyectados con georreferencia.json (ODbL). El ancho es esquemático.
export const FOCO_METROBUS_AZC = puntoDelCorredor(-305.08);
export const FOCO_FERROCARRILES_AZC = puntoDelCorredor(157.67);
// Intersección de San Pablo Xalpa y cruce al poniente de Ferrocarriles.
// Nodos OSM 271524135 y 11115507783/11115507784.
const cruces = [puntoDelCorredor(-373.10), puntoDelCorredor(215.82)];
export const ENCUADRES_METROBUS_AZC = {
  uam: {estacion: FOCO_METROBUS_AZC, cruce: cruces[0]},
  ferrocarriles: {estacion: FOCO_FERROCARRILES_AZC, cruce: cruces[1]},
};
export const FRECUENCIA_METROBUS = 8;
export const DURACION_PASO_METROBUS = 58; // Segundos que tarda en atravesar el tramo del modelo.

// Primera y última salida por cabecera en minutos de CDMX. El día hábil
// sigue al calendario semanal. La simulación no predice retrasos ni festivos.
// https://metrobus.cdmx.gob.mx/dependencia/acerca-de/rutas
export const HORARIOS_METROBUS = {
  aVilla: [[300,1442],[270,1441],[270,1441],[270,1441],[270,1441],[270,1441],[270,1443]],
  aRosario: [[300,1438],[270,1440],[270,1440],[270,1440],[270,1440],[270,1440],[270,1437]],
};
const horaCDMX = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Mexico_City', weekday: 'short', hourCycle: 'h23', hour: '2-digit', minute: '2-digit', second: '2-digit',
});
export function horaMetrobusCDMX(fecha = new Date()) {
  const partes = Object.fromEntries(horaCDMX.formatToParts(fecha).map(({type, value}) => [type, value]));
  return {dia: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(partes.weekday),
    minuto: +partes.hour * 60 + +partes.minute + +partes.second / 60};
}

export function progresoMetrobus({dia, minuto}, frecuencia = FRECUENCIA_METROBUS, duracion = DURACION_PASO_METROBUS) {
  const duracionMin = duracion / 60;
  const intervalo = THREE.MathUtils.clamp(frecuencia, 2, 30);
  const paso = (sentido, desfase) => {
    const [inicioPrevio, finPrevio] = HORARIOS_METROBUS[sentido][(dia + 6) % 7];
    const [inicioHoy, finHoy] = HORARIOS_METROBUS[sentido][dia];
    const [inicio, fin, ahora] = minuto < inicioHoy
      ? [inicioPrevio, finPrevio, minuto + 1440]
      : [inicioHoy, finHoy, minuto];
    const partida = inicio + desfase;
    if (ahora < partida || ahora > fin + duracionMin) return null;
    // Se usa el intervalo elegido y se conserva el paso al cierre publicado.
    const ultimoPaso = ahora >= fin ? fin : partida + intervalo * Math.floor((ahora - partida) / intervalo);
    const transcurrido = ahora - ultimoPaso;
    return transcurrido < duracionMin ? transcurrido / duracionMin : null;
  };
  return {aVilla: paso('aVilla', 0), aRosario: paso('aRosario', intervalo / 2)};
}

export function servicioMetrobus({dia, minuto}) {
  return Object.values(HORARIOS_METROBUS).some(semana => {
    const [inicio, fin] = semana[dia];
    return (minuto >= inicio && minuto <= fin) || minuto + 1440 <= semana[(dia + 6) % 7][1];
  });
}

function cajasDe(grupo, materiales) {
  const cubo = new THREE.BoxGeometry(1, 1, 1);
  return (color, x, y, z, ancho, alto, largo) => {
    const malla = new THREE.Mesh(cubo, materiales[color]);
    malla.position.set(x, y, z);
    malla.scale.set(ancho, alto, largo);
    grupo.add(malla);
  };
}

function rotuloL6(material, paso) {
  const filas = [
    '100000111', '100001000', '100001000', '100001110',
    '100001001', '100001001', '111101110',
  ];
  const pixeles = filas.reduce((total, fila) => total + [...fila].filter(valor => valor === '1').length, 0);
  const malla = new THREE.InstancedMesh(
    new THREE.BoxGeometry(paso * .9, paso * .9, .012), material, pixeles,
  );
  const posicion = new THREE.Matrix4();
  let indice = 0;
  filas.forEach((fila, y) => [...fila].forEach((valor, x) => {
    if (valor === '1') malla.setMatrixAt(indice++, posicion.makeTranslation((x - 4) * paso, (3 - y) * paso, 0));
  }));
  malla.instanceMatrix.needsUpdate = true;
  return malla;
}

function construirAutobus() {
  // Maqueta original de un articulado de 18 m, con la carrocería roja,
  // parabrisas alto y rótulo ámbar que muestra SEMOVI en su informe 2024–2025.
  const bus = new THREE.Group();
  const colores = {
    rojo: new THREE.MeshStandardMaterial({color: '#cf1738', roughness: .48}),
    vidrio: new THREE.MeshStandardMaterial({color: '#213139', roughness: .32, metalness: .12}),
    techo: new THREE.MeshStandardMaterial({color: '#c4cbd0', roughness: .76}),
    negro: new THREE.MeshStandardMaterial({color: '#23262a', roughness: .87}),
    fuelle: new THREE.MeshStandardMaterial({color: '#5a6065', roughness: .9}),
    faro: new THREE.MeshBasicMaterial({color: '#fff1cf'}),
    cola: new THREE.MeshBasicMaterial({color: '#ff3142'}),
    ambar: new THREE.MeshBasicMaterial({color: '#ffba3a'}),
  };
  const caja = cajasDe(bus, colores);
  const seccion = new THREE.Shape()
    .moveTo(-1.155, .64).lineTo(1.155, .64)
    .lineTo(1.155, 2.86).lineTo(1, 3.2).lineTo(-1, 3.2)
    .lineTo(-1.155, 2.86).closePath();
  const cuerpo = new THREE.ExtrudeGeometry(seccion, {
    depth: 8.27, steps: 1, bevelSegments: 2, bevelSize: .115, bevelThickness: .115,
  });
  for (const z of [-4.72, 4.72]) {
    const tramo = new THREE.Mesh(cuerpo, colores.rojo);
    tramo.position.z = z - 8.27 / 2;
    bus.add(tramo);
    caja('techo', 0, 3.36, z + .1, 1.82, .22, 7.65);
    caja('negro', 0, .57, z, 2.51, .25, 8.35);
    caja('negro', 0, 3.49, z + 1.15, 1.15, .12, 1.22);
    const letreroTecho = rotuloL6(colores.faro, .22);
    letreroTecho.rotation.x = -Math.PI / 2;
    letreroTecho.position.set(0, 3.489, z - 1.1);
    bus.add(letreroTecho);

    for (const lado of [-1, 1]) {
      caja('negro', lado * 1.265, 2.37, z, .03, 1.04, 7.96);
      for (const dz of [-2.97, -1.52, -.07, 1.38, 2.83]) {
        caja('vidrio', lado * 1.286, 2.39, z + dz, .025, .85, 1.24);
      }
      caja('techo', lado * 1.287, 1.82, z, .018, .095, 7.98);
      const puerta = z + 2.83;
      caja('negro', lado * 1.284, 1.66, puerta, .028, 1.83, 1.34);
      for (const dz of [-.32, .32]) {
        caja('vidrio', lado * 1.307, 1.79, puerta + dz, .018, 1.36, .56);
      }
    }
  }
  const cartel = rotuloL6(colores.ambar, .071);
  cartel.position.set(0, 2.98, 8.972);
  bus.add(cartel);
  caja('negro', 0, 2.44, 8.889, 2.29, 1.4, .14);
  caja('vidrio', 0, 2.39, 8.97, 2.13, .93, .035);
  caja('vidrio', 0, 2.48, -8.925, 2.03, .84, .045);
  caja('negro', 0, .68, 8.945, 2.31, .41, .12);
  caja('negro', 0, .63, -8.945, 2.31, .34, .12);
  for (const lado of [-1, 1]) {
    caja('faro', lado * .879, 1.02, 8.991, .45, .17, .018);
    caja('ambar', lado * 1.01, 2.98, 8.953, .1, .09, .019);
    caja('cola', lado * .978, 1.14, -8.991, .21, .45, .017);
    caja('negro', lado * 1.39, 2.67, 8.57, .32, .085, .10);
    caja('negro', lado * 1.53, 2.6, 8.58, .14, .30, .14);
  }
  caja('negro', 0, 1.94, 0, 2.31, 2.56, 1.08);
  for (const z of [-.4, -.2, 0, .2, .4]) caja('fuelle', 0, 1.95, z, 2.43, 2.59, .09);
  const rueda = new THREE.CylinderGeometry(.48, .48, .27, 12).rotateZ(Math.PI / 2);
  const rin = new THREE.CylinderGeometry(.236, .236, .02, 12).rotateZ(Math.PI / 2);
  for (const z of [-6.65, -2.58, 6.29]) {
    for (const lado of [-1, 1]) {
      const llanta = new THREE.Mesh(rueda, colores.negro);
      llanta.position.set(lado * 1.21, .52, z);
      bus.add(llanta);
      const ruedaInterior = new THREE.Mesh(rin, colores.techo);
      ruedaInterior.position.set(lado * 1.35, .52, z);
      bus.add(ruedaInterior);
    }
  }
  return bus;
}

function construirEstacion(foco, nombre) {
  // Volumen esquemático propio. Andén elevado, postes oscuros, mamparas y
  // cubierta arqueada, corroborados visualmente en Eje 5 Norte.
  const estacion = new THREE.Group();
  estacion.name = nombre;
  estacion.position.set(foco.x, .08, foco.z);
  estacion.rotation.y = -foco.giro;
  const materiales = {
    andén: new THREE.MeshStandardMaterial({color: '#aaa5a0', roughness: .95}),
    poste: new THREE.MeshStandardMaterial({color: '#303a3a', roughness: .66}),
    vidrio: new THREE.MeshStandardMaterial({color: '#a6bfc0', roughness: .36, transparent: true, opacity: .42, depthWrite: false}),
    cubierta: new THREE.MeshStandardMaterial({color: '#dfe4e1', roughness: .8, side: THREE.DoubleSide}),
    guía: new THREE.MeshStandardMaterial({color: '#d6ae55', roughness: .85}),
  };
  const caja = cajasDe(estacion, materiales);
  caja('andén', 0, .415, 0, 74, .83, 3.64);
  for (const lado of [-1, 1]) caja('guía', 0, .838, lado * 1.67, 71.8, .02, .16);

  const puntoCubierta = (x, t) => [x, 3.67 + .36 * (1 - t * t), 1.69 * t];
  const vertices = [];
  for (let i = 0; i < 12; i++) {
    const a = puntoCubierta(-32, -1 + i / 6);
    const b = puntoCubierta(-32, -1 + (i + 1) / 6);
    const c = puntoCubierta(32, -1 + (i + 1) / 6);
    const d = puntoCubierta(32, -1 + i / 6);
    vertices.push(...a, ...b, ...c, ...a, ...c, ...d);
  }
  const cubierta = new THREE.BufferGeometry();
  cubierta.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  cubierta.computeVertexNormals();
  estacion.add(new THREE.Mesh(cubierta, materiales.cubierta));
  for (const lado of [-1, 1]) {
    caja('poste', 0, 3.63, lado * 1.57, 64, .115, .12);
    for (let tramo = -30; tramo <= 30; tramo += 6) {
      caja('poste', tramo, 2.27, lado * 1.55, .13, 2.87, .13);
      // Mamparas discontinuas para distinguir las zonas de ascenso.
      if ((tramo + 30) % 12 === 0 && tramo < 30) {
        caja('vidrio', tramo + 2.95, 1.89, lado * 1.55, 5.65, 1.67, .035);
        caja('poste', tramo + 2.95, 1.06, lado * 1.55, 5.65, .10, .07);
      }
    }
  }
  return estacion;
}

function franjaVial(material, bordeA, bordeB, y) {
  const vertices = [];
  for (let i = 1; i < muestrasCorredor.length; i++) {
    const a = muestrasCorredor[i - 1], b = muestrasCorredor[i];
    vertices.push(
      a.x, y, a.z + bordeA, a.x, y, a.z + bordeB, b.x, y, b.z + bordeB,
      a.x, y, a.z + bordeA, b.x, y, b.z + bordeB, b.x, y, b.z + bordeA,
    );
  }
  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometria.computeVertexNormals();
  return new THREE.Mesh(geometria, material);
}

function dibujarCorredor(grupo) {
  const asfalto = new THREE.MeshStandardMaterial({color: '#465053', roughness: .91});
  const confinado = new THREE.MeshStandardMaterial({color: '#614851', roughness: .9});
  const banqueta = new THREE.MeshStandardMaterial({color: '#b4b2a8', roughness: .92});
  const linea = new THREE.MeshStandardMaterial({color: '#eff1eb'});
  const centro = new THREE.MeshStandardMaterial({color: '#edbf56'});
  grupo.add(franjaVial(asfalto, -MEDIO_CORREDOR, MEDIO_CORREDOR, COTA_VIAL));
  for (const lado of [-1, 1]) {
    const ejeBus = lado * (ANDEN / 2 + CARRIL / 2);
    grupo.add(franjaVial(confinado, ejeBus - CARRIL / 2, ejeBus + CARRIL / 2, COTA_VIAL + .008));
    const limiteBus = lado * (ANDEN / 2 + CARRIL);
    const orilla = lado * MEDIO_CORREDOR;
    grupo.add(
      franjaVial(linea, limiteBus - .075, limiteBus + .075, COTA_VIAL + .026),
      franjaVial(linea, orilla - .1, orilla + .1, COTA_VIAL + .026),
      franjaVial(centro, lado * .21 - .05, lado * .21 + .05, COTA_VIAL + .026),
      franjaVial(banqueta, Math.min(orilla, orilla + lado * 1.65), Math.max(orilla, orilla + lado * 1.65), COTA_VIAL + .21),
    );
  }

  const flecha = new THREE.Shape()
    .moveTo(-1.4, -.12).lineTo(.45, -.12).lineTo(.45, -.42)
    .lineTo(1.32, 0).lineTo(.45, .42).lineTo(.45, .12).lineTo(-1.4, .12).closePath();
  const geoFlecha = new THREE.ShapeGeometry(flecha).rotateX(-Math.PI / 2);
  for (const x of [-331, -235, -120, 0, 124, 206]) {
    const sitio = puntoDelCorredor(x);
    for (const [carril, dz] of Object.entries(DESPLAZAMIENTOS_EJE_5)) {
      const marca = new THREE.Mesh(geoFlecha, linea);
      marca.position.set(x, COTA_VIAL + .027, sitio.z + dz);
      marca.rotation.y = -sitio.giro + (carril.endsWith('Villa') ? Math.PI : 0);
      grupo.add(marca);
    }
    for (const dz of [DESPLAZAMIENTOS_EJE_5.busVilla, DESPLAZAMIENTOS_EJE_5.busRosario]) {
      const marca = rotuloL6(linea, .27);
      marca.rotation.x = -Math.PI / 2;
      marca.position.set(x - 5, COTA_VIAL + .032, sitio.z + dz);
      grupo.add(marca);
    }
  }
}

function dibujarCruce(grupo, foco) {
  const cruce = new THREE.Group();
  cruce.position.set(foco.x, COTA_VIAL, foco.z);
  cruce.rotation.y = -foco.giro;
  grupo.add(cruce);
  const colores = {
    blanco: new THREE.MeshStandardMaterial({color: '#f1efe6'}),
    hormigon: new THREE.MeshStandardMaterial({color: '#afaba0', roughness: .91}),
    oscuro: new THREE.MeshStandardMaterial({color: '#344044'}),
    rojo: new THREE.MeshBasicMaterial({color: '#ed3f48'}),
    amarillo: new THREE.MeshBasicMaterial({color: '#ffca49'}),
    verde: new THREE.MeshBasicMaterial({color: '#50c987'}),
  };
  const caja = cajasDe(cruce, colores);
  caja('hormigon', 0, .18, 0, 3.9, .36, ANDEN - .12);
  caja('hormigon', 0, .103, -MEDIO_CORREDOR - 1.37, 3, .206, 2.6);
  const leds = [];
  for (const lado of [-1, 1]) {
    const senal = new THREE.Group();
    senal.position.set(-lado * 4.3, 0, lado * (MEDIO_CORREDOR + 1.12));
    senal.rotation.y = lado * Math.PI / 2;
    cruce.add(senal);
    const piezas = cajasDe(senal, colores);
    piezas('oscuro', 0, 2.25, 0, .16, 4.5, .16);
    piezas('oscuro', 1.54, 4.43, 0, 3.08, .17, .16);
    piezas('oscuro', 3.05, 4.07, 0, .4, .88, .25);
    const focos = [];
    for (const [i, color] of ['rojo', 'amarillo', 'verde'].entries()) {
      const lente = new THREE.Mesh(new THREE.SphereGeometry(.095, 10, 8), colores[color]);
      lente.scale.z = .32;
      lente.position.set(3.05, 4.33 - i * .25, -.14);
      senal.add(lente);
      focos.push(lente);
    }
    leds.push(focos);
    for (let dv = ANDEN / 2 + .27; dv < MEDIO_CORREDOR - .1; dv += .56) {
      caja('blanco', 0, .036, lado * dv, 3, .018, .26);
    }
    caja('blanco', -lado * 2.5, .038, lado * (ANDEN / 2 + CARRIL), .22, .018, CARRIL * 2);
  }
  return leds;
}

function conectarAnden(grupo, cruce, estacion, lado) {
  const vertices = [];
  const inicio = cruce.x;
  const final = estacion.x + lado * 37 * Math.cos(estacion.giro);
  const arista = (t, borde) => {
    const p = puntoDelCorredor(THREE.MathUtils.lerp(inicio, final, t));
    return [p.x, THREE.MathUtils.lerp(COTA_VIAL + .36, .91, t), p.z + borde * 1.69];
  };
  for (let i = 0; i < 12; i++) {
    const a = arista(i / 12, -1);
    const b = arista(i / 12, 1);
    const c = arista((i + 1) / 12, 1);
    const d = arista((i + 1) / 12, -1);
    vertices.push(...a, ...b, ...c, ...a, ...c, ...d);
    for (const [p, q] of [[a, d], [b, c]]) {
      const pieP = [p[0], COTA_VIAL, p[2]], pieQ = [q[0], COTA_VIAL, q[2]];
      vertices.push(...p, ...pieP, ...pieQ, ...p, ...pieQ, ...q);
    }
  }
  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometria.computeVertexNormals();
  const paso = new THREE.Mesh(geometria, new THREE.MeshStandardMaterial({
    color: '#a7a49c', roughness: .92, side: THREE.DoubleSide,
  }));
  paso.name = 'Conexion_peatonal_andén';
  grupo.add(paso);
}

function dibujarPuente(grupo, foco) {
  // Referencia visual del cruce de San Pablo, sin reutilizar la imagen.
  const puente = new THREE.Group();
  puente.name = 'Puente_peatonal_UAM_Azcapotzalco_esquematico';
  puente.position.set(foco.x + 8, COTA_VIAL, foco.z);
  puente.rotation.y = -foco.giro;
  grupo.add(puente);
  const caja = cajasDe(puente, {
    viga: new THREE.MeshStandardMaterial({color: '#394446', roughness: .78}),
    barandal: new THREE.MeshStandardMaterial({color: '#e4e5dc', roughness: .77}),
    peldaño: new THREE.MeshStandardMaterial({color: '#a3a6a0', roughness: .94}),
  });
  const largo = 2 * MEDIO_CORREDOR + 2.8;
  caja('viga', 0, 4.97, 0, 2.05, .38, largo);
  for (const lado of [-1, 1]) {
    const zApoyo = lado * (MEDIO_CORREDOR + 1.19);
    caja('viga', 0, 2.42, zApoyo, .46, 4.84, .46);
    caja('barandal', lado * .91, 6.14, 0, .09, .105, largo);
    for (let z = -largo / 2 + .25; z < largo / 2; z += 1.2) caja('barandal', lado * .91, 5.65, z, .09, 1.05, .095);
    for (let i = 0; i < 24; i++) {
      const alto = .21 * (i + 1);
      caja('peldaño', lado * (15.1 - .61 * i), alto / 2, zApoyo, .61, alto, 1.42);
    }
  }
}

function construirAuto(color) {
  const auto = new THREE.Group();
  const caja = cajasDe(auto, {
    carroceria: new THREE.MeshStandardMaterial({color, roughness: .48}),
    cristal: new THREE.MeshStandardMaterial({color: '#253c47', roughness: .28}),
    faro: new THREE.MeshBasicMaterial({color: '#fff5dd'}),
    cola: new THREE.MeshBasicMaterial({color: '#ff4246'}),
  });
  caja('carroceria', 0, .62, 0, 1.76, .58, 4.2);
  caja('cristal', 0, 1.02, -.17, 1.53, .43, 2.01);
  caja('carroceria', 0, 1.26, -.25, 1.51, .11, 1.48);
  const rueda = new THREE.CylinderGeometry(.3, .3, .19, 10).rotateZ(Math.PI / 2);
  const goma = new THREE.MeshStandardMaterial({color: '#242a2b', roughness: .86});
  for (const lado of [-1, 1]) {
    for (const z of [-1.24, 1.23]) {
      const llanta = new THREE.Mesh(rueda, goma);
      llanta.position.set(lado * .83, .3, z);
      auto.add(llanta);
    }
    caja('faro', lado * .58, .64, 2.12, .28, .1, .04);
    caja('cola', lado * .58, .68, -2.12, .30, .11, .04);
  }
  return auto;
}

function rutaDeCarril(camino, y) {
  const ruta = new THREE.CurvePath();
  const vertices = camino.map(([x, z]) => new THREE.Vector3(x, y, z));
  for (let i = 1; i < vertices.length; i++) ruta.add(new THREE.LineCurve3(vertices[i - 1], vertices[i]));
  return ruta;
}

function prepararTrafico(corredor) {
  const focos = cruces.map(foco => dibujarCruce(corredor, foco));
  conectarAnden(corredor, cruces[0], FOCO_METROBUS_AZC, -1);
  conectarAnden(corredor, cruces[1], FOCO_FERROCARRILES_AZC, 1);
  dibujarPuente(corredor, cruces[0]);
  const carriles = Object.entries(caminosAutosAzc).map(([direccion, camino]) => {
    const aVilla = direccion === 'aVilla';
    const ruta = rutaDeCarril(camino, COTA_VIAL);
    const longitud = ruta.getLength();
    const colores = aVilla ? ['#e4e7e6', '#49717f', '#bf874d'] : ['#377d70', '#724767', '#dbddd5'];
    const autos = colores.map((color, i) => {
      const malla = construirAuto(color);
      malla.name = `Auto_Eje_5_${direccion}_${i + 1}`;
      corredor.add(malla);
      return {malla, distancia: longitud * ((aVilla ? .89 : .095) + i / 3) % longitud};
    });
    const altos = cruces.map(({x}) => {
      let acumulado = 0;
      for (const tramo of ruta.curves) {
        const {v1, v2} = tramo;
        if ((x - v1.x) * (x - v2.x) <= 0) {
          return acumulado + Math.abs((x - v1.x) / (v2.x - v1.x)) * tramo.getLength() - 5;
        }
        acumulado += tramo.getLength();
      }
      return Infinity;
    });
    return {ruta, longitud, autos, altos};
  });
  let anterior = null;
  const punto = new THREE.Vector3(), rumbo = new THREE.Vector3();
  return tiempo => {
    if (!corredor.visible) {
      anterior = null;
      return false;
    }
    if (anterior !== null && tiempo - anterior < 1000 / 30) return true;
    const dt = anterior === null ? 0 : Math.min((tiempo - anterior) / 1000, .12);
    anterior = tiempo;
    const fases = focos.map((señales, indice) => {
      const momento = (tiempo / 1000 + indice * 7) % 29;
      const luz = momento < 6 ? 0 : momento < 8 ? 1 : 2;
      for (const señal of señales) señal.forEach((lente, i) => { lente.visible = i === luz; });
      return luz;
    });
    for (const {ruta, longitud, autos, altos} of carriles) {
      const distanciaEntreCoches = 6.5;
      for (const auto of autos) {
        let avanzar = 10.7 * dt;
        for (const [i, alto] of altos.entries()) {
          const restante = alto - auto.distancia;
          if (fases[i] === 0 && restante >= 0) avanzar = Math.min(avanzar, restante);
        }
        for (const otro of autos) {
          if (otro === auto) continue;
          const hueco = (otro.distancia - auto.distancia + longitud) % longitud;
          avanzar = Math.min(avanzar, Math.max(0, hueco - distanciaEntreCoches));
        }
        auto.distancia = (auto.distancia + avanzar) % longitud;
        const avance = auto.distancia / longitud;
        punto.copy(ruta.getPoint(avance));
        ruta.getTangent(avance, rumbo);
        auto.malla.position.copy(punto);
        auto.malla.rotation.y = Math.atan2(rumbo.x, rumbo.z);
      }
    }
    return true;
  };
}

export function crearCapaMetrobus({scene, caminos = caminosCorredorAzc, mostrarEstacion = true}) {
  const capa = new THREE.Group();
  capa.name = 'Simulacion_Metrobus_L6';
  scene.add(capa);
  const estacion = new THREE.Group();
  estacion.name = 'Estaciones_Metrobus_Linea_6';
  estacion.add(construirEstacion(FOCO_METROBUS_AZC, 'Estacion_Metrobus_UAM_Azcapotzalco'));
  estacion.add(construirEstacion(FOCO_FERROCARRILES_AZC, 'Estacion_Metrobus_Ferrocarriles_Nacionales'));
  estacion.visible = mostrarEstacion;
  scene.add(estacion);
  const corredor = new THREE.Group();
  corredor.name = 'Corredor_Eje_5_Norte';
  corredor.visible = mostrarEstacion;
  dibujarCorredor(corredor);
  const animarTrafico = prepararTrafico(corredor);
  scene.add(corredor);
  const direcciones = ['aVilla', 'aRosario'];
  const autobuses = {};
  const rutas = {};
  const punto = new THREE.Vector3(), rumbo = new THREE.Vector3();
  const zonaTactil = new THREE.Box3(new THREE.Vector3(-2.2, 0, -9.2), new THREE.Vector3(2.2, 3.8, 9.2));
  const inversa = new THREE.Matrix4(), rayoLocal = new THREE.Ray(), contacto = new THREE.Vector3();
  for (const direccion of direcciones) {
    rutas[direccion] = rutaDeCarril(caminos[direccion], COTA_VIAL);
    const bus = direccion === 'aVilla' ? construirAutobus() : autobuses.aVilla.clone();
    bus.name = 'Metrobus_L6_' + direccion;
    bus.visible = false;
    capa.add(bus);
    autobuses[direccion] = bus;
  }
  return {
    capa, estacion, corredor, autobuses, animarTrafico,
    posicionar(pasos) {
      for (const direccion of direcciones) {
        const bus = autobuses[direccion], paso = pasos[direccion];
        bus.visible = Number.isFinite(paso) && paso >= 0 && paso <= 1;
        if (!bus.visible) continue;
        const ruta = rutas[direccion];
        punto.copy(ruta.getPoint(paso));
        ruta.getTangent(paso, rumbo);
        bus.position.copy(punto);
        bus.rotation.y = Math.atan2(rumbo.x, rumbo.z);
      }
    },
    direccionTocada(raycaster) {
      if (!capa.visible) return null;
      let direccionTocada = null, distanciaMin = Infinity;
      for (const direccion of direcciones) {
        const bus = autobuses[direccion];
        if (!bus.visible) continue;
        bus.updateWorldMatrix(true, false);
        inversa.copy(bus.matrixWorld).invert();
        rayoLocal.copy(raycaster.ray).applyMatrix4(inversa);
        if (!rayoLocal.intersectBox(zonaTactil, contacto)) continue;
        const distancia = contacto.applyMatrix4(bus.matrixWorld).distanceToSquared(raycaster.ray.origin);
        if (distancia < distanciaMin) {
          direccionTocada = direccion;
          distanciaMin = distancia;
        }
      }
      return direccionTocada;
    },
    sinMetrobus(render) {
      const visible = capa.visible, estacionVisible = estacion.visible, corredorVisible = corredor.visible;
      capa.visible = false;
      estacion.visible = false;
      corredor.visible = false;
      try { return render(); }
      finally {
        capa.visible = visible;
        estacion.visible = estacionVisible;
        corredor.visible = corredorVisible;
      }
    },
  };
}
