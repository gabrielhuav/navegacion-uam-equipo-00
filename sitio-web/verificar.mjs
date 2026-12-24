// Comprueba la copia de GitHub Pages antes de publicarla.
//
//   node sitio-web/verificar.mjs
//
// Arma el sitio en una carpeta temporal y revisa que el aviso de copyright no se pueda apagar,
// que cada visor publicado corresponda a su app.js y que los enlaces de la portada existan.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { UNIDADES, construir } from './construir.mjs';
import { ALTO_PIE, leerPlano } from './auditoria-png.mjs';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lf = texto => texto.replace(/\r\n/g, '\n');
const leer = async (...partes) => lf(await fs.readFile(path.join(...partes), 'utf8'));
const salida = await fs.mkdtemp(path.join(os.tmpdir(), 'mapas-uam-'));

async function verificarAuditoria() {
  const origen = path.join(raiz, 'docs', 'auditoria-500-zonas');
  const destino = path.join(salida, 'auditoria');
  const atlas = await leer(destino, 'index.html');
  assert.match(atlas, /<footer id="copyright">copyright @gabrielhuav<\/footer>/);
  assert.doesNotMatch(atlas, /<input[^>]*id="copyrightToggle"|\/guardar\//);
  const { inventario, ...resumen } = JSON.parse(atlas.match(/<script id="datos" type="application\/json">(.*?)<\/script>/s)[1]);
  const original = JSON.parse(await leer(origen, 'resumen.json'));
  assert.equal(resumen.publicado, true);
  assert.deepEqual(resumen, JSON.parse(await leer(destino, 'resumen.json')));
  assert.equal(resumen.base, original.base);
  assert.equal(new Set(inventario.map(z => z.id)).size, 500);
  assert.deepEqual(await fs.readdir(destino), ['cortes', 'index.html', 'planos', 'resumen.json', 'zonas.csv']);
  assert.equal(await leer(destino, 'zonas.csv'), await leer(origen, 'zonas.csv'));

  const publicados = new Set();
  for (const [i, sede] of resumen.sedes.entries()) {
    const referencia = original.sedes[i];
    const archivo = path.join(raiz, sede.carpeta, 'plano_2d_sin_marca.png');
    const anterior = referencia.imagen_antes === referencia.imagen_despues
      ? archivo : path.join(origen, referencia.imagen_antes);
    assert.deepEqual(sede.archivos, referencia.archivos, sede.sede + ' conserva los hashes canónicos');
    assert.deepEqual(sede.plano_antes_controlado, referencia.plano_antes_controlado);
    assert.equal(sede.inventario_url,
      'https://github.com/gabrielhuav/navegacion-uam-equipo-00/blob/main/' + sede.carpeta + '/CONTRASTE_MAPS_100_ZONAS.md');
    assert.equal(inventario.filter(z => z.sede === sede.sede).length, 100);
    for (const [momento, rutaFuente] of [['antes', anterior], ['despues', archivo]]) {
      const ruta = sede[`imagen_${momento}`];
      assert.match(ruta, /^planos\/[a-z-]+\.png$/);
      publicados.add(path.basename(ruta));
      const png = await fs.readFile(path.join(destino, ruta));
      const antes = leerPlano(await fs.readFile(rutaFuente));
      const vista = leerPlano(png);
      assert.equal(createHash('sha256').update(png).digest('hex'), sede.planos_publicados[`sha256_${momento}`]);
      assert.deepEqual([vista.ancho, vista.alto], [antes.ancho, antes.alto + ALTO_PIE], ruta);
      assert.ok(vista.filas.subarray(0, antes.filas.length).equals(antes.filas), ruta + ' conserva todos los píxeles y la transparencia');
      assert.ok(vista.filas.subarray(antes.filas.length).includes(23), ruta + ' incluye la tinta del pie');
    }
  }
  assert.deepEqual((await fs.readdir(path.join(destino, 'planos'))).sort(), [...publicados].sort());
  assert.deepEqual(resumen.cortes, original.cortes);
  const cortes = new Set(Object.values(resumen.cortes).flatMap(c => [c.antes, c.despues]));
  for (const nombre of cortes) {
    const foto = await fs.readFile(path.join(destino, nombre));
    assert.ok(foto.equals(await fs.readFile(path.join(origen, nombre))), nombre + ' conserva la evidencia');
  }
  assert.deepEqual((await fs.readdir(path.join(destino, 'cortes'))).sort(), [...cortes].map(r => path.basename(r)).sort());
}

try {
  await construir(salida);

  for (const { slug, carpeta, datos } of UNIDADES) {
    const app = await leer(raiz, carpeta, 'app.js');
    const fuente = await leer(raiz, carpeta, 'index.html');
    const pagina = await leer(salida, slug, 'index.html');
    const donde = `${slug}: `;

    // En local se conserva la casilla; en la copia publicada no existe.
    assert.match(fuente, /<input id="copyrightToggle" type="checkbox" checked>/, donde + 'el visor local perdió su casilla');
    assert.doesNotMatch(pagina, /<input[^>]*id="copyrightToggle"/, donde + 'la copia publicada conserva la casilla');
    assert.match(pagina, /^<!doctype html><html lang="es" data-copyright="fijo">/, donde + 'falta la marca de copia publicada');
    assert.ok(pagina.includes('<div id="watermark">copyright @gabrielhuav</div>'), donde + 'falta el aviso de esquina');

    // El bloqueo vive en app.js: fijo por atributo o por servirse fuera del equipo local.
    assert.ok(app.includes("function copyrightLocked(){return document.documentElement.dataset.copyright==='fijo'||!(location.protocol==='file:'||['localhost','127.0.0.1','[::1]'].includes(location.hostname));}"), donde + 'falta copyrightLocked');
    assert.ok(app.includes('function copyrightEnabled(){return copyrightLocked()||data.showCopyright!==false;}'), donde + 'los datos guardados podrían apagar el aviso');
    assert.ok(app.includes("if(copyrightLocked())$('copyrightToggle')?.closest('label')?.remove();else $('copyrightToggle').onchange="), donde + 'la casilla no se retira al publicar');
    const lecturas = app.match(/data\.showCopyright(?!\s*=[^=])/g) || [];
    assert.equal(lecturas.length, 1, donde + 'showCopyright sólo debe leerse dentro de copyrightEnabled');
    // Ni la dirección de la página ni el almacenamiento del navegador participan en el visor.
    assert.doesNotMatch(app, /location\.(search|hash|href)|URLSearchParams|searchParams|localStorage|sessionStorage|document\.cookie/, donde + 'el visor lee la URL o el almacenamiento del navegador');

    // La página publicada lleva el app.js vigente (si falla, falta reconstruir el visor autónomo).
    const abre = '<script type="module">', cierra = '</script></body></html>';
    const incrustado = pagina.slice(pagina.lastIndexOf(abre) + abre.length, pagina.lastIndexOf(cierra));
    assert.equal(incrustado, app, donde + 'Visor_UAM_autonomo.html no corresponde a app.js');

    for (const archivo of datos) JSON.parse(await leer(salida, slug, archivo));
    const publicados = await fs.readdir(path.join(salida, slug));
    assert.deepEqual(publicados.sort(), ['index.html', ...datos].sort(), donde + 'archivos inesperados');
    assert.ok(publicados.every(nombre => !nombre.includes('sin_marca')), donde + 'no se publican variantes sin marca');

    const ios = path.join(salida, 'ios', slug);
    const osm = path.join(raiz, 'app-kmp', 'iosApp', 'planos-osm');
    assert.match(pagina, new RegExp(`href="../ios/${slug}/"`), donde + 'falta el enlace a la vista iOS');
    assert.match(await leer(ios, 'index.html'), new RegExp(`data-sede="${slug}"`));
    for (const [archivo, origen] of [
      ['modelo.glb', path.join(osm, 'modelos', slug)],
      ['plano_2d.png', path.join(osm, 'recursos', slug)],
      ['georreferencia.json', path.join(raiz, carpeta)],
      ['entorno-movil.json', path.join(raiz, carpeta)],
    ]) {
      const empaquetado = await fs.readFile(path.join(origen, archivo));
      const visibleIOS = await fs.readFile(path.join(ios, archivo));
      assert.ok(visibleIOS.equals(empaquetado), donde + archivo + ' difiere de iOS');
    }
  }

  // Los enlaces relativos de la portada existen dentro del sitio.
  const portada = await leer(salida, 'index.html');
  const enlaces = [...portada.matchAll(/href="([^"]+)"/g)].map(m => m[1]).filter(h => !/^(https?:|mailto:|\.\.\/)/.test(h));
  assert.deepEqual(enlaces.sort(), [...UNIDADES.map(u => u.slug + '/'), 'auditoria/'].sort(), 'La portada debe enlazar las cinco unidades y su auditoría');
  for (const enlace of enlaces) await fs.access(path.join(salida, enlace, 'index.html'));
  assert.ok(portada.includes('copyright @gabrielhuav'), 'La portada muestra el aviso');
  await verificarAuditoria();

  console.log(`Sitio de mapas correcto: ${UNIDADES.length} unidades, aviso fijo, recursos de iOS y atlas de 500 zonas.`);
} finally {
  await fs.rm(salida, { recursive: true, force: true });
}
