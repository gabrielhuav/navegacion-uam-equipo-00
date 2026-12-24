import { readFile, writeFile } from 'node:fs/promises';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';
import { Matrix4, Quaternion, Vector3 } from './vendor/three.module.js';

// Los módulos autónomos usan import maps. En Node se resuelve la misma versión de Three.js.
const importaciones = new Map([
  ['three', new URL('./vendor/three.module.js', import.meta.url).href],
  ['peatones-corredor', new URL('./peatones-corredor.js', import.meta.url).href],
  ['accesos-simulados-azc', new URL('./accesos-simulados-azc.js', import.meta.url).href],
]);
registerHooks({
  resolve(specifier, context, next) {
    return next(importaciones.get(specifier) ?? specifier, context);
  },
});
const { caminosMetrobusAzc, FRECUENCIA_METROBUS, DURACION_PASO_METROBUS, HORARIOS_METROBUS } =
  await import('./metrobus-azc.js');

const sedes = [
  ['campus', 'Azcapotzalco'],
  ['campus-cuajimalpa', 'Cuajimalpa'],
  ['campus-iztapalapa', 'Iztapalapa'],
  ['campus-lerma', 'Lerma'],
  ['campus-xochimilco', 'Xochimilco'],
];
const exteriores = /^(Difusor_de_farol_peatonal|Difusor_blanco_Plaza_Roja|F7_difusor_de_proyector|P1_globo_luminaria|P4_luminaria_globo|Difusor_luminaria_solar|Luminaria_estacionamiento|Lampara_luminaria|Lampara_hongo_sombrero|Luminaria_anillo_\d+|Luminaria)$/;
const redondear = valor => Math.round(valor * 10_000) / 10_000;
const raiz = fileURLToPath(new URL('../', import.meta.url));

for (const [carpeta, nombre] of sedes) {
  const glb = await readFile(`${raiz}${carpeta}/UAM_${nombre}.glb`);
  const gltf = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)));
  const lamparas = [];
  const estacionamiento = { vado: [], marcasMotos: [] };
  const inicioBinario = 28 + glb.readUInt32LE(12);

  function leerVertices(indicePosicion, indiceOrden, matriz) {
    const posicion = gltf.accessors[indicePosicion];
    const vista = gltf.bufferViews[posicion.bufferView];
    const inicio = inicioBinario + (vista.byteOffset ?? 0) + (posicion.byteOffset ?? 0);
    const paso = vista.byteStride ?? 12;
    const orden = indiceOrden == null ? null : gltf.accessors[indiceOrden];
    const formato = {5121: [1, 'readUInt8'], 5123: [2, 'readUInt16LE'], 5125: [4, 'readUInt32LE']};
    const punto = new Vector3();
    const valores = [];
    for (let i = 0; i < (orden?.count ?? posicion.count); i++) {
      let indice = i;
      if (orden) {
        const [bytes, lector] = formato[orden.componentType];
        const offset = gltf.bufferViews[orden.bufferView].byteOffset ?? 0;
        indice = glb[lector](inicioBinario + offset + (orden.byteOffset ?? 0) + i * bytes);
      }
      const pi = inicio + indice * paso;
      punto.set(glb.readFloatLE(pi), glb.readFloatLE(pi + 4), glb.readFloatLE(pi + 8)).applyMatrix4(matriz);
      valores.push(...punto.toArray().map(redondear));
    }
    return valores;
  }
  function visitar(indice, padre) {
    const nodo = gltf.nodes[indice];
    const local = nodo.matrix ? new Matrix4().fromArray(nodo.matrix) : new Matrix4().compose(
      new Vector3(...(nodo.translation ?? [0, 0, 0])),
      new Quaternion(...(nodo.rotation ?? [0, 0, 0, 1])),
      new Vector3(...(nodo.scale ?? [1, 1, 1])),
    );
    const mundo = new Matrix4().multiplyMatrices(padre, local);
    if (exteriores.test(nodo.name) && nodo.mesh != null) {
      const atributo = gltf.meshes[nodo.mesh].primitives[0].attributes.POSITION;
      const { min, max } = gltf.accessors[atributo];
      const punto = new Vector3(...min.map((valor, eje) => (valor + max[eje]) / 2)).applyMatrix4(mundo);
      lamparas.push(punto.toArray().map(redondear));
    }
    if (carpeta === 'campus' && nodo.mesh != null && /^(Cajon_moto|Vado_vehicular_V2)$/.test(nodo.name)) {
      for (const parte of gltf.meshes[nodo.mesh].primitives) {
        const vertices = leerVertices(parte.attributes.POSITION, parte.indices, mundo);
        if (nodo.name === 'Vado_vehicular_V2') estacionamiento.vado.push(...vertices);
        else {
          const ejes = [0, 2].map(eje => vertices.filter((_, indice) => indice % 3 === eje));
          const [x, z] = ejes.map(eje => [Math.min(...eje), Math.max(...eje)]);
          estacionamiento.marcasMotos.push([x[0], z[0], x[1], z[1]]);
        }
      }
    }
    for (const hijo of nodo.children ?? []) visitar(hijo, mundo);
  }
  for (const indice of gltf.scenes[gltf.scene ?? 0].nodes) visitar(indice, new Matrix4());
  if (lamparas.length === 0) throw Error(`${nombre}: no se encontraron luminarias exteriores`);

  const entorno = { lamparas };
  if (carpeta === 'campus') entorno.metrobus = {
    frecuencia: FRECUENCIA_METROBUS,
    duracion: DURACION_PASO_METROBUS,
    horarios: HORARIOS_METROBUS,
    caminos: caminosMetrobusAzc,
  };
  if (carpeta === 'campus') {
    if (!estacionamiento.vado.length || estacionamiento.marcasMotos.length < 80) throw Error('Falta el estacionamiento revisado');
    entorno.estacionamiento = estacionamiento;
  }
  await writeFile(`${raiz}${carpeta}/entorno-movil.json`, JSON.stringify(entorno) + '\n');
  console.log(`${nombre}: ${lamparas.length} posiciones de luminarias`);
}
