// Ejercita la cámara del paquete ya construido con Three.js, sin WebGL ni navegador.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

export async function verificarRecorrido(visor, unidad, modelo = 'modelo.glb') {
  const modulo = nombre => import(pathToFileURL(path.join(visor, nombre)));
  const { crearCamaraRecorrido, indexarEdificios } = await modulo('panel-recorrido.mjs');
  const { crearCaminante, paseoValido } = await modulo('paseo-visor.mjs');
  const { PerspectiveCamera, Raycaster, Vector3 } = await modulo('vendor/three.module.js');
  const { OrbitControls } = await modulo('vendor/OrbitControls.js');
  const { GLTFLoader } = await modulo('vendor/loaders/GLTFLoader.js');
  const datos = JSON.parse(await readFile(path.join(unidad, 'recorrido-azc.json'), 'utf8'));
  const glb = await readFile(path.join(unidad, 'interiores-azc.glb'));
  const { scene } = await new GLTFLoader().parseAsync(glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.length), '');
  scene.updateMatrixWorld(true);
  const salas = [];
  scene.traverse(n => {
    if (!n.isMesh && n.name.startsWith('Interior_')) salas.push(n);
    if (!n.isMesh) return;
    const { color, normal, position } = n.geometry.attributes;
    assert.ok(n.material.vertexColors && color?.count === position.count, n.name + ' perdió los colores del lote');
    assert.equal(normal?.count, position.count, n.name + ' sin normales');
  });
  const interiores = datos.paradas.filter(p => p.interior);
  assert.equal(datos.paradas.length, 31);
  assert.equal(interiores.length, 13);
  assert.ok(interiores.every(p => paseoValido(p.paseo)));
  assert.deepEqual(salas.map(n => n.name).sort(), [...new Set(interiores.map(p => 'Interior_' + p.interior))].sort());
  // Los rayos usan las superficies efectivas del GLB, sin decodificar imágenes en Node.
  const bytes = await readFile(path.join(unidad, modelo));
  const lector = new GLTFLoader().register(() => ({ name: 'soloGeometria', loadTexture: () => Promise.resolve(null) }));
  const exterior = await lector.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), '');
  exterior.scene.updateMatrixWorld(true);
  const seleccion = indexarEdificios(exterior.scene);
  const edificios = [...'CDEFGIJLRW'];
  assert.deepEqual(Object.keys(datos.etiquetas).sort(), edificios);
  for (const id of [...edificios, 'B']) {
    const { caja } = seleccion.edificios.get(id);
    const centro = caja.getCenter(new Vector3());
    const punto = id === 'B' ? centro : new Vector3(...datos.etiquetas[id]);
    assert.ok(punto.x >= caja.min.x && punto.x <= caja.max.x && punto.z >= caja.min.z && punto.z <= caja.max.z);
    assert.equal(seleccion.tocar(new Raycaster(punto.setY(100), new Vector3(0, -1, 0))), id);
  }
  assert.equal(seleccion.tocar(new Raycaster(new Vector3(0, 100, 0), new Vector3(0, 1, 0))), undefined);
  const camara = new PerspectiveCamera(42, 16 / 9, .1, 10000);
  camara.position.set(10, 45, 89);
  const lienzo = Object.assign(new EventTarget(), { style: {} });
  // OrbitControls instala un oyente de teclado en el documento durante la construcción.
  globalThis.document = new EventTarget();
  let controles;
  try {
    controles = new OrbitControls(camara, lienzo);
  } finally {
    delete globalThis.document;
  }
  controles.target.set(1, 2, 3);
  controles.maxPolarAngle = 78 * Math.PI / 180;
  controles.minDistance = 25;
  controles.update();
  const ojo = camara.position.clone(), objetivo = controles.target.clone();
  const exteriores = datos.paradas.filter(p => !p.interior);
  const respaldo = crearCamaraRecorrido(datos, camara, controles);
  assert.equal(respaldo.recorrido.cantidad, exteriores.length);
  assert.equal(respaldo.recorrido.duracion, exteriores.reduce((s, p) => s + p.segundos, 0));
  assert.equal(respaldo.porEdificio.size, 0);
  assert.equal(respaldo.entrar(interiores[0]), false);
  const incompleto = scene.clone();
  incompleto.getObjectByName('Interior_incalli').removeFromParent();
  const parcial = crearCamaraRecorrido(datos, camara, controles, incompleto);
  assert.equal(parcial.recorrido.cantidad, 30);
  assert.equal(parcial.porEdificio.get('C').length, 3);
  assert.equal(parcial.entrar(interiores.find(p => p.interior === 'incalli')), false);
  const guia = crearCamaraRecorrido(datos, camara, controles, scene);
  const { recorrido } = guia;
  assert.deepEqual([...guia.porEdificio.keys()].sort(), edificios);
  assert.equal(guia.porEdificio.get('C').length, 4);
  assert.ok(!guia.porEdificio.has('B'));
  assert.equal(guia.entrar(exteriores[0]), false);
  for (const parada of interiores) {
    assert.ok(guia.entrar(parada));
    assert.ok(guia.caminando && guia.enInterior && !recorrido.activo && !controles.enabled);
    assert.deepEqual(salas.filter(s => s.visible).map(s => s.name), ['Interior_' + parada.interior]);
    assert.deepEqual(camara.position.toArray(), parada.paseo.inicio.slice(0, 3));
    const caminante = crearCaminante(parada.paseo);
    caminante.girar(.3, -.2);
    caminante.mover(.17, .08);
    guia.mirar(caminante.camara);
    guia.actualizar(3000);
    assert.deepEqual(camara.position.toArray(), caminante.camara.slice(0, 3));
    assert.ok(camara.getWorldDirection(new Vector3()).y < 0);
    assert.deepEqual([camara.near, camara.far], [.05, 36]);
    guia.dejarPaseo();
    assert.ok(!guia.enInterior && controles.enabled && !salas.some(s => s.visible));
    assert.ok(camara.position.distanceTo(ojo) < 1e-6 && controles.target.equals(objetivo));
    assert.deepEqual([camara.fov, camara.near, camara.far], [42, .1, 10000]);
  }
  assert.equal(recorrido.cantidad, datos.paradas.length);
  assert.equal(recorrido.duracion, 290);
  assert.equal(recorrido.duracion, datos.paradas.reduce((s, p) => s + p.segundos, 0));
  guia.abrir();
  guia.actualizar(0);
  assert.equal(controles.enabled, false);
  assert.equal(camara.fov, 54);
  assert.deepEqual(camara.position.toArray(), datos.paradas[0].desde.slice(0, 3));
  guia.actualizar(1000);
  recorrido.pausar();
  const pausa = camara.position.clone();
  camara.aspect = .5;
  guia.actualizar(50000);
  assert.equal(camara.fov, 69);
  assert.ok(camara.position.equals(pausa));
  recorrido.saltar(1);
  guia.actualizar(51000);
  assert.equal(recorrido.indice, 1);
  assert.equal(recorrido.reproduciendo, false);
  recorrido.saltar(-1);
  recorrido.alternar();
  let ms = 65000;
  guia.actualizar(ms);
  for (const parada of datos.paradas) {
    assert.equal(recorrido.parada.id, parada.id);
    assert.equal(guia.enInterior, Boolean(parada.interior));
    assert.deepEqual(salas.filter(s => s.visible).map(s => s.name), parada.interior ? ['Interior_' + parada.interior] : []);
    assert.deepEqual([camara.near, camara.far], parada.interior ? [.05, 36] : [.1, 10000]);
    const inicio = new Vector3(...parada.desde);
    const destino = new Vector3(...parada.desde.slice(3));
    assert.ok(camara.position.distanceTo(inicio) < 1e-6);
    assert.ok(camara.getWorldDirection(new Vector3()).distanceTo(destino.sub(inicio).normalize()) < 1e-6);
    if (parada.interior) {
      const sala = salas.find(s => s.visible);
      const rayo = new Raycaster(undefined, undefined, camara.near, camara.far);
      for (const t of [0, .5, .999]) {
        for (const aspecto of [.5, 16 / 9]) {
          camara.aspect = aspecto;
          guia.actualizar(ms + t * parada.segundos * 1000);
          camara.updateMatrixWorld();
          // La visual horizontal del paso alto puede salir por el vano abierto.
          let visibles = 0;
          for (const x of [-.8, -.4, 0, .4, .8]) for (const y of [-.6, -.3, 0, .3, .6]) {
            rayo.setFromCamera({ x, y }, camara);
            if (rayo.intersectObject(sala).length) visibles++;
          }
          assert.ok(visibles >= 13, `${parada.id} solo alcanza ${visibles}/25 referencias al ${t * 100}% en aspecto ${aspecto}`);
        }
      }
    }
    ms += parada.segundos * 1000;
    guia.actualizar(ms);
  }
  assert.ok(recorrido.terminado);
  assert.equal(recorrido.progreso, 1);
  recorrido.alternar();
  guia.actualizar(ms + 1000);
  assert.equal(recorrido.indice, 0);
  guia.elegir(datos.paradas.findIndex(p => p.interior));
  guia.actualizar(ms + 2000);
  assert.equal(recorrido.reproduciendo, false);
  assert.equal(recorrido.parada.id, interiores[0].id);
  assert.ok(guia.enInterior);
  recorrido.alternar();
  guia.actualizar(ms + 3000);
  guia.actualizar(ms + 3800);
  const instante = recorrido.tiempo, toma = camara.position.clone(), giro = camara.quaternion.clone();
  assert.ok(guia.entrar(recorrido.parada));
  guia.actualizar(ms + 20000);
  guia.dejarPaseo();
  assert.ok(recorrido.activo && !recorrido.reproduciendo && guia.enInterior && !controles.enabled);
  assert.equal(recorrido.tiempo, instante);
  assert.ok(camara.position.equals(toma) && camara.quaternion.angleTo(giro) < 1e-6);
  guia.salir();
  assert.ok(!recorrido.activo && controles.enabled);
  assert.ok(!guia.enInterior && !salas.some(s => s.visible));
  assert.ok(camara.position.distanceTo(ojo) < 1e-6 && controles.target.equals(objetivo));
  assert.deepEqual([camara.fov, camara.near, camara.far], [42, .1, 10000]);
  controles.dispose();
  console.log(`Recorrido: ${recorrido.cantidad} tomas, ${recorrido.duracion} s y ${salas.length} salas verificadas en dos formatos.`);
}
