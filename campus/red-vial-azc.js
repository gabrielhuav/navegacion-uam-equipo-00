// red-vial-azc.js · Carriles, vueltas, plumas y senderos por los que se mueve el tráfico de Azcapotzalco. Sin three: lo usan trafico-azc.js y las pruebas.
// Las calles exteriores salen de metrobus-azc.js. Los carriles interiores siguen el asfalto, las flechas y los pasillos ya dibujados en la maqueta
// (croquis de Gabriel del 30 de diciembre de 2026); aquí no se mueve ningún cajón, isla, caseta ni andador.
// Sentido de circulación: por la derecha. X crece hacia Ferrocarriles Nacionales y Z hacia Eje 5 Norte. Unidades de la maqueta.
import {COTA_VIAL, trayectosDeAutos, fasesConMasAutos} from 'metrobus-azc';
import {curva, redondear, vuelta, paralela, anotarEncuentros} from 'red-vial-base';

export const COTA = {calle: COTA_VIAL, patio: .306};
// ───── Carriles ─────
/** id → {c: curva, v: velocidad, patio: dentro del campus, lote: pasillo con cajones}. */
export const CARRILES = {};
const carril = (id, puntos, v, extra = {}) => { CARRILES[id] = {id, c: curva(puntos), v, patio: true, ...extra}; };

// Exteriores: cada brazo del cruce de Eje 5 y San Pablo se parte en llegada, vuelta y salida.
const SALIDAS = {villa: ['x', -393.3], rosario: ['x', -365.4], campus: ['z', 127.2], exterior: ['z', 166]};
const LLEGADA = {Eje_hacia_Villa: 'EV', Eje_hacia_Rosario: 'ER', San_Pablo_campus: 'SPs', San_Pablo_exterior: 'XN'}, SALIDA = {villa: 'EVf', rosario: 'ERf', campus: 'SPn', exterior: 'XS'};
const CRUCES_EXTERIORES = [];
const corte = (p, eje, valor) => {   // parte una polilínea donde alcanza `valor` en el eje dado
  const k = eje === 'x' ? 0 : 1;
  for (let i = 1; i < p.length; i++) { const a = p[i - 1][k], b = p[i][k]; if (a !== b && (valor - a) * (valor - b) <= 0) { const t = (valor - a) / (b - a), q = [0, 1].map(j => p[i - 1][j] + (p[i][j] - p[i - 1][j]) * t); return [[...p.slice(0, i), q], [q, ...p.slice(i)]]; } }
  throw Error('El trayecto no llega a ' + eje + ' = ' + valor);
};
for (const {origen, alto, caminos} of trayectosDeAutos()) for (const [destino, camino] of caminos) {
  const [antes, resto] = corte(camino, ...alto), [giro, despues] = corte(resto, ...SALIDAS[destino]), a = LLEGADA[origen], b = SALIDA[destino], eje = a[0] === 'E' || b[0] === 'E';
  if (!CARRILES[a]) carril(a, antes, a[0] === 'E' ? 11.5 : 10, {patio: false});
  if (!CARRILES[b]) carril(b, despues, b[0] === 'E' ? 11.5 : 10, {patio: false});
  CRUCES_EXTERIORES.push([a, b, giro, eje && a[0] !== b[0] ? 6.2 : 9.5]);
}

