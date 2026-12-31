// Ejecuta el visor autónomo en Chrome sin publicar ni guardar cambios del editor.
// Uso: node capturar.mjs <carpeta temporal con playwright-core instalado>
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const raiz = fileURLToPath(new URL('../../../', import.meta.url));
const dir = resolve(process.argv[2]);
const {chromium} = createRequire(resolve(dir, 'package.json'))('playwright-core');
const navegador = await chromium.launch({channel: 'chrome', args: ['--enable-unsafe-swiftshader']});
const resultado = {};
try {
  for (const [id, unidad, x, z, altura] of [
    ['IZT', 'iztapalapa', 65, -129, 30],
    ['XOC', 'xochimilco', 34, 4, 27],
  ]) {
    resultado[id] = {};
    for (const fase of ['antes', 'despues']) {
      const abrir = archivo => {
        const ruta = 'campus-' + unidad + '/' + archivo;
        return fase === 'antes'
          ? execFileSync('git', ['show', '49b030d:' + ruta], {cwd: raiz, maxBuffer: 5e6})
          : readFileSync(resolve(raiz, ruta));
      };
      const visor = abrir('Visor_UAM_autonomo.html').toString();
      const pagina = await navegador.newPage({viewport: {width: 1152, height: 624}});
      const errores = [];
      pagina.on('pageerror', error => errores.push(error.message));
      await pagina.route('**/*', ruta => {
        const url = new URL(ruta.request().url());
        if (url.host === 'api.open-meteo.com') return ruta.fulfill({
          headers: {'access-control-allow-origin': '*'},
          json: {current: {rain: 0, showers: 0, weather_code: 0}},
        });
        if (url.host !== '127.0.0.1:19062' || ruta.request().method() !== 'GET') return ruta.abort();
        if (['/campus_editado.json', '/georreferencia.json'].includes(url.pathname))
          return ruta.fulfill({contentType: 'application/json', body: abrir(url.pathname.slice(1))});
        if (url.pathname !== '/') return ruta.abort();
        // Se abre una ventana de lectura al terminar de construir la escena.
        const body = visor.replace('startCampus();',
          'startCampus().then(()=>{window.prueba={scene,world,camera,controls,renderer,vista,REFERENCIA}});');
        return ruta.fulfill({contentType: 'text/html', body});
      });
      await pagina.goto('http://127.0.0.1:19062/');
      await pagina.waitForFunction(() => !!window.prueba, null, {timeout: 90000});
      const {autos, rayas, suelos} = await pagina.evaluate(({x, z, altura}) => {
        const {scene, camera, controls, vista, REFERENCIA} = window.prueba;
        controls.minDistance = 8;
        controls.target.set(x, 0, z);
        camera.position.set(x, altura, z + altura * .4);
        camera.lookAt(controls.target);
        controls.update();
        vista.render();
        scene.updateMatrixWorld(true);
        const autos = [], rayas = [];
        scene.traverseVisible(o => {
          if (o.name === 'Cajón') rayas.push(o.matrixWorld.toArray());
          if (o.name !== 'Autos_carroceria') return;
          const m = o.matrix.clone();
          for (let i = 0; i < o.count; i++) {
            o.getMatrixAt(i, m);
            autos.push(o.matrixWorld.clone().multiply(m).toArray());
          }
        });
        return {autos, rayas, suelos: REFERENCIA.SUELOS};
      }, {x, z, altura});
      assert.deepEqual(errores, []);
      if (fase === 'antes') resultado[id].suelos = suelos;
      else assert.deepEqual(suelos, resultado[id].suelos);
      resultado[id][fase] = {autos, rayas};
      await pagina.addStyleTag({content: '#labels,#status,#expand,#hud{display:none!important}'});
      await pagina.locator('#viewport').screenshot({path: resolve(dir, id + '-' + fase + '.jpg'), quality: 92});
      console.log(id, fase, autos.length, 'carrocerías,', rayas.length, 'rayas visibles');
      await pagina.close();
    }
  }
  writeFileSync(resolve(dir, 'mediciones.json'), JSON.stringify(resultado));
} finally {
  await navegador.close();
}
