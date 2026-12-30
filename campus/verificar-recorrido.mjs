// Desde la raíz, tras reconstruir el visor: node campus/verificar-recorrido.mjs
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {test} from 'node:test';
import {tomasInteriores, desplazamientoSala} from './interiores-recorrido.js';
import {crearRecorrido, fovRecorrido} from './recorrido-visor.js';
import {crearCaminante, paseoValido} from './paseo-visor.js';
import {Box3, Matrix4, Ray, Vector3} from './vendor/three.module.js';

const leer = async archivo => (await readFile(new URL(archivo, import.meta.url), 'utf8')).replace(/\r\n/g, '\n');
const datos = async () => JSON.parse(await leer('recorrido-azc.json'));
const toma = {
  id: 'uno', titulo: 'Uno', detalle: 'Primera toma', segundos: 4,
  desde: [0, 2, 6, -8, 0, 4], hasta: [8, 6, 4, -2, 3, 5],
};
const otra = {...toma, id: 'dos', segundos: 6, desde: [99, 6, 7, 110, 5, 7]};
const guion = {version: 1, paradas: [toma, otra]};

test('Contrato de las paradas y campo de visión en ambas orientaciones', () => {
  for (const invalido of [null, {...guion, version: 2}, {version: 1, paradas: []},
    {...guion, paradas: [toma, toma]}, {...guion, paradas: [{...toma, segundos: 0}]},
    {...guion, paradas: [{...toma, desde: [1, 2, 3]}]},
    {...guion, paradas: [{...toma, hasta: [1, 2, 3, NaN, 5, 6]}]}])
    assert.throws(() => crearRecorrido(invalido), TypeError);
  assert.equal(fovRecorrido(16 / 9), 54);
  assert.equal(fovRecorrido(9 / 20), 69);
  assert.equal(fovRecorrido(3 / 4), 61.5);
});

test('Reloj, interpolación suave, pausa y corte entre puntos alejados', () => {
  const r = crearRecorrido(guion);
  assert.equal(r.activo, false);
  r.iniciar();
  r.actualizar(500);
  assert.deepEqual(r.camara, toma.desde);
  assert.equal(r.fundido, 0);
  r.actualizar(1500);
  assert.deepEqual(r.camara, toma.desde.map((v, i) => v + (toma.hasta[i] - v) * 0.15625));
  assert.equal(r.progreso, 0.1);
  r.actualizar(4325);
  assert.equal(r.fundido, 0.5);
  const foto = r.camara;
  r.pausar();
  r.actualizar(60000);
  assert.equal(r.fundido, 0);
  r.alternar();
  r.actualizar(90000);
  assert.deepEqual(r.camara, foto);
  r.actualizar(90175);
  assert.equal(r.indice, 1);
  assert.deepEqual(r.camara, otra.desde);
  assert.equal(r.fundido, 1);
  r.actualizar(90525);
  assert.equal(r.fundido, 0);
  r.actualizar(120000);
  assert.equal(r.terminado, true);
  assert.equal(r.reproduciendo, false);
  assert.deepEqual(r.camara, otra.hasta);
  assert.equal(r.progreso, 1);
  assert.equal(r.tiempo, r.duracion);
  r.alternar();
  assert.equal(r.reproduciendo, true);
  assert.equal(r.progreso, 0);
});

test('Avance, retroceso, salida y reinicio sin contar la pausa', () => {
  const r = crearRecorrido(guion);
  r.iniciar();
  r.saltar(-1);
  assert.equal(r.indice, 0);
  r.saltar(1);
  assert.equal(r.reproduciendo, true);
  r.pausar();
  r.saltar(1);
  assert.equal(r.tiempo, 4);
  r.saltar(-1);
  r.actualizar(1000);
  assert.equal(r.reproduciendo, false);
  assert.equal(r.tiempo, 0);
  r.salir();
  r.actualizar(30000);
  assert.equal(r.activo, false);
  r.iniciar();
  r.actualizar(50000);
  assert.deepEqual(r.camara, toma.desde);
});

test('Azcapotzalco se reproduce de principio a fin sin saltarse ninguna toma', async () => {
  const recorrido = await datos();
  const r = crearRecorrido(recorrido);
  r.iniciar();
  let inicio = 0;
  for (const [i, p] of recorrido.paradas.entries()) {
    r.actualizar(inicio);
    assert.equal(r.indice, i);
    assert.deepEqual(r.camara, p.desde);
    for (let ms = 0; ms < p.segundos * 1000; ms += 50) {
      r.actualizar(inicio + ms);
      const [x, y, z, tx, ty, tz] = r.camara;
      assert.ok(y > 0 && Math.hypot(x - tx, y - ty, z - tz) > 0.1, p.id);
      assert.ok(r.fundido >= 0 && r.fundido <= 1);
      assert.equal(r.parada, p);
    }
    inicio += p.segundos * 1000;
  }
  r.actualizar(inicio);
  assert.ok(r.terminado && r.activo && !r.reproduciendo);
  assert.equal(r.tiempo, inicio / 1000);
  assert.equal(r.fundido, 0);
});