// Puerta 2 y vía sur: de San Pablo a la caseta de E y, pasando la pluma, a H y K.
carril('S1', [[-372.5, -73.4], [-364, -73.9], [-350, -75.2], [-300, -75.3], [-150, -75.2], [-133, -75.1], [-118, -73.6], [-100, -73], [-40, -72.6], [22, -72.3]], 6);
carril('S2', [[104, -63.1], [85, -65.4], [67.4, -66.9], [49.2, -68.2], [37, -69.6], [28, -72.6], [18, -75.9], [-40, -76.1], [-100, -76.8], [-118, -77.4], [-133, -78.9], [-150, -79.4], [-300, -79.4], [-350, -79], [-364, -77.4], [-372.5, -76.9]], 6);
// Frente de A: tres pasillos y el lote bajo.
carril('A1', redondear([[-348.1, -83], [-348.1, -118.6], [-330.3, -118.6], [-330.3, -83]], 5), 4.2, {lote: true});
carril('A3', redondear([[-313, -83], [-313, -118.8], [-326, -118.8]], 5), 4.2, {lote: true});
carril('AB', redondear([[-312.5, -70.6], [-312.5, -64.6], [-316.4, -59.5], [-316.4, -28.9], [-333.7, -28.9], [-333.7, -70.6]], 4), 4, {lote: true});
// Enlace de Puerta 2 con el colector de la barda.
carril('V1', [[-290.2, -83.5], [-290.2, -112]], 5.5); carril('V2', [[-295, -112.5], [-295, -83.5]], 5, {lote: true});
// Colector de la barda, de dos sentidos, hasta Puerta 7. Centro medido sobre la raya amarilla.
const EJE_BARDA = [[-297.3, -120.4], [-287.6, -119.4], [-283.5, -119], [-68.7, -98.8], [-39.9, -96.1], [-19.5, -96.5], [20.2, -95.1], [31, -91.9], [107.7, -85.7], [121, -80.8], [178.6, -75.4], [183, -74], [237, -72.4]].map(q => [...q]);
const ida = paralela(EJE_BARDA, 1.5).filter(q => q[0] > -284), regreso = paralela(EJE_BARDA, -1.5).filter(q => q[0] > -289).reverse();
carril('P1', [...ida, [245, -69.6], [252, -68], [256.5, -67.8]], 7.5);
carril('P2', [[255.5, -67.8], [251, -68.4], [246, -70.6], [240, -73.2], ...regreso], 7.5);
carril('P7s', redondear([[257.5, -67.8], [264.2, -67.8], [264.2, -78.6]], 3), 3.5); carril('P7e', redondear([[260.5, -78.6], [260.5, -67.8], [256.5, -67.8]], 2.6), 3.5);
// Pasillos de D entre la vía sur y el colector: sentido de las flechas pintadas.
const zBarda = x => { const c = curva(EJE_BARDA); return c.en(c.cerca(x, -100)[0])[1]; };
export const PASILLOS_D = [['Du1', -268.2, 1], ['Dd1', -250.2, 0], ['Du2', -232.2, 1], ['Dd2', -214.2, 0], ['Du3', -196.2, 1], ['Dd3', -178.2, 0], ['Du4', -160.2, 1], ['Dd4', -142.2, 0]];
for (const [id, x, sube] of PASILLOS_D) { const a = [x, -84.2], b = [x, zBarda(x) + 6.2]; carril(id, sube ? [a, b] : [b, a], 4.2, {lote: true}); }
// K, del personal: sólo se llega por la caseta de E.
carril('K1', [[38.2, -61], [38.2, -23.5]], 4.2, {lote: true, personal: true}); carril('K2', [[57.4, -23.5], [57.4, -60.5]], 4.2, {lote: true, personal: true});
carril('K3', [[76.6, -59.5], [76.6, -23.5]], 4.2, {lote: true, personal: true}); carril('K4', [[95.9, -23.5], [95.9, -57]], 4.2, {lote: true, personal: true});
carril('KE', [[42, -16], [92, -16]], 4.2, {personal: true}); carril('KO', [[72.5, -18.6], [61.5, -18.6]], 4.2, {personal: true});
// V2, junto a Puerta 5: entra por la vía central y regresa por el pasillo de los cajones.
carril('U1', redondear([[-372.5, 106.9], [-362, 106.9], [-236, 106.9], [-231.5, 102], [-236, 94], [-350, 94], [-356, 97.5], [-361.5, 103], [-372.5, 103]], 4), 5.5, {lote: true});

