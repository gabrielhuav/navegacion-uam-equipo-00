import * as THREE from './vendor/three.module.js';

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

function construirAutobus() {
  const bus = new THREE.Group();
  const cubo = new THREE.BoxGeometry(1, 1, 1);
  const colores = {
    rojo: new THREE.MeshStandardMaterial({color: '#c11d40', roughness: .49}),
    vidrio: new THREE.MeshStandardMaterial({color: '#243440', roughness: .2, metalness: .17}),
    techo: new THREE.MeshStandardMaterial({color: '#dce0e5', roughness: .7}),
    negro: new THREE.MeshStandardMaterial({color: '#20242a', roughness: .91}),
    faro: new THREE.MeshBasicMaterial({color: '#ffefc6'}),
    cola: new THREE.MeshBasicMaterial({color: '#ef2239'}),
  };
  function caja(color, x, y, z, ancho, alto, largo) {
    const malla = new THREE.Mesh(cubo, colores[color]);
    malla.position.set(x, y, z);
    malla.scale.set(ancho, alto, largo);
    bus.add(malla);
  }

  for (const [z, frente] of [[4.7, 1], [-4.7, -1]]) {
    caja('rojo', 0, 1.85, z, 2.55, 2.65, 8.4);
    caja('techo', 0, 3.24, z, 2.42, .16, 8.21);
    caja('negro', 0, .62, z, 2.5, .22, 8.38);
    caja('vidrio', 0, 2.42, z + frente * 4.19, 2.22, .89, .064);
    for (const lado of [-1, 1]) {
      for (const dz of [-2.97, -1.51, -.05, 1.41, 2.87]) {
        caja('vidrio', lado * 1.28, 2.41, z + dz, .038, .94, 1.28);
      }
      caja('techo', lado * 1.283, 1.74, z, .023, .11, 8.2);
      caja(frente === 1 ? 'faro' : 'cola', lado * .89, 1.15, z + frente * 4.225, .35, .16, .042);
    }
  }
  caja('negro', 0, 1.9, 0, 2.28, 2.64, 1.02);
  for (const z of [-.38, -.19, 0, .19, .38]) caja('negro', 0, 1.9, z, 2.42, 2.68, .085);
  const rueda = new THREE.CylinderGeometry(.48, .48, .27, 12).rotateZ(Math.PI / 2);
  for (const z of [-6.65, -2.58, 6.29]) {
    for (const lado of [-1, 1]) {
      const llanta = new THREE.Mesh(rueda, colores.negro);
      llanta.position.set(lado * 1.21, .52, z);
      bus.add(llanta);
    }
  }
  return bus;
}

export function crearCapaMetrobus({scene, caminos = caminosMetrobusAzc}) {
  const capa = new THREE.Group();
  capa.name = 'Simulacion_Metrobus_L6';
  scene.add(capa);
  const direcciones = ['aVilla', 'aRosario'];
  const autobuses = {};
  const rutas = {};
  const punto = new THREE.Vector3(), rumbo = new THREE.Vector3();
  for (const direccion of direcciones) {
    const ruta = new THREE.CurvePath();
    const vertices = caminos[direccion].map(([x,z]) => new THREE.Vector3(x, .095, z));
    for (let i = 1; i < vertices.length; i++) ruta.add(new THREE.LineCurve3(vertices[i - 1], vertices[i]));
    rutas[direccion] = ruta;
    const bus = direccion === 'aVilla' ? construirAutobus() : autobuses.aVilla.clone();
    bus.name = 'Metrobus_L6_' + direccion;
    bus.visible = false;
    capa.add(bus);
    autobuses[direccion] = bus;
  }
  return {
    capa,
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
    sinMetrobus(render) {
      const visible = capa.visible;
      capa.visible = false;
      try { return render(); }
      finally { capa.visible = visible; }
    },
  };
}
