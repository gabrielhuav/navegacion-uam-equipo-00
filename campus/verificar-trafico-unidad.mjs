// Comprueba la simulación de tráfico de una unidad sin navegador: node campus/verificar-trafico-unidad.mjs <cuajimalpa|iztapalapa|lerma|xochimilco> [segundos=120] [semillas=1,5] [nivel=medio]
// Los cajones de validacion/fixtures/cajones-<unidad>.json son [x, z, giro, ocupado]; los escribe «capturar-nodo.mjs cotas».
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {registerHooks} from 'node:module';

const unidad = process.argv[2], aqui = new URL(`../campus-${unidad}/`, import.meta.url), mapa = JSON.parse(fs.readFileSync(new URL('index.html', aqui), 'utf8').match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({resolve: (n, c, sig) => mapa[n] ? {url: new URL(mapa[n], aqui).href, format: 'module', shortCircuit: true} : sig(n, c)});
const {crearSimulacion, maniobra, rutaEntre} = await import('./trafico-azc.js'), flota = await import('./flota-azc.js'), {CARRILES, VUELTAS, REGLAS} = await import('red-vial');
const lugares = JSON.parse(fs.readFileSync(new URL(`validacion/fixtures/cajones-${unidad}.json`, import.meta.url))).map(([x, z, giro, o], i) => ({x, z, giro, ocupado: !!o, a: [0, 1, 2, 3].map(k => (i * .61803 + k * .377) % 1)}));
const rutas = JSON.parse(fs.readFileSync(new URL('rutas.json', aqui))), segundos = +process.argv[3] || 120, semillas = (process.argv[4] || '1,5').split(',').map(Number), nivel = process.argv[5] || 'medio';

// ── Trazo ── todo cajón con maniobra tiene por dónde llegar y por dónde irse.
const conPaso = lugares.map(q => maniobra(q)).filter(Boolean), pasillos = new Set(conPaso.map(m => m.carril)); assert.ok(conPaso.length >= 8, 'Muy pocos cajones con maniobra: ' + conPaso.length);
for (const id of pasillos) { const s = Math.max(...conPaso.filter(m => m.carril === id).map(m => m.s)), s0 = Math.min(...conPaso.filter(m => m.carril === id).map(m => m.s)); assert.ok(REGLAS.LLEGAN(id).every(([de]) => rutaEntre(de, 0, id, s0)), 'Sin llegada a ' + id); assert.ok(REGLAS.SE_VAN(id).every(([a]) => rutaEntre(id, s, a, CARRILES[a].c.largo)), 'Sin salida de ' + id); }

// ── Simulación ──
let mal = 0;
for (const semilla of semillas) {
  const s = crearSimulacion({lugares, rutas, ...flota, semilla}), previo = new Map(), quieto = new Map(), roces = new Map(), conocidos = new Set(), atorados = new Set(); s.ajustar({nivel, nivelPeatones: 'medio'});
  let estacionan = 0, salen = 0, bajan = 0, maximo = 0, suma = 0, gente = 0;
  for (let k = 0; k < segundos * 30; k++) {
    s.avanzar(1 / 30);
    for (const g of s.gente) if (!conocidos.has(g.n)) { conocidos.add(g.n); if (g.llego) bajan++; }
    for (const v of s.vehiculos) { const a = previo.get(v.n); if (a === 'entra' && v.estado === 'quieto') estacionan++; if (v.estado === 'sale' && a !== 'sale') salen++; previo.set(v.n, v.estado); if (v.estado !== 'quieto') { const q = v.v < .05 ? (quieto.get(v.n) ?? 0) + 1 : 0; quieto.set(v.n, q); if (q > 90 * 30) atorados.add(v); } }
    const mueven = s.vehiculos.filter(v => v.estado !== 'quieto').length; maximo = Math.max(maximo, mueven); suma += mueven; gente = Math.max(gente, s.gente.length);
    if (k % 6) continue;
    const c = s.vehiculos.map(v => { const q = s.pose(v, {}); assert.ok(Number.isFinite(q.x + q.y + q.z + q.giro), 'Pose sin valor'); return {v, ...q, ux: Math.sin(q.giro), uz: Math.cos(q.giro), l: v.L / 2 - .12, w: (v.moto ? .35 : flota.anchoDe(v.tipo) / 2) - .1}; }).filter(q => q.escala > .9);
    for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) {
      const a = c[i], b = c[j]; if (a.v.estado === 'quieto' && b.v.estado === 'quieto') continue; const dx = b.x - a.x, dz = b.z - a.z; if (dx * dx + dz * dz > (a.l + b.l + 2) ** 2) continue;
      const separa = [[a.ux, a.uz], [-a.uz, a.ux], [b.ux, b.uz], [-b.uz, b.ux]].some(([x, z]) => Math.abs(dx * x + dz * z) > [a, b].reduce((r, q) => r + q.l * Math.abs(q.ux * x + q.uz * z) + q.w * Math.abs(-q.uz * x + q.ux * z), 0));
      const quien = ({v}) => `${v.estado} ${v.estado === 'rueda' ? v.ruta[v.i].id + ' s' + v.s.toFixed(0) : v.lugar.m.carril + ' s' + v.lugar.m.s.toFixed(0) + ' u' + v.u.toFixed(1)}`; if (!separa && !roces.has(a.v.n + '|' + b.v.n)) roces.set(a.v.n + '|' + b.v.n, `${(k / 30).toFixed(0)} s: ${quien(a)} con ${quien(b)}`);
    }
  }
  console.log(`${unidad} · ${nivel} · semilla ${semilla}: ${(suma / segundos / 30).toFixed(0)} en movimiento en promedio (máximo ${maximo}), ${estacionan} se estacionaron, ${salen} salieron, ${bajan} personas bajaron, ${gente} a pie, ${roces.size} roces, ${atorados.size} atorados`);
  for (const r of [...roces.values()].slice(0, 6)) console.log('   roce', r); for (const v of [...atorados].slice(0, 6)) console.log('   atorado', v.estado, v.ruta[v.i]?.id, '→', v.ruta[v.i + 1]?.id, 's' + v.s.toFixed(1), v.cediendo ?? '');
  if (roces.size || atorados.size || !estacionan || !salen || !bajan || gente < 10) mal++;
}
if (mal) { console.log('Revisa las corridas de arriba.'); process.exit(1); }
console.log(`Tráfico de ${unidad} verificado: ${conPaso.length} de ${lugares.length} cajones con maniobra.`);
