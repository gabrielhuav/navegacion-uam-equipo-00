import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {modelToGeo} from './route-space.js';
import {ubicarAzc} from './ubicar-azc.mjs';

const leer = nombre => JSON.parse(readFileSync(new URL(nombre,import.meta.url),'utf8'));
const geo = leer('./georreferencia.json');
const {nodos} = leer('./rutas.json');
const cerca = (valor,esperado,tol=1e-6) =>
  assert(Math.abs(valor-esperado)<tol, `Se esperaba ${esperado} y se obtuvo ${valor}`);

// Las esquinas son límites continuos del PNG, incluidos sus bordes externos.
for (const [x,z,u,v] of [[-390,-150,0,0],[390,-150,1560,0],[-390,170,0,640],[390,170,1560,640]]) {
  const {lat,lon} = modelToGeo(x,z,geo);
  const p = ubicarAzc(lat,lon,20);
  cerca(p.png.x,u);
  cerca(p.png.y,v);
  assert(p.png.dentro);
}
let maximo = 0;
for (const {x,z} of nodos) {
  const {lat,lon} = modelToGeo(x,z,geo);
  const p = ubicarAzc(lat,lon,20);
  maximo = Math.max(maximo,Math.hypot(p.local.x-x,p.local.z-z));
}
assert(nodos.length>0 && maximo<.001,'Las rutas deben regresar al modelo dentro de 1 mm de redondeo.');

const porton = ubicarAzc(19.501822,-99.183912,20,.306);
cerca(porton.local.x,-345.411157);
cerca(porton.local.z,-81.083082);
cerca(porton.croquis.x,115.491038);
cerca(porton.croquis.y,207.015206);
cerca(porton.png.x,89.177686);
cerca(porton.png.y,137.833835);
const {z,x,y,pixel} = porton.teselaXYZ;
assert.deepEqual([z,x,y],[20,235393,466355]);
cerca(pixel.x,234.873378);
cerca(pixel.y,39.051603);
const detalle = ubicarAzc(porton.lat,porton.lon,21,.306);
assert.deepEqual(detalle.local,porton.local);
assert.deepEqual(detalle.croquis,porton.croquis);
assert.deepEqual(detalle.png,porton.png);
assert.deepEqual([detalle.teselaXYZ.x,detalle.teselaXYZ.y],[2*x+1,2*y]);
const redondeo = ubicarAzc(19.501822004,-99.183912,20);
cerca(redondeo.errorIdaVueltaMetros,.00044478);
assert.deepEqual(redondeo.vuelta,{lat:porton.lat,lon:porton.lon});

const ecuador = ubicarAzc(0,0,0);
assert(!ecuador.png.dentro);
assert.deepEqual(ecuador.teselaXYZ,{z:0,x:0,y:0,pixel:{x:128,y:128}});
for (const signo of [-1,1]) {
  const esquina = ubicarAzc(-signo*85.0511287798066,signo*180,4).teselaXYZ;
  assert.equal(esquina.x,signo>0?15:0);
  assert.equal(esquina.y,esquina.x);
  for (const pixel of Object.values(esquina.pixel)) assert(pixel>=0 && pixel<256);
}

const script = fileURLToPath(new URL('./ubicar-azc.mjs',import.meta.url));
const ejecutar = (...args) => spawnSync(process.execPath,[script,...args.map(String)],{encoding:'utf8'});
const args = [porton.lat,porton.lon,20];
assert.deepEqual(JSON.parse(ejecutar(...args,.306).stdout),porton);
assert.equal(JSON.parse(ejecutar(...args).stdout).local.y,0);
for (const valores of [[],[19,-99],[86,0,1],[0,-181,1],[0,0,-1],[0,0,.306],[0,0,46],
  ['','0',1],[0,0,'20z'],[...args,'Infinity'],[...args,'1e400'],[...args,0,1]]) {
  const resultado = ejecutar(...valores);
  assert.equal(resultado.status,1);
  assert.equal(resultado.stdout,'');
  assert.match(resultado.stderr,/latitud longitud zoom \[yLocal\]/);
}
console.log(`OK · ${nodos.length} nodos, desvío máximo de ${(1000*maximo).toFixed(3)} mm. PNG, croquis, teselas XYZ y argumentos verificados.`);
