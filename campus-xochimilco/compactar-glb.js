// El exportador escribe en GLB un solo BIN con los índices, atributos e imagen.
// Las rejas y juntas repiten secuencias de índices y normales de distinta longitud.
const alinear = longitud => Math.ceil(longitud / 4) * 4;

function empiezaCon(bloque, prefijo) {
  for (let i = 0; i < prefijo.length; i++) {
    if (bloque[i] !== prefijo[i]) return false;
  }
  return true;
}

export function compactarGLB(archivo) {
  const cabecera = new DataView(archivo);
  const longitudJSON = cabecera.getUint32(12, true);
  const finJSON = 20 + longitudJSON;
  const escena = JSON.parse(new TextDecoder().decode(new Uint8Array(archivo, 20, longitudJSON)));
  if (escena.buffers?.length !== 1 || !escena.bufferViews?.length) return archivo;

  const binario = new Uint8Array(archivo, finJSON + 8);
  const vistas = escena.bufferViews;
  const grupos = new Map();
  const bloques = [];
  let longitudBIN = 0;
  // Conserva cada vista con su longitud, stride y referencias originales. Sólo
  // cambia la dirección de inicio cuando todos sus bytes coinciden con un prefijo.
  for (const vista of [...vistas].sort((a, b) => b.byteLength - a.byteLength)) {
    const inicio = vista.byteOffset ?? 0;
    const datos = binario.subarray(inicio, inicio + vista.byteLength);
    let candidatos;
    if (vista.target === 34962 || vista.target === 34963) {
      const clave = [vista.target, vista.byteStride ?? 0, ...datos.subarray(0, 8)].join(',');
      if (!grupos.has(clave)) grupos.set(clave, []);
      candidatos = grupos.get(clave);
    }
    let bloque = candidatos?.find(c => empiezaCon(c.datos, datos));
    if (!bloque) {
      bloque = {datos, inicio: longitudBIN};
      candidatos?.push(bloque);
      bloques.push(bloque);
      longitudBIN += alinear(datos.length);
    }
    vista.byteOffset = bloque.inicio;
  }
  if (longitudBIN >= binario.length) return archivo;

  escena.buffers[0].byteLength = longitudBIN;
  const json = new TextEncoder().encode(JSON.stringify(escena));
  const inicioBIN = 28 + alinear(json.length);
  const salida = new Uint8Array(inicioBIN + longitudBIN);
  const nuevaCabecera = new DataView(salida.buffer);
  salida.set(new Uint8Array(archivo, 0, 20));
  nuevaCabecera.setUint32(8, salida.length, true);
  nuevaCabecera.setUint32(12, inicioBIN - 28, true);
  salida.set(json, 20);
  salida.fill(0x20, 20 + json.length, inicioBIN - 8);
  nuevaCabecera.setUint32(inicioBIN - 8, longitudBIN, true);
  nuevaCabecera.setUint32(inicioBIN - 4, 0x004e4942, true); // BIN\0
  for (const bloque of bloques) salida.set(bloque.datos, inicioBIN + bloque.inicio);
  return salida.buffer;
}
