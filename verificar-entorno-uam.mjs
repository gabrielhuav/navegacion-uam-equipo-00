import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as THREE from './campus/vendor/three.module.js';
import {ORIGINAL} from './campus/model-data.js';
import {pointInside, segmentCuts} from './campus/route-space.js';

async function uriModulo(archivo, importaciones = {}) {
  let fuente = await readFile(new URL('./campus/' + archivo, import.meta.url), 'utf8');
  const three = new URL('./campus/vendor/three.module.js', import.meta.url);
  for (const [nombre, uri] of Object.entries({three: three.href, ...importaciones})) {
    fuente = fuente.replaceAll(`from '${nombre}';`, `from '${uri}';`);
  }
  return 'data:text/javascript;base64,' + Buffer.from(fuente).toString('base64');
}

const {consultaMeteo, lluviaActual} = await import(await uriModulo('lluvia-visor.js'));
const sedes = ['azcapotzalco','cuajimalpa','iztapalapa','lerma','xochimilco'];
const centros = new Set();
for (const sede of sedes) {
  const url = consultaMeteo(sede);
  const consulta = url.searchParams;
  assert.equal(url.hostname, 'api.open-meteo.com');
  assert.equal(consulta.get('current'), 'rain,showers,weather_code');
  assert.equal(consulta.get('forecast_days'), '1');
  centros.add(consulta.get('latitude') + ',' + consulta.get('longitude'));
}
assert.equal(centros.size, 5);
assert(lluviaActual({rain:.1,showers:0,weather_code:0}));
assert(lluviaActual({rain:0,showers:.1,weather_code:0}));
assert(lluviaActual({rain:0,showers:0,weather_code:61}));
assert(lluviaActual({rain:0,showers:0,weather_code:95}));
assert(!lluviaActual({rain:0,showers:0,weather_code:71}));
assert(!lluviaActual({rain:0,showers:0,weather_code:2}));
assert.throws(() => lluviaActual({rain:null,showers:0,weather_code:61}));

const {
  BORDE_EJE_5, bordeExteriorEje5, caminosMetrobusAzc, crearCapaMetrobus, DURACION_PASO_METROBUS,
  horaMetrobusCDMX, progresoMetrobus, servicioMetrobus,
} = await import(await uriModulo('metrobus-azc.js', {
  'peatones-corredor': await uriModulo('peatones-corredor.js'),
  'accesos-simulados-azc': await uriModulo('accesos-simulados-azc.js'),
}));

assert.deepEqual(horaMetrobusCDMX(new Date('2026-12-24T06:00:00Z')), {dia:4,minuto:0});
assert(servicioMetrobus({dia:4, minuto:.5}));
assert(!servicioMetrobus({dia:4, minuto:4}));
assert(!servicioMetrobus({dia:0, minuto:290}));
assert(servicioMetrobus({dia:0, minuto:300}));
assert.deepEqual(progresoMetrobus({dia:4,minuto:180}), {aVilla:null,aRosario:null});
assert.equal(progresoMetrobus({dia:4,minuto:270}).aVilla, 0);
assert.equal(progresoMetrobus({dia:4,minuto:274}).aRosario, 0);
assert.equal(progresoMetrobus({dia:4,minuto:275}, 5).aVilla, 0);
assert.equal(progresoMetrobus({dia:4,minuto:275}, 8).aVilla, null);

const X = x => (x - 895) * ORIGINAL.metersPerPixel;
const Z = z => (z - 390) * ORIGINAL.metersPerPixel;
const punto = ([x,z]) => ({x:X(x),z:Z(z)});
const predio = ORIGINAL.site.map(punto);
const avenida = [...BORDE_EJE_5, ...BORDE_EJE_5.map(([x,z])=>[x,bordeExteriorEje5(z)]).reverse()].map(punto);
for (const camino of Object.values(caminosMetrobusAzc)) {
  for (const [i, [x,z]] of camino.entries()) {
    assert(pointInside({x,z}, avenida));
    assert(!pointInside({x,z}, predio));
    if (!i) continue;
    const [ax,az] = camino[i - 1];
    assert(pointInside({x:(x+ax)/2,z:(z+az)/2}, avenida));
    assert(!segmentCuts({x:ax,z:az}, {x,z}, predio));
  }
}

