// Captura los cortes de AZC tal como se abren en el visor autónomo.
// Requiere Playwright y un Chromium instalado. Acepta UAM_PLAYWRIGHT_MODULE para una instalación externa.
import { mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [fichero, salida] = process.argv.slice(2);
if (!fichero || !salida) throw new Error('Uso: node capturar-cortes-auditoria.mjs <visor.html> <salida>');
const modulo = process.env.UAM_PLAYWRIGHT_MODULE;
const { chromium } = await import(modulo ? pathToFileURL(resolve(modulo)).href : 'playwright');
const cortes = [
  'incalli', 'escalerasC', 'libreria', 'galeriaDelTiempo', 'docenciaD', 'microelectronicaF',
  'redes', 'puenteG', 'biblioteca', 'cafeteria', 'cyad', 'atrioW', 'gimnasioR',
];
await mkdir(salida, { recursive: true });
const angle = process.env.UAM_ANGLE ?? 'swiftshader';
const navegador = await chromium.launch({
  args: ['--enable-webgl', '--use-gl=angle', `--use-angle=${angle}`, '--enable-unsafe-swiftshader'],
});
try {
  const pagina = await navegador.newPage({ viewport: { width: 1040, height: 660 }, deviceScaleFactor: 1 });
  const errores = [];
  pagina.on('pageerror', error => errores.push(error));
  await pagina.route('https://api.open-meteo.com/**', ruta => ruta.abort());
  await pagina.goto(pathToFileURL(resolve(fichero)).href);
  await pagina.locator('#interior:not(:disabled)').waitFor({ timeout: 90_000 });
  for (const corte of cortes) {
    await pagina.selectOption('#interior', corte);
    await pagina.evaluate(() => new Promise(resolver => requestAnimationFrame(() => requestAnimationFrame(resolver))));
    await pagina.locator('#viewport canvas').first().screenshot({ path: join(salida, corte + '.png') });
  }
  if (errores.length) throw new AggregateError(errores, 'Errores del visor al abrir cortes');
} finally {
  await navegador.close();
}
