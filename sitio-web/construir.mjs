// Arma la copia de GitHub Pages de los cinco visores web de la UAM.
//
//   node sitio-web/construir.mjs [carpeta de salida]
//
// Sin argumento escribe en sitio-web/_salida/mapas. La carpeta de salida se vacía antes de escribir.
// Parte del Visor_UAM_autonomo.html de cada unidad (el mismo que se abre en local) y sólo cambia
// lo que distingue a la copia publicada: el aviso «copyright @gabrielhuav» queda fijo y sin casilla.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, '..');

export const UNIDADES = [
  { slug: 'azcapotzalco', carpeta: 'campus', datos: ['georreferencia.json', 'rutas.json'] },
  { slug: 'cuajimalpa', carpeta: 'campus-cuajimalpa', datos: ['georreferencia.json'] },
  { slug: 'iztapalapa', carpeta: 'campus-iztapalapa', datos: ['georreferencia.json'] },
  { slug: 'lerma', carpeta: 'campus-lerma', datos: ['georreferencia.json'] },
  { slug: 'xochimilco', carpeta: 'campus-xochimilco', datos: ['georreferencia.json'] },
];

const CASILLA = /<label class="toggle"><input id="copyrightToggle"[^>]*>[^<]*<\/label>/g;
const VOLVER = '<a href="../" style="display:inline-block;margin-bottom:14px;font-size:12px">← Unidades de la UAM</a>';

function unaVez(html, patron, reemplazo, que) {
  const veces = typeof patron === 'string' ? html.split(patron).length - 1 : (html.match(patron) || []).length;
  if (veces !== 1) throw Error(`Se esperaba una sola coincidencia de ${que} y hay ${veces}.`);
  return html.replace(patron, () => reemplazo);
}

// El sitio sale igual desde Windows (CRLF al clonar) que desde el CI (LF).
const lf = texto => texto.replace(/\r\n/g, '\n');
const copiarTexto = async (origen, destino) => fs.writeFile(destino, lf(await fs.readFile(origen, 'utf8')));

// Convierte el visor autónomo de una unidad en su página publicada.
export function publicarVisor(html) {
  html = unaVez(lf(html), '<html lang="es">', '<html lang="es" data-copyright="fijo">', 'la etiqueta <html>');
  html = unaVez(html, CASILLA, '', 'la casilla del copyright');
  html = unaVez(html, '<aside>', '<aside>' + VOLVER, 'el panel lateral');
  if (!html.includes('<div id="watermark">copyright @gabrielhuav</div>')) throw Error('Falta el aviso de copyright.');
  if (!html.includes('function copyrightLocked()')) throw Error('El visor no trae el bloqueo del aviso: reconstruye el visor autónomo.');
  return html;
}

export async function construir(salida) {
  await fs.rm(salida, { recursive: true, force: true });
  await fs.mkdir(salida, { recursive: true });
  await copiarTexto(path.join(aqui, 'portada.html'), path.join(salida, 'index.html'));
  for (const { slug, carpeta, datos } of UNIDADES) {
    const destino = path.join(salida, slug);
    await fs.mkdir(destino);
    const visor = await fs.readFile(path.join(raiz, carpeta, 'Visor_UAM_autonomo.html'), 'utf8');
    await fs.writeFile(path.join(destino, 'index.html'), publicarVisor(visor));
    for (const archivo of datos) await copiarTexto(path.join(raiz, carpeta, archivo), path.join(destino, archivo));
  }
  return salida;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const salida = path.resolve(process.argv[2] || path.join(aqui, '_salida', 'mapas'));
  await construir(salida);
  console.log('Sitio de mapas escrito en ' + salida);
}