const scene = new THREE.Scene();
const world = new THREE.Group();
scene.add(world);
const {capa, corredor, posicionar, animarTrafico, plumasEstacionamiento, sinMetrobus} =
  crearCapaMetrobus({scene});
assert.equal(capa.parent, scene);
assert.equal(world.children.length, 0);
posicionar({aVilla:.23,aRosario:.77});
assert(capa.children.every(bus => bus.visible));
const [a,b] = capa.children.map(bus => bus.position.clone());
assert(Math.hypot(a.x-b.x,a.z-b.z) > 3);
posicionar({aVilla:.95,aRosario:null});
assert(capa.children[0].visible);
assert(!capa.children[1].visible);
assert(capa.children[0].position.distanceTo(a) > 100);
assert.throws(() => sinMetrobus(() => {
  assert(!capa.visible);
  throw Error('Fallo de dibujo simulado');
}));
assert(capa.visible);

const contar = prefijo => corredor.children.filter(objeto => objeto.visible && objeto.name.startsWith(prefijo)).length;
for (const [nivel, autos, motos] of [['bajo', 6, 2], ['medio', 12, 4], ['alto', 18, 6]]) {
  animarTrafico(0, nivel);
  assert.equal(contar('Auto_'), autos);
  assert.equal(contar('Moto_'), motos);
  animarTrafico(0, nivel, {motos: false, peatones: false});
  assert.equal(contar('Auto_'), autos);
  assert.equal(contar('Moto_'), 0);
  assert.equal(contar('Peatones_'), 0);
}
assert(contar('Auto_San_Pablo_') > 0);
posicionar({aVilla: null, aRosario: null});
let abrioEntrada = false, abrioSalida = false;
for (let tiempo = 100; tiempo < 120_000; tiempo += 100) {
  animarTrafico(tiempo, 'bajo');
  const {entrada, salida} = plumasEstacionamiento();
  abrioEntrada ||= entrada > .95;
  abrioSalida ||= salida > .95;
  assert(entrada === 0 || salida === 0);
}
assert(abrioEntrada && abrioSalida);
assert.equal(contar('Peatones_'), 1);

const controles = crearCapaMetrobus({scene: new THREE.Scene()});
const vigilancia = controles.corredor.getObjectByName('Vigilancia_simulada_accesos_Azc');
const cantidades = () => vigilancia.children.map(caseta => caseta.children.filter(guardia => guardia.visible).length);
const probarApagado = {motos: true, peatones: false, semaforos: false, vigilancia: 'dos'};
controles.animarTrafico(0, 'apagado', probarApagado);
assert.deepEqual(cantidades(), [2, 2]);
assert(!controles.corredor.getObjectByName('Peatones_animados_Eje_5_Norte').visible);
assert(!controles.corredor.getObjectByName('Semaforo_vehicular').visible);
assert(!controles.corredor.children.some(objeto => objeto.visible && /^(Auto|Moto)_/.test(objeto.name)));
const vigilante = vigilancia.children[0].children[0];
const puestoInicial = vigilante.position.clone();
const patrullaSanPablo = vigilancia.getObjectByName('Vigilancia_n7_2');
const umbralSanPablo = controles.corredor.getObjectByName('Puerta_peatonal_5').position.x;
let distanciaDePatrulla = 0;
let oeste = Infinity, este = -Infinity;
for (let tiempo = 100; tiempo <= 24_000; tiempo += 100) {
  controles.animarTrafico(tiempo, 'apagado', probarApagado);
  distanciaDePatrulla = Math.max(distanciaDePatrulla, vigilante.position.distanceTo(puestoInicial));
  assert(vigilante.position.x < umbralSanPablo && vigilante.position.x > -367.4,
    'El vigilante principal de San Pablo se queda junto al vano, del lado de la avenida');
  oeste = Math.min(oeste, patrullaSanPablo.position.x);
  este = Math.max(este, patrullaSanPablo.position.x);
}
assert(distanciaDePatrulla > .4, 'vigilancia cambia de posición con peatones apagados');
assert(este - oeste > 3, 'la patrulla de San Pablo recorre ambos costados de la caseta');
controles.animarTrafico(24_100, 'bajo', {vigilancia: 'tres', maniobras: false});
assert.deepEqual(cantidades(), [3, 3]);
controles.animarTrafico(24_200, 'bajo', {vigilancia: 'auto', maniobras: false});
assert(cantidades().every(cantidad => cantidad === 2 || cantidad === 3));
for (let tiempo = 24_300; tiempo <= 144_000; tiempo += 100) {
  controles.animarTrafico(tiempo, 'bajo', {vigilancia: 'apagada', maniobras: false});
  const {entrada, salida} = controles.plumasEstacionamiento();
  assert(entrada === 0 && salida === 0, 'las plumas se mantienen cerradas sin maniobras');
}
assert(!vigilancia.visible);
assert(controles.corredor.getObjectByName('Semaforo_vehicular').visible);

