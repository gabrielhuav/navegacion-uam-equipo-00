import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as THREE from './vendor/three.module.js';

const read = name => readFile(new URL(name, import.meta.url));
const data = JSON.parse(await read('campus_editado.json'));
const source = (await read('perimetro-xochimilco.js')).toString();
const moduleURL = new URL('./vendor/three.module.js', import.meta.url);
const viewer = (await read('Visor_UAM_autonomo.html')).toString();
const importMap = JSON.parse(viewer.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
const bundled = importMap.imports['xoc-perimetro'].split(',')[1];
const lf = s => s.replaceAll('\r\n', '\n');
assert.equal(lf(Buffer.from(bundled, 'base64').toString()), lf(source),
  'El visor autónomo contiene otra versión del perímetro');
const local = source.replace("from 'three'", 'from ' + JSON.stringify(moduleURL.href));
const {medirPerimetroXoc} = await import('data:text/javascript;base64,' + Buffer.from(local).toString('base64'));
const ring = medirPerimetroXoc(data.site, data.metersPerPixel);
const gaps = {
  Bombas_peatonal: 10.6, Bombas_vehicular: 8.8, Hueso_salida: 7,
  Hueso_vehicular: 7, Hueso_peatonal: 14.2, Hacienda_servicio: 7.8,
};
assert.deepEqual(Object.fromEntries(ring.accesos.map(g => [g.id, g.ancho])), gaps);
assert.equal(ring.accesos.length, 6);
assert.equal(ring.modulosGeometricos, 27);
assert.equal(ring.verticesContinuos, 21);
assert(ring.saltoMaximo < .001);
// El cerrado resta la unión de los huecos. Con todos los anchos sumados por
// separado, residuo cero también descarta que dos huecos se coman entre sí.
assert(Math.abs(ring.residuo) < .001);

const eps = 1e-5;
function triangulate(poly) {
  const vectors = poly.map(([x, z]) => new THREE.Vector2(x, z));
  return THREE.ShapeUtils.triangulateShape(vectors, []).map(i => i.map(k => poly[k]));
}
const buildings = data.buildings.map(b => {
  const polys = b.polygons?.length ? b.polygons :
    b.rects.map(([x0, z0, x1, z1]) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
  const triangles = polys.flatMap(poly => triangulate(poly.map(([x, z]) => [
    (x + (b.offsetX ?? 0) - 895) * data.metersPerPixel,
    (z + (b.offsetZ ?? 0) - 390) * data.metersPerPixel,
  ])));
  return {id: b.id, triangles};
});

// Ejes de separación para cada par de triángulos. No depende de una malla
// de muestreo y no confunde un contacto de borde con área de intersección.
function overlaps(a, b) {
  for (const axis of [[1, 0], [0, 1], ...[a, b].flatMap(t => t.map(([x, z], i) => {
    const [u, v] = t[(i + 1) % 3];
    const l = Math.hypot(u - x, v - z);
    return [(v - z) / l, (x - u) / l];
  }))]) {
    const p = a.map(([x, z]) => x * axis[0] + z * axis[1]);
    const q = b.map(([x, z]) => x * axis[0] + z * axis[1]);
    if (Math.min(Math.max(...p), Math.max(...q)) - Math.max(Math.min(...p), Math.min(...q)) <= eps) return false;
  }
  return true;
}

function loadSurfaces(raw) {
  assert.equal(raw.subarray(0, 4).toString(), 'glTF');
  const length = raw.readUInt32LE(12);
  const scene = JSON.parse(raw.subarray(20, 20 + length));
  const start = 28 + length;
  const surfaces = new Map();
  const perimeter = scene.nodes.find(n => n.name === 'Perimetro_Xochimilco');
  const circulation = scene.nodes.find(n => n.name === 'Circulacion_visual_Xochimilco');
  assert(perimeter && circulation?.extras.noEsGrafo);
  assert.deepEqual(perimeter.extras.accesos, ring.accesos);
  const gate = scene.nodes.find(n => n.name === 'Acceso_Hacienda_servicio');
  assert.equal(gate.extras.tipo, 'servicio');
  assert.equal(gate.extras.aproximado, true);
  function accessor(i, format) {
    const a = scene.accessors[i], v = scene.bufferViews[a.bufferView];
    const from = start + (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
    if (format === 'VEC3') {
      assert.equal(a.componentType, 5126);
      return Array.from({length: a.count}, (_, k) => {
        const p = from + k * (v.byteStride ?? 12);
        return new THREE.Vector3(raw.readFloatLE(p), raw.readFloatLE(p + 4), raw.readFloatLE(p + 8));
      });
    }
    const bytes = ({5121: 1, 5123: 2, 5125: 4})[a.componentType];
    return Array.from({length: a.count}, (_, k) => raw.readUIntLE(from + k * bytes, bytes));
  }
  function visit(n, parent, inPerimeter = false) {
    const local = n.matrix ? new THREE.Matrix4().fromArray(n.matrix) : new THREE.Matrix4().compose(
      new THREE.Vector3(...(n.translation ?? [0, 0, 0])),
      new THREE.Quaternion(...(n.rotation ?? [0, 0, 0, 1])),
      new THREE.Vector3(...(n.scale ?? [1, 1, 1])),
    );
    const world = parent.clone().multiply(local);
    const inspect = inPerimeter || n === perimeter || n === circulation;
    if (inspect && n.mesh !== undefined && /^(Firme|Bordillo|Umbral)_/.test(n.name)) {
      const triangles = scene.meshes[n.mesh].primitives.flatMap(p => {
        const pts = accessor(p.attributes.POSITION, 'VEC3').map(v => {
          v.applyMatrix4(world);
          return [v.x, v.z];
        });
        const ids = p.indices === undefined ? pts.map((_, i) => i) : accessor(p.indices);
        const tris = [];
        for (let i = 0; i < ids.length; i += 3) tris.push(ids.slice(i, i + 3).map(k => pts[k]));
        return tris;
      });
      surfaces.set(n.name, triangles);
    }
    for (const i of n.children ?? []) visit(scene.nodes[i], world, inspect);
  }
  for (const i of scene.scenes[scene.scene ?? 0].nodes) visit(scene.nodes[i], new THREE.Matrix4());
  return {surfaces, mark: scene.nodes.some(n => n.name === 'Marca_copyright_modelo')};
}

const unmarked = loadSurfaces(await read('UAM_Xochimilco_sin_marca.glb'));
const marked = loadSurfaces(await read('UAM_Xochimilco.glb'));
assert(!unmarked.mark && marked.mark);
assert.deepEqual(marked.surfaces, unmarked.surfaces);
assert.equal(marked.surfaces.size, 50);
for (const [name, triangles] of marked.surfaces) {
  for (const {id, triangles: footprint} of buildings) {
    assert(!triangles.some(a => footprint.some(b => overlaps(a, b))), `${name} invade la huella de ${id}`);
  }
}
for (const id of Object.keys(gaps)) {
  const threshold = marked.surfaces.get('Umbral_' + id);
  const pavement = marked.surfaces.get('Firme_' + id);
  assert(threshold?.some(a => pavement?.some(b => overlaps(a, b))), `Falta continuidad entre umbral y firme de ${id}`);
}
console.log('Xochimilco: 6 vanos sin solape, 21 juntas continuas, 50 superficies sin invadir huellas.');
