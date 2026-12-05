import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inflateSync} from 'node:zlib';
import {Matrix4, Quaternion, Vector3} from './vendor/three.module.js';

// Prueba de la maqueta publicada, no de la transitabilidad real. Las sondas
// usan el marco local de Cuajimalpa del visor y el GLB, no cajas envolventes.
const read = file => readFileSync(new URL(file, import.meta.url));
const {metersPerPixel, site} = JSON.parse(read('campus_editado.json'));
const {ancho, alto} = JSON.parse(read('georreferencia.json'));
const frame = new Matrix4().makeRotationY(-Math.atan2(.553, .833));
frame.setPosition((863 - 895) * metersPerPixel, 0, (423 - 390) * metersPerPixel);
frame.invert();
const length = site.slice(1).reduce((n, [x, z], i) =>
  n + Math.hypot(x - site[i][0], z - site[i][1]) * metersPerPixel, 0);
assert.deepEqual(site[0], site.at(-1), 'Anillo base abierto');

function scene(file) {
  const glb = read(file), end = glb.readUInt32LE(12) + 20;
  assert.equal(glb.toString('ascii', 0, 4), 'glTF');
  assert.equal(glb.readUInt32LE(4), 2);
  assert.equal(glb.readUInt32LE(8), glb.length);
  const {nodes, meshes, accessors, bufferViews, scenes} = JSON.parse(glb.subarray(20, end));
  const objects = new Map();
  function visit(i, parent) {
    const n = nodes[i];
    const matrix = n.matrix ? new Matrix4().fromArray(n.matrix) : new Matrix4().compose(
      new Vector3(...(n.translation ?? [0, 0, 0])), new Quaternion(...(n.rotation ?? [0, 0, 0, 1])),
      new Vector3(...(n.scale ?? [1, 1, 1])));
    matrix.premultiply(parent);
    if (!objects.has(n.name)) objects.set(n.name, []);
    objects.get(n.name).push({n, matrix});
    (n.children ?? []).forEach(j => visit(j, matrix));
  }
  scenes[0].nodes.forEach(i => visit(i, frame));
  const cache = new Map();
  function triangles(name) {
    if (cache.has(name)) return cache.get(name);
    const group = objects.get(name);
    assert.ok(group?.length, `Falta ${name}`);
    const out = [];
    for (const {n, matrix} of group) {
      for (const p of meshes[n.mesh].primitives) {
        assert.equal(p.mode ?? 4, 4);
        const pos = accessors[p.attributes.POSITION], v = bufferViews[pos.bufferView];
        assert.equal(pos.componentType, 5126);
        assert.equal(pos.type, 'VEC3');
        const xyz = Array.from({length: pos.count}, (_, i) => {
          const o = end + 8 + (v.byteOffset ?? 0) + (pos.byteOffset ?? 0) + i * (v.byteStride ?? 12);
          return new Vector3(glb.readFloatLE(o), glb.readFloatLE(o + 4), glb.readFloatLE(o + 8)).applyMatrix4(matrix);
        });
        assert.ok(xyz.every(v => v.toArray().every(Number.isFinite)), `Coordenada no finita en ${name}`);
        const ix = accessors[p.indices], w = ix && bufferViews[ix.bufferView];
        const method = ix && {5121: ['readUInt8', 1], 5123: ['readUInt16LE', 2], 5125: ['readUInt32LE', 4]}[ix.componentType];
        const at = i => ix ? glb[method[0]](end + 8 + (w.byteOffset ?? 0) + (ix.byteOffset ?? 0) + i * method[1]) : i;
        for (let i = 0; i < (ix?.count ?? pos.count); i += 3) out.push([xyz[at(i)], xyz[at(i + 1)], xyz[at(i + 2)]]);
      }
    }
    cache.set(name, out);
    return out;
  }
  // Altura visible de una superficie por proyección de sus triángulos.
  function top(name, x, z) {
    let y = -Infinity;
    for (const [a, b, c] of triangles(name)) {
      const dx = b.x - a.x, dz = b.z - a.z, ex = c.x - a.x, ez = c.z - a.z;
      const det = dx * ez - dz * ex;
      if (Math.abs(det) < 1e-8) continue;
      const u = ((x - a.x) * ez - (z - a.z) * ex) / det;
      const v = (dx * (z - a.z) - dz * (x - a.x)) / det;
      if (u >= -1e-6 && v >= -1e-6 && u + v <= 1 + 1e-6) y = Math.max(y, a.y + u * (b.y - a.y) + v * (c.y - a.y));
    }
    return y;
  }
  return {objects, top, triangles};
}

