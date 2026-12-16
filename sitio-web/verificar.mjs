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
import { fileURLToPath } from 'node:url';
import { UNIDADES, construir } from './construir.mjs';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lf = texto => texto.replace(/\r\n/g, '\n');
const leer = async (...partes) => lf(await fs.readFile(path.join(...partes), 'utf8'));
const salida = await fs.mkdtemp(path.join(os.tmpdir(), 'mapas-uam-'));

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
  }

  // Los enlaces relativos de la portada existen dentro del sitio.
  const portada = await leer(salida, 'index.html');
  const enlaces = [...portada.matchAll(/href="([^"]+)"/g)].map(m => m[1]).filter(h => !/^(https?:|mailto:|\.\.\/)/.test(h));
  assert.deepEqual(enlaces.sort(), UNIDADES.map(u => u.slug + '/').sort(), 'La portada debe enlazar las cinco unidades');
  for (const enlace of enlaces) await fs.access(path.join(salida, enlace, 'index.html'));
  assert.ok(portada.includes('copyright @gabrielhuav'), 'La portada muestra el aviso');

  console.log(`Sitio de mapas correcto: ${UNIDADES.length} unidades, aviso de copyright fijo.`);
} finally {
  await fs.rm(salida, { recursive: true, force: true });
}
