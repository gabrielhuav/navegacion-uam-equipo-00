// Comprueba la simulación de tráfico de Azcapotzalco sin navegador: node campus/verificar-trafico-azc.mjs [segundos=90] [semillas=1,2,3,5] [nivel=medio]
// Los 615 cajones de validacion/fixtures/cajones-azc.json son [x, z, giro, ocupado], tal como los entrega vida-vista.js.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {registerHooks} from 'node:module';

const aqui = new URL('./', import.meta.url), mapa = JSON.parse(fs.readFileSync(new URL('index.html', aqui), 'utf8').match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({resolve: (n, c, sig) => mapa[n] ? {url: new URL(mapa[n], aqui).href, format: 'module', shortCircuit: true} : sig(n, c)});
const {crearSimulacion} = await import('./trafico-azc.js'), flota = await import('./flota-azc.js'), {fasesConMasAutos} = await import('./metrobus-azc.js');

// ── Flota ──
const tipos = flota.todosLosTipos(), nota = fs.readFileSync(new URL('../carros/AUTOS_DE_REFERENCIA.md', aqui), 'utf8');
assert.ok(tipos.length >= 1000, 'Deben estar los mil diseños del catálogo');
assert.ok(!tipos.some(t => t.startsWith('u0')), 'Los modelos genéricos se quitaron de todas las unidades');
for (const t of tipos) { assert.ok(flota.largoDe(t) > 1 && flota.anchoDe(t) > .4, 'Medidas de ' + t); assert.ok(nota.includes(t), 'Falta la nota del modelo real de ' + t); }
for (let i = 0; i < 20000; i++) { const u = (i + .5) / 20000; for (const t of [flota.autoDeCampus(u), flota.motoAlAzar(u), ...['central', 'avenida', 'calle'].map(v => flota.tipoDeVia(u, v))]) assert.ok(tipos.includes(t), 'Circula un modelo que no es del catálogo: ' + t); }

// ── Simulación ──
let serie = 20261230; const azar = () => (serie = (serie * 1664525 + 1013904223) >>> 0) / 4294967296;
const lugares = JSON.parse(fs.readFileSync(new URL('validacion/fixtures/cajones-azc.json', aqui))).map(([x, z, giro, o]) => ({x, z, giro, ocupado: !!o, a: [azar(), azar(), azar(), azar()]}));
const rutas = JSON.parse(fs.readFileSync(new URL('rutas.json', aqui))), segundos = +process.argv[2] || 90, semillas = (process.argv[3] || '1,2,3,5,7,8,9,11').split(',').map(Number);
// Cuántos se estacionan en 90 s cambia con los autos que toquen: se pide en el promedio de ocho semillas (con cuatro, el promedio brincaba de 2.5 a 5 sólo por el azar) y al menos uno en cada una. Los roces y atorones deben ser cero en todas.
const suma = [0, 0, 0];
for (const semilla of semillas) {
  const s = crearSimulacion({lugares, rutas, ...flota, semilla}), previo = new Map(), quieto = new Map(), roces = new Set(); s.ajustar({nivel: process.argv[4] || 'medio', nivelPeatones: 'medio'});
  let estacionan = 0, salen = 0, bajan = 0, maximo = 0, gente = 0, atorados = 0; const conocidos = new Set();
  for (let k = 0; k < segundos * 30; k++) {
    s.avanzar(1 / 30, {fases: fasesConMasAutos(k / 30)});
    for (const g of s.gente) if (!conocidos.has(g.n)) { conocidos.add(g.n); if (g.llego) bajan++; }
    for (const v of s.vehiculos) { const a = previo.get(v.n); if (a === 'entra' && v.estado === 'quieto') estacionan++; if (v.estado === 'sale' && a !== 'sale') salen++; previo.set(v.n, v.estado); if (v.estado !== 'quieto') { const q = v.v < .05 ? (quieto.get(v.n) || 0) + 1 / 30 : 0; quieto.set(v.n, q); if (q > 125 && q < 125.04) atorados++; } }
    maximo = Math.max(maximo, s.vehiculos.filter(v => v.estado !== 'quieto').length); gente = Math.max(gente, s.gente.length);
    if (k % 6) continue;
    const c = s.vehiculos.map(v => { const q = s.pose(v, {}); return {v, ...q, ux: Math.sin(q.giro), uz: Math.cos(q.giro), l: v.L / 2 - .12, w: (v.moto ? .35 : flota.anchoDe(v.tipo) / 2) - .1}; }).filter(q => q.escala > .9);
    for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) {
      const a = c[i], b = c[j]; if (a.v.estado === 'quieto' && b.v.estado === 'quieto') continue; const dx = b.x - a.x, dz = b.z - a.z; if (dx * dx + dz * dz > (a.l + b.l + 2) ** 2) continue;
      const separa = [[a.ux, a.uz], [-a.uz, a.ux], [b.ux, b.uz], [-b.uz, b.ux]].some(([x, z]) => Math.abs(dx * x + dz * z) > [a, b].reduce((r, q) => r + q.l * Math.abs(q.ux * x + q.uz * z) + q.w * Math.abs(-q.uz * x + q.ux * z), 0)); if (!separa) roces.add(a.v.n + '-' + b.v.n);
    }
  }
  console.log(`semilla ${semilla}: ${maximo} vehículos en movimiento, ${estacionan} se estacionaron, ${salen} salieron, ${bajan} personas bajaron, ${gente} a pie, ${roces.size} roces, ${atorados} atorados`);
  assert.ok(maximo >= 60 && gente >= 40, 'Poco movimiento'); assert.ok(estacionan && salen && bajan, 'No hay maniobras o nadie baja'); [estacionan, salen, bajan].forEach((n, i) => suma[i] += n / semillas.length); assert.equal(roces.size, 0, 'Vehículos encimados'); assert.equal(atorados, 0, 'Vehículos atorados');
}
assert.ok(suma[0] >= 3 && suma[1] >= 5 && suma[2] >= 4, 'Pocas maniobras en promedio: ' + suma);
console.log('Tráfico de Azcapotzalco verificado.');
