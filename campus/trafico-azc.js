// trafico-azc.js · Simulación del tráfico y de la gente de UAM Azcapotzalco. Sin three: trafico-azc-visor.js la dibuja y verificar-trafico-azc.mjs la prueba.
// Es ilustrativa: no reproduce aforos, horarios ni tiempos reales de semáforo.
// Cada vehículo recorre carriles y vueltas de red-vial-azc.js; guarda distancia (modelo IDM), respeta semáforos, cede el paso y espera la pluma.
// Las visitas entran por Puerta 2, V2 o Puerta 7, toman un cajón libre, bajan pasajeros que caminan a un edificio y más tarde vuelven y se van.
import {curva, vuelta} from 'red-vial-base';
import {CARRILES, VUELTAS, VUELTA, ALTOS, PLUMAS, ANGOSTOS, SENDEROS, COTA, REGLAS} from 'red-vial';

export const NIVELES = {apagado: null, ...REGLAS.NIVELES};
export const PEATONES = REGLAS.PEATONES ?? {bajo: 34, medio: 64, alto: 110};
export const CUPO = {vehiculos: 210, peatones: 130};
/** Autos de los cajones que participan en la simulación; los demás quedan quietos en una sola malla. */
const {ROTAN, FILA, DESTINO, BAJADAS} = REGLAS, ANGOSTO = ANGOSTOS[0] ?? null, ENTRADA_ANGOSTA = ANGOSTO?.vuelta[0][0];

