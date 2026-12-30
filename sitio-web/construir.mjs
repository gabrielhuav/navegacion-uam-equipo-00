// Arma la copia de GitHub Pages de los cinco visores web de la UAM.
//
//   node sitio-web/construir.mjs [carpeta de salida]
//
// Sin argumento escribe en sitio-web/_salida/mapas. La carpeta de salida se vacía antes de escribir.
// El catálogo abre los activos y el renderizador compartidos con iOS. Cada visor completo se
// publica también, con el aviso «copyright @gabrielhuav» fijo.
import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { puntoEnPlano } from './rutas.mjs';
import { planoConAtribucion } from './auditoria-png.mjs';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, '..');

const unidades = new Map();
const manifiesto = await fs.readFile(path.join(raiz, 'app-kmp/iosApp/recursos-campus.tsv'), 'utf8');
for (const linea of manifiesto.split(/\r?\n/)) {
  if (!linea || linea.startsWith('#')) continue;
  const campos = linea.split('\t');
  const [slug, origen, archivo, ambito] = campos;
  if (campos.length !== 4 || !/^[a-z]+$/.test(slug) ||
      !/^campus(?:-[a-z]+)?\/[\w.-]+$/.test(origen) ||
      !/^[\w.-]+\.(?:glb|png|json)$/.test(archivo) ||
      !['ios', 'ambos'].includes(ambito) ||
      (ambito === 'ambos' && [origen, archivo].some(nombre => nombre.includes('_sin_marca')))) {
    throw Error(`Fila inválida del manifiesto de campus: ${linea}`);
  }
  const carpeta = path.dirname(origen);
  if (!unidades.has(slug)) unidades.set(slug, { slug, carpeta, recursos: [], datos: [] });
  const unidad = unidades.get(slug);
  if (carpeta !== unidad.carpeta || unidad.recursos.some(r => r.archivo === archivo)) {
    throw Error(`Origen o destino duplicado en el manifiesto de ${slug}: ${linea}`);
  }
  unidad.recursos.push({ origen, archivo, publico: ambito === 'ambos' });
  if (['georreferencia.json', 'rutas.json'].includes(archivo)) unidad.datos.push(archivo);
}
export const UNIDADES = [...unidades.values()];

const CASILLA = /<label class="toggle"><input id="copyrightToggle"[^>]*>[^<]*<\/label>/g;
const NOMBRES = { azcapotzalco: "Azcapotzalco", cuajimalpa: "Cuajimalpa", iztapalapa: "Iztapalapa", lerma: "Lerma", xochimilco: "Xochimilco" };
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
export function publicarVisor(html, slug) {
  html = unaVez(lf(html), '<html lang="es">', '<html lang="es" data-copyright="fijo">', 'la etiqueta <html>');
  html = unaVez(html, CASILLA, '', 'la casilla del copyright');
  const vistaApp = slug ? ` <a href="../ios/${slug}/" style="font-size:12px">Vista 2D y 3D de Salones UAM</a>` : '';
  html = unaVez(html, '<aside>', '<aside>' + VOLVER + vistaApp, 'el panel lateral');
  if (!html.includes('<div id="watermark">copyright @gabrielhuav</div>')) throw Error('Falta el aviso de copyright.');
  if (!html.includes('function copyrightLocked()')) throw Error('El visor no trae el bloqueo del aviso: reconstruye el visor autónomo.');
  return html;
}

// La red se dibuja en el mismo grupo girado que el PNG y la ruta. Se genera
// al publicar para que el plano muestre los ramales incluso antes de abrir Ruta.
async function andadoresIztapalapa(carpeta) {
  const leer = async archivo => JSON.parse(await fs.readFile(path.join(raiz, carpeta, archivo), 'utf8'));
  const [red, geo] = await Promise.all([leer('rutas.json'), leer('georreferencia.json')]);
  const puntos = new Map(red.nodos.map(n => [n.id, puntoEnPlano(geo, n).map(v => v.toFixed(3)).join(' ')]));
  const d = red.aristas.filter(a => a.tipo === 'exterior')
    .map(a => `M${puntos.get(a.de)}L${puntos.get(a.a)}`).join('');
  return `<style>body.oscuro #andadores {stroke:#424756} body.oscuro #piso {stroke:#747583}</style>
<g fill="none" stroke-linecap="round" pointer-events="none">
  <defs><path id="redExterior" d="${d}"/></defs>
  <use id="andadores" href="#redExterior" stroke="#978f80" stroke-width="10" opacity=".82"/>
  <use id="piso" href="#redExterior" stroke="#e7dfcc" stroke-width="8" opacity=".93"/>
</g>`;
}

