// Lee las piezas de los GLB de Azcapotzalco y ejecuta la capa de vehículos
// del visor con sus propias mallas, medidas, semilla y orden de recorrido.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import * as THREE from '../../../campus/vendor/three.module.js';
import {convexHull} from '../../../campus/site-clearance.js';
import {estacionarEspecialesAzc} from '../../../campus/vehiculos-estacionados-azc.js';

const ruta = nombre => new URL('../../../campus/' + nombre, import.meta.url);
const fuente = readFileSync(ruta('vida-vista.js'), 'utf8')
  .replace("from 'three'", "from '" + ruta('vendor/three.module.js').href + "'");
const {crearVida} = await import('data:text/javascript;base64,' + Buffer.from(fuente).toString('base64'));

function pieza(nombre, lado, posicion, matriz) {
  const vertices = [];
  let min = Infinity, max = -Infinity;
  for (let i = 0; i < posicion.count; i++) {
    const p = new THREE.Vector3().fromBufferAttribute(posicion, i).applyMatrix4(matriz);
    min = Math.min(min, p.y);
    max = Math.max(max, p.y);
    vertices.push(p);
  }
  const puntos = convexHull(vertices).map(({x, z}) => [x, z]);
  return {nombre, lado, min, max, puntos};
}

function analizar(archivo) {
  const b = readFileSync(ruta(archivo));
  const fin = 20 + b.readUInt32LE(12);
  const gltf = JSON.parse(b.toString('utf8', 20, fin));
  const datos = fin + 8;
  function atributo(i) {
    const a = gltf.accessors[i], v = gltf.bufferViews[a.bufferView];
    assert(a.componentType === 5126 && a.type === 'VEC3' && (v.byteStride ?? 12) === 12);
    const p = datos + (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
    return new THREE.BufferAttribute(new Float32Array(b.buffer, b.byteOffset + p, 3 * a.count), 3);
  }
  const mundo = new THREE.Group(), piezas = [];
  function visitar(indice, padre, lote = null, seleccionado = false, bardaD = false, grupo = mundo) {
    const n = gltf.nodes[indice], nombre = n.name || '';
    const m = padre.clone();
    assert(!n.translation && !n.rotation && !n.scale);
    if (n.matrix) m.multiply(new THREE.Matrix4().fromArray(n.matrix));
    const match = nombre.match(/^Estacionamiento_editable_(parking_\d+)$/);
    if (match) lote = match[1];
    if (Number.isInteger(n.extras?.turnosDeAutos)) {
      const paño = new THREE.Group();
      paño.userData.turnosDeAutos = n.extras.turnosDeAutos;
      grupo.add(paño);
      grupo = paño;
    }
    bardaD ||= nombre === 'Cordon_barda_D';
    seleccionado ||= !!lote || nombre === 'Vialidad_y_accesos_estacionamiento' || nombre === 'Jardin_barda_D' ||
      nombre === 'Cerca de obra' ||
      /^W_(volumen_bajo_escalonado|rampa_servicio_norte|muro_ala_portico|cuerpo_concreto_gris)$/.test(nombre) ||
      /_Puerta_2$|^Árbol_tronco$|^Palmera_tronco$|^Troncos_observados$|^Vado_vehicular|^Jardinera_W_P_R/.test(nombre);
    if (seleccionado && n.mesh != null) {
      for (const prim of gltf.meshes[n.mesh].primitives) {
        const pos = atributo(prim.attributes.POSITION);
        // vida.exportable agrupa ocho vértices por fuste en una única malla.
        if (nombre === 'Troncos_observados') {
          assert.equal(pos.count % 8, 0);
          for (let i = 0; i < pos.count; i += 8) {
            const fuste = new THREE.BufferAttribute(pos.array.subarray(i * 3, (i + 8) * 3), 3);
            piezas.push(pieza(nombre, null, fuste, m));
          }
          continue;
        }
        const p = pieza(nombre, lote, pos, m);
        if (bardaD) p.fila = 'barda_D';
        if (p.puntos.length) piezas.push(p);
        if (nombre === 'Cajón' || nombre === 'Tope_cajon' || n.extras?.reservaDeCajon) {
          const g = new THREE.BufferGeometry();
          g.setAttribute('position', pos);
          g.setAttribute('normal', atributo(prim.attributes.NORMAL));
          const o = new THREE.Mesh(g);
          o.name = nombre;
          o.userData = n.extras ?? {};
          o.matrixAutoUpdate = false;
          o.matrix.copy(m);
          grupo.add(o);
        }
      }
    }
    for (const hijo of n.children ?? []) visitar(hijo, m, lote, seleccionado, bardaD, grupo);
  }
  for (const n of gltf.scenes[gltf.scene].nodes) visitar(n, new THREE.Matrix4());
  return {piezas, ...simular(mundo)};
}

function simular(mundo) {
  const vida = crearVida({scene: new THREE.Scene()});
  vida.estacionar(mundo);
  estacionarEspecialesAzc(vida);
  const vehiculos = [];
  for (const malla of vida.autos.children) {
    for (let i = 0; i < malla.count; i++) {
      const m = new THREE.Matrix4();
      malla.getMatrixAt(i, m);
      const p = pieza(malla.name, i, malla.geometry.getAttribute('position'), m);
      // La envolvente por sí sola confunde los dos sentidos del coche.
      if (malla.name === 'Autos_carroceria') p.frente = [m.elements[8], m.elements[10]];
      vehiculos.push(p);
    }
  }
  return {vehiculos, cuenta: vida.cuenta};
}

// Con --movil, reproducir también la carga de escena de iOS y Pages. El
// importador pone sufijos a nombres repetidos y copia extras a userData.
// Estas diferencias importan al simular los autos a partir de cada tope.
async function comprobarVisor({vehiculos, cuenta}) {
  const base = new URL('../../../app-kmp/iosApp/visor3d/vendor/', import.meta.url);
  const modulo = archivo => readFileSync(new URL(archivo, base), 'utf8')
    .replaceAll("from 'three'", "from '" + ruta('vendor/three.module.js').href + "'");
  const urlJS = texto => 'data:text/javascript;base64,' + Buffer.from(texto).toString('base64');
  const utils = urlJS(modulo('utils/BufferGeometryUtils.js'));
  const fuente = modulo('loaders/GLTFLoader.js').replace('../utils/BufferGeometryUtils.js', utils);
  const {GLTFLoader} = await import(urlJS(fuente));
  for (const archivo of ['UAM_Azcapotzalco.glb', 'UAM_Azcapotzalco_sin_marca.glb']) {
    const datos = readFileSync(ruta(archivo));
    const loader = new GLTFLoader().register(() => ({
      name: 'sinTexturas', loadTexture: () => Promise.resolve(null),
    }));
    const {scene} = await loader.parseAsync(datos.buffer.slice(datos.byteOffset, datos.byteOffset + datos.length), '');
    assert.deepEqual(simular(scene), {vehiculos, cuenta}, archivo + ' difiere del simulador de vehículos del visor');
  }
  console.error('iOS y Pages · ' + vehiculos.length + ' piezas de vehículos coinciden en ambos GLB');
}

const modelo = analizar('UAM_Azcapotzalco.glb');
assert.deepEqual(modelo, analizar('UAM_Azcapotzalco_sin_marca.glb'),
  'La geometría revisada o la colocación de los vehículos cambia entre variantes');
if (process.argv.includes('--movil')) await comprobarVisor(modelo);
console.log(JSON.stringify(modelo));
