import * as THREE from './vendor/three.module.js';
import {crearPeatonesCorredor} from './peatones-corredor.mjs';
import {crearAccesosSimuladosAzc} from './accesos-simulados-azc.mjs';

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
export const COTA_VIAL = .16;
const X_SAN_PABLO = (35 - 895) * ESCALA_AZC;
const Z_INICIO_SAN_PABLO = (70 - 390) * ESCALA_AZC;
const LIMITE_SAN_PABLO = (48 - 895) * ESCALA_AZC;
const CARRIL_SAN_PABLO_ESTE = X_SAN_PABLO + CARRIL / 2;
const CARRIL_SAN_PABLO_OESTE = X_SAN_PABLO - CARRIL / 2;
const Z_CRUCE_SAN_PABLO = 133;
const X_GIRO_SAN_PABLO = -374.8;
const X_EXTREMO_EJE = -454;
const X_EXTREMO_FERROCARRILES = 229.4;
const Z_EXTREMO_SAN_PABLO = 204;
const Z_VADO_V2 = 105.02;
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

function franjaVial(material, bordeA, bordeB, y, inicioX = -Infinity) {
  const vertices = [];
  for (let i = 1; i < muestrasCorredor.length; i++) {
    const anterior = muestrasCorredor[i - 1], b = muestrasCorredor[i];
    if (b.x <= inicioX) continue;
    const a = anterior.x < inicioX ? puntoDelCorredor(inicioX) : anterior;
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

function geometriaFlechaVial() {
  const flecha = new THREE.Shape()
    .moveTo(-1.4, -.12).lineTo(.45, -.12).lineTo(.45, -.42)
    .lineTo(1.32, 0).lineTo(.45, .42).lineTo(.45, .12).lineTo(-1.4, .12).closePath();
  return new THREE.ShapeGeometry(flecha).rotateX(-Math.PI / 2);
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
      franjaVial(linea, orilla - .1, orilla + .1, COTA_VIAL + .026, LIMITE_SAN_PABLO),
      franjaVial(centro, lado * .21 - .05, lado * .21 + .05, COTA_VIAL + .026),
      franjaVial(banqueta, Math.min(orilla, orilla + lado * 1.65), Math.max(orilla, orilla + lado * 1.65),
        COTA_VIAL + .21, LIMITE_SAN_PABLO),
    );
  }

  const geoFlecha = geometriaFlechaVial();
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

function materialesSemaforo() {
  return {
    oscuro: new THREE.MeshStandardMaterial({color: '#344044'}),
    rojo: new THREE.MeshBasicMaterial({color: '#ed3f48'}),
    amarillo: new THREE.MeshBasicMaterial({color: '#ffca49'}),
    verde: new THREE.MeshBasicMaterial({color: '#50c987'}),
  };
}

function dibujarSemaforo(grupo, colores, x, z, giro) {
  const senal = new THREE.Group();
  senal.name = 'Semaforo_vehicular';
  senal.position.set(x, 0, z);
  senal.rotation.y = giro;
  grupo.add(senal);
  const piezas = cajasDe(senal, colores);
  piezas('oscuro', 0, 2.25, 0, .16, 4.5, .16);
  piezas('oscuro', 1.54, 4.43, 0, 3.08, .17, .16);
  piezas('oscuro', 3.05, 4.07, 0, .4, .88, .25);
  return ['rojo', 'amarillo', 'verde'].map((color, i) => {
    const lente = new THREE.Mesh(new THREE.SphereGeometry(.115, 10, 8), colores[color]);
    lente.scale.z = .32;
    lente.position.set(3.05, 4.33 - i * .25, -.14);
    senal.add(lente);
    return lente;
  });
}

function dibujarSanPablo(grupo) {
  const vialidad = new THREE.Group();
  vialidad.name = 'Avenida_San_Pablo_Xalpa';
  vialidad.position.y = COTA_VIAL;
  grupo.add(vialidad);
  const colores = {
    asfalto: new THREE.MeshStandardMaterial({color: '#465053', roughness: .91}),
    banqueta: new THREE.MeshStandardMaterial({color: '#b4b2a8', roughness: .92}),
    blanco: new THREE.MeshStandardMaterial({color: '#eff1eb', roughness: .85}),
    amarilloLinea: new THREE.MeshStandardMaterial({color: '#edbf56', roughness: .85}),
    ...materialesSemaforo(),
  };
  const caja = cajasDe(vialidad, colores);
  const inicio = Z_INICIO_SAN_PABLO - 2.5, fin = Z_EXTREMO_SAN_PABLO + 2.5;
  const primerTramoEje = muestrasCorredor[0].x;
  function tramo(color, x, ancho, desde, hasta, altura) {
    caja(color, x, altura, (desde + hasta) / 2, ancho, .016, hasta - desde);
  }
  tramo('asfalto', X_SAN_PABLO, 9.4, inicio, fin, -.01);
  // El acceso exterior sigue el ancho dibujado en el croquis, sin mover el campus.
  for (const lado of [-1, 1]) {
    const orilla = X_SAN_PABLO + lado * 4.7;
    const solera = orilla + lado * .53;
    tramo('blanco', orilla - lado * .14, .14, inicio, Z_CRUCE_SAN_PABLO - 1.7, .018);
    if (lado < 0) {
      tramo('banqueta', solera, 1.06, inicio, Z_CRUCE_SAN_PABLO - 1.7, .2);
    } else {
      tramo('banqueta', solera, 1.06, inicio, Z_VADO_V2 - 4, .2);
      tramo('banqueta', solera, 1.06, Z_VADO_V2 + 4, Z_CRUCE_SAN_PABLO - 1.7, .2);
    }
    tramo('banqueta', solera, 1.06, CENTRO_ORIENTE + MEDIO_CORREDOR + 1.4, fin, .2);
  }
  for (let z = inicio + 3; z < Z_CRUCE_SAN_PABLO - 7; z += 6) {
    if (Math.abs(z - Z_VADO_V2) > 6) tramo('amarilloLinea', X_SAN_PABLO, .15, z, z + 2.7, .021);
  }
  for (let x = X_SAN_PABLO - 3.83; x <= X_SAN_PABLO + 3.83; x += .67) {
    tramo('blanco', x, .29, Z_CRUCE_SAN_PABLO - 1.3, Z_CRUCE_SAN_PABLO + 1.3, .023);
  }
  const flecha = geometriaFlechaVial();
  for (const z of [-105, -55, 26, 79, 121]) {
    for (const lado of [-1, 1]) {
      const marca = new THREE.Mesh(flecha, colores.blanco);
      marca.position.set(X_SAN_PABLO + lado * CARRIL / 2, .026, z);
      marca.rotation.y = lado * Math.PI / 2;
      vialidad.add(marca);
    }
  }
  // Ambos carriles generales continúan más allá del cruce. Los carriles
  // exclusivos y las estaciones conservan su geometría.
  const extremoEje = X_EXTREMO_EJE - 2.5;
  const centroExtension = (primerTramoEje + extremoEje) / 2;
  const anchoExtension = primerTramoEje - extremoEje + .12;
  for (const dz of [DESPLAZAMIENTOS_EJE_5.autoVilla, DESPLAZAMIENTOS_EJE_5.autoRosario]) {
    const frente = CENTRO_ORIENTE + dz;
    caja('asfalto', centroExtension, -.017, frente, anchoExtension, .018, 4.2);
    for (const lado of [-1, 1]) caja('blanco', centroExtension, .02, frente + lado * 1.55, anchoExtension, .016, .13);
  }
  caja('asfalto', LIMITE_SAN_PABLO - 1.1, -.014, CENTRO_ORIENTE + MEDIO_CORREDOR + .5, 2.2, .018, 2.1);
  for (let z = CENTRO_ORIENTE + MEDIO_CORREDOR + 4; z + 2.7 < fin; z += 6) {
    tramo('amarilloLinea', X_SAN_PABLO, .15, z, z + 2.7, .021);
  }
  const bordeVado = X_SAN_PABLO + 4.69;
  const vado = new THREE.BufferGeometry();
  const a = [bordeVado, -.004, Z_VADO_V2 - 3.975];
  const b = [bordeVado, -.004, Z_VADO_V2 + 3.975];
  const c = [LIMITE_SAN_PABLO, .083 - COTA_VIAL, Z_VADO_V2 + 3.975];
  const d = [LIMITE_SAN_PABLO, .083 - COTA_VIAL, Z_VADO_V2 - 3.975];
  vado.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3));
  vado.computeVertexNormals();
  vialidad.add(new THREE.Mesh(vado, colores.asfalto));
  caja('blanco', CARRIL_SAN_PABLO_OESTE, .024, Z_CRUCE_SAN_PABLO - 2.25, CARRIL, .016, .24);
  caja('blanco', CARRIL_SAN_PABLO_ESTE, .024, Z_CRUCE_SAN_PABLO + 2.25, CARRIL, .016, .24);
  return [
    dibujarSemaforo(vialidad, colores, X_SAN_PABLO - 4.95, Z_CRUCE_SAN_PABLO + 1.7, 0),
    dibujarSemaforo(vialidad, colores, X_SAN_PABLO + 4.95, Z_CRUCE_SAN_PABLO - 1.7, Math.PI),
    dibujarSemaforo(vialidad, colores, X_SAN_PABLO + 4.95, CENTRO_ORIENTE + MEDIO_CORREDOR + 6.6, Math.PI),
  ];
}