test('El enlace histórico del puente abre E hacia H y conserva el piso en el GLB', async () => {
  const puente = (await datos()).paradas.find(p => p.id === 'interior-refuerzos-g');
  assert.equal(puente.interior, 'puenteG');
  assert.match(puente.titulo, /^E\b.*\bH\b/);
  const raw = await readFile(new URL('interiores-azc.glb', import.meta.url));
  const glb = JSON.parse(raw.subarray(20, 20 + raw.readUInt32LE(12)));
  const {origen, destino, piso} = glb.nodes.find(n => n.name === 'Interior_puenteG').extras;
  assert.deepEqual([origen, destino, piso], ['E', 'H', 1]);
  const editor = await leer('index.html');
  assert.ok(editor.includes(`<option value="${puente.interior}">${puente.titulo}</option>`));
});

test('La cámara de cada sala coincide con su posición en el modelo de interiores', async () => {
  const visitas = (await datos()).paradas.filter(p => p.interior);
  assert.deepEqual(visitas.map(p => p.interior).sort(), Object.keys(tomasInteriores).sort());
  for (const p of visitas) {
    for (const extremo of ['desde','hasta']) {
      const pose = tomasInteriores[p.interior][extremo];
      const x = desplazamientoSala(p.interior);
      assert.ok(p[extremo].every((v,i)=>Math.abs(v-pose[i]-(i%3===0?x:0))<1e-5), p.id+' '+extremo);
    }
  }
});

for (const [archivo, interior] of [['UAM_Azcapotzalco.glb',false], ['interiores-azc.glb',true]])
test('Los movimientos de cámara no atraviesan la geometría de '+archivo, async () => {
  // El easing sólo cambia la velocidad. Se prueba cada segmento completo en
  // coordenadas locales de la malla, sin unir tomas consecutivas. La caja es
  // suficiente para los bloques y sólo un primer filtro para los árboles.
  const paradas = (await datos()).paradas.filter(p => Boolean(p.interior)===interior);
  assert.ok(paradas.length);
  const raw = await readFile(new URL(archivo, import.meta.url));
  const fin = 20 + raw.readUInt32LE(12);
  const glb = JSON.parse(raw.subarray(20, fin));
  if (interior) for (const p of paradas) {
    const sala = glb.nodes.find(n=>n.name==='Interior_'+p.interior);
    assert.ok(sala?.children?.length, p.interior);
    assert.equal(sala.matrix?.[12]??0,desplazamientoSala(p.interior));
  }
  const caja = new Box3();
  const a = new Vector3(), b = new Vector3(), interseccion = new Vector3(), rayo = new Ray();
  const v0 = new Vector3(), v1 = new Vector3(), v2 = new Vector3();
  function valores(indice) {
    const acc = glb.accessors[indice], vista = glb.bufferViews[acc.bufferView];
    const Tipo = {5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array, 5121: Uint8Array}[acc.componentType];
    const n = acc.type === 'VEC3' ? 3 : 1;
    assert.ok(!vista.byteStride || vista.byteStride === n * Tipo.BYTES_PER_ELEMENT);
    return new Tipo(raw.buffer, raw.byteOffset + fin + 8 + (vista.byteOffset ?? 0) + (acc.byteOffset ?? 0), n * acc.count);
  }
  function cortaTriangulos(p, largo2) {
    const xyz = valores(p.attributes.POSITION);
    const indices = p.indices === undefined ? null : valores(p.indices);
    const vertice = (v, i) => v.fromArray(xyz, 3 * (indices ? indices[i] : i));
    for (let k = 0; k < (indices?.length ?? xyz.length / 3); k += 3) {
      if (rayo.intersectTriangle(vertice(v0,k), vertice(v1,k+1), vertice(v2,k+2), false, interseccion)
          && interseccion.distanceToSquared(a) <= largo2) return true;
    }
    return false;
  }
  let mallas = 0;
  function visitar(i, padre) {
    const n = glb.nodes[i];
    if (n.name === 'Marca_copyright_modelo') return;
    assert.ok(!n.translation && !n.rotation && !n.scale, 'Transformación distinta de la matriz del exportador');
    const mundo = n.matrix ? padre.clone().multiply(new Matrix4().fromArray(n.matrix)) : padre;
    for (const pieza of glb.meshes[n.mesh]?.primitives ?? []) {
      if ((pieza.mode ?? 4) !== 4) continue;
      mallas++;
      const v = glb.accessors[pieza.attributes.POSITION];
      caja.min.fromArray(v.min);
      caja.max.fromArray(v.max);
      const cubo = v.count === 24 && v.min.every(x => x === -.5) && v.max.every(x => x === .5);
      const inversa = mundo.clone().invert();
      for (const p of paradas) {
        a.fromArray(p.desde).applyMatrix4(inversa);
        b.fromArray(p.hasta).applyMatrix4(inversa);
        rayo.origin.copy(a);
        rayo.direction.subVectors(b, a).normalize();
        const largo2 = b.distanceToSquared(a);
        if (!caja.containsPoint(a) && (!rayo.intersectBox(caja, interseccion)
            || interseccion.distanceToSquared(a) > largo2)) continue;
        assert.ok(!cubo && !cortaTriangulos(pieza, largo2), p.id + ' atraviesa ' + n.name + ' (' + i + ')');
      }
    }
    for (const hijo of n.children ?? []) visitar(hijo, mundo);
  }
  for (const i of glb.scenes[glb.scene].nodes) visitar(i, new Matrix4());
  assert.ok(mallas > 0);
});

