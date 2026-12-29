// Ejercita la cámara del paquete ya construido con Three.js, sin WebGL ni navegador.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { PerspectiveCamera, Vector3 } from '../../../campus/vendor/three.module.js';

export async function verificarRecorrido(visor, datos) {
  const { crearCamaraRecorrido } = await import(pathToFileURL(path.join(visor, 'panel-recorrido.mjs')));
  // En Node 20 los .js de la carpeta temporal se interpretarían como CommonJS.
  const three = new URL('../../../campus/vendor/three.module.js', import.meta.url);
  const fuente = await readFile(path.join(visor, 'vendor/OrbitControls.js'), 'utf8');
  const controlesJS = fuente.replace("'./three.module.js'", "'" + three.href + "'");
  const { OrbitControls } = await import('data:text/javascript;base64,' + Buffer.from(controlesJS).toString('base64'));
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
  const guia = crearCamaraRecorrido(datos, camara, controles);
  const { recorrido } = guia;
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
    const inicio = new Vector3(...parada.desde);
    const destino = new Vector3(...parada.desde.slice(3));
    assert.ok(camara.position.distanceTo(inicio) < 1e-6);
    assert.ok(camara.getWorldDirection(new Vector3()).distanceTo(destino.sub(inicio).normalize()) < 1e-6);
    ms += parada.segundos * 1000;
    guia.actualizar(ms);
  }
  assert.ok(recorrido.terminado);
  assert.equal(recorrido.progreso, 1);
  recorrido.alternar();
  guia.actualizar(ms + 1000);
  assert.equal(recorrido.indice, 0);
  guia.salir();
  assert.ok(!recorrido.activo && controles.enabled);
  assert.ok(camara.position.distanceTo(ojo) < 1e-6 && controles.target.equals(objetivo));
  assert.equal(camara.fov, 42);
  controles.dispose();
}