// Se decodifica solo alfa. Los filtros de PNG operan canal por canal.
function alpha(file) {
  const png = read(file), chunks = [];
  assert.equal(png.toString('ascii', 1, 4), 'PNG');
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [ancho, alto]);
  assert.deepEqual([...png.subarray(24, 29)], [8, 6, 0, 0, 0], 'Se espera RGBA8 no entrelazado');
  for (let o = 8; o < png.length;) {
    const n = png.readUInt32BE(o);
    if (png.toString('ascii', o + 4, o + 8) === 'IDAT') chunks.push(png.subarray(o + 8, o + 8 + n));
    o += 12 + n;
  }
  const raw = inflateSync(Buffer.concat(chunks)), mask = Buffer.alloc(ancho * alto);
  const row = ancho * 4 + 1;
  assert.equal(raw.length, row * alto);
  function paeth(a, b, c) {
    const p = a + b - c, x = Math.abs(p - a), y = Math.abs(p - b), z = Math.abs(p - c);
    return x <= y && x <= z ? a : y <= z ? b : c;
  }
  for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) {
    const i = y * ancho + x, a = x ? mask[i - 1] : 0, b = y ? mask[i - ancho] : 0;
    const c = x && y ? mask[i - ancho - 1] : 0;
    const off = [0, a, b, (a + b) >> 1, paeth(a, b, c)][raw[y * row]];
    assert.notEqual(off, undefined);
    mask[i] = raw[y * row + (x + 1) * 4] + off;
  }
  assert.deepEqual([mask[0], mask[ancho - 1], mask.at(-ancho), mask.at(-1)], [0, 0, 0, 0]);
  assert.ok(mask.includes(255), 'El plano no puede estar vacío');
}

