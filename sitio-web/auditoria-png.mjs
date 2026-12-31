// Añade un pie de atribución fuera de los píxeles medidos por el atlas.
import { crc32, deflateSync, inflateSync } from 'node:zlib';

const FIRMA = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const ATRIBUCION = 'COPYRIGHT @GABRIELHUAV';
export const ALTO_PIE = 30;

// Filas de cinco píxeles para la atribución, sin depender de fuentes del sistema.
const LETRAS = {
  C: [14, 17, 16, 16, 16, 17, 14],
  O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16],
  Y: [17, 17, 10, 4, 4, 4, 4],
  R: [30, 17, 17, 30, 20, 18, 17],
  I: [14, 4, 4, 4, 4, 4, 14],
  G: [14, 17, 16, 23, 17, 17, 15],
  H: [17, 17, 17, 31, 17, 17, 17],
  T: [31, 4, 4, 4, 4, 4, 4],
  '@': [14, 17, 23, 21, 23, 16, 14],
  A: [14, 17, 17, 31, 17, 17, 17],
  B: [30, 17, 17, 30, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31],
  L: [16, 16, 16, 16, 16, 16, 31],
  U: [17, 17, 17, 17, 17, 17, 14],
  V: [17, 17, 17, 17, 17, 10, 4],
};

function bloque(tipo, datos) {
  const resultado = Buffer.alloc(12 + datos.length);
  resultado.writeUInt32BE(datos.length);
  resultado.write(tipo, 4, 'ascii');
  datos.copy(resultado, 8);
  resultado.writeUInt32BE(crc32(resultado.subarray(4, -4)), resultado.length - 4);
  return resultado;
}

export function leerPlano(png) {
  if (!png.subarray(0, 8).equals(FIRMA)) throw Error('La evidencia debe ser un PNG.');
  const bloques = [];
  for (let inicio = 8; inicio < png.length;) {
    const fin = inicio + 12 + png.readUInt32BE(inicio);
    bloques.push({ tipo: png.toString('ascii', inicio + 4, inicio + 8), bytes: png.subarray(inicio, fin) });
    inicio = fin;
  }
  const cabecera = bloques[0].bytes.subarray(8, 21);
  const [ancho, alto] = [cabecera.readUInt32BE(0), cabecera.readUInt32BE(4)];
  if (bloques[0].tipo !== 'IHDR' || !cabecera.subarray(8).equals(Buffer.from([8, 6, 0, 0, 0]))) {
    throw Error('La evidencia debe conservar PNG RGBA de 8 bits sin entrelazado.');
  }
  const comprimido = bloques.filter(b => b.tipo === 'IDAT').map(b => b.bytes.subarray(8, -4));
  const filas = inflateSync(Buffer.concat(comprimido));
  if (filas.length !== alto * (ancho * 4 + 1)) throw Error('Las filas del PNG de evidencia están incompletas.');
  return { bloques, cabecera, ancho, alto, filas };
}

function pie(ancho) {
  const anchoFila = ancho * 4 + 1;
  const fondo = Buffer.alloc(ancho * 4);
  fondo.fill(Buffer.from([240, 245, 247, 255]));
  const filas = Buffer.alloc(ALTO_PIE * anchoFila);
  for (let y = 0; y < ALTO_PIE; y++) fondo.copy(filas, y * anchoFila + 1);
  const tinta = Buffer.from([23, 36, 54, 255]);
  const escala = 2;
  const inicio = Math.floor((ancho - ATRIBUCION.length * 6 * escala) / 2);
  for (const [i, letra] of Array.from(ATRIBUCION).entries()) {
    for (const [y, fila] of (LETRAS[letra] || []).entries()) {
      for (let x = 0; x < 5; x++) {
        if (!(fila & (16 >> x))) continue;
        for (let dy = 0; dy < escala; dy++) {
          for (let dx = 0; dx < escala; dx++) {
            const py = 8 + y * escala + dy;
            const px = inicio + (i * 6 + x) * escala + dx;
            tinta.copy(filas, py * anchoFila + 1 + px * 4);
          }
        }
      }
    }
  }
  return filas;
}

export function planoConAtribucion(png) {
  const { bloques, cabecera, ancho, alto, filas } = leerPlano(png);
  const cabeceraPublicada = Buffer.from(cabecera);
  cabeceraPublicada.writeUInt32BE(alto + ALTO_PIE, 4);
  const pixeles = bloque('IDAT', deflateSync(Buffer.concat([filas, pie(ancho)])));
  const salida = [FIRMA, bloque('IHDR', cabeceraPublicada)];
  let escrito = false;
  for (const { tipo, bytes } of bloques.slice(1)) {
    if (tipo !== 'IDAT') salida.push(bytes);
    else if (!escrito) {
      salida.push(pixeles);
      escrito = true;
    }
  }
  return Buffer.concat(salida);
}
