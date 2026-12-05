// Ejecutar con node campus-lerma/verificar-perimetro.mjs.
// Verifica la geometría exportada, no la ubicación ni la accesibilidad reales.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as THREE from './vendor/three.module.js';

const read = name => readFile(new URL(name, import.meta.url));
const data = JSON.parse(await read('campus_editado.json'));
const [ox, oz] = [895, 390];
const point = ([x, z], y) => new THREE.Vector3((x - ox) * data.metersPerPixel, y, (z - oz) * data.metersPerPixel);
const ray = new THREE.Raycaster();
const down = new THREE.Vector3(0, -1, 0);
const sample = (a, b, step, visit) => {
  const count = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step);
  for (let i = 0; i <= count; i++) visit(a.map((v, j) => v + (b[j] - v) * i / count));
};

function decodeGlb(bytes) {
  assert.equal(bytes.subarray(0, 4).toString(), 'glTF');
  const jsonSize = bytes.readUInt32LE(12);
  const gltf = JSON.parse(bytes.subarray(20, 20 + jsonSize));
  const base = 28 + jsonSize;
  function accessor(id) {
    const a = gltf.accessors[id], v = gltf.bufferViews[a.bufferView];
    const width = {SCALAR: 1, VEC3: 3}[a.type];
    const getter = {5123: 'readUInt16LE', 5125: 'readUInt32LE', 5126: 'readFloatLE'}[a.componentType];
    assert(width && getter, 'Formato de geometría GLB inesperado');
    const size = a.componentType === 5123 ? 2 : 4;
    const start = base + (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
    const stride = v.byteStride ?? width * size;
    return Array.from({length: a.count * width}, (_, i) => bytes[getter](start + Math.floor(i / width) * stride + (i % width) * size));
  }
  const meshes = new Map();
  function visit(i, parent) {
    const n = gltf.nodes[i];
    const local = n.matrix ? new THREE.Matrix4().fromArray(n.matrix) : new THREE.Matrix4().compose(
      new THREE.Vector3(...(n.translation ?? [0, 0, 0])),
      new THREE.Quaternion(...(n.rotation ?? [0, 0, 0, 1])),
      new THREE.Vector3(...(n.scale ?? [1, 1, 1])),
    );
    const transform = local.premultiply(parent);
    if (n.mesh !== undefined && wanted.has(n.name)) {
      if (!meshes.has(n.name)) meshes.set(n.name, []);
      for (const p of gltf.meshes[n.mesh].primitives) {
        assert.equal(p.mode ?? 4, 4);
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(accessor(p.attributes.POSITION), 3));
        if (p.indices !== undefined) geometry.setIndex(accessor(p.indices));
        geometry.applyMatrix4(transform);
        meshes.get(n.name).push(new THREE.Mesh(geometry, probeMaterial));
      }
    }
    for (const child of n.children ?? []) visit(child, transform);
  }
  for (const i of gltf.scenes[gltf.scene ?? 0].nodes) visit(i, new THREE.Matrix4());
  return {gltf, meshes};
}

const road = 'Calzada_continua_de_Las_Garzas';
const serviceRoad = 'Vialidad_norte_interior';
const walk = 'Andador_peatonal_de_Las_Garzas';
const crossing = 'Cruce_peatonal_a_ras';
const link = 'Union_peatonal_con_aulas';
const apron = 'Umbral_caseta_y_andador_norte';
const fg = 'Andador_F_G';
const linde = 'Linde_natural_aproximada_sin_barrera';
const plinth = 'Zoclo_bajo_del_perimetro';
const fence = [plinth, 'Largueros_de_la_malla', 'Rejilla_permeable_academica', 'Postes_galvanizados_del_perimetro'];
const obstacles = [...fence, 'Machon_del_paso', 'Remate_del_machon'];
const plaza = 'Pavimento_continuo_de_la_explanada_G';
const soladoF = 'Solado_del_retorno_F_y_entrega_a_G';
const jardin = 'Jardin_explanada';
const wanted = new Set([road, serviceRoad, walk, crossing, link, apron, fg, linde, 'Superficie', plaza, soladoF, jardin,
  'Encuentro_del_solado_con_B3', 'Enlace_de_calzada_y_terreno', 'Canto_bajo_de_las_plataformas_A_B', ...obstacles]);
const probeMaterial = new THREE.MeshBasicMaterial({side: THREE.DoubleSide});

