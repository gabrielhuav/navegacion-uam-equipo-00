import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as THREE from './campus/vendor/three.module.js';
import {ORIGINAL} from './campus/model-data.js';
import {pointInside, segmentCuts} from './campus/route-space.js';

async function cargarModulo(archivo) {
  const fuente = await readFile(new URL('./campus/' + archivo, import.meta.url), 'utf8');
  const three = new URL('./campus/vendor/three.module.js', import.meta.url);
  return import('data:text/javascript;base64,' + Buffer.from(fuente.replace("'three'", JSON.stringify(three.href))).toString('base64'));
}

const {consultaMeteo, lluviaActual} = await cargarModulo('lluvia-visor.js');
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
  BORDE_EJE_5, bordeExteriorEje5, caminosMetrobusAzc, crearCapaMetrobus,
  horaMetrobusCDMX, progresoMetrobus, servicioMetrobus,
} = await cargarModulo('metrobus-azc.js');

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
const {capa, posicionar, sinMetrobus} = crearCapaMetrobus({scene});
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
console.log('Clima de cinco sedes, reloj, carriles exteriores y capa de Metrobús verificados.');