const red = JSON.parse(await readFile(new URL('./campus/rutas.json', import.meta.url), 'utf8'));
const hoja = numero => corredor.getObjectByName('Puerta_peatonal_' + numero).getObjectByName('Hoja_izquierda');
assert.equal(hoja(5).rotation.y, Math.PI / 2);
assert.equal(hoja(6).rotation.y, Math.PI / 2);
animarTrafico(120_100, 'bajo', {puerta5: false});
assert.equal(hoja(5).rotation.y, 0);
assert.equal(hoja(6).rotation.y, Math.PI / 2);
animarTrafico(120_200, 'bajo', {puerta6: false});
assert.equal(hoja(5).rotation.y, Math.PI / 2);
assert.equal(hoja(6).rotation.y, 0);

for (const [estacion, indice] of [['uam', 0], ['ferrocarriles', 1]]) {
  const simulacion = crearCapaMetrobus({scene: new THREE.Scene()});
  simulacion.configurarRed(red);
  simulacion.animarTrafico(0, 'bajo');
  const andenes = simulacion.corredor.getObjectByName('Peatones_animados_Eje_5_Norte').children;
  const contarEnAnden = () => andenes[indice].children.filter(p => p.visible).length;
  const antes = contarEnAnden();
  const inicio = simulacion.inicioDemo(estacion);
  let distanciaAnterior = null, cuadrosEnParada = 0;
  for (let tiempo = 100; tiempo <= 10_000; tiempo += 100) {
    simulacion.animarTrafico(tiempo, 'bajo');
    simulacion.posicionar({aRosario: inicio + tiempo / (1000 * DURACION_PASO_METROBUS)});
    const x = simulacion.autobuses.aRosario.position.x;
    if (x === distanciaAnterior) cuadrosEnParada++;
    distanciaAnterior = x;
  }
  assert(cuadrosEnParada >= 26, estacion + ' mantiene la parada en el andén');
  assert.equal(contarEnAnden(), antes + 1, estacion + ' solo desembarca un grupo por parada');

  const pasajero = andenes[indice].children.find(objeto => objeto.getObjectByName('Credencial_simulada'));
  assert(pasajero);
  const credencial = pasajero.getObjectByName('Credencial_simulada');
  simulacion.posicionar({});
  let presentoCredencial = false;
  for (let tiempo = 10_100; tiempo <= 225_000 && pasajero.visible; tiempo += 100) {
    simulacion.animarTrafico(tiempo, 'bajo');
    presentoCredencial ||= credencial.visible;
  }
  assert(presentoCredencial, estacion + ' presenta la credencial dentro del acceso');
  assert(!pasajero.visible, estacion + ' retira la figura cuando termina el tramo');
}

console.log('Clima de cinco sedes, paradas de Metrobús, credenciales, puertas, vigilancia y controles viales verificados.');