// ───── Vueltas ─────
/** {id, de, a, s0, s1, c, v}: sale de `de` en s0 y entra a `a` en s1. */
export const VUELTAS = [];
const nueva = (de, a, s0, s1, puntos, v, extra = {}) => VUELTAS.push({id: de + '>' + a, de, a, s0, s1, c: curva(puntos), v, patio: CARRILES[de].patio || CARRILES[a].patio, ...extra});
for (const [de, a, giro, v] of CRUCES_EXTERIORES) nueva(de, a, CARRILES[de].c.largo, 0, giro, v, {cruce: true});
/** `en`: punto del encuentro. La vuelta empieza `antes` metros antes y termina `luego` metros después; en los extremos de un carril se usa el extremo. */
function girar(de, a, en, antes = 5, luego = 5, v = 3.6) {
  const A = CARRILES[de].c, B = CARRILES[a].c, sa = en ? A.cerca(...en)[0] : A.largo, sb = en ? B.cerca(...en)[0] : 0;
  const s0 = Math.max(.01, A.largo - sa < antes + 1 ? A.largo : sa - antes), s1 = Math.min(B.largo - .01, sb < 1 ? 0 : sb + luego); nueva(de, a, s0, s1, vuelta(A.en(s0), B.en(s1)), v);
}
const X = {n: -379.6, s: -382.8};
girar('SPn', 'S1', [X.n, -73.4], 6, 0, 4); girar('SPs', 'S1', [X.s, -73.4], 6, 0, 4); girar('S2', 'SPn', [X.n, -76.9], 0, 6, 4); girar('S2', 'SPs', [X.s, -76.9], 0, 6, 4);
girar('SPn', 'U1', [X.n, 106.9], 6, 0, 4); girar('SPs', 'U1', [X.s, 106.9], 6, 0, 4); girar('U1', 'SPn', [X.n, 103], 0, 6, 4); girar('U1', 'SPs', [X.s, 103], 0, 6, 4);
const sube = (id, x) => { girar('S1', id, [x, -75.3], 5.5, 0); girar('S2', id, [x, -79.4], 5, 0); }, baja = (id, x) => { girar(id, 'S1', [x, -75.3], 0, 5.5); girar(id, 'S2', [x, -79.4], 0, 5); };
sube('A1', -348.1); baja('A1', -330.3); sube('A3', -313); nueva('A3', 'A1', CARRILES.A3.c.largo, CARRILES.A1.c.cerca(-330.3, -111)[0], vuelta(CARRILES.A3.c.en(CARRILES.A3.c.largo), CARRILES.A1.c.en(CARRILES.A1.c.cerca(-330.3, -111)[0]), .5), 3);
girar('S1', 'AB', [-312.5, -75.3], 5, 0); girar('S2', 'AB', [-312.5, -79.4], 6, 0); girar('AB', 'S1', [-333.7, -75.3], 0, 5); girar('AB', 'S2', [-333.7, -79.4], 0, 6);
sube('V1', -290.2); baja('V2', -295); nueva('V1', 'P1', CARRILES.V1.c.largo, 1, vuelta(CARRILES.V1.c.en(CARRILES.V1.c.largo), CARRILES.P1.c.en(1), .5), 4.2); nueva('P2', 'V2', CARRILES.P2.c.largo, 0, vuelta(CARRILES.P2.c.en(CARRILES.P2.c.largo), CARRILES.V2.c.en(0), .5), 4.2);
for (const [id, x, arriba] of PASILLOS_D) if (arriba) { sube(id, x); girar(id, 'P1', [x, zBarda(x) + 1.5], 0, 6); girar(id, 'P2', [x, zBarda(x) - 1.5], 0, 6); } else { girar('P1', id, [x, zBarda(x) + 1.5], 6, 0); girar('P2', id, [x, zBarda(x) - 1.5], 6, 0); baja(id, x); }
girar('S1', 'K1', null); girar('K1', 'KE', null); girar('KE', 'K2', [57.4, -16], 5, 0); girar('KE', 'K4', null); girar('K2', 'S2', [57.4, -67.6], 0, 5); girar('K4', 'S2', [95.9, -64], 0, 5);
girar('S2', 'K3', [76.6, -66.1], 5, 0); girar('K3', 'KO', null); girar('KO', 'K2', null); girar('K3', 'KE', [76.6, -16], 0, 5);
girar('P1', 'P7s', null, 0, 0, 3); girar('P7e', 'P2', null, 0, 0, 3);
export const VUELTA = Object.fromEntries(VUELTAS.map(g => [g.id, g]));

