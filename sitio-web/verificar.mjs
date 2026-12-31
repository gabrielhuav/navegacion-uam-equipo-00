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
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { UNIDADES, construir } from './construir.mjs';
import { paqueteCompleto } from '../carros/empaquetar.mjs';
import { ALTO_PIE, leerPlano } from './auditoria-png.mjs';
import { verificarRecorrido } from '../app-kmp/iosApp/visor3d/verificar-recorrido.mjs';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lf = texto => texto.replace(/\r\n/g, '\n');
const leer = async (...partes) => lf(await fs.readFile(path.join(...partes), 'utf8'));
const salida = await fs.mkdtemp(path.join(os.tmpdir(), 'mapas-uam-'));
const appIOS = path.join(raiz, 'app-kmp', 'iosApp');
const puedeEmpaquetar = process.platform !== 'win32';

// Contrasta Dijkstra con Floyd–Warshall para todos los pares seleccionables en el visor.
function verificarTrayectos(red, rutaMasCorta) {
  const indices = new Map(red.nodos.map((nodo, i) => [nodo.id, i]));
  const dist = red.nodos.map((_, i) => red.nodos.map((_, j) => i === j ? 0 : Infinity));
  for (const { de, a, metros } of red.aristas) {
    const i = indices.get(de), j = indices.get(a);
    dist[i][j] = dist[j][i] = Math.min(dist[i][j], metros);
  }
  for (let k = 0; k < dist.length; k++) {
    for (const fila of dist) {
      for (let j = 0; j < dist.length; j++) fila[j] = Math.min(fila[j], fila[k] + dist[k][j]);
    }
  }
  const origenes = red.destinos.filter(d => !d.edificio);
  assert.ok(origenes.some(d => d.id.startsWith('ACCESO_')), red.unidad + ' sin acceso');
  for (const origen of origenes) {
    for (const destino of red.destinos) {
      if (origen === destino) continue;
      const caso = `${red.unidad}: ${origen.id} → ${destino.id}`;
      const ruta = rutaMasCorta(red, origen.nodo, destino.nodo);
      const minima = dist[indices.get(origen.nodo)][indices.get(destino.nodo)];
      assert.ok(ruta && Math.abs(ruta.metros - minima) < 1e-8, caso);
      assert.equal(ruta.nodos[0].id, origen.nodo, caso);
      assert.equal(ruta.nodos.at(-1).id, destino.nodo, caso);
    }
  }
}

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
    const archivo = path.join(origen, 'planos-c7addca', sede.carpeta + '.png');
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
  // En esta copia temporal Node 20 debe interpretar Three.js y sus módulos como ES modules.
  await fs.writeFile(path.join(salida, 'package.json'), '{"type":"module"}', { flag: 'wx' });
  assert.deepEqual(UNIDADES.map(({ slug }) => slug),
    ['azcapotzalco', 'cuajimalpa', 'iztapalapa', 'lerma', 'xochimilco']);
  const { rutaMasCorta, puntoEnPlano } = await import(pathToFileURL(path.join(salida, 'ios', 'rutas.mjs')));
  // En Windows se comprueba Pages directamente con los canónicos. CI también ejecuta el empaquetado POSIX.
  if (puedeEmpaquetar) {
    execFileSync('/bin/sh', [path.join(appIOS, 'copiar-recursos.sh')], {
      env: { ...process.env, SRCROOT: appIOS, TARGET_BUILD_DIR: salida, UNLOCALIZED_RESOURCES_FOLDER_PATH: 'paquete-ios' },
    });
  }

  for (const { slug, carpeta, datos, recursos } of UNIDADES) {
    const app = await leer(raiz, carpeta, 'app.js');
    const fuente = await leer(raiz, carpeta, 'index.html');
    const pagina = await leer(salida, slug, 'index.html');
    paqueteCompleto(pagina, slug);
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
    // Los dos enlaces admitidos eligen una toma del guion por ID. Para
    // explorar se exige además que la toma ofrezca un paseo transitable.
    let sinEnlace = app;
    if (slug === 'azcapotzalco') {
      const enlace = [
        "const params=new URLSearchParams(location.search);",
        "const explorar=datos.paradas.find(p=>p.id===params.get('explorar')&&p.paseo);",
        "if(explorar&&panelPaseo.iniciar(explorar))return;",
        "const solicitada=params.get('parada');",
        "const indice=datos.paradas.findIndex(p=>p.id===solicitada);",
        "if(indice>=0){iniciarRecorrido();irAParada(indice);return;}",
        "const toma='detalle-'+params.get('sector');",
        "if(Object.hasOwn(encuadresDeMejoras,toma)&&encuadresDeMejoras[toma].rasante)view(toma);",
      ].join('\n  ');
      assert.ok(app.includes(enlace), 'El enlace debe comprobar el ID antes de abrir la toma');
      sinEnlace = app.replace(enlace, '');
      assert.doesNotMatch(sinEnlace, /\b(?:solicitada|params|explorar)\b/, 'Los enlaces no pueden cambiar otros ajustes');
    }
    assert.doesNotMatch(sinEnlace, /location\.(search|hash|href)|URLSearchParams|searchParams|localStorage|sessionStorage|document\.cookie/, donde + 'el visor lee la URL o el almacenamiento del navegador');

    // La página publicada lleva el app.js vigente (si falla, falta reconstruir el visor autónomo).
    const abre = '<script type="module">', cierra = '</script></body></html>';
    const incrustado = pagina.slice(pagina.lastIndexOf(abre) + abre.length, pagina.lastIndexOf(cierra));
    assert.ok(incrustado === app, donde + 'Visor_UAM_autonomo.html no corresponde a app.js');

    for (const archivo of datos) JSON.parse(await leer(salida, slug, archivo));
    const publicados = await fs.readdir(path.join(salida, slug));
    assert.deepEqual(publicados.sort(), ['index.html', ...datos].sort(), donde + 'archivos inesperados');
    assert.ok(publicados.every(nombre => !nombre.includes('sin_marca')), donde + 'no se publican variantes sin marca');

    const ios = path.join(salida, 'ios', slug);
    const paquete = path.join(salida, 'paquete-ios', 'campus', slug);
    assert.match(pagina, new RegExp(`href="../ios/${slug}/"`), donde + 'falta el enlace a la vista iOS');
    const vistaIOS = await leer(ios, 'index.html');
    assert.match(vistaIOS, new RegExp(`data-sede="${slug}"`));
    assert.match(vistaIOS, new RegExp(`href="../../${slug}/"`), donde + 'falta el enlace al visor completo');
    assert.ok(vistaIOS.includes('copyright @gabrielhuav'));
    const publicos = recursos.filter(r => r.publico).map(r => r.archivo);
    assert.deepEqual(publicos.sort(), ['entorno-movil.json', 'georreferencia.json', 'modelo.glb', 'plano_2d.png',
      ...(slug === 'azcapotzalco' ? ['recorrido-azc.json', 'interiores-azc.glb'] : []), 'rutas.json'].sort(),
      donde + 'recursos públicos incompletos');
    const red = JSON.parse(await leer(ios, 'rutas.json'));
    const geo = JSON.parse(await leer(ios, 'georreferencia.json'));
    assert.equal(red.unidad, slug);
    verificarTrayectos(red, rutaMasCorta);
    // Comprueba que la proyección de la ruta sobre el PNG coincide con la traza X/Z del GLB.
    const marco = JSON.parse(await leer(raiz, carpeta, 'campus_editado.json')).unit?.plan
      ?? { xMin: -390, zMin: -150, pxPorMetro: 2 };
    for (const nodo of red.nodos) {
      const [x, y] = puntoEnPlano(geo, nodo);
      assert.ok(Math.abs(x - (nodo.x - marco.xMin) * marco.pxPorMetro) < 1 &&
        Math.abs(y - (nodo.z - marco.zMin) * marco.pxPorMetro) < 1, donde + nodo.id + ' desalineado');
    }
    if (slug === 'iztapalapa') {
      const d = vistaIOS.match(/<path id="redExterior" d="([^"]+)"/)?.[1];
      assert.ok(d && vistaIOS.indexOf(d) > vistaIOS.indexOf('id="plano"') &&
        vistaIOS.indexOf(d) < vistaIOS.indexOf('id="trazo"'), 'Los andadores deben quedar bajo la ruta');
      const lineas = d.slice(1).split('M');
      const exterior = red.aristas.filter(a => a.tipo === 'exterior');
      assert.equal(lineas.length, exterior.length);
      const puntos = new Map(red.nodos.map(n => [n.id, puntoEnPlano(geo, n)]));
      for (const [i, tramo] of exterior.entries()) {
        const coords = lineas[i].split(/[L ]/).map(Number);
        const esperadas = [...puntos.get(tramo.de), ...puntos.get(tramo.a)];
        assert.equal(coords.length, 4);
        assert.ok(coords.every((v, j) => Math.abs(v - esperadas[j]) < .001), 'Andador desalineado ' + i);
      }
      const extremo = id => red.destinos.find(d => d.id === id).nodo;
      const ruta = rutaMasCorta(red, extremo('ACCESO_PEATONAL_CASETA_4'), extremo('M_CAF'));
      assert.deepEqual([ruta.metros.toFixed(2), ruta.minutos], ['181.22', 3]);
    } else {
      assert.ok(!vistaIOS.includes('id="redExterior"'));
    }
    if (slug === 'azcapotzalco') {
      const swift = await leer(appIOS, 'iosApp', 'Campus3DIOS.swift');
      const copiar = await leer(appIOS, 'visor3d', 'copiar-visor.sh');
      for (const nombre of ['recorrido-visor', 'paseo-visor']) {
        assert.ok(swift.includes(`"/visor3d/${nombre}.mjs": "text/javascript"`), nombre + ' no está permitido en WKWebView');
        assert.ok(copiar.includes(nombre), nombre + ' no se copia a iOS');
        assert.equal(await leer(salida, 'ios', 'visor', nombre + '.mjs'), await leer(raiz, 'campus', nombre + '.js'));
      }
      await verificarRecorrido(path.join(salida, 'ios', 'visor'), ios);
      if (puedeEmpaquetar) {
        await verificarRecorrido(path.join(salida, 'paquete-ios', 'visor3d'), paquete, 'modelo_sin_marca.glb');
      }
      const nodo = id => red.destinos.find(d => d.id === id).nodo;
      // El cruce bajo E evita rodear la plaza. Al ir a B se entra en la galería.
      for (const [destino, longitud, minutos] of [['T','621.02',9], ['J','549.86',8], ['L','594.36',9],
        ['PLAZA_ROJA','361.55',6], ['B','945.60',14], ['A','907.98',13]]) {
        const a = nodo('ACCESO_PUERTA_2'), b = nodo(destino);
        for (const ruta of [rutaMasCorta(red, a, b), rutaMasCorta(red, b, a)]) {
          assert.deepEqual([ruta.metros.toFixed(2), ruta.minutos], [longitud, minutos], destino);
          const ids = ruta.nodos.map(n=>n.id);
          if (ids[0] !== a) ids.reverse();
          assert.deepEqual(ids.slice(0,5), ['n125','n126','n127','n128','n129']);
          assert.deepEqual(ids.slice(5,10), ['n24','n28','n35','n36','n135']);
          // Sin el antiguo atajo de Puerta 2 por el estacionamiento de A.
          if (destino==='B') assert.deepEqual(ids.slice(-6), ['n136','n4','n134','n25','n5','n27']);
          if (destino==='A') assert.deepEqual(ids.slice(-5), ['n136','n4','n134','n25','n26']);
        }
      }
      // En San Pablo los dos portones conservan su lugar. El cruce hacia
      // Puerta 5 se toma después de las láminas, antes de la galería de B.
      for (const [origen,destino,metros,ids] of [
        ['ACCESO_P1','B','119.14',['n1','n2','n3','n4','n134','n25','n5','n27']],
        ['ACCESO_P2','B','163.51',['n7','n8','n136','n4','n134','n25','n5','n27']],
        ['ACCESO_P1','A','81.52',['n1','n2','n3','n4','n134','n25','n26']],
        ['ACCESO_P2','A','125.89',['n7','n8','n136','n4','n134','n25','n26']],
        ['ACCESO_P1','ACCESO_P2','139.85',['n1','n2','n3','n4','n136','n8','n7']],
      ]) {
        for (const [desde,hasta,camino] of [[origen,destino,ids],[destino,origen,[...ids].reverse()]]) {
          const ruta=rutaMasCorta(red,nodo(desde),nodo(hasta));
          assert.deepEqual(ruta.nodos.map(n=>n.id),camino);
          assert.equal(ruta.metros.toFixed(2),metros);
        }
      }
      assert.ok(rutaMasCorta(red, nodo('ACCESO_PUERTA_2'), nodo('I')).escaleras);
    } else {
      assert.equal(red.aproximada, true);
    }
    assert.deepEqual((await fs.readdir(ios)).sort(), ['index.html', ...publicos].sort());
    if (puedeEmpaquetar) {
      assert.deepEqual((await fs.readdir(paquete)).sort(), [...publicos, 'modelo_sin_marca.glb', 'plano_2d_sin_marca.png'].sort());
    }
    for (const { origen, archivo, publico } of recursos) {
      const fuenteCanonica = await fs.readFile(path.join(raiz, origen));
      const empaquetado = puedeEmpaquetar ? await fs.readFile(path.join(paquete, archivo)) : fuenteCanonica;
      assert.ok(empaquetado.equals(fuenteCanonica), donde + archivo + ' difiere de campus');
      if (publico) {
        const publicado = await fs.readFile(path.join(ios, archivo));
        assert.ok(publicado.equals(empaquetado), donde + archivo + ' difiere de iOS');
      }
    }
  }
  if (puedeEmpaquetar) {
    for (const archivo of ['visor.mjs', 'alumbrado.mjs', 'panel-recorrido.mjs', 'recorrido-visor.mjs', 'paseo-visor.mjs', 'metrobus.mjs', 'peatones-corredor.mjs', 'plumas-visor.mjs', 'vida-vista.mjs', 'vehiculos-estacionados-azc.mjs', 'accesos-simulados-azc.mjs', 'vendor/three.module.js', 'vendor/OrbitControls.js',
      'vendor/loaders/GLTFLoader.js', 'vendor/utils/BufferGeometryUtils.js']) {
      assert.equal(await leer(salida, 'ios', 'visor', archivo), await leer(salida, 'paquete-ios', 'visor3d', archivo),
        archivo + ' difiere del visor iOS');
    }
    await fs.rm(path.join(salida, 'paquete-ios'), { recursive: true, force: true });
  }

  // Los enlaces relativos de la portada existen dentro del sitio.
  const portada = await leer(salida, 'index.html');
  const enlaces = [...portada.matchAll(/href="([^"]+)"/g)].map(m => m[1]).filter(h => !/^(https?:|mailto:|\.\.\/)/.test(h));
  assert.deepEqual(enlaces.sort(), [...UNIDADES.flatMap(u => [u.slug + '/', 'ios/' + u.slug + '/']), 'auditoria/', 'rutas/'].sort(), 'La portada debe enlazar el mapa completo y la vista de rutas de las cinco unidades, y su auditoría');
  for (const enlace of enlaces) await fs.access(path.join(salida, enlace, 'index.html'));
  assert.ok(portada.includes('copyright @gabrielhuav'), 'La portada muestra el aviso');
  await verificarAuditoria();
  const atlas = JSON.parse(await leer(salida, 'rutas', 'datos.json'));
  assert.deepEqual(atlas.unidades.map(u => u.slug), UNIDADES.map(u => u.slug));
  assert.equal((await leer(salida, 'rutas', 'zonas.csv')).trim().split('\n').length, 501);
  assert.equal((await leer(salida, 'rutas', 'referencias.csv')).trim().split('\n').length, 501);
  await fs.access(path.join(salida, 'rutas', 'mapa.mjs'));
  for (const u of atlas.unidades) {
    const red = JSON.parse(await leer(salida, 'ios', u.slug, 'rutas.json'));
    assert.equal(u.sha256, createHash('sha256').update(JSON.stringify(red)).digest('hex'),
      'Vuelve a generar la auditoría de ' + u.nombre);
    assert.equal(u.referenciasVisuales.length, 100);
    assert.equal(u.zonas.length, 100);
    assert.ok(u.zonas.every(z => z.predio && z.limites.length === 4));
    assert.equal(new Set(u.zonas.map(z => z.id)).size, 100);
    assert.equal(u.zonas.flatMap(z => z.despues.destinos).length, red.destinos.length);
    assert.equal(u.trazosDespues.length, red.aristas.length);
  }

  console.log(`Sitio de mapas correcto: ${UNIDADES.length} unidades, aviso fijo, recursos de iOS y atlas de 500 zonas.`);
} finally {
  await fs.rm(salida, { recursive: true, force: true });
}