async function copiarVisorIOS(salida) {
  const fuente = path.join(raiz, 'app-kmp', 'iosApp', 'visor3d');
  const visor = path.join(salida, 'visor');
  const vendor = path.join(raiz, 'campus', 'vendor');
  const copiarModulo = async (entrada, destino, three) => {
    const codigo = lf(await fs.readFile(entrada, 'utf8'))
      .replaceAll("from 'three';", `from '${three}';`)
      .replaceAll("from 'peatones-corredor';", "from './peatones-corredor.mjs';")
      .replaceAll("from 'accesos-simulados-azc';", "from './accesos-simulados-azc.mjs';");
    await fs.writeFile(destino, codigo);
  };
  await fs.mkdir(path.join(visor, 'vendor', 'loaders'), { recursive: true });
  await fs.mkdir(path.join(visor, 'vendor', 'utils'), { recursive: true });
  for (const nombre of ['visor.mjs', 'alumbrado.mjs', 'panel-recorrido.mjs']) {
    await copiarTexto(path.join(fuente, nombre), path.join(visor, nombre));
  }
  await copiarModulo(path.join(raiz, 'campus', 'metrobus-azc.js'), path.join(visor, 'metrobus.mjs'), './vendor/three.module.js');
  for (const modulo of ['peatones-corredor', 'plumas-visor', 'vida-vista', 'vehiculos-estacionados-azc', 'accesos-simulados-azc', 'recorrido-visor', 'paseo-visor']) {
    await copiarModulo(path.join(raiz, 'campus', modulo + '.js'),
      path.join(visor, modulo + '.mjs'), './vendor/three.module.js');
  }
  await copiarModulo(path.join(raiz, 'campus', 'lluvia-visor.js'), path.join(visor, 'clima.mjs'), './vendor/three.module.js');
  for (const nombre of ['three.module.js', 'LICENSE_three.txt']) {
    await copiarTexto(path.join(vendor, nombre), path.join(visor, 'vendor', nombre));
  }
  await copiarModulo(path.join(vendor, 'OrbitControls.js'), path.join(visor, 'vendor', 'OrbitControls.js'), './three.module.js');
  for (const nombre of ['loaders/GLTFLoader.js', 'utils/BufferGeometryUtils.js']) {
    await copiarModulo(path.join(fuente, 'vendor', nombre), path.join(visor, 'vendor', nombre), '../three.module.js');
  }
  for (const nombre of ['vista-ios.mjs', 'rutas.mjs']) {
    await copiarTexto(path.join(aqui, nombre), path.join(salida, nombre));
  }
}

const INVENTARIOS = 'https://github.com/gabrielhuav/navegacion-uam-equipo-00/blob/main';
const DATOS_ATLAS = /<script id="datos" type="application\/json">(.*?)<\/script>/s;
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

