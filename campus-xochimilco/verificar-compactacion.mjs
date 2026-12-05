import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {compactarGLB} from './compactar-glb.js';

function leer(raw) {
  assert.equal(raw.toString('ascii', 0, 4), 'glTF');
  assert.equal(raw.readUInt32LE(4), 2);
  assert.equal(raw.readUInt32LE(8), raw.length);
  const finJSON = 20 + raw.readUInt32LE(12);
  const json = JSON.parse(raw.subarray(20, finJSON));
  const bin = raw.subarray(finJSON + 8);
  assert.equal(raw.readUInt32LE(finJSON), bin.length);
  assert.equal(json.buffers[0].byteLength, bin.length);
  const vistas = json.bufferViews.map(({byteOffset = 0, byteLength}) => {
    assert.equal(byteOffset % 4, 0);
    assert(byteOffset + byteLength <= bin.length);
    return bin.subarray(byteOffset, byteOffset + byteLength);
  });
  return {json, vistas};
}

// Reconstruye el formato que emite Three.js: una copia independiente por vista.
function expandir(raw) {
  const {json, vistas} = leer(raw);
  let longitud = 0;
  for (const vista of json.bufferViews) {
    vista.byteOffset = longitud;
    longitud += Math.ceil(vista.byteLength / 4) * 4;
  }
  json.buffers[0].byteLength = longitud;
  const texto = Buffer.from(JSON.stringify(json));
  const finJSON = 20 + Math.ceil(texto.length / 4) * 4;
  const salida = Buffer.alloc(finJSON + 8 + longitud);
  raw.copy(salida, 0, 0, 20);
  salida.writeUInt32LE(salida.length, 8);
  salida.writeUInt32LE(finJSON - 20, 12);
  texto.copy(salida, 20);
  salida.fill(0x20, 20 + texto.length, finJSON);
  salida.writeUInt32LE(longitud, finJSON);
  salida.writeUInt32LE(0x004e4942, finJSON + 4);
  vistas.forEach((bytes, i) => bytes.copy(salida, finJSON + 8 + json.bufferViews[i].byteOffset));
  return salida.buffer;
}

for (const nombre of ['UAM_Xochimilco.glb', 'UAM_Xochimilco_sin_marca.glb']) {
  const publicado = await readFile(new URL(nombre, import.meta.url));
  const expandido = expandir(publicado);
  const compacto = Buffer.from(compactarGLB(expandido));
  assert(compacto.length < expandido.byteLength);
  assert.deepEqual(leer(compacto).vistas, leer(Buffer.from(expandido)).vistas);
  assert.deepEqual(compacto, publicado);
  console.log(`${nombre}: ${compacto.length} bytes. Atributos, índices, imágenes y escena verificados.`);
}