function azarDe(semilla) { let s = semilla >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
const tramoDe = id => CARRILES[id] ?? VUELTA[id];
const SALEN = {}, ENTRAN = {}; for (const g of VUELTAS) { (SALEN[g.de] ??= []).push(g); (ENTRAN[g.a] ??= []).push(g); }
/** Vueltas que atraviesan o desembocan en cada carril: [{g, desde, fin}]. */
const ESTORBAN = {}; for (const g of VUELTAS) { for (const c of g.cruza) (ESTORBAN[c.id] ??= []).push({g, desde: c.desde, fin: c.fin}); (ESTORBAN[g.a] ??= []).push({g, desde: g.s1, fin: Infinity, une: true}); }
for (const g of VUELTAS) { let s = g.s1; const A = CARRILES[g.a].c, q = [0, 0, 0, 0]; while (s > 0 && g.c.cerca(...A.en(s, 0, q))[1] < 2.15) s -= .5; g.une = Math.max(0, s); for (const e of ESTORBAN[g.a]) if (e.g === g && e.une) e.desde = g.une;
  // Metros que tarda en separarse del carril del que sale: hasta ahí se estorban quien da la vuelta y quien sigue.
  g.gemelas = []; const D = CARRILES[g.de].c; g.junto = 0; while (g.junto < g.c.largo && g.s0 + g.junto < D.largo && D.cerca(...g.c.en(g.junto, 0, q))[1] < 2.15) g.junto += .5; }

// Dos vueltas que salen del mismo lugar se estorban hasta que se separan: `hasta` son los metros de la otra que siguen encima de ésta.
for (const l of Object.values(SALEN)) for (const g of l) for (const h of l) if (g !== h && Math.abs(g.s0 - h.s0) < 8) {
  let s = 0; const q = [0, 0, 0, 0]; while (s < h.c.largo && (s + h.s0 < g.s0 || g.c.cerca(...h.c.en(s, 0, q))[1] < 2.15)) s += .5; if (s > .5) g.gemelas.push({id: h.id, hasta: s, dif: h.s0 - g.s0}); }

/** Ruta más corta entre un punto de un carril y otro: lista de tramos [{id, s0, s1}]. */
export function rutaEntre(de, s, a, sFin) {
  const costo = new Map(), previo = new Map(), pend = []; let mejor = null;
  if (de === a && sFin >= s) return [{id: de, s0: s, s1: sFin}];
  const probar = (g, c, p) => { if (c < (costo.get(g.id) ?? Infinity)) { costo.set(g.id, c); previo.set(g.id, p); pend.push([c, g]); } };
  for (const g of SALEN[de] || []) if (g.s0 >= s - .01) probar(g, (g.s0 - s) / CARRILES[de].v + g.c.largo / g.v, null);
  while (pend.length) {
    let k = 0; for (let i = 1; i < pend.length; i++) if (pend[i][0] < pend[k][0]) k = i;
    const [c, g] = pend.splice(k, 1)[0]; if (c > costo.get(g.id)) continue; if (mejor && c >= mejor[0]) break;
    if (g.a === a && sFin >= g.s1 - .01) { const f = c + (sFin - g.s1) / CARRILES[a].v; if (!mejor || f < mejor[0]) mejor = [f, g]; }
    for (const h of SALEN[g.a] || []) if (h.s0 >= g.s1 - .01) probar(h, c + (h.s0 - g.s1) / CARRILES[g.a].v + h.c.largo / h.v, g);
  }
  if (!mejor) return null;
  const l = []; for (let g = mejor[1]; g; g = previo.get(g.id)) l.unshift(g);
  const ruta = []; let desde = s, en = de; for (const g of l) { ruta.push({id: en, s0: desde, s1: g.s0}, {id: g.id, s0: 0, s1: g.c.largo}); en = g.a; desde = g.s1; }
  ruta.push({id: a, s0: desde, s1: sFin}); return ruta;
}

// ───── Cajones ─────
/** Maniobra para entrar de frente a cada cajón desde su pasillo. Devuelve null donde no hay ángulo o distancia para hacerlo. */
export function maniobra(q) {
  const dx = -Math.sin(q.giro), dz = -Math.cos(q.giro); let mejor = null;
  for (const k of Object.values(CARRILES)) {
    if (!k.lote) continue; const [s, d] = k.c.cerca(q.x, q.z); if (d < (REGLAS.D_MIN ?? 3.4) || d > 8.6 || s < 8 || s > k.c.largo - 2 || (mejor && d > mejor.d)) continue;
    const p = k.c.en(s), nx = (q.x - p[0]) / d, nz = (q.z - p[1]) / d; if (dx * nx + dz * nz < (REGLAS.ANGULO ?? .8) || dx * p[2] + dz * p[3] < -.12) continue;
    // Se empieza a girar antes cuanto más lejos queda el cajón y menos inclinado está.
    const sesgo = dx * p[2] + dz * p[3], s0 = s - Math.min(7.5, 4.6 + sesgo * 6 + Math.max(0, d - 5) * .5), a = k.c.en(s0); if (s0 < 1) continue;
    mejor = {d, carril: k.id, s: s0, c: curva(vuelta(a, [q.x, q.z, dx, dz], .45))};
  }
  return mejor;
}

// ───── Red a pie ─────
function redPeatonal(rutas) {
  const nodos = [], vecinos = [], mapa = new Map(), nodo = (x, z, y, tipo = '') => { nodos.push({x, z, y, tipo}); vecinos.push([]); return nodos.length - 1; };
  const unir = (a, b, calle = 0) => { const l = Math.hypot(nodos[a].x - nodos[b].x, nodos[a].z - nodos[b].z); if (l < .01) return; vecinos[a].push([b, l, calle]); vecinos[b].push([a, l, calle]); };
  for (const n of rutas?.nodos ?? []) if (n.nivel === 0 && Number.isFinite(n.x)) mapa.set(n.id, nodo(n.x, n.z, REGLAS.ALTO_PIE?.(n.id) ?? .33, n.tipo));
  for (const {de, a, tipo} of rutas?.aristas ?? []) if ((tipo === 'exterior' || tipo === 'pasillo') && mapa.has(de) && mapa.has(a)) unir(mapa.get(de), mapa.get(a), cortaCarril(nodos[mapa.get(de)], nodos[mapa.get(a)]) ? 2 : 0);
  const campus = nodos.length, base = campus; for (const n of SENDEROS.nodos) nodo(n.x, n.z, n.y ?? .31, 'patio');
  for (const [a, b, cruza] of SENDEROS.aristas) unir(base + a, base + b, cruza ? 2 : 1);
  for (const [k, red] of SENDEROS.enlazar) { if (typeof red === 'string') { if (mapa.has(red)) unir(base + k, mapa.get(red), 1); continue; }
    const [x, z, u, v] = red; if (!mapa.has(u) || !mapa.has(v)) continue; const n = nodo(x, z, .33); unir(base + k, n, 1); unir(n, mapa.get(u)); unir(n, mapa.get(v)); }
  if (SENDEROS.automatico) unirSenderos(nodos, vecinos, unir, nodo, base);
  // Los pasillos de planta baja unen los andadores de los dos lados de los edificios. Sólo se camina por la parte conectada con Puerta 5.
  const dentro = new Set(), cola = [mapa.get(REGLAS.RAIZ) ?? 0]; while (cola.length && nodos.length) { const k = cola.pop(); if (dentro.has(k)) continue; dentro.add(k); for (const [v] of vecinos[k]) cola.push(v); }
  const lista = f => nodos.map((n, i) => i).filter(i => dentro.has(i) && i < campus && f(nodos[i]));
  return {nodos, vecinos, mapa, base, dentro, entradas: lista(n => n.tipo === 'entrada'), puertas: lista(n => n.tipo === 'acceso'), paseo: lista(n => n.tipo !== 'acceso')};
}
/** Unidades: cada pasillo se une a los pasillos vecinos y al andador más cercano a pie, a no más de 60 m. */
function unirSenderos(nodos, vecinos, unir, nodo, base) {
  const tramos = []; for (let a = 0; a < base; a++) for (const [b] of vecinos[a]) if (b > a && b < base) tramos.push([a, b]);
  const lados = Object.values(SENDEROS.orilla).map(l => l.map(k => k + base)), cruce = (a, b) => cortaCarril(nodos[a], nodos[b]) ? 2 : 1;
  for (let i = 0; i < lados.length; i++) for (const k of [lados[i][0], lados[i].at(-1)]) for (let j = 0; j < lados.length; j++) { if (i === j) continue; const m = lados[j].reduce((r, q) => { const d = Math.hypot(nodos[q].x - nodos[k].x, nodos[q].z - nodos[k].z); return d < r[1] ? [q, d] : r; }, [null, 14]); if (m[0] !== null) unir(k, m[0], cruce(k, m[0])); }
  for (const l of lados) {
    let m = [60]; for (const k of l) for (const [a, b] of tramos) { const A = nodos[a], B = nodos[b], n = nodos[k], L = (B.x - A.x) ** 2 + (B.z - A.z) ** 2 || 1, t = Math.max(0, Math.min(1, ((n.x - A.x) * (B.x - A.x) + (n.z - A.z) * (B.z - A.z)) / L)), x = A.x + (B.x - A.x) * t, z = A.z + (B.z - A.z) * t, d = Math.hypot(x - n.x, z - n.z); if (d < m[0]) m = [d, k, a, b, x, z, A.y + (B.y - A.y) * t]; }
    if (m.length > 1) { const [, k, a, b, x, z, y] = m, n = nodo(x, z, y); unir(k, n, cruce(k, n)); unir(n, a); unir(n, b); }
  }
}
/** ¿Un andador pasa sobre un carril del campus? Allí el peatón mira antes de cruzar. */
function cortaCarril(a, b) { for (const k of Object.values(CARRILES)) if (k.patio) for (let i = 1; i < k.c.p.length; i++) { const [x1, z1] = k.c.p[i - 1], [x2, z2] = k.c.p[i], d = (b.x - a.x) * (z2 - z1) - (b.z - a.z) * (x2 - x1); if (!d) continue; const t = ((x1 - a.x) * (z2 - z1) - (z1 - a.z) * (x2 - x1)) / d, u = ((x1 - a.x) * (b.z - a.z) - (z1 - a.z) * (b.x - a.x)) / d; if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return true; } return false; }
/** Distancias desde un nodo y el nodo previo de cada uno (Dijkstra con montículo). */
function alcance(red, de) {
  const D = new Float64Array(red.nodos.length).fill(Infinity), previo = new Int32Array(red.nodos.length).fill(-1), h = [[0, de]]; D[de] = 0;
  const subir = i => { while (i) { const p = (i - 1) >> 1; if (h[p][0] <= h[i][0]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } };
  const bajar = () => { let i = 0; for (;;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < h.length && h[c][0] < h[m][0]) m = c; if (m === i) return; [h[m], h[i]] = [h[i], h[m]]; i = m; } };
  while (h.length) { const [d, u] = h[0], ult = h.pop(); if (h.length) { h[0] = ult; bajar(); } if (d > D[u]) continue; for (const [v, l, c] of red.vecinos[u]) { const e = d + l * (c === 1 ? 1.15 : 1); if (e < D[v]) { D[v] = e; previo[v] = u; h.push([e, v]); subir(h.length - 1); } } }
  return {D, previo};
}

/**
 * lugares: cajones de vida-vista.js [{x, z, giro, a, ocupado}]. rutas: rutas.json. tipoDeVia(u, via), autoDeCampus(u), motoAlAzar(u), esMoto(tipo) largoDe(tipo) y anchoDe(tipo): flota-azc.js.
 */
export function crearSimulacion({lugares = [], rutas = null, tipoDeVia = () => 'd001', autoDeCampus = () => 'd001', motoAlAzar = () => 'v09', esMoto = () => false, largoDe = () => 4.4, anchoDe = () => 1.8, semilla = 20261230} = {}) {
  const azar = azarDe(semilla), elegir = l => l[Math.floor(azar() * l.length)], ajustes = {nivel: 'medio', motos: true, maniobras: true, peatones: true, nivelPeatones: 'medio', puerta5: true, puerta6: true};
  const vehiculos = [], gente = [], ocupacion = {}, reservas = new Map(), plumas = PLUMAS.map(p => ({...p, abierta: 0, revisa: 0}));
  for (const id of [...Object.keys(CARRILES), ...VUELTAS.map(g => g.id)]) ocupacion[id] = [];
  let t = 0, numero = 0, fases = {eje: 2, sanPablo: 0, ferrocarriles: 2}, bus = false, vadoAPie = false, red = null; const pide = new Map();
  const fuentes = {...REGLAS.fuentes, visita: 2, baja: 12, salida: 4};

  // ── Cajones que rotan ── una parte de los ocupados sale y los libres se van llenando.
  const cajones = lugares.map((q, i) => { const m = maniobra(q); return {i, x: q.x, y: q.y, z: q.z, giro: q.giro, a: q.a, ocupado: q.ocupado, m, de: null}; }), utiles = cajones.filter(q => q.m);
  { const l = utiles.filter(q => q.ocupado); for (let k = 0; k < ROTAN && l.length; k++) { const q = l.splice(Math.floor(azar() * l.length), 1)[0]; q.rota = true; const v = crear(cabe(autoDeCampus)); v.lugar = q; q.de = v; v.estado = 'quieto'; v.u = q.m.c.largo; v.hasta = 0; v.ruta = [{id: q.m.carril, s0: q.m.s, s1: q.m.s}]; v.s = q.m.s; vehiculos.push(v); } }
  /** Los que nunca se mueven, para dibujarlos juntos. `frente`: entra de frente, con la trompa hacia el tope. */
  const quietos = cajones.filter(q => q.ocupado && !q.rota).map(q => ({x: q.x, y: q.y, z: q.z, giro: q.m && q.a[1] < .86 ? q.giro + Math.PI : q.giro, a: q.a}));

  /** Un diseño que entre a un cajón común sin rozar al vecino: hasta 5,1 m. */
  function cabe(elige) { for (let k = 0; k < 6; k++) { const tipo = elige(azar()); if (largoDe(tipo) <= 5.1) return tipo; } return 'd001'; }
  function crear(tipo) { const L = largoDe(tipo), moto = esMoto(tipo); return {n: ++numero, tipo, L, moto, tono: azar(), deseo: (.9 + azar() * .2) * (L > 8 ? .84 : 1), lado: moto ? (azar() - .5) * .9 : (azar() - .5) * (L > 6 ? .04 : .2), v: 0, i: 0, s: 0, ruta: null, estado: 'rueda', u: 0, edad: 0, faltan: 0, espera: 0, orilla: 0}; }
  function nacer(origen, tipo, ruta, extra = {}) {
    // Nadie aparece justo cuando otro cruza o se incorpora al principio de la calle.
    if (ESTORBAN[origen]?.some(({g, desde}) => desde < 35 && (reservas.has(g.id) || ocupacion[g.id].length))) return null;
    const L = largoDe(tipo); let cola = Infinity; for (const e of ocupacion[origen]) cola = Math.min(cola, e.s - e.v.L / 2);
    for (const v of vehiculos) if (v.estado === 'rueda' && v.i === 0 && v.ruta[0].id === origen) cola = Math.min(cola, v.s - v.L / 2);
    if (!ruta || vehiculos.length >= CUPO.vehiculos || ocupacion[origen].length >= FILA[origen] || cola < L + 5) return null;
    const v = Object.assign(crear(tipo), {ruta, s: L / 2, v: Math.min(CARRILES[origen].v * .8, cola < 30 ? 4 : 99)}, extra); ruta[0].s0 = 0; vehiculos.push(v); return v;
  }
  function borrar(v) { const k = vehiculos.indexOf(v); if (k >= 0) vehiculos.splice(k, 1); if (v.lugar?.de === v) v.lugar.de = null; soltar(v); for (const g of gente) if (g.auto === v) g.auto = null; }
  function soltar(v) { for (const [g, w] of reservas) if (w === v) reservas.delete(g); }
  const largoCarril = id => CARRILES[id].c.largo;
  const sortear = l => { let u = azar() * l.reduce((s, p) => s + p[1], 0); for (const p of l) if ((u -= p[1]) < 0) return p[0]; return l[0][0]; };

  function dePaso(origen) {
    const destino = sortear(DESTINO[origen]), via = REGLAS.via(origen, destino);
    return nacer(origen, ajustes.motos && azar() < .13 ? motoAlAzar(azar()) : tipoDeVia(azar(), via), rutaEntre(origen, 0, destino, largoCarril(destino)));
  }
  /** ¿Al entrar o salir de ese cajón se tocarían las esquinas con un vecino largo o ancho? Entonces la visita busca otro. */
  function roza(q, tipo) {
    const yo = {lugar: q, estado: 'entra', L: largoDe(tipo), tipo}, caja = (v, u) => { const p = pose({...v, estado: 'entra', u}, {}); return {x: p.x, z: p.z, ux: Math.sin(p.giro), uz: Math.cos(p.giro), l: v.L / 2 - .1, w: anchoDe(v.tipo) / 2 - .08}; };
    const toca = (a, b) => { const dx = b.x - a.x, dz = b.z - a.z; return ![[a.ux, a.uz], [-a.uz, a.ux], [b.ux, b.uz], [-b.uz, b.ux]].some(([x, z]) => Math.abs(dx * x + dz * z) > [a, b].reduce((r, k) => r + k.l * Math.abs(k.ux * x + k.uz * z) + k.w * Math.abs(-k.uz * x + k.ux * z), 0)); };
    const pasa = (v, w) => { const fijo = caja(w, w.lugar.m.c.largo); for (let u = 0; u <= v.lugar.m.c.largo; u += .4) if (toca(caja(v, u), fijo)) return true; return false; };
    return vehiculos.some(w => w.lugar?.m && w.lugar !== q && Math.hypot(w.lugar.x - q.x, w.lugar.z - q.z) < 9 && (pasa(yo, w) || pasa(w, yo)));
  }
  /** Una visita elige un cajón libre y la entrada por la que llega. */
  function visita() {
    const libres = utiles.filter(q => !q.de && (!q.ocupado || q.rota)); if (!libres.length) return null;
    const q = elegir(libres), origen = sortear(REGLAS.LLEGAN(q.m.carril));
    if (origen === ENTRADA_ANGOSTA && (vaSaliendo() || !libreAngosto(ANGOSTO.ida, null))) return null;
    const ruta = rutaEntre(origen, 0, q.m.carril, q.m.s), tipo = ruta && cabe(autoDeCampus); if (!ruta || roza(q, tipo)) return null;
    const v = nacer(origen, tipo, ruta, {lugar: q}); if (v) { q.de = v; if (origen === ENTRADA_ANGOSTA) ocupacion[origen].push({v, s: v.s}); } return v;
  }
  /** Un auto estacionado se va: antes llegan a pie quienes lo ocupan. */
  function retirar() {
    const l = vehiculos.filter(v => v.estado === 'quieto' && !v.sale && t > v.hasta && v.lugar.m); if (!l.length) return false;
    const v = elegir(l), q = v.lugar.m, destino = sortear(REGLAS.SE_VAN(q.carril));
    const ruta = rutaEntre(q.carril, q.s, destino, largoCarril(destino)); if (!ruta) return false; v.sale = ruta; v.faltan = 0; v.desde = t;
    if (ajustes.peatones && red) for (let k = azar() < .65 ? 1 : 2; k > 0; k--) if (gente.length < PEATONES[ajustes.nivelPeatones] && volverAlAuto(v, k)) v.faltan++; return true;
  }
  function bajada() {
    const opciones = BAJADAS.filter(b => b.puerta !== 5 || ajustes.puerta5); if (!opciones.length) return true; const b = elegir(opciones), tipo = azar() < .3 ? ['v02', 'v04', 'v01'][Math.floor(azar() * 3)] : ['taxi1', 'taxi2', 'taxi3', 'taxi4', 'taxi5'][Math.floor(azar() * 5)];
    const origen = sortear(b.desde ?? REGLAS.BAJAN_EN); return nacer(origen, tipo, rutaEntre(origen, 0, b.carril, largoCarril(b.carril)), {bajada: {...b, falta: 4 + azar() * 3}});
  }

  // ── Ocupación ── se rehace en cada paso: cada vehículo cuenta en su tramo y, mientras lo pisa, en el anterior y el siguiente.
  function ocupar() {
    for (const id in ocupacion) ocupacion[id].length = 0;
    for (const v of vehiculos) {
      if (v.estado === 'quieto') continue; const r = v.ruta[v.i];
      if (v.estado !== 'rueda') { if (v.estado === 'sale' || v.u < v.lugar.m.c.largo - 1.2) ocupacion[v.lugar.m.carril].push({v, s: v.lugar.m.s + (v.estado === 'sale' ? 0 : Math.min(v.u, 4.5) * .8)}); continue; }
      ocupacion[r.id].push({v, s: v.s}); const a = v.ruta[v.i - 1], b = v.ruta[v.i + 1], m = v.L / 2 + .6;
      if (a && v.s - r.s0 < m) ocupacion[a.id].push({v, s: a.s1 + v.s - r.s0, cola: true}); if (b && r.s1 - v.s < m) ocupacion[b.id].push({v, s: b.s0 - (r.s1 - v.s), punta: true});
    }
  }
  /** Alguien que sale por el tramo angosto y ya no alcanza a frenar antes de él. */
  const vaSaliendo = () => { const [id, tope] = ANGOSTO.ida[0]; return ocupacion[id].some(({v, s}) => v.estado === 'rueda' && v.ruta[v.i].id === id && v.ruta[v.i].s1 > tope && s + v.L / 2 + v.v * v.v / 4 + 3 > tope); };
  const libreAngosto = (tramos, yo) => !tramos.some(([id, a, b]) => ocupacion[id].some(e => e.v !== yo && e.s + e.v.L / 2 > a && e.s - e.v.L / 2 < b));
  /** ¿Seguirá por el carril al menos hasta `s`? */
  const llega = (v, id, s) => { for (let k = v.i; k < v.ruta.length; k++) if (v.ruta[k].id === id) return v.ruta[k].s1 >= s; return false; };

  /** ¿Puede `v` tomar la vuelta `g`? */
  function hayPaso(g, v) {
    // Alguien sale de reversa de un cajón junto a donde termina la vuelta.
    if (ocupacion[g.a].some(e => e.v.estado === 'sale' && Math.abs(e.s - g.s1) < 15)) return false;
    if (g.cruce) { if (!g.semaforo) g.semaforo = ALTOS.find(a => a.id === g.de && a.fase !== 'ferrocarriles').fase; if (fases[g.semaforo] !== 2) return false; if (g.semaforo !== 'eje' && bus) return false; }
    if (vadoAPie && REGLAS.VADO?.includes(g.id)) return false;
    const T = (g.c.largo + v.L) / (g.cruce ? 6 : 3.4);
    const quitar = []; // turnos apartados por quien lleva rato sin poder avanzar
    for (const h of g.choca) { const w = reservas.get(h.id); if (w && w !== v) { if (v.espera > 6 && w.v < .2 && w.ruta[w.i].id !== h.id) quitar.push(h.id); else return false; } for (const e of ocupacion[h.id]) if (e.v !== v && !e.punta && e.s - e.v.L / 2 < h.hasta + .6) return false; }
    // No se entra al cruce si del otro lado no hay lugar: quedaría tapado para los demás.
    if (g.cruce) { let fondo = Infinity; for (const e of ocupacion[g.a]) if (e.v !== v && !e.punta && !e.cola && e.v.v < 2.5 && e.s > g.s1 - 1) fondo = Math.min(fondo, e.s - e.v.L / 2); if (fondo < 1e3) { for (const h of ENTRAN[g.a]) for (const e of ocupacion[h.id]) if (e.v !== v && !e.punta && !e.cola) fondo -= e.v.L + 2; if (fondo < g.s1 + v.L + 1) return false; } }
    // Quien va a tomar una vuelta que estorba a ésta y ya no alcanza a frenar, pasa primero.
    for (const h of g.choca) { const k = VUELTA[h.id]; for (const e of ocupacion[k.de]) { const w = e.v; if (w === v || w.estado !== 'rueda' || w.ruta[w.i + 1]?.id !== h.id || w.ruta[w.i].id !== k.de) continue; const falta = k.s0 - w.s - w.L / 2; if (falta < 1 && w.v > .5 || w.v * w.v / (2 * Math.max(falta - .5, .1)) > 2.6) return false; } }
    for (const c of g.cruza) for (const e of ocupacion[c.id]) { const w = e.v; if (w === v || e.cola && e.s - w.L / 2 > c.hasta) continue; if (e.s - w.L / 2 < c.hasta + .8 && e.s + w.L / 2 > c.desde - .8 - w.v * T && llega(w, c.id, c.desde)) { if (cede(w, g, c.desde - e.s - w.L / 2)) continue; return false; } }
    for (const e of ocupacion[g.a]) { const w = e.v; if (w === v) continue; const atras = e.s - w.L / 2, punta = e.s + w.L / 2; if (atras > g.s1 + v.L / 2 + 1.8 + Math.max(0, 1.5 - w.v)) continue; if (punta > g.une - .8 - w.v * T && llega(w, g.a, g.une)) { if (punta < g.une && cede(w, g, g.une - punta)) continue; return false; } }
    for (const id of quitar) reservas.delete(id);
    return true;
  }
  /** Cortesía: quien ya se detuvo para dejar pasar no bloquea la vuelta. */
  const cede = (w, g, falta) => pide.has(g.id) && w.v < .4 && falta > .6 && w.cediendo === g.id;
  function frenada(v, gap, vl) { const q = 1.7 + Math.max(0, v.v * 1.1 + v.v * (v.v - vl) / (2 * Math.sqrt(1.8 * 2.4))); return (q / Math.max(gap, .1)) ** 2; }

  function mover(v, dt) {
    v.edad += dt; const r0 = v.ruta[v.i], tr = tramoDe(r0.id);
    if (v.estado === 'quieto') {
      if (v.sale && (v.faltan <= 0 || t - v.desde > 240) && !ocupacion[v.lugar.m.carril].some(e => e.s + e.v.L / 2 > v.lugar.m.s - 7 - e.v.v * 3 && e.s - e.v.L / 2 < v.lugar.m.s + 6.5) && !VUELTAS.some(g => g.a === v.lugar.m.carril && Math.abs(g.s1 - v.lugar.m.s) < 15 && (reservas.has(g.id) || ocupacion[g.id].length)) && !alguienCerca(v, 2.6)) { v.estado = 'sale'; v.v = 0; ocupacion[v.lugar.m.carril].push({v, s: v.lugar.m.s}); } return; }
    const L2 = v.L / 2;
    if (v.estado === 'entra') { const c = v.lugar.m.c, libre = !alguienDelante(v, 2.2), meta = libre ? Math.min(2.4, .9 + v.u * .4, .35 + (c.largo - v.u) * .8) : 0; v.v += Math.max(-4 * dt, Math.min(1.6 * dt, meta - v.v)); v.u += v.v * dt;
      if (v.u >= c.largo - .03) { v.u = c.largo; v.v = 0; v.estado = 'quieto'; v.sale = null; v.hasta = t + 40 + azar() * 110; bajan(v); } return; }
    if (v.estado === 'sale') { const libre = !alguienCerca(v, 1.5), meta = libre ? Math.min(1.9, .5 + (v.lugar.m.c.largo - v.u) * .6, .35 + v.u * .7) : 0; v.v += Math.max(-4 * dt, Math.min(1.3 * dt, meta - v.v)); v.u -= v.v * dt;
      if (v.u <= .03) { v.u = 0; v.v = 0; v.estado = 'rueda'; v.ruta = v.sale; v.sale = null; v.i = 0; v.s = v.lugar.m.s; v.lugar.de = null; v.lugar.ocupado = false; v.lugar = null; } return; }

    // Velocidad deseada: la del tramo y la de las vueltas que vienen.
    let v0 = tr.v * v.deseo; { let d = r0.s1 - v.s; for (let k = v.i + 1; k < v.ruta.length && d < 50; k++) { const n = tramoDe(v.ruta[k].id); v0 = Math.min(v0, Math.sqrt(n.v * n.v * v.deseo * v.deseo + 3.4 * Math.max(0, d))); d += v.ruta[k].s1 - v.ruta[k].s0; } }
    if (v.lugar) { let d = r0.s1 - v.s; for (let k = v.i + 1; k < v.ruta.length && d < 40; k++) d += v.ruta[k].s1 - v.ruta[k].s0; if (d < 40) v0 = Math.min(v0, Math.sqrt(1.2 + 2.6 * Math.max(0, d))); }
    let inter = 0; const alto = (g, forzoso = false) => { if (g > -1.4 && (forzoso || v.v * v.v / (2 * Math.max(g, .1)) < 4.4)) inter = Math.max(inter, frenada(v, g + .9, 0)); };
    // El de adelante, en este tramo o en los siguientes.
    { let base = -v.s; for (let k = v.i; k < v.ruta.length; k++) {
      const r = v.ruta[k], ref = k === v.i ? v.s : r.s0 - L2 - 1; if (k > v.i) base -= r.s0; if (k > v.i && base + r.s0 > 45) break; let cerca = null;
      for (const e of ocupacion[r.id]) if (e.v !== v && (k > v.i ? e.s >= ref : e.s > ref || (e.s === ref && e.v.n < v.n)) && e.s <= r.s1 + e.v.L / 2 + 2 && (!cerca || e.s < cerca.s)) cerca = e;
      if (cerca) { const gap = base + cerca.s - cerca.v.L / 2 - L2; inter = Math.max(inter, frenada(v, gap, cerca.v.estado === 'rueda' ? cerca.v.v : 0)); break; }
      base += r.s1; } }
    // En una bifurcación también estorba quien ya tomó el otro ramal y todavía no se separa.
    { const g = VUELTA[r0.id] ?? VUELTA[v.ruta[v.i + 1]?.id], enella = !!VUELTA[r0.id], previo = enella ? r0.s0 - v.s : r0.s1 - v.s; if (g && g.junto && (!enella || v.s < g.junto)) for (const e of ocupacion[g.de]) if (e.v !== v && !e.punta && e.s > g.s0 && e.s - e.v.L / 2 < g.s0 + g.junto) { const gap = previo + e.s - g.s0 - e.v.L / 2 - L2; if (gap > -1.5) inter = Math.max(inter, frenada(v, gap, e.v.estado === 'rueda' ? e.v.v : 0)); } }
    if (VUELTA[r0.id]) for (const h of VUELTA[r0.id].gemelas) for (const e of ocupacion[h.id]) if (e.v !== v && !e.punta && e.s - e.v.L / 2 < h.hasta + .3) { const gap = e.s + h.dif - v.s - e.v.L / 2 - L2; if (gap > -e.v.L && e.s + h.dif > v.s) inter = Math.max(inter, frenada(v, gap, e.v.v)); }
    // Semáforos fijos, plumas, tramos angostos, vueltas propias y vueltas de otros que atraviesan el carril.
    // Quien ya va en una vuelta, o la tiene apartada, no cede por cortesía: dejaría el cruce tapado.
    v.cediendo = null; const n0 = v.ruta[v.i + 1], comprometido = n0 && reservas.get(n0.id) === v; let base = -v.s;
    for (let k = v.i; k < v.ruta.length; k++) {
      const r = v.ruta[k]; if (k > v.i) base -= r.s0; if (base + (k > v.i ? r.s0 : v.s) > 42) break; const de = k === v.i ? v.s : r.s0, id = r.id, gapA = s => base + s - L2;
      if (CARRILES[id]) {
        for (const h of SALEN[id] || []) if (h.s0 > de - 3 && h.s0 < r.s1 + 7 && v.ruta[k + 1]?.id !== h.id) for (const e of ocupacion[h.id]) if (e.v !== v && !e.punta && e.s - e.v.L / 2 < h.junto + .3) { const gap = gapA(h.s0) + e.s - e.v.L / 2; if (gap > -1.5 && gap < 40) inter = Math.max(inter, frenada(v, gap, e.v.v)); }
        for (const a of ALTOS) if (a.id === id && a.fase === 'ferrocarriles' && a.s > de && a.s < r.s1 && fases.ferrocarriles !== 2) alto(gapA(a.s));
        for (const p of plumas) if (p.id === id && p.s > de && p.s < r.s1) { const g = gapA(p.s) - 1.6; if (g > -1.4 && p.abierta < .85) { alto(g, true); if (g < 3.2 && v.v < 1.4) p.llama = true; } }
        if (ANGOSTO && id === ANGOSTO.ida[0][0] && r.s1 > ANGOSTO.ida[0][1]) { const g = gapA(ANGOSTO.ida[0][1]); if (g > -1 && !libreAngosto(ANGOSTO.vuelta, v)) alto(g, true); }
        for (const {g, desde, fin, une} of ESTORBAN[id] || []) {
          if (desde < de - .5 || desde > r.s1 || (k + 1 < v.ruta.length && v.ruta[k + 1].id === g.id) || (v.i > 0 && v.ruta[v.i - 1].id === g.id && k === v.i) || (k > v.i && v.ruta[k - 1].id === g.id)) continue;
          const gap = gapA(desde) - 1.2; if (gap < -.6 || gap > 34) continue; let dentro = false; { const w = reservas.get(g.id); if (w && w !== v) dentro = true; }
          for (const e of ocupacion[g.id]) if (e.v !== v && !e.punta && !e.cola && e.s - e.v.L / 2 < fin) dentro = true;
          if (dentro) alto(gap, false); else if (k === v.i && !comprometido && pide.has(g.id) && v.v * v.v / (2 * Math.max(gap, .1)) < 2.6 && r.s1 > desde) { v.cediendo = g.id; alto(gap, false); } }
      }
      const n = v.ruta[k + 1]; if (n && VUELTA[n.id] && !(reservas.get(n.id) === v)) {
        const g = VUELTA[n.id], gap = gapA(r.s1); if (gap < 30) { const pasa = hayPaso(g, v);
          if (!pasa) { alto(gap - .3, gap > -1.05 && v.v < 5); if (gap < 2.5 && v.v < .3) { v.espera += dt; if (v.espera > 3 && !g.cruce) pide.set(g.id, t); } } else if (gap < Math.max(2.5, v.v * .7)) { reservas.set(g.id, v); v.espera = 0; pide.delete(g.id); } }
      }
      base += r.s1;
    }
    // Pasajeros que bajan sobre San Pablo.
    if (v.bajada && r0.id === v.bajada.carril) { const g = v.bajada.s - v.s; if (g > -1) { if (g < 45) alto(g + .4, true); v.orilla = Math.min(.55, v.orilla + (g < 14 ? dt * .5 : 0)); if (v.v < .2 && g < 2.2) { if (!v.bajada.listo) { v.bajada.listo = true; bajanEnCalle(v); } if ((v.bajada.falta -= dt) < 0) { v.bajada = null; } } } } else v.orilla = Math.max(0, v.orilla - dt * .4);
    // Gente en la calzada.
    if (tr.patio) { const g = alguienDelante(v, 7); if (g !== false) inter = Math.max(inter, frenada(v, g, 0)); }

    const a = Math.max(-7.5, 1.9 * (1 - (v.v / Math.max(.4, v0)) ** 4 - inter)); v.v = Math.max(0, v.v + a * dt); v.s += v.v * dt;
    if (v.lugar && v.i === v.ruta.length - 1 && v.s >= r0.s1 - .1) { v.s = r0.s1;
      if (ocupacion[r0.id].some(e => e.v !== v && e.v.estado === 'sale' && e.s > v.s - 1 && e.s - e.v.L / 2 < v.s + 8 || e.v !== v && e.v.estado === 'rueda' && e.s > v.s && e.s - e.v.L / 2 < v.s + L2 + 3) || VUELTAS.some(g => g.a === r0.id && g.une < v.s + L2 + 3 && g.s1 > v.s + L2 + 1.2 && ocupacion[g.id].some(e => e.v !== v && !e.punta && e.v.v > .1))) { v.v = 0; v.s = r0.s1 - .05; return; } v.estado = 'entra'; v.u = 0; v.lugar.ocupado = v.lugar.rota = true; return; }
    while (v.s >= v.ruta[v.i].s1) {
      if (v.i === v.ruta.length - 1) { borrar(v); return; }
      const previo = v.ruta[v.i]; v.s = v.ruta[v.i + 1].s0 + v.s - previo.s1; v.i++; if (VUELTA[previo.id] && reservas.get(previo.id) === v) reservas.delete(previo.id);
    }
    if (v.L > 8 && v.i === v.ruta.length - 1 && v.s + L2 > v.ruta[v.i].s1) borrar(v);
  }

  // ───── Gente ─────
  const caminos = new Map(); // alcance desde cada destino, para no repetir el cálculo
  function rutaAPie(de, a) { let r = caminos.get(a); if (!r) { r = alcance(red, a); caminos.set(a, r); if (caminos.size > 60) caminos.delete(caminos.keys().next().value); } if (!Number.isFinite(r.D[de])) return null; const l = [de]; while (l.at(-1) !== a) l.push(r.previo[l.at(-1)]); return l; }
  const calleEntre = (a, b) => red.vecinos[a].find(q => q[0] === b)?.[2] ?? 0, puntosDe = l => l.map((k, i) => ({x: red.nodos[k].x, z: red.nodos[k].z, y: red.nodos[k].y, calle: i ? calleEntre(l[i - 1], k) : 0}));
  function persona(puntos, extra = {}) { const [p, q] = puntos, g = {n: ++numero, x: p.x, z: p.z, y: p.y, giro: Math.atan2(q.x - p.x, q.z - p.z), v: 1.12 + azar() * .42, lado: (azar() - .5) * .8, tonos: [azar(), azar(), azar(), azar()], alto: .93 + azar() * .13, paso: azar() * 6, pausa: 0, andando: 1, puntos, k: 1, escala: 1, calle: 1, espera: 0, ...extra}; gente.push(g); return g; }
  const cercano = (carril, x, z) => SENDEROS.orilla[carril].reduce((m, k) => { const n = SENDEROS.nodos[k], e = Math.hypot(n.x - x, n.z - z); return e < m[1] ? [k + red.base, e] : m; }, [null, Infinity])[0];
  /** Destino entre las entradas más cercanas a un punto de la red. */
  function edificioCerca(nodo) { let r = caminos.get('d' + nodo); if (!r) { const {D} = alcance(red, nodo); r = red.entradas.filter(k => D[k] < 420).sort((a, b) => D[a] - D[b]).slice(0, 7); caminos.set('d' + nodo, r); } return r.length ? r[Math.floor(azar() ** 1.4 * r.length)] : null; }
  /** Puertas del auto en su cajón: [conductor, copiloto, atrás…] y el punto detrás de la cajuela. */
  function puertas(v, k) { const q = v.lugar, m = q.m, f = m.c.en(m.c.largo - .01), lado = k % 2 ? -1 : 1, ad = k > 1 ? -.7 : .25, punto = (s, d) => ({x: q.x + f[2] * s - f[3] * d, z: q.z + f[3] * s + f[2] * d, y: q.y ?? COTA.patio, calle: 1}); return [punto(ad, -lado * 1.18), punto(-v.L / 2 - .7, -lado * 1.05)]; }
  function bajan(v) {
    if (!red || !ajustes.peatones) return; const u = azar(), n = u < .5 ? 1 : u < .82 ? 2 : 3, c = cercano(v.lugar.m.carril, v.lugar.x, v.lugar.z), meta = edificioCerca(c); if (meta === null) return;
    const l = rutaAPie(c, meta); if (!l) return; for (let k = 0; k < n && gente.length < CUPO.peatones; k++) { const [a, b] = puertas(v, k); persona([a, b, ...puntosDe(l)], {pausa: 1 + k * .9, entra: true, llego: true}); }
  }
  function bajanEnCalle(v) {
    if (!red || !ajustes.peatones) return; const nodo = red.mapa.get(v.bajada.nodo), p = CARRILES[v.bajada.carril].c.en(v.s), n = v.L > 6 ? 2 + Math.floor(azar() * 3) : 1 + Math.floor(azar() * 2);
    for (let k = 0; k < n && gente.length < CUPO.peatones; k++) { const l = rutaAPie(nodo, elegir(red.entradas)); if (!l) continue; persona([...v.bajada.camino(p[1] - v.L * .3 + k * .8, red.nodos[nodo], p, -v.L * .3 + k * .8), ...puntosDe(l)], {pausa: .6 + k * 1.1, entra: true, llego: true}); }
  }
  function volverAlAuto(v, k) { const c = cercano(v.lugar.m.carril, v.lugar.x, v.lugar.z), de = edificioCerca(c); if (de === null) return false; const l = rutaAPie(de, c); if (!l) return false; const [a, b] = puertas(v, k); persona([...puntosDe(l), b, a], {auto: v, pausa: k * 1.5}); return true; }
  function paseante() { const de = elegir(azar() < .3 ? [...red.puertas, ...red.entradas] : red.paseo), l = pasear(de); if (l) persona(l.puntos, {fin: l.fin, pasea: true}); }
  function pasear(de) { for (let k = 0; k < 5; k++) { const a = elegir(azar() < .55 ? red.entradas : azar() < .25 ? red.puertas : red.paseo); if (a === de) continue; const l = rutaAPie(de, a); if (l && l.length > 1) return {puntos: puntosDe(l), fin: a}; } return null; }

  /** Distancia libre hasta alguien que esté en el paso del vehículo, o false. */
  function alguienDelante(v, alcanceM) {
    const [x, z, ux, uz] = rumbo(v), L2 = v.L / 2, W = v.moto ? .75 : 1.25; let m = false;
    for (const g of gente) if (g.calle) { const dx = g.x - x, dz = g.z - z, d = dx * ux + dz * uz - L2, l = Math.abs(-dx * uz + dz * ux); if (d > -1 && d < alcanceM && l < W && (m === false || d < m)) m = d - .9; }
    return m;
  }
  function alguienCerca(v, r) { const [x, z, ux, uz] = rumbo(v), L2 = v.L / 2; for (const g of gente) if (g.calle && g.auto !== v) { const dx = g.x - x, dz = g.z - z, a = Math.abs(dx * ux + dz * uz) - L2, l = Math.abs(-dx * uz + dz * ux) - .9; if (Math.max(a, 0) + Math.max(l, 0) < r - .9 && dx * ux + dz * uz < .5) return true; } return false; }
  const q0 = [0, 0, 0, 0];
  function rumbo(v) { if (v.estado === 'rueda') return tramoDe(v.ruta[v.i].id).c.en(Math.max(0, v.s), v.lado, q0); return v.lugar.m.c.en(Math.max(.01, Math.min(v.u, v.lugar.m.c.largo - .01)), 0, q0); }
  /** ¿Viene un vehículo hacia el punto que se va a cruzar? */
  function vieneAuto(a, b) { for (const v of vehiculos) { if (v.estado === 'quieto' || v.v < .5) continue; const [x, z, ux, uz] = rumbo(v), reach = v.v * 2.6 + v.L / 2 + 1; for (const f of [.15, .5, .85]) { const dx = a.x + (b.x - a.x) * f - x, dz = a.z + (b.z - a.z) * f - z, d = dx * ux + dz * uz; if (d > -v.L / 2 && d < reach && Math.abs(-dx * uz + dz * ux) < 2.4) return true; } } return false; }
  function pisado(g, x, z) { for (const v of vehiculos) { if (v.estado === 'quieto' || v.v < .15) continue; const [vx, vz, ux, uz] = rumbo(v), dx = x - vx, dz = z - vz; if (Math.abs(dx * ux + dz * uz) < v.L / 2 + .7 && Math.abs(-dx * uz + dz * ux) < 1.35) return true; } return false; }

  function caminar(g, dt) {
    if (g.sale) { g.escala -= dt * 2.4; if (g.escala <= 0) return true; return false; }
    if (g.pausa > 0) { g.pausa -= dt; g.andando = 0; return false; }
    const b = g.puntos[g.k]; if (!b) return llegar(g); const a = g.puntos[g.k - 1], ex = b.x - a.x, ez = b.z - a.z, l = Math.hypot(ex, ez) || 1, ux = ex / l, uz = ez / l, ult = g.k >= g.puntos.length - 1, lado = ult || g.k < 3 && g.llego ? 0 : g.lado, dx = b.x - uz * lado - g.x, dz = b.z + ux * lado - g.z, d = Math.hypot(dx, dz);
    g.calle = b.calle;
    if (b.calle === 2 && !g.cruzando) { if (vieneAuto(a, b) && g.espera < 14) { g.espera += dt; g.andando = 0; return false; } g.cruzando = true; g.espera = 0; }
    const p = Math.min(d, g.v * (b.calle === 2 ? 1.18 : 1) * dt), nx = d ? g.x + dx / d * p : g.x, nz = d ? g.z + dz / d * p : g.z;
    if (b.calle && b.calle !== 2 && pisado(g, nx + dx / (d || 1) * .5, nz + dz / (d || 1) * .5) && !pisado(g, g.x, g.z)) { g.andando = 0; return false; }
    g.x = nx; g.z = nz; g.y += (b.y - g.y) * Math.min(1, dt * 3); g.andando = 1; g.paso += p * 4.4;
    if (d > .05) { const m = Math.atan2(dx, dz), e = Math.atan2(Math.sin(m - g.giro), Math.cos(m - g.giro)); g.giro += e * Math.min(1, dt * 7); }
    if (d - p < .12) { g.k++; g.cruzando = false; if (g.k >= g.puntos.length) return llegar(g); }
    return false;
  }
  /** Al terminar su camino entra al edificio, sube al auto o elige otro paseo. */
  function llegar(g) {
    if (g.auto !== undefined) { if (g.auto) g.auto.faltan--; g.auto = undefined; g.sale = true; return false; }
    if (g.pasea && azar() < .6) { const l = pasear(g.fin); if (l) { g.puntos = l.puntos; g.fin = l.fin; g.k = 1; g.pausa = 1 + azar() * 8; return false; } }
    g.sale = true; return false;
  }

  function animarPlumas(dt) {
    for (const p of plumas) { const cerca = ocupacion[p.id].some(e => e.s + e.v.L / 2 > p.s - (p.abierta > .5 ? 5 : 0) && e.s - e.v.L / 2 < p.s + 1); p.revisa = p.llama ? p.revisa + dt : 0; const abre = cerca || p.revisa > 1.1 || (p.llama && p.abierta > .05); p.abierta = Math.max(0, Math.min(1, p.abierta + (abre ? 1.1 : -.8) * dt)); p.llama = false; }
    // La pluma de Puerta 7 es una sola para los dos sentidos.
    const v3 = plumas.filter(p => p.pieza === 'V3'), m = v3.length ? Math.max(...v3.map(p => p.abierta)) : 0; for (const p of v3) p.abierta = m;
  }

  function avanzar(dt, entorno = {}) {
    t += dt; if (entorno.fases) fases = entorno.fases; bus = !!entorno.bus; vadoAPie = !!entorno.vadoAPie; const tasa = NIVELES[ajustes.nivel]; ocupar();
    for (const [g, cuando] of pide) if (t - cuando > 1.5) pide.delete(g);
    if (tasa) {
      const cada = (k, porMinuto, f) => { if ((fuentes[k] -= dt) <= 0) fuentes[k] = f() ? (.4 + azar() * 1.2) * 60 / porMinuto : 1.2; };
      for (const [id, k] of REGLAS.DE_PASO) cada(id, tasa[k], () => dePaso(id));
      if (ajustes.maniobras) { const llenos = vehiculos.reduce((n, v) => n + (v.lugar ? 1 : 0), 0); const listos = vehiculos.reduce((n, v) => n + (v.estado === 'quieto' && !v.sale ? 1 : 0), 0); if (llenos < ROTAN * 1.4) cada('visita', tasa.visitas, visita); if (listos > ROTAN * .72) cada('salida', tasa.visitas, retirar); }
      cada('baja', tasa.bajan, bajada);
      for (const v of [...vehiculos]) mover(v, dt); animarPlumas(dt);
    }
    if (red && ajustes.peatones) { const n = PEATONES[ajustes.nivelPeatones], pasean = gente.reduce((s, g) => s + (g.pasea ? 1 : 0), 0); if (gente.length < n && pasean < n * .7) paseante(); for (let k = gente.length - 1; k >= 0; k--) if (caminar(gente[k], dt)) gente.splice(k, 1); }
  }

  // ───── Posición de cada pieza ─────
  const p1 = [0, 0, 0, 0], p2 = [0, 0, 0, 0];
  function sobre(v, ds, q) { let i = v.i, s = v.s + ds; while (i > 0 && s < v.ruta[i].s0) { s = v.ruta[i - 1].s1 - (v.ruta[i].s0 - s); i--; } while (i < v.ruta.length - 1 && s > v.ruta[i].s1) { s = v.ruta[i + 1].s0 + s - v.ruta[i].s1; i++; } tramoDe(v.ruta[i].id).c.en(s, v.lado + v.orilla, q); }
  const piso = REGLAS.piso;
  function pose(v, salida = {}) {
    const e = v.L * .29;
    if (v.estado === 'rueda') { sobre(v, -e, p1); sobre(v, e, p2); }
    else { const k = v.lugar.m.c, c = CARRILES[v.lugar.m.carril].c, r = (s, q) => { if (s < 0) c.en(v.lugar.m.s + s, 0, q); else { k.en(Math.min(s, k.largo), 0, q); if (s > k.largo) { q[0] += q[2] * (s - k.largo); q[1] += q[3] * (s - k.largo); } } }; r(v.u - e, p1); r(v.u + e, p2); }
    salida.x = (p1[0] + p2[0]) / 2; salida.z = (p1[1] + p2[1]) / 2; salida.giro = Math.atan2(p2[0] - p1[0], p2[1] - p1[1]);
    const tr = v.estado === 'rueda' ? tramoDe(v.ruta[v.i].id) : null; salida.y = piso(!tr || tr.patio, salida.x, salida.z, v, tr);
    // Aparece y se va en unos metros, al final de las calles dibujadas.
    if (tr) { const medio = v.L > 8 ? v.L / 2 : 0, r = v.ruta[v.i], resta = v.i === v.ruta.length - 1 && !v.lugar ? r.s1 - v.s - medio : Infinity, nace = v.i || r.s0 > 0 ? 1 : (v.s - medio) / (REGLAS.CORTOS?.includes(r.id) ? 3 : 8); salida.escala = Math.max(.02, Math.min(1, nace, resta / (REGLAS.CORTOS?.includes(r.id) ? 3 : 8))); } else salida.escala = 1;
    return salida;
  }
  const entera = {};
  /** Pieza de un tráiler: `centro` respecto al del vehículo. Cada una sigue el carril por su cuenta. */
  function posePieza(v, centro, largo, salida = {}) { pose(v, entera); sobre(v, centro - largo * .3, p1); sobre(v, centro + largo * .3, p2); const e = entera.escala; salida.x = entera.x + ((p1[0] + p2[0]) / 2 - entera.x) * e; salida.z = entera.z + ((p1[1] + p2[1]) / 2 - entera.z) * e; salida.y = entera.y; salida.giro = Math.atan2(p2[0] - p1[0], p2[1] - p1[1]); salida.escala = e; return salida; }

  if (rutas) red = redPeatonal(rutas);
  return {
    avanzar, pose, posePieza, vehiculos, gente, cajones, utiles, quietos, plumas, ocupacion, reservas, get tiempo() { return t; }, ajustes, get red() { return red; },
    configurarRed(r) { red = redPeatonal(r); caminos.clear(); gente.length = 0; },
    get enCruce() { for (const g of VUELTAS) if (g.cruce && ocupacion[g.id].some(e => !e.punta && !e.cola)) return true; return false; },
    get enVado() { return (REGLAS.VADO ?? []).some(id => ocupacion[id].length || reservas.has(id)); },
    visita, retirar, bajada,
    ajustar(cambios) {
      const antes = {...ajustes}; Object.assign(ajustes, cambios);
      for (const v of [...vehiculos]) { if (v.estado === 'quieto') { if (!ajustes.maniobras) v.sale = null; continue; } if (!NIVELES[ajustes.nivel] || (!ajustes.motos && v.moto) || (!ajustes.maniobras && v.lugar)) { if (v.lugar && v.estado !== 'rueda') { v.estado = 'quieto'; v.u = v.lugar.m.c.largo; v.sale = null; v.v = 0; } else borrar(v); } }
      if (!NIVELES[ajustes.nivel]) { reservas.clear(); for (const p of plumas) p.abierta = 0; ocupar(); }
      const n = ajustes.peatones ? PEATONES[ajustes.nivelPeatones] : 0; while (gente.length > n) { const g = gente.pop(); if (g.auto) g.auto.faltan--; }
      if (NIVELES[ajustes.nivel] && (antes.nivel === 'apagado' || !vehiculos.some(v => v.estado !== 'quieto'))) this.preparar();
    },
    /** Reparte vehículos por las calles para que no empiecen vacías. */
    preparar() {
      const tasa = NIVELES[ajustes.nivel]; if (!tasa) return;
      for (const [id, n] of REGLAS.inicial(tasa)) { const c = CARRILES[id].c, paso = c.largo / Math.max(1, n); for (let s = paso * .6; s < c.largo - 12; s += paso * (.7 + azar() * .6)) { const destino = DESTINO[id] ? sortear(DESTINO[id]) : id, via = REGLAS.viaInicial(id, destino), tipo = ajustes.motos && azar() < .13 ? motoAlAzar(azar()) : tipoDeVia(azar(), via), v = crear(tipo); if (s < v.L) continue; v.ruta = rutaEntre(id, s, destino, largoCarril(destino)); v.ruta[0].s0 = Math.max(.01, s - 20); v.s = s; v.v = 5; if (!vehiculos.some(w => w.estado === 'rueda' && w.ruta[w.i].id === id && Math.abs(w.s - s) < (w.L + v.L) / 2 + 3)) vehiculos.push(v); } }
      if (ajustes.maniobras) for (let k = 0; k < tasa.visitas * .7; k++) { visitaEnCurso(); if (k % 2) retirar(); }
    },
  };
  /** Una visita que ya iba en camino cuando se abrió el mapa. */
  function visitaEnCurso() {
    const libres = utiles.filter(q => !q.de && (!q.ocupado || q.rota)); if (!libres.length) return; const q = elegir(libres), origen = REGLAS.enCurso(q.m.carril, azar), s = 2 + azar() * 18, ruta = rutaEntre(origen, s, q.m.carril, q.m.s); if (!ruta) return;
    if (vehiculos.some(w => w.estado === 'rueda' && w.ruta[w.i].id === origen && Math.abs(w.s - s) < 8)) return; const v = crear(autoDeCampus(azar())); Object.assign(v, {ruta, s, v: 2, lugar: q}); q.de = v; vehiculos.push(v);
  }
}