async function copiarAuditoria(destino) {
  const fuente = path.join(raiz, 'docs', 'auditoria-500-zonas');
  const html = lf(await fs.readFile(path.join(fuente, 'index.html'), 'utf8'));
  const datosOriginales = html.match(DATOS_ATLAS)?.[1];
  if (!datosOriginales) throw Error('El atlas no tiene datos. Reconstruye la auditoría.');
  const { inventario, ...resumen } = JSON.parse(datosOriginales);
  resumen.publicado = true;
  await fs.mkdir(path.join(destino, 'planos'), { recursive: true });
  await fs.mkdir(path.join(destino, 'cortes'), { recursive: true });
  await copiarTexto(path.join(fuente, 'zonas.csv'), path.join(destino, 'zonas.csv'));
  for (const archivo of new Set(Object.values(resumen.cortes).flatMap(c => [c.antes, c.despues]))) {
    await fs.copyFile(path.join(fuente, archivo), path.join(destino, archivo));
  }
  for (const unidad of UNIDADES) {
    const sede = resumen.sedes.find(s => s.carpeta === unidad.carpeta);
    const archivo = 'plano_2d_sin_marca.png';
    const hashes = sede.archivos[archivo];
    const pngAuditado = await fs.readFile(path.join(fuente, 'planos-c7addca', unidad.carpeta + '.png'));
    const compartenPlano = sede.imagen_antes === sede.imagen_despues;
    const pngBase = compartenPlano ? pngAuditado : await fs.readFile(path.join(fuente, sede.imagen_antes));
    if (sha256(pngAuditado) !== hashes.despues || sha256(pngBase) !== (sede.plano_antes_controlado?.sha256 || hashes.antes)) {
      throw Error(`Los PNG históricos de evidencia de ${sede.nombre} no coinciden con la auditoría.`);
    }
    const nombreBase = `planos/${unidad.slug}${compartenPlano ? '' : '-antes'}.png`;
    const nombreActual = compartenPlano ? nombreBase : `planos/${unidad.slug}-despues.png`;
    const base = planoConAtribucion(pngBase);
    const actual = compartenPlano ? base : planoConAtribucion(pngAuditado);
    await fs.writeFile(path.join(destino, nombreBase), base);
    if (!compartenPlano) await fs.writeFile(path.join(destino, nombreActual), actual);
    sede.imagen_antes = nombreBase;
    sede.imagen_despues = nombreActual;
    sede.inventario_url = `${INVENTARIOS}/${unidad.carpeta}/CONTRASTE_MAPS_100_ZONAS.md`;
    sede.planos_publicados = { sha256_antes: sha256(base), sha256_despues: sha256(actual) };
  }
  const datosPublicados = JSON.stringify({ ...resumen, inventario }).replaceAll('<', '\\u003c');
  const pagina = unaVez(html, datosOriginales, datosPublicados, 'los datos del atlas');
  await fs.writeFile(path.join(destino, 'index.html'), pagina);
  await fs.writeFile(path.join(destino, 'resumen.json'), JSON.stringify(resumen, null, 2) + '\n');
}

export async function construir(salida) {
  await fs.rm(salida, { recursive: true, force: true });
  await fs.mkdir(salida, { recursive: true });
  await copiarTexto(path.join(aqui, 'portada.html'), path.join(salida, 'index.html'));
  await copiarAuditoria(path.join(salida, 'auditoria'));
  const rutas = path.join(salida, 'rutas');
  await fs.mkdir(rutas);
  await copiarTexto(path.join(aqui, 'auditoria-rutas.html'), path.join(rutas, 'index.html'));
  await copiarTexto(path.join(aqui, 'auditoria-rutas.mjs'), path.join(rutas, 'mapa.mjs'));
  for (const archivo of ['datos.json', 'zonas.csv', 'referencias.csv']) {
    await copiarTexto(path.join(raiz, 'docs', 'auditoria-rutas', archivo), path.join(rutas, archivo));
  }
  const salidaIOS = path.join(salida, 'ios');
  const plantillaIOS = await fs.readFile(path.join(aqui, 'vista-ios.html'), 'utf8');
  await copiarVisorIOS(salidaIOS);
  for (const { slug, carpeta, datos, recursos } of UNIDADES) {
    const destino = path.join(salida, slug);
    await fs.mkdir(destino);
    const visor = await fs.readFile(path.join(raiz, carpeta, 'Visor_UAM_autonomo.html'), 'utf8');
    await fs.writeFile(path.join(destino, 'index.html'), publicarVisor(visor, slug));
    for (const archivo of datos) await copiarTexto(path.join(raiz, carpeta, archivo), path.join(destino, archivo));

    const destinoIOS = path.join(salidaIOS, slug);
    await fs.mkdir(destinoIOS);
    let pagina = plantillaIOS.replaceAll('__SLUG__', slug).replaceAll('__UNIDAD__', NOMBRES[slug]);
    if (slug === 'iztapalapa') {
      pagina = unaVez(pagina, '<g id="trazo"', await andadoresIztapalapa(carpeta) + '\n<g id="trazo"', 'la ruta 2D');
    }
    await fs.writeFile(path.join(destinoIOS, 'index.html'), pagina);
    for (const { origen, archivo, publico } of recursos) {
      if (publico) await fs.copyFile(path.join(raiz, origen), path.join(destinoIOS, archivo));
    }
  }
  return salida;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const salida = path.resolve(process.argv[2] || path.join(aqui, '_salida', 'mapas'));
  await construir(salida);
  console.log('Sitio de mapas escrito en ' + salida);
}