function dibujarCruce(grupo, foco) {
  const cruce = new THREE.Group();
  cruce.position.set(foco.x, COTA_VIAL, foco.z);
  cruce.rotation.y = -foco.giro;
  grupo.add(cruce);
  const colores = {
    blanco: new THREE.MeshStandardMaterial({color: '#f1efe6'}),
    hormigon: new THREE.MeshStandardMaterial({color: '#afaba0', roughness: .91}),
    ...materialesSemaforo(),
  };
  const caja = cajasDe(cruce, colores);
  caja('hormigon', 0, .18, 0, 3.9, .36, ANDEN - .12);
  caja('hormigon', 0, .103, -MEDIO_CORREDOR - 1.37, 3, .206, 2.6);
  const leds = [];
  for (const lado of [-1, 1]) {
    leds.push(dibujarSemaforo(cruce, colores, -lado * 4.3, lado * (MEDIO_CORREDOR + 1.12), lado * Math.PI / 2));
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
  puente.position.set(foco.x + 12.6, COTA_VIAL, foco.z);
  puente.rotation.y = -foco.giro;
  grupo.add(puente);
  const caja = cajasDe(puente, {
    viga: new THREE.MeshStandardMaterial({color: '#394446', roughness: .78}),
    barandal: new THREE.MeshStandardMaterial({color: '#e4e5dc', roughness: .77}),
    peldaño: new THREE.MeshStandardMaterial({color: '#a3a6a0', roughness: .94}),
  });
  // Bypass de 1.25 m entre el campus y la escalera. La cebra queda al este.
  caja('peldaño', 7.4, .177, -MEDIO_CORREDOR - 1.99, 19.1, .067, 1.25);
  const largo = 2 * MEDIO_CORREDOR + 2.8;
  caja('viga', 0, 4.97, 0, 2.05, .38, largo);
  for (const lado of [-1, 1]) {
    const zApoyo = lado * (MEDIO_CORREDOR + .75);
    caja('viga', 0, 2.42, zApoyo, .46, 4.84, .46);
    caja('barandal', lado * .91, 6.14, 0, .09, .105, largo);
    for (let z = -largo / 2 + .25; z < largo / 2; z += 1.2) caja('barandal', lado * .91, 5.65, z, .09, 1.05, .095);
    for (let i = 0; i < 24; i++) {
      const alto = .21 * (i + 1);
      caja('peldaño', 15.1 - .61 * i, alto / 2, zApoyo, .61, alto, 1.26);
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
  const vertices = camino.map(([x, z, altura = y]) => new THREE.Vector3(x, altura, z));
  for (let i = 1; i < vertices.length; i++) ruta.add(new THREE.LineCurve3(vertices[i - 1], vertices[i]));
  return ruta;
}

function construirMoto(color) {
  const moto = new THREE.Group();
  const caja = cajasDe(moto, {
    cuerpo: new THREE.MeshStandardMaterial({color, roughness: .56}),
    asiento: new THREE.MeshStandardMaterial({color: '#242a2b'}),
    ropa: new THREE.MeshStandardMaterial({color: '#596d82'}),
    faro: new THREE.MeshBasicMaterial({color: '#ffefd4'}),
  });
  const rueda = new THREE.CylinderGeometry(.29, .29, .16, 10).rotateZ(Math.PI / 2);
  const goma = new THREE.MeshStandardMaterial({color: '#242a2b', roughness: .86});
  for (const z of [-.63, .67]) {
    const llanta = new THREE.Mesh(rueda, goma);
    llanta.position.set(0, .29, z);
    moto.add(llanta);
  }
  caja('cuerpo', 0, .64, .08, .42, .36, 1.08);
  caja('asiento', 0, .82, -.39, .33, .12, .61);
  caja('asiento', 0, 1.02, .47, .72, .074, .10);
  caja('ropa', 0, 1.12, -.15, .37, .55, .32);
  caja('faro', 0, .82, .64, .26, .13, .08);
  const casco = new THREE.Mesh(new THREE.SphereGeometry(.2, 10, 8), goma);
  casco.position.set(0, 1.52, -.04);
  moto.add(casco);
  return moto;
}

function giroCuadratico(a, control, b, pasos = 12) {
  return Array.from({length: pasos}, (_, i) => {
    const t = (i + 1) / pasos, u = 1 - t;
    return a.map((valor, eje) => u * u * valor + 2 * u * t * control[eje] + t * t * b[eje]);
  });
}

function distanciaEnRuta(ruta, eje, valor, desde = 0) {
  let distancia = 0;
  for (const tramo of ruta.curves) {
    const {v1, v2} = tramo;
    const longitud = tramo.getLength();
    if (distancia + longitud >= desde && v1[eje] !== v2[eje]) {
      const t = (valor - v1[eje]) / (v2[eje] - v1[eje]);
      const punto = distancia + t * longitud;
      if (t >= 0 && t <= 1 && punto >= desde) return punto;
    }
    distancia += longitud;
  }
  return Infinity;
}

export function trayectosDeAutos() {
  const zVilla = CENTRO_ORIENTE + DESPLAZAMIENTOS_EJE_5.autoVilla;
  const zRosario = CENTRO_ORIENTE + DESPLAZAMIENTOS_EJE_5.autoRosario;
  const villa = [X_EXTREMO_EJE, zVilla], rosario = [X_EXTREMO_EJE, zRosario];
  const entradaCampus = [CARRIL_SAN_PABLO_OESTE, Z_INICIO_SAN_PABLO];
  const salidaCampus = [CARRIL_SAN_PABLO_ESTE, Z_INICIO_SAN_PABLO];
  const entradaExterior = [CARRIL_SAN_PABLO_ESTE, Z_EXTREMO_SAN_PABLO];
  const salidaExterior = [CARRIL_SAN_PABLO_OESTE, Z_EXTREMO_SAN_PABLO];
  const extremoFerrocarriles = puntoDelCorredor(X_EXTREMO_FERROCARRILES);
  const sentidoVilla = [[extremoFerrocarriles.x, extremoFerrocarriles.z + DESPLAZAMIENTOS_EJE_5.autoVilla],
    ...caminosAutosAzc.aVilla.filter(([x]) => x < extremoFerrocarriles.x)];
  const sentidoRosario = [...caminosAutosAzc.aRosario.filter(([x]) => x < extremoFerrocarriles.x),
    [extremoFerrocarriles.x, extremoFerrocarriles.z + DESPLAZAMIENTOS_EJE_5.autoRosario]];
  const llegarRosario = (...previos) => [
    ...previos,
    ...sentidoRosario.filter(([x]) => x > previos.at(-1)[0]),
  ];
  const giroACampus = [X_GIRO_SAN_PABLO, zVilla];
  const giroAExterior = [-390.4, zRosario];
  const giroDesdeCampusAVilla = [CARRIL_SAN_PABLO_OESTE, Z_CRUCE_SAN_PABLO + 3.4];
  const giroDesdeCampusARosario = [CARRIL_SAN_PABLO_OESTE, zRosario - 7.4];
  const giroDesdeExterior = [CARRIL_SAN_PABLO_ESTE, zRosario + 5.6];

  // Esquema de los cuatro brazos y las conexiones indicadas por OSM en
  // 271524135, 8013959522, 8013959503 y 5373212186. La relación 18207527
  // marca la izquierda prohibida del Eje desde -X hacia San Pablo/campus.
  return [
    {origen: 'Eje_hacia_Villa', alto: ['x', -366.4], caminos: [
      ['villa', [...sentidoVilla, villa]],
      ['campus', [
        ...sentidoVilla.filter(([x]) => x > giroACampus[0]), giroACampus,
        ...giroCuadratico(giroACampus, [CARRIL_SAN_PABLO_ESTE, zVilla], [CARRIL_SAN_PABLO_ESTE, Z_CRUCE_SAN_PABLO + 4.6]),
        salidaCampus,
      ]],
    ]},
    {origen: 'Eje_hacia_Rosario', alto: ['x', -393.2], caminos: [
      ['rosario', [rosario, ...sentidoRosario]],
      ['exterior', [
        rosario, giroAExterior,
        ...giroCuadratico(giroAExterior, [CARRIL_SAN_PABLO_OESTE, zRosario], [CARRIL_SAN_PABLO_OESTE, zRosario + 6.8]),
        salidaExterior,
      ]],
    ]},
    {origen: 'San_Pablo_campus', alto: ['z', 129.4], caminos: [
      ['exterior', [entradaCampus, salidaExterior]],
      ['villa', [
        entradaCampus, giroDesdeCampusAVilla,
        ...giroCuadratico(giroDesdeCampusAVilla, [CARRIL_SAN_PABLO_OESTE, zVilla], [X_SAN_PABLO - 7.1, zVilla]),
        villa,
      ]],
      ['rosario', llegarRosario(
        entradaCampus, giroDesdeCampusARosario,
        ...giroCuadratico(giroDesdeCampusARosario, [CARRIL_SAN_PABLO_OESTE, zRosario], [-371.2, zRosario]),
      )],
    ]},
    {origen: 'San_Pablo_exterior', alto: ['z', 164.8], caminos: [
      ['campus', [entradaExterior, salidaCampus]],
      ['rosario', llegarRosario(
        entradaExterior, giroDesdeExterior,
        ...giroCuadratico(giroDesdeExterior, [CARRIL_SAN_PABLO_ESTE, zRosario], [-370.6, zRosario]),
      )],
    ]},
  ];
}

function visitaAlEstacionamiento(ruta, desde) {
  const xVado = -375.317365, xDentro = -369.113772, xGiro = -362.1;
  const yInterior = .306;
  const zEntrada = 106.5, zSalida = 102.8;
  const zAntes = 112.4, zDespues = 96.6;
  const entrada = [CARRIL_SAN_PABLO_ESTE, zAntes, COTA_VIAL];
  const regreso = [CARRIL_SAN_PABLO_ESTE, zDespues, COTA_VIAL];
  const radio = (zEntrada - zSalida) / 2;
  const estacionamiento = rutaDeCarril([
    entrada,
    ...giroCuadratico(entrada, [CARRIL_SAN_PABLO_ESTE, zEntrada, COTA_VIAL], [xVado, zEntrada, .087]),
    [xDentro, zEntrada, yInterior],
    [xGiro, zEntrada, yInterior],
    // Retorno de maniobra en el colector, antes de la senda peatonal interna.
    ...Array.from({length: 18}, (_, i) => {
      const giro = Math.PI * (i + 1) / 18;
      return [xGiro + radio * Math.sin(giro), (zEntrada + zSalida) / 2 + radio * Math.cos(giro), yInterior];
    }),
    [xDentro, zSalida, yInterior],
    [xVado, zSalida, .087],
    ...giroCuadratico([xVado, zSalida, .087], [CARRIL_SAN_PABLO_ESTE, zSalida, COTA_VIAL], regreso),
  ], COTA_VIAL);
  const longitud = estacionamiento.getLength();
  return {
    ruta: estacionamiento,
    longitud,
    finEntrada: distanciaEnRuta(estacionamiento, 'x', CARRIL_SAN_PABLO_ESTE + 2.55),
    esperaSalida: distanciaEnRuta(estacionamiento, 'x', CARRIL_SAN_PABLO_ESTE + 2.55, longitud / 2),
    entrada: distanciaEnRuta(ruta, 'z', zAntes, desde),
    salida: distanciaEnRuta(ruta, 'z', zDespues, desde),
  };
}

function colocarVehiculo(malla, ruta, distancia, rumbo) {
  const avance = distancia / ruta.getLength();
  ruta.getPoint(avance, malla.position);
  ruta.getTangent(avance, rumbo);
  malla.rotation.y = Math.atan2(rumbo.x, rumbo.z);
}

const DENSIDADES = {
  apagado: {autos: [0, 0, 0, 0], motos: [0, 0, 0, 0]},
  bajo: {autos: [2, 2, 1, 1], motos: [1, 1, 0, 0]},
  medio: {autos: [3, 3, 3, 3], motos: [1, 1, 1, 1]},
  alto: {autos: [5, 5, 4, 4], motos: [2, 2, 1, 1]},
};
const DISTANCIA_MINIMA = 6.5;
const VELOCIDAD_AUTOS = 10.7;
const CICLO_CRUCES = 44;
const ROJO_PEATONAL = 12;
const FIN_VERDE_SAN_PABLO = 24;
const INICIO_VERDE_EJE = 28;

/** Fase de cada cruce en el segundo dado: 0 rojo, 1 amarillo, 2 verde. `peatones` y `peatonesFerrocarriles` son los segundos que les quedan para cruzar. */
export function fasesDeCruces(segundos) {
  const momento = segundos % CICLO_CRUCES, momentoFerrocarriles = (segundos + 7) % CICLO_CRUCES;
  // Despeje entre tres fases separadas: peatones, San Pablo y Eje 5.
  return {
    eje: momento >= CICLO_CRUCES - 2 ? 1 : momento >= INICIO_VERDE_EJE ? 2 : 0,
    sanPablo: momento >= ROJO_PEATONAL && momento < FIN_VERDE_SAN_PABLO ? 2
      : momento >= FIN_VERDE_SAN_PABLO && momento < FIN_VERDE_SAN_PABLO + 2 ? 1 : 0,
    ferrocarriles: momentoFerrocarriles < ROJO_PEATONAL ? 0 : momentoFerrocarriles >= CICLO_CRUCES - 2 ? 1 : 2,
    peatones: ROJO_PEATONAL - momento, peatonesFerrocarriles: ROJO_PEATONAL - momentoFerrocarriles,
  };
}

/**
 * Reparto para la simulación con más autos (trafico-azc.js): cada brazo de San Pablo tiene su propio verde, así nadie da vuelta
 * a la izquierda contra quien viene de frente. Mismos segundos para los peatones. Es ilustrativo, como el anterior.
 */
export function fasesConMasAutos(segundos) {
  const m = segundos % 62, f = (segundos + 7) % CICLO_CRUCES, verde = (desde, hasta) => m >= desde && m < hasta ? 2 : m >= hasta && m < hasta + 2 ? 1 : 0;
  return {
    sanPablo: verde(12, 23), exterior: verde(26, 36), eje: verde(39, 60),
    ferrocarriles: f < ROJO_PEATONAL ? 0 : f >= CICLO_CRUCES - 2 ? 1 : 2,
    peatones: ROJO_PEATONAL - m, peatonesFerrocarriles: ROJO_PEATONAL - f,
  };
}

function prepararTrafico(corredor, autobuses, aperturaPlumas, autosPropios) {
  const focos = cruces.map(foco => dibujarCruce(corredor, foco));
  const focosSanPablo = dibujarSanPablo(corredor);
  conectarAnden(corredor, cruces[0], FOCO_METROBUS_AZC, -1);
  conectarAnden(corredor, cruces[1], FOCO_FERROCARRILES_AZC, 1);
  dibujarPuente(corredor, cruces[0]);
  const peatones = crearPeatonesCorredor({cruces, estaciones: ENCUADRES_METROBUS_AZC, cotaVial: COTA_VIAL});
  corredor.add(peatones.grupo, peatones.grupoVigilancia);
  const accesos = crearAccesosSimuladosAzc(corredor);
  const limitesSalida = {villa: ['x', -393.3], rosario: ['x', -365.4],
    campus: ['z', 127.2], exterior: ['z', 166]};
  const colores = ['#e4e7e6', '#49717f', '#bf874d', '#377d70', '#724767', '#dbddd5'];
  const grupos = !autosPropios ? [] : trayectosDeAutos().map(({origen, alto, caminos}, indice) => {
    const esEje = origen.startsWith('Eje_');
    const planes = caminos.map(([destino, camino]) => {
      const ruta = rutaDeCarril(camino, COTA_VIAL);
      const longitud = ruta.getLength();
      const inicioCruce = distanciaEnRuta(ruta, ...alto);
      const finCruce = distanciaEnRuta(ruta, ...limitesSalida[destino], inicioCruce);
      if (!Number.isFinite(finCruce) || finCruce <= inicioCruce) throw Error('Movimiento de tráfico incompleto');
      const altoFerrocarriles = distanciaEnRuta(ruta, 'x', cruces[1].x) - 5;
      const visita = destino === 'campus' ? visitaAlEstacionamiento(ruta, finCruce) : null;
      const gira = esEje ? destino === 'campus' || destino === 'exterior' : destino === 'villa' || destino === 'rosario';
      return {destino, ruta, longitud, inicioCruce, finCruce, altoFerrocarriles, visita, gira};
    });
    const flota = Array.from({length: indice < 2 ? 7 : 5}, (_, i) => {
      const indiceMoto = indice < 2 ? 5 : 4;
      const esMoto = i >= indiceMoto;
      const color = colores[(i + indice * 2) % colores.length];
      const malla = esMoto ? construirMoto(color) : construirAuto(color);
      malla.name = (esMoto ? 'Moto_' : 'Auto_') + origen + '_' + (i + 1);
      malla.visible = false;
      corredor.add(malla);
      return {malla, esMoto, origen, esEje, planes, activa: false, visita: null,
        plan: planes[(i + (indice === 0 ? 1 : 0)) % planes.length],
        velocidad: VELOCIDAD_AUTOS * (.88 + ((i * 3 + indice * 5) % 6) * .048),
        semilla: (indice + 1) * 1009 + (i + 1) * 719, repeticiones: 1, distancia: 0, desdeAlto: null};
    });
    return {flota};
  });
  const vehiculos = grupos.flatMap(({flota}) => flota);
  const rumbo = new THREE.Vector3();

  let ultimoTiempo = null;
  let pasosVado = 19; // La primera visita permite comprobar V2 en una demostración breve.
  let visitasPendientes = 0;
  let visitaActiva = null, vehiculoEnCruce = null;
  let nivelAnterior, motosAnteriores;

  function plazaLibre(origen, distancia, salvo) {
    return vehiculos.every(otro => otro === salvo || !otro.activa || otro.visita || otro.origen !== origen ||
      Math.abs(otro.distancia - distancia) >= DISTANCIA_MINIMA);
  }

  function ajustarFlota(nivel, motos) {
    const densidad = DENSIDADES[nivel] ?? DENSIDADES.bajo;
    let pendientes = false;
    for (const [indice, {flota}] of grupos.entries()) {
      const indiceMoto = flota.length - (indice < 2 ? 2 : 1);
      const maxMotos = motos ? densidad.motos[indice] : 0;
      const requiere = i => i < densidad.autos[indice] || (i >= indiceMoto && i < indiceMoto + maxMotos);
      for (const [i, vehiculo] of flota.entries()) {
        if (!requiere(i) && !vehiculo.visita) {
          vehiculo.malla.visible = vehiculo.activa = false;
          vehiculo.desdeAlto = null;
          if (vehiculoEnCruce === vehiculo) vehiculoEnCruce = null;
        }
      }
      for (const [i, vehiculo] of flota.entries()) {
        if (!requiere(i) || vehiculo.activa) continue;
        let posicion = vehiculo.plan.inicioCruce - 2;
        while (posicion >= 0 && !plazaLibre(vehiculo.origen, posicion, vehiculo)) posicion -= DISTANCIA_MINIMA;
        if (posicion < 0) {
          pendientes = true;
          continue;
        }
        vehiculo.distancia = posicion;
        vehiculo.malla.visible = vehiculo.activa = true;
        colocarVehiculo(vehiculo.malla, vehiculo.plan.ruta, posicion, rumbo);
      }
    }
    return pendientes;
  }

  function reingresar(vehiculo) {
    if (!plazaLibre(vehiculo.origen, 0, vehiculo)) return;
    const anterior = vehiculo.plan;
    const opciones = vehiculo.repeticiones >= 2 ? vehiculo.planes.filter(plan => plan !== anterior) : vehiculo.planes;
    vehiculo.semilla = (Math.imul(vehiculo.semilla, 1664525) + 1013904223) >>> 0;
    vehiculo.plan = opciones[(vehiculo.semilla >>> 8) % opciones.length];
    vehiculo.repeticiones = vehiculo.plan === anterior ? vehiculo.repeticiones + 1 : 1;
    vehiculo.distancia = 0;
    vehiculo.desdeAlto = null;
  }

  function distanciaEnSalida(vehiculo, plan) {
    return plan.longitud - (vehiculo.plan.longitud - vehiculo.distancia);
  }

  function moverVisita(vehiculo, disponibles, dt) {
    const {plan, visita: estado} = vehiculo;
    const {visita} = plan;
    const siguiente = estado.distancia + 2.25 * dt;
    if (siguiente >= visita.esperaSalida && !estado.reservaSalida) {
      estado.reservaSalida = disponibles.every(otro => {
        if (otro.plan.destino !== plan.destino || otro.distancia < otro.plan.finCruce) return true;
        const posicion = distanciaEnSalida(otro, plan);
        return posicion < visita.salida - 29 || posicion > visita.salida + DISTANCIA_MINIMA;
      });
    }
    estado.distancia = Math.min(siguiente, estado.reservaSalida ? visita.longitud : visita.esperaSalida);
    colocarVehiculo(vehiculo.malla, visita.ruta, estado.distancia, rumbo);
    const {x, z} = vehiculo.malla.position;
    aperturaPlumas[z < Z_VADO_V2 ? 0 : 1] = THREE.MathUtils.clamp((5.5 - Math.abs(x + 365.6)) / 2.6, 0, 1);
    if (estado.distancia < visita.longitud) return;
    vehiculo.distancia = visita.salida;
    vehiculo.visita = null;
    visitaActiva = null;
    nivelAnterior = undefined;
  }

  function iluminar(senales, fase, mostrar) {
    for (const senal of senales) {
      senal[0].parent.visible = mostrar;
      if (mostrar) senal.forEach((lente, indice) => { lente.visible = indice === fase; });
    }
  }

  function busCerca(x, margen) {
    return Object.values(autobuses).some(bus => bus.visible && bus.parent?.visible && Math.abs(bus.position.x - x) < margen);
  }

  function animarTrafico(tiempo, nivel = 'bajo', {
    motos = true, peatones: conPeatones = true, nivelPeatones = 'bajo',
    puerta5 = true, puerta6 = true, vigilancia = 'auto', maniobras = true, semaforos = true,
    externo = null, // {enCruce, enVado, fases}: autos de otra simulación que ocupan el cruce o el vado V2, y su reparto de semáforos
  } = {}) {
    if (!corredor.visible) {
      if (ultimoTiempo !== null) peatones.limpiarPasajeros?.();
      ultimoTiempo = null;
      return false;
    }
    if (nivel === 'apagado' && visitaActiva) {
      visitaActiva.visita = null;
      visitaActiva = null;
      aperturaPlumas.fill(0);
    }
    if (nivel !== nivelAnterior || motos !== motosAnteriores) {
      const faltan = ajustarFlota(nivel, motos);
      nivelAnterior = faltan ? undefined : nivel;
      motosAnteriores = motos;
    }
    if (!conPeatones && peatones.grupo.visible) peatones.limpiarPasajeros?.();
    peatones.grupo.visible = conPeatones;
    peatones.configurarVigilancia(vigilancia);
    if (ultimoTiempo !== null && tiempo - ultimoTiempo < 1000 / 30) return true;
    const dt = ultimoTiempo === null ? 0 : THREE.MathUtils.clamp((tiempo - ultimoTiempo) / 1000, 0, .12);
    ultimoTiempo = tiempo;
    const segundos = tiempo / 1000;
    const {eje: faseEje, sanPablo: faseSanPablo, ferrocarriles: faseFerrocarriles, peatones: restaPeatones, peatonesFerrocarriles, exterior = faseSanPablo} = externo?.fases ?? fasesDeCruces(segundos);
    iluminar(focos[0], faseEje, semaforos);
    iluminar(focos[1], faseFerrocarriles, semaforos);
    iluminar(focosSanPablo.slice(0, 1), faseSanPablo, semaforos);
    iluminar(focosSanPablo.slice(1), exterior, semaforos);
    if (conPeatones) peatones.actualizar(segundos, indice => {
      if (busCerca(cruces[indice].x, 80) || (indice === 0 && (vehiculoEnCruce || externo?.enCruce))) return 0;
      return Math.max(0, indice === 0 ? restaPeatones : peatonesFerrocarriles);
    }, nivelPeatones, () => !visitaActiva && !externo?.enVado, estacion => estacion === 'uam' ? puerta5 : puerta6);
    peatones.animarVigilancia(segundos);
    accesos.actualizar({
      puerta5: puerta5 || peatones.ocupaAcceso('uam'),
      puerta6: puerta6 || peatones.ocupaAcceso('ferrocarriles'),
    });

    aperturaPlumas.fill(0);
    const activas = vehiculos.filter(auto => auto.activa);
    const disponibles = activas.filter(auto => !auto.visita);
    const admiteSanPablo = faseSanPablo === 2 && !busCerca(cruces[0].x, 69);
    let candidato = null;
    if (!vehiculoEnCruce) {
      for (const vehiculo of disponibles) {
        const {plan, distancia} = vehiculo;
        if (distancia > plan.inicioCruce || plan.inicioCruce - distancia > vehiculo.velocidad * dt + 1e-7) continue;
        vehiculo.desdeAlto ??= tiempo;
        if (vehiculo.esEje ? faseEje !== 2 : !admiteSanPablo) continue;
        const salidaOcupada = disponibles.some(otro => otro !== vehiculo && otro.plan.destino === plan.destino &&
          otro.distancia >= otro.plan.finCruce && distanciaEnSalida(otro, plan) < plan.finCruce + DISTANCIA_MINIMA);
        if (!salidaOcupada && (!candidato || vehiculo.desdeAlto < candidato.desdeAlto)) candidato = vehiculo;
      }
    }

    for (const vehiculo of activas) {
      if (vehiculo.visita) {
        moverVisita(vehiculo, disponibles, dt);
        continue;
      }
      const {plan} = vehiculo;
      const {distancia} = vehiculo;
      const girando = plan.gira && distancia >= plan.inicioCruce && distancia < plan.finCruce;
      let avanzar = (girando ? Math.min(7.5, vehiculo.velocidad) : vehiculo.velocidad) * dt;
      if (distancia <= plan.inicioCruce && vehiculo !== candidato && vehiculo !== vehiculoEnCruce) {
        avanzar = Math.min(avanzar, plan.inicioCruce - distancia);
      }
      if (distancia <= plan.altoFerrocarriles && faseFerrocarriles !== 2) {
        avanzar = Math.min(avanzar, plan.altoFerrocarriles - distancia);
      }

      for (const otro of disponibles) {
        if (otro === vehiculo || otro.visita) continue;
        if (otro.origen === vehiculo.origen && distancia <= plan.inicioCruce &&
          otro.distancia > distancia && otro.distancia <= otro.plan.inicioCruce + DISTANCIA_MINIMA) {
          avanzar = Math.min(avanzar, Math.max(0, otro.distancia - distancia - DISTANCIA_MINIMA));
        }
        if (otro.plan.destino === plan.destino && distancia >= plan.finCruce - DISTANCIA_MINIMA &&
          otro.distancia >= otro.plan.finCruce) {
          const hueco = distanciaEnSalida(otro, plan) - distancia;
          if (hueco > 0) avanzar = Math.min(avanzar, Math.max(0, hueco - DISTANCIA_MINIMA));
        }
      }
      const {visita} = plan;
      if (visita && visitaActiva) {
        const estado = visitaActiva.visita;
        const giroVado = estado.distancia < visita.finEntrada ? visita.entrada : estado.reservaSalida ? visita.salida : 0;
        if (distancia < giroVado) avanzar = Math.min(avanzar, Math.max(0, giroVado - DISTANCIA_MINIMA - distancia));
      }
      const siguiente = distancia + avanzar;
      if (vehiculo === candidato && siguiente > plan.inicioCruce) {
        vehiculoEnCruce = vehiculo;
        vehiculo.desdeAlto = null;
      }
      if (vehiculoEnCruce === vehiculo && siguiente >= plan.finCruce) vehiculoEnCruce = null;
      if (maniobras && visita && !vehiculo.esMoto && distancia < visita.entrada && siguiente >= visita.entrada) {
        ++pasosVado;
        if (pasosVado % 20 === 0) ++visitasPendientes;
        if (visitasPendientes && !visitaActiva && !peatones.ocupaVado?.()) {
          --visitasPendientes;
          vehiculo.distancia = visita.entrada;
          vehiculo.visita = {distancia: 0, reservaSalida: false};
          visitaActiva = vehiculo;
          colocarVehiculo(vehiculo.malla, visita.ruta, 0, rumbo);
          continue;
        }
      }
      vehiculo.distancia = Math.min(siguiente, plan.longitud);
      if (vehiculo.distancia >= plan.longitud) reingresar(vehiculo);
      colocarVehiculo(vehiculo.malla, vehiculo.plan.ruta, vehiculo.distancia, rumbo);
    }
    return true;
  }
  return {animarTrafico, ocupaVado: () => !!peatones.ocupaVado?.(), ocupaCarrilMetrobus: peatones.ocupaCarrilMetrobus,
    configurarRed: peatones.configurarRed, bajarPasajeros: peatones.bajarPasajeros};
}

const PAUSA_EN_ANDEN = 3 / DURACION_PASO_METROBUS;

function horarioDeParadas(ruta) {
  const longitud = ruta.getLength();
  const paradas = Object.entries(ENCUADRES_METROBUS_AZC)
    .map(([estacion, {estacion: anden}]) => ({
      estacion,
      avance: distanciaEnRuta(ruta, 'x', anden.x) / longitud,
    }))
    .filter(({avance}) => Number.isFinite(avance) && avance > 0 && avance < 1)
    .sort((a, b) => a.avance - b.avance);
  const movimiento = 1 - paradas.length * PAUSA_EN_ANDEN;
  paradas.forEach((parada, i) => {
    parada.llegada = parada.avance * movimiento + i * PAUSA_EN_ANDEN;
    parada.salida = parada.llegada + PAUSA_EN_ANDEN;
  });
  return {movimiento, paradas};
}

/** autosPropios: false cuando los autos del corredor los mueve otra simulación (trafico-azc.js). */
export function crearCapaMetrobus({scene, caminos = caminosCorredorAzc, mostrarEstacion = true, autosPropios = true}) {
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
  const autobuses = {};
  const aperturaPlumas = [0, 0];
  const {animarTrafico, ocupaVado, ocupaCarrilMetrobus, bajarPasajeros, configurarRed} =
    prepararTrafico(corredor, autobuses, aperturaPlumas, autosPropios);
  scene.add(corredor);
  const direcciones = ['aVilla', 'aRosario'];
  const rutas = {}, horarios = {}, ultimaParada = {};
  const punto = new THREE.Vector3(), rumbo = new THREE.Vector3();
  const zonaTactil = new THREE.Box3(new THREE.Vector3(-2.2, 0, -9.2), new THREE.Vector3(2.2, 3.8, 9.2));
  const inversa = new THREE.Matrix4(), rayoLocal = new THREE.Ray(), contacto = new THREE.Vector3();
  for (const direccion of direcciones) {
    rutas[direccion] = rutaDeCarril(caminos[direccion], COTA_VIAL);
    horarios[direccion] = horarioDeParadas(rutas[direccion]);
    const bus = direccion === 'aVilla' ? construirAutobus() : autobuses.aVilla.clone();
    bus.name = 'Metrobus_L6_' + direccion;
    bus.visible = false;
    capa.add(bus);
    autobuses[direccion] = bus;
  }
  return {
    capa, estacion, corredor, autobuses, animarTrafico, ocupaVado, aperturaPlumas, configurarRed,
    inicioDemo(estacion) {
      const parada = horarios.aRosario.paradas.find(item => item.estacion === estacion);
      return Math.max(0, (parada?.llegada ?? .12) - 6 / DURACION_PASO_METROBUS);
    },
    plumasEstacionamiento() {
      const [salida, entrada] = aperturaPlumas;
      return {entrada, salida};
    },
    posicionar(pasos) {
      for (const direccion of direcciones) {
        const bus = autobuses[direccion], paso = pasos[direccion];
        bus.visible = Number.isFinite(paso) && paso >= 0 && paso <= 1;
        if (!bus.visible) {
          ultimaParada[direccion] = null;
          continue;
        }
        const ruta = rutas[direccion];
        const {movimiento, paradas} = horarios[direccion];
        let desde = paso, parada = null;
        for (const programada of paradas) {
          if (paso < programada.llegada) break;
          if (paso < programada.salida) {
            parada = programada;
            break;
          }
          desde -= PAUSA_EN_ANDEN;
        }
        const avance = parada?.avance ?? THREE.MathUtils.clamp(desde / movimiento, 0, 1);
        ruta.getPoint(avance, punto);
        // Un paso recién programado o enfocado por cámara puede aparecer cerca de la cebra.
        // Espera a que quede libre aunque en el cuadro anterior no hubiera un bus visible.
        const lado = direccion === 'aVilla' ? -1 : 1;
        if (corredor.visible && ocupaCarrilMetrobus && cruces.some(({x}, indice) =>
          Math.abs(punto.x - x) < 11.2 && ocupaCarrilMetrobus(indice, lado))) {
          bus.visible = false;
          continue;
        }
        ruta.getTangent(avance, rumbo);
        bus.position.copy(punto);
        bus.rotation.y = Math.atan2(rumbo.x, rumbo.z);
        if (parada && parada !== ultimaParada[direccion] && capa.visible && corredor.visible) {
          bajarPasajeros({estacion: parada.estacion, direccion});
        }
        ultimaParada[direccion] = parada;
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