/** Líneas de alto de los semáforos: el cruce de San Pablo cierra las llegadas y el de Ferrocarriles corta el Eje. */
const F = 215.82;
export const ALTOS = [['EV', CARRILES.EV.c.largo, 'eje'], ['ER', CARRILES.ER.c.largo, 'eje'], ['SPs', CARRILES.SPs.c.largo, 'sanPablo'], ['XN', CARRILES.XN.c.largo, 'exterior'],
  ['EV', CARRILES.EV.c.cerca(F + 5, 140)[0], 'ferrocarriles'], ['ERf', CARRILES.ERf.c.cerca(F - 5, 165)[0], 'ferrocarriles']].map(([id, s, fase]) => ({id, s, fase}));
/** Plumas: [nombre de la pieza, x, z de la base, carril, avance]. Se abren cuando alguien se detiene frente a ellas. */
export const PLUMAS = [['V2', -365.6, 109.1, 'U1', 106.9], ['V2', -365.6, 100.9, 'U1', 103], ['Egresados', -133.1, -73.1, 'S1', -75.1], ['Egresados', -133.1, -80.9, 'S2', -78.9], ['V3', 257.9, -69.8, 'P1', -67.7], ['V3', 257.9, -69.8, 'P7e', -67.7]]
  .map(([pieza, x, base, id, z]) => ({pieza, x, base, id, s: CARRILES[id].c.cerca(x, z)[0]}));
/** Tramos de un solo sentido a la vez: la pluma de Puerta 7. */
export const ANGOSTOS = [{ida: [['P1', CARRILES.P1.c.largo - 17, Infinity], ['P1>P7s', 0, Infinity], ['P7s', 0, 13]], vuelta: [['P7e', 0, Infinity], ['P7e>P2', 0, Infinity], ['P2', 0, 15]]}];
/** Dónde se orilla un taxi o un micro sobre San Pablo para que bajen pasajeros: avance en SPn, nodo de la red peatonal y puerta. */
const BAJADAS = [[88, 'n7', 5], [80, 'n7', 5], [48, 'n1', 4]].map(([z, nodo, puerta]) => ({carril: 'SPn', s: CARRILES.SPn.c.cerca(X.n, z)[0], nodo, puerta,
  camino: (z, n) => [{x: -377.3, z, y: .2, calle: 0}, {x: -376.1, z, y: .33, calle: 0}, {x: -373.6, z: n.z, y: .33, calle: 0}]}));

/**
 * Lo que cambia de una unidad a otra en trafico-azc.js.
 * NIVELES: vehículos por minuto de cada calle, visitas que llegan a estacionarse y taxis o micros que bajan gente. ROTAN: autos de los cajones que participan.
 * DE_PASO: calles que reciben tránsito [origen, tasa]. DESTINO: a dónde siguen. via(origen, destino): qué vehículos admite.
 */
export const REGLAS = {
  NIVELES: {bajo: {eje: 5, pablo: 2.6, visitas: 8, bajan: 1}, medio: {eje: 10.5, pablo: 4.8, visitas: 17, bajan: 1.8}, alto: {eje: 12, pablo: 5.4, visitas: 23, bajan: 2.6}},
  ROTAN: 72, FILA: {EV: 24, ER: 9, SPs: 13, XN: 6, P7e: 2}, RAIZ: 'n7', CORTOS: ['P7e', 'P7s'], BAJADAS, BAJAN_EN: [['EV', .5], ['XN', .5]],
  DE_PASO: [['EV', 'eje'], ['ER', 'eje'], ['SPs', 'pablo'], ['XN', 'pablo']], fuentes: {EV: 1, ER: 2, SPs: 1.5, XN: 3},
  DESTINO: {EV: [['EVf', .74], ['SPn', .26]], ER: [['ERf', .76], ['XS', .24]], SPs: [['XS', .4], ['EVf', .32], ['ERf', .28]], XN: [['SPn', .68], ['ERf', .32]]},
  via: (origen, destino) => { const r = origen + '>' + destino; return r === 'EV>EVf' || r === 'ER>ERf' ? 'central' : r === 'SPs>XS' || r === 'XN>SPn' ? 'avenida' : 'calle'; },
  viaInicial: (origen, destino) => origen[0] === 'E' && destino[0] === 'E' ? 'central' : 'calle',
  LLEGAN: carril => carril === 'U1' ? [['EV', .4], ['SPs', .25], ['XN', .35]] : [['EV', .3], ['SPs', .25], ['XN', .25], ['P7e', .2]],
  SE_VAN: carril => carril === 'U1' ? [['SPn', .46], ['EVf', .2], ['ERf', .17], ['XS', .17]] : [['SPn', .34], ['EVf', .15], ['ERf', .13], ['XS', .12], ['P7s', .26]],
  inicial: tasa => [['EV', tasa.eje * .75], ['ER', 2], ['SPs', tasa.pablo * .7], ['XN', 1], ['ERf', tasa.eje * .6], ['SPn', tasa.pablo * .5]],
  enCurso: (carril, azar) => carril === 'U1' ? 'U1' : azar() < .7 ? 'S1' : 'P2',
  VADO: ['SPn>U1', 'SPs>U1', 'U1>SPn', 'U1>SPs'], fases: fasesConMasAutos,
  /** Alto del piso: la calle queda más baja que el campus y el vado los une. */
  piso: (patio, x) => !patio ? COTA.calle : x < -369 ? COTA.calle + (COTA.patio - COTA.calle) * Math.max(0, Math.min(1, (x + 376.5) / 7)) : COTA.patio,
};