test('Entradas de los diez edificios y paseos en ambos sentidos por las trece salas', async () => {
  const {paradas, etiquetas} = await datos();
  assert.equal(paradas.length, 31);
  assert.equal(crearRecorrido(await datos()).duracion, 290);
  const mapa = {
    C: ['escalerasC','incalli','libreria','galeriaDelTiempo'], D: ['docenciaD'], E: ['puenteG'],
    F: ['microelectronicaF'], G: ['redes'], I: ['biblioteca'], J: ['cafeteria'],
    L: ['cyad'], R: ['gimnasioR'], W: ['atrioW'],
  };
  assert.deepEqual(Object.keys(etiquetas).sort(), Object.keys(mapa));
  for (const [id, salas] of Object.entries(mapa)) {
    assert.deepEqual(paradas.filter(p => p.edificio === id).map(p => p.interior), salas);
    assert.ok(etiquetas[id].length === 3 && etiquetas[id].every(Number.isFinite));
  }
  for (const p of paradas) {
    if (!p.interior) { assert.equal(p.paseo, undefined); continue; }
    assert.ok(paseoValido(p.paseo), p.id);
    assert.deepEqual(crearCaminante(p.paseo).camara.slice(0,3), p.paseo.inicio.slice(0,3));
    for (const s of p.paseo.tramos) for (const [a,b] of [[0,3],[3,0]]) {
      const [x,y,z] = s.slice(a,a+3), [tx,ty,tz] = s.slice(b,b+3);
      const c = crearCaminante({...p.paseo, inicio:[x,y,z,tx,tz]});
      c.mover(Math.hypot(tx-x,tz-z), 0);
      const [fx,fy,fz] = c.camara;
      assert.ok(Math.hypot(fx-tx,fy-ty,fz-tz) < .01, p.id+' '+s);
    }
  }
});

test('Los pasos y desplazamientos laterales respetan paredes delgadas y desniveles', () => {
  const tramos = [[0,1.6,0,0,1.6,-5,.492],[1,1.6,0,1,1.6,-5,.492],[0,4.8,0,0,4.8,-8,2]];
  const c = crearCaminante({inicio:[0,1.6,0,0,-1],tramos});
  c.mover(0, 3);
  assert.ok(Math.abs(c.camara[0] - .492) < .0001);
  c.mover(12, 0);
  assert.ok(c.camara[2] >= -5.493 && c.camara[2] < -5);
  assert.equal(c.camara[1], 1.6);
  const pos = c.camara.slice(0,3);
  c.girar(3, Math.PI);
  assert.deepEqual(c.camara.slice(0,3), pos);
  assert.ok(c.camara[4] > 1.6 && c.camara[4] < 2.6);
  assert.throws(() => crearCaminante({inicio:[0,2,0,0,-1],tramos}), TypeError);
});

test('El visor portátil lleva el mismo reproductor, los datos completos y la marca', async () => {
  const html = await leer('Visor_UAM_autonomo.html');
  const imports = JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
  const incrustado = html.match(/<script type="application\/json" id="datosRecorrido">([\s\S]*?)<\/script>/);
  assert.ok(incrustado && imports['recorrido-visor'], 'Reconstruye el visor con node campus/build.mjs');
  assert.deepEqual(JSON.parse(incrustado[1]), await datos());
  assert.equal(Buffer.from(imports['recorrido-visor'].split(',')[1], 'base64').toString(), await leer('recorrido-visor.js'));
  assert.equal(Buffer.from(imports['paseo-visor'].split(',')[1], 'base64').toString(), await leer('paseo-visor.js'));
  assert.ok(html.includes(await leer('app.js')), 'Falta actualizar app.js en el visor portátil');
  assert.ok(html.includes('<div id="watermark">copyright @gabrielhuav</div>'));
});