for (const [file, marked] of [[data.unit.glb, true], [data.unit.glb.replace('.glb', '_sin_marca.glb'), false]]) {
  const {gltf, meshes} = decodeGlb(await read(file));
  for (const name of wanted) assert(meshes.has(name), `${file}: falta ${name}`);
  const group = gltf.nodes.find(n => n.name === 'Acceso_Las_Garzas');
  assert.equal(group.extras.gateId, 'acceso_garzas');
  assert.equal(group.extras.approximate, true);
  assert.equal(gltf.nodes.some(n => n.name === 'Marca_copyright_modelo'), marked);
  const list = names => names.flatMap(n => meshes.get(n));
  const coverage = (p, names) => {
    ray.set(point(p, 3), down);
    return ray.intersectObjects(list(names), false);
  };
  function corridor(stops, names) {
    for (let i = 1; i < stops.length; i++) sample(stops[i - 1], stops[i], .4, p => {
      assert(coverage(p, names).length, `${file}: discontinuidad de ${names.join('/')} en ${p.join(',')}`);
    });
  }
  // Cada eje corta el cierre por un vano diferente y todavía encuentra su pavimento interior.
  for (const [z, surface] of [[231.93, road], [240.15, walk]]) {
    for (const lateral of [-1, 0, 1]) sample([494, z + lateral], [504, z + lateral], .15, p => {
      assert.equal(coverage(p, obstacles).length, 0, `${file}: vano obstruido en ${p.join(',')}`);
    });
    assert(coverage([498, z], [surface]).length, `${file}: el pavimento no llega a su vano`);
  }
  assert(coverage([497.25, 236.95], obstacles).length, `${file}: los dos vanos perdieron su separación`);
  assert([499.6, 499.7, 499.8, 499.9].some(x => coverage([x, 141], [plinth]).length), `${file}: la vialidad norte no debe abrir un tercer vano`);
  corridor([[498, 231.93], [512, 231.93], [528, 229.45], [538.814, 223.774], [597.653, 223.774]], [road]);
  // La pieza nueva se solapa con la losa A/B existente y con ella alcanza el cruce.
  assert(coverage([505, 240.6], [walk]).length && coverage([505, 240.6], ['Superficie']).length);
  corridor([[498, 240.15], [502, 240.33], [512, 241.11], [525.8, 241.05], [525.8, 221.6], [532.5, 216.9], [772, 217.25], [915, 219.572], [951.738, 219.572], [984.309, 188.051]], [walk, 'Superficie', link, road, apron, fg]);
  for (const z of [226.23, 230.11, 233.99]) assert(coverage([525.8, z], [crossing]).length, `${file}: falta señal del cruce`);
  // Plataformas y atrios se apoyan en el mismo suelo sin cubrir el jardín.
  corridor([[643, 241], [643, 245.55]], ['Superficie', 'Encuentro_del_solado_con_B3']);
  corridor([[951.738, 219.572], [984.309, 188.051], [990, 190], [1059, 188], [1060, 176], [1180, 175]], [fg, soladoF, plaza]);
  assert(coverage([1126, 182.4], [jardin]).length && !coverage([1126, 182.4], [plaza]).length,
    `${file}: el patio verde debe quedar visible entre el solado y las letras`);
  // El suelo que une las áreas no corta el interior de la caseta.
  assert.equal(coverage([517.4, 222], [apron]).length, 0, `${file}: el umbral invade la huella de la caseta`);

  // En los dos extremos, zócalo y linde comparten el punto de transición.
  const ribbon = meshes.get(linde)[0].geometry.getAttribute('position');
  const academic = meshes.get(plinth)[0].geometry.getAttribute('position');
  const vertices = attribute => Array.from({length: attribute.count}, (_, i) =>
    new THREE.Vector3().fromBufferAttribute(attribute, i));
  const low = vertices(ribbon), high = vertices(academic);
  assert(low.every(p => p.y < .2), `${file}: El lindero natural debe quedar a ras`);
  for (const end of [[991, 335], [1271, 256]]) {
    const at = point(end, 0);
    const nearby = (v, limit) => Math.hypot(v.x - at.x, v.z - at.z) < limit;
    assert(low.some(p => nearby(p, 2)) && high.some(p => nearby(p, 2)), `${file}: transición de linde a borde académico en ${end}`);
  }
  // Sondea el eje retirado del lindero en cuadros alejados de los remates,
  // tanto en el borde académico como en los cuatro lados largos del sector natural.
  for (const [i, surface, limit] of [[3, plinth, 1], [16, plinth, 1], [9, linde, 1], [10, linde, 1], [11, linde, 1], [12, linde, .33]]) {
    const [a, b] = [data.site[i], data.site[i + 1]];
    const dx = b[0] - a[0], dz = b[1] - a[1], distance = Math.hypot(dx, dz);
    const inset = t => [a[0] + t * dx + 1.65 * dz / distance, a[1] + t * dz - 1.65 * dx / distance];
    sample(inset(.025), inset(limit - .025), 2, p => {
      assert(coverage(p, [surface]).length, `${file}: borde discontinuo en ${p}`);
      if (surface === linde) assert.equal(coverage(p, fence).length, 0, `${file}: cerramiento no acreditado en Los Capulines en ${p}`);
    });
  }
  console.log(`${file}: pasos separados, encuentros de pavimento y linde natural comprobados.`);
}