anotarEncuentros(CARRILES, VUELTAS);

// ───── Senderos ─────
const PASO = 6, LADO = 2;
/** Franja a pie dentro de cada estacionamiento: corre a un lado del pasillo y se une a los andadores por los pasos que ya existen. */
export const SENDEROS = (() => {
  const nodos = [], aristas = [], nodo = (x, z, patio = true) => { nodos.push({x, z, patio}); return nodos.length - 1; }, unir = (a, b, cruza = false) => aristas.push([a, b, cruza]);
  const orilla = {}; for (const k of Object.values(CARRILES)) if (k.lote) { const n = Math.max(1, Math.round(k.c.largo / PASO)); let previo = null; orilla[k.id] = []; for (let i = 0; i <= n; i++) { const [x, z] = k.c.en(Math.min(k.c.largo - .01, k.c.largo * i / n), LADO), id = nodo(x, z); if (previo !== null) unir(previo, id); orilla[k.id].push(id); previo = id; } }
  const linea = (x0, x1, z) => { const n = Math.ceil(Math.abs(x1 - x0) / PASO), l = []; for (let i = 0; i <= n; i++) { l.push(nodo(x0 + (x1 - x0) * i / n, z)); if (i) unir(l[i - 1], l[i]); } return l; };
  const cerca = (lista, x, z) => lista.reduce((m, id) => { const e = Math.hypot(nodos[id].x - x, nodos[id].z - z); return e < m[1] ? [id, e] : m; }, [null, Infinity])[0];
  const enlazar = [], borde = linea(-347, -139, -82), punta = (id, x) => unir(cerca(orilla[id], x, -84), cerca(borde, x, -82));
  punta('A1', -346); punta('A1', -332); punta('A3', -311); punta('V2', -297); for (const [id, x] of PASILLOS_D) punta(id, x);
  // Pasos a través de la vía sur: al andador de D y E y a los dos cruces del frente de A.
  for (const [x, red] of [[-148.8, 'n28'], [-314.4, 'n129']]) { const a = nodo(x, -72); unir(cerca(borde, x, -82), a, true); enlazar.push([a, red]); }
  const ab = orilla.AB; enlazar.push([ab[0], 'n129'], [ab.at(-1), 'n128']);
  const u = orilla.U1, hueco = nodo(-323, 85.5); unir(cerca(u, -323, 92), hueco); enlazar.push([hueco, 'n136']); const hueco2 = nodo(-287.6, 85.5); unir(cerca(u, -287.6, 92), hueco2); enlazar.push([hueco2, 'n9']);
  const k = linea(31, 97, -20.4); for (const [id, x] of [['K1', 36], ['K2', 59], ['K3', 75], ['K4', 98]]) unir(cerca(orilla[id], x, -22), cerca(k, x, -20.4));
  for (const x of [58.4, 95]) { const a = nodo(x, -9.5); unir(cerca(k, x, -20), a, true); enlazar.push([a, x < 60 ? 'n131' : [x, -7, 'n131', 'n132']]); } enlazar.push([k[0], 'n43']);
  return {nodos, aristas, enlazar, orilla};
})();