for (const [suffix, marked] of [['', true], ['_sin_marca', false]]) {
  const {objects, top, triangles} = scene(`UAM_Cuajimalpa${suffix}.glb`);
  const {longitudAnillo, longitudCerramientoFijo, reservaPorteria} = objects.get('Perimetro_Cuajimalpa')[0].n.extras;
  assert.ok(Math.abs(longitudAnillo - length) < .02);
  assert.ok(Math.abs(longitudCerramientoFijo + reservaPorteria - longitudAnillo) < .02);
  assert.ok(reservaPorteria > 40 && reservaPorteria < 41);
  for (const name of ['Reja_frente_Vasco_de_Quiroga', 'Muro_poniente_de_contencion_aproximado',
    'Cerco_sobre_borde_del_talud', 'Cerco_posterior_trazo_aproximado', 'Reja_frente_Vasco_de_Quiroga_aleta'])
    assert.ok(triangles(name).length > 10, `Cierre ausente: ${name}`);
  // Las tapas inferiores cuadradas de los postes principales miden 10.5 cm.
  // Comprueba su apoyo en los triángulos del relieve, incluidos los dos taludes que se cruzan.
  const apoyos = new Set();
  for (const [a, b, c] of triangles('Cerco_sobre_borde_del_talud')) {
    if (Math.max(a.y, b.y, c.y) - Math.min(a.y, b.y, c.y) > .0001) continue;
    if ((b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z) >= 0) continue;
    const x0 = Math.min(a.x, b.x, c.x), x1 = Math.max(a.x, b.x, c.x);
    const z0 = Math.min(a.z, b.z, c.z), z1 = Math.max(a.z, b.z, c.z);
    if (Math.abs(x1 - x0 - .105) > .001 || Math.abs(z1 - z0 - .105) > .001) continue;
    const x = (x0 + x1) / 2, z = (z0 + z1) / 2, key = `${x.toFixed(3)},${z.toFixed(3)}`;
    if (apoyos.has(key)) continue;
    apoyos.add(key);
    const suelo = Math.max(.1, top('Ladera_montecito', x, z), top('Ladera_talud', x, z));
    assert.ok(a.y <= suelo && a.y >= suelo - .10, `Poste en [${key}]: pie ${a.y}, suelo ${suelo}`);
  }
  assert.ok(apoyos.size > 90, 'Faltan apoyos del cerco oriental');
  assert.equal(objects.has('Marca_copyright_modelo'), marked);
  const porteria = objects.get('Porteria_Cuajimalpa_aproximada')[0];
  assert.equal(porteria.n.extras.editableId, 'porteria_cuajimalpa');
  assert.equal(objects.get('Umbral_exterior_porteria_Vasco')[0].n.extras.fueraDelPredio, true);
  assert.equal(objects.get('Aletas_exteriores_porteria_Vasco')[0].n.extras.fueraDelPredio, true);

  function join(a, b, x, z, tolerance = .04) {
    const y1 = top(a, x, z), y2 = top(b, x, z);
    assert.ok(Math.abs(y1 - y2) <= tolerance, `${a} / ${b} en [${x}, ${z}]: alturas ${y1} / ${y2}`);
  }
  const porche = new Vector3(.3, 0, -6.25).applyMatrix4(porteria.matrix);
  join('Explanada_porteria', 'Andador_peatonal_aproximado', porche.x, porche.z);
  join('Aproximacion_exterior_Vasco', 'Umbral_vehicular_Vasco_de_Quiroga', -44.75, -181.8);
  join('Umbral_vehicular_Vasco_de_Quiroga', 'Camino_vehicular_aproximado', -44.6, -178.85);
  for (const x of [-46, -44.75, -43.5]) {
    for (const name of ['Reja_frente_Vasco_de_Quiroga', 'Muro_poniente_de_contencion_aproximado',
      'Reja_frente_Vasco_de_Quiroga_aleta', 'Muro_poniente_de_contencion_aproximado_aleta']) {
      assert.equal(top(name, x, -181.6), -Infinity, `${name} invade el centro de la boca vehicular`);
    }
  }
  join('Andador_peatonal_aproximado', 'Union_interior_porteria_camino_en_medio', -34.6, -151);
  join('Union_interior_porteria_camino_en_medio', 'Andador_camino_en_medio', -8.58, -152.72);
  join('Andador_peatonal_aproximado', 'Andador_franja_sur_futbol_rapido', -34.45, -82.65);
  join('Andador_franja_sur_futbol_rapido', 'Andador_explanada_sur_canchas', -11.8, -82.65);
  join('Andador_explanada_sur_canchas', 'Remate_a_ras_explanada_y_vialidad', -8.58, -79.91);
  join('Remate_a_ras_explanada_y_vialidad', 'Camino_vehicular_aproximado', -8.58, -79.66);
  join('Descanso_inferior_escalera_montecito', 'Escalon_montecito', 28.43, -151, .25);
  join('Escalon_montecito', 'Descanso_superior_escalera_montecito', 34.56, -151);
  join('Andador_montecito', 'Descanso_superior_escalera_montecito', 39, -151);
  join('Andador_montecito', 'Andador_andador_lateral', 47.6, -40);
  join('Andador_banqueta_frente_sede', 'Union_banqueta_andador_lateral', 17.85, -46.05);
  join('Union_banqueta_andador_lateral', 'Andador_andador_lateral', 44.15, -44.9);
  join('Andador_andador_lateral', 'Union_andador_lateral_plaza_trasera', 37.65, 45.55);
  join('Union_andador_lateral_plaza_trasera', 'Andador_sur', 35.8, 47.1);
  join('Andador_sur', 'Pavimento_plaza_trasera', 18, 45.5);
  // La explanada de autos es un paño continuo entre la vialidad y el camino
  // rojo, no un destino nuevo. La elevación visual de cada auto sigue su paño.
  join('Camino_vehicular_aproximado', 'Junta_de_calzada_y_patio_norte', -37.75, -160.2);
  join('Patio_norte_concreto', 'Union_interior_porteria_camino_en_medio', -21, -153.3);
  join('Patio_norte_concreto', 'Pano_norte_este', 1, -155.6);
  const autosNorte = objects.get('Auto_decorativo').map(({matrix}) => new Vector3().setFromMatrixPosition(matrix))
    .filter(p => Math.abs(p.z + 155.6) < .25);
  assert.ok(autosNorte.length >= 6, 'Falta la fila decorativa existente');
  for (const {x, y, z} of autosNorte)
    assert.ok(Math.abs(y - Math.max(top('Patio_norte_concreto', x, z), top('Pano_norte_este', x, z))) < .007);
  join('Camino_vehicular_aproximado', 'Cuneta_a_ras_del_retorno', -4, -51.52);
  join('Andador_banqueta_frente_sede', 'Atrio_exterior_Torre_III', -4, -48);
  join('Atrio_exterior_Torre_III', 'Faldon_al_pie_de_la_canceleria', -4, -41.8);
  join('Atrio_exterior_Torre_III', 'Union_banqueta_andador_lateral', 43.42, -45.08);
  join('Camino_vehicular_aproximado', 'Hombro_mineral_del_retorno', 22.02, -65.2, .06);
  join('Hombro_mineral_del_retorno', 'Pie_ajardinado_entre_retorno_y_montecito', 22.65735, -65.2);
  const pie = top('Pie_ajardinado_entre_retorno_y_montecito', 29, -65.2);
  assert.ok(pie > .45 && pie < 1, `Pie del montecito fuera de la rasante visual: ${pie}`);
  assert.equal(top('Guarnicion_continua_del_fronte', -4, -56.3), -Infinity,
    'La guarnición no cruza el carril');
  // Al foro se baja un escalón modelado; no debe aparecer una grieta entre los pisos.
  const plaza = top('Pavimento_plaza_trasera', -20, 41.5);
  const foro = top('Foro_piso', -20, 41.5);
  assert.ok(Math.abs(plaza - foro - .12) < .01, `Borde plaza/Ágora: alturas ${plaza} / ${foro}`);

  alpha(`plano_2d${suffix}.png`);
}
console.log('Cuajimalpa: perímetro, empalmes y contrato 2D/3D comprobados con y sin marca.');
