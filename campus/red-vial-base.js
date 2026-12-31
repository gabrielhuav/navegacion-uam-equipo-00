// red-vial-base.js · Herramientas para trazar los carriles de una unidad: curvas, vueltas y encuentros. Sin three.
// red-vial-azc.js (Azcapotzalco) y campus-<unidad>/red-vial.js las usan; trafico-azc.js mueve los vehículos sobre el resultado.

/** Polilínea con avance acumulado. `en(s, d)`: [x, z, ux, uz] a `s` del inicio y `d` a la derecha del sentido. */
export function curva(puntos) {
  const p = puntos.filter((q, i) => !i || Math.hypot(q[0] - puntos[i - 1][0], q[1] - puntos[i - 1][1]) > 1e-3).map(q => [q[0], q[1]]), s = [0];
  for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const buscar = x => { let a = 1, b = p.length - 1; while (a < b) { const m = (a + b) >> 1; if (s[m] < x) a = m + 1; else b = m; } return a; };
  return {p, s, largo: s.at(-1),
    en(x, d = 0, q = [0, 0, 0, 0]) {
      const i = buscar(x), l = s[i] - s[i - 1], a = p[i - 1], b = p[i], ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, t = x - s[i - 1];
      q[0] = a[0] + ux * t - uz * d; q[1] = a[1] + uz * t + ux * d; q[2] = ux; q[3] = uz; return q;
    },
    /** [avance, distancia] del punto de la polilínea más cercano a (x, z). */
    cerca(x, z) {
      let m = [0, Infinity];
      for (let i = 1; i < p.length; i++) {
        const [a, b] = [p[i - 1], p[i]], l = s[i] - s[i - 1], t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / (l * l)));
        const e = Math.hypot(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - z); if (e < m[1]) m = [s[i - 1] + t * l, e];
      }
      return m;
    }};
}
/** Redondea las esquinas de una polilínea sin mover sus extremos. */
export function redondear(p, radio = 4, veces = 3) {
  for (let k = 0; k < veces; k++) {
    const q = [p[0]];
    for (let i = 1; i < p.length; i++) {
      const [a, b] = [p[i - 1], p[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), f = Math.min(.25, radio / L);
      if (i > 1) q.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); if (i < p.length - 1) q.push([b[0] - (b[0] - a[0]) * f, b[1] - (b[1] - a[1]) * f]);
    }
    q.push(p.at(-1)); p = q;
  }
  return p;
}
/** Curva de vuelta entre dos posiciones con rumbo [x, z, ux, uz]. */
export function vuelta(a, b, tension = .42) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) * tension, p1 = [a[0] + a[2] * l, a[1] + a[3] * l], p2 = [b[0] - b[2] * l, b[1] - b[3] * l];
  return Array.from({length: 13}, (_, i) => { const t = i / 12, u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * b[k]); });
}

/** Polilínea a `d` metros a la derecha de otra. */
export function paralela(p, d) {
  const c = curva(p); return p.map((q, i) => { const a = c.en(Math.max(.01, c.s[i] - .5)), b = c.en(Math.min(c.largo - .01, c.s[i] + .5)), ux = a[2] + b[2], uz = a[3] + b[3], l = Math.hypot(ux, uz); return [q[0] - uz / l * d, q[1] + ux / l * d]; });
}

// ───── Encuentros entre trayectorias ─────
/** Anota en cada vuelta los carriles que atraviesa (`cruza`) y las vueltas con las que se estorba (`choca`). */
export function anotarEncuentros(CARRILES, VUELTAS) {
  const muestras = new Map(), puntosDe = (id, c) => { if (!muestras.has(id)) { const l = []; for (let s = 0; s <= c.largo; s += 1) l.push([s, ...c.en(s)]); muestras.set(id, l); } return muestras.get(id); };
  const caja = l => l.reduce((b, q) => [Math.min(b[0], q[1]), Math.min(b[1], q[2]), Math.max(b[2], q[1]), Math.max(b[3], q[2])], [Infinity, Infinity, -Infinity, -Infinity]);
  const JUNTOS = 2.15;
  /** Tramo de `B` que queda a menos de 2,15 de `A`: [sA0, sA1, sB0, sB1] o null. */
  function encuentro(a, b) {
    const p = caja(a), q = caja(b); if (p[0] > q[2] + 3 || q[0] > p[2] + 3 || p[1] > q[3] + 3 || q[1] > p[3] + 3) return null;
    let r = null; for (const [s, x, z] of a) for (const [t, u, w] of b) if ((x - u) ** 2 + (z - w) ** 2 < JUNTOS * JUNTOS) r = r ? [Math.min(r[0], s), Math.max(r[1], s), Math.min(r[2], t), Math.max(r[3], t)] : [s, s, t, t];
    return r;
  }
  for (const g of VUELTAS) {
    const mia = puntosDe(g.id, g.c); g.cruza = []; g.choca = [];
    // Carriles que atraviesa (los de sus extremos se revisan aparte).
    for (const k of Object.values(CARRILES)) if (k.id !== g.de && k.id !== g.a) { const r = encuentro(mia, puntosDe(k.id, k.c)); if (r) g.cruza.push({id: k.id, desde: r[2], hasta: r[3], mio: r[0], fin: r[1]}); }
    for (const h of VUELTAS) if (h !== g && h.de !== g.de) { const r = encuentro(mia, puntosDe(h.id, h.c)); if (r) g.choca.push({id: h.id, hasta: r[3], mio: r[0]}); }
  }
}

// ───── Unidades ─────
/**
 * Trazado de una unidad: `carril(id, puntos, v, extra)` y `girar(de, a, en, antes, luego, v)` como en Azcapotzalco, y `cerrar(reglas)` al final.
 * extra: {lote: pasillo con cajones, patio: false en la calle, fila: vehículos que caben antes de que la calle deje de recibir más, y: altura fija}.
 */
export function crearTrazo() {
  const CARRILES = {}, VUELTAS = [];
  const carril = (id, puntos, v, extra = {}) => { CARRILES[id] = {id, c: curva(puntos), v, patio: true, ...extra}; return CARRILES[id]; };
  const nueva = (de, a, s0, s1, puntos, v, extra = {}) => VUELTAS.push({id: de + '>' + a, de, a, s0, s1, c: curva(puntos), v, patio: CARRILES[de].patio || CARRILES[a].patio, ...extra});
  function girar(de, a, en = null, antes = 5, luego = 5, v = 3.6, extra = {}) {
    const A = CARRILES[de].c, B = CARRILES[a].c, sa = en ? A.cerca(...en)[0] : A.largo, sb = en ? B.cerca(...en)[0] : 0;
    const s0 = Math.max(.01, A.largo - sa < antes + 1 ? A.largo : sa - antes), s1 = Math.min(B.largo - .01, sb < 1 ? 0 : sb + luego); nueva(de, a, s0, s1, vuelta(A.en(s0), B.en(s1)), v, extra);
  }
  /** Dos sentidos sobre un mismo eje: `ida` lo recorre como está escrito y `vuelta` al revés; cada uno a `d` metros a la derecha de su sentido. */
  function doble(ida, regreso, eje, d, v, extra = {}) { carril(ida, paralela(eje, d), v, extra); carril(regreso, paralela([...eje].reverse(), d), v, extra); }
  /** Franja a pie a un lado de cada pasillo. trafico-azc.js la une al andador más cercano. */
  function senderos(lado = 2, paso = 6) {
    const nodos = [], aristas = [], orilla = {};
    for (const k of Object.values(CARRILES)) if (k.lote) { const n = Math.max(1, Math.round(k.c.largo / paso)), d = k.sendero ?? lado; let previo = null; orilla[k.id] = []; for (let i = 0; i <= n; i++) { const [x, z] = k.c.en(Math.min(k.c.largo - .01, k.c.largo * i / n), d); nodos.push({x, z, patio: true}); const id = nodos.length - 1; if (previo !== null) aristas.push([previo, id, false]); orilla[k.id].push(id); previo = id; } }
    return {nodos, aristas, enlazar: [], orilla, automatico: true};
  }
  return {CARRILES, VUELTAS, carril, doble, nueva, girar, cerrar({plumas = [], reglas = {}} = {}) {
    anotarEncuentros(CARRILES, VUELTAS); const VUELTA = Object.fromEntries(VUELTAS.map(g => [g.id, g]));
    const PLUMAS = plumas.map(([pieza, x, base, id, z]) => ({pieza, x, base, id, s: CARRILES[id].c.cerca(x, z)[0]}));
    const FILA = Object.fromEntries(Object.values(CARRILES).filter(k => k.fila).map(k => [k.id, k.fila]));
    return {CARRILES, VUELTAS, VUELTA, ALTOS: [], PLUMAS, ANGOSTOS: [], SENDEROS: senderos(), COTA: {calle: 0, patio: 0}, REGLAS: {FILA, BAJADAS: [], ...reglas}};
  }};
}

/**
 * Reglas de las unidades sin semáforos: el tránsito sigue por su calle, las visitas entran por las puertas y los taxis se orillan junto a un acceso a pie.
 * calles: {id: vehículos por minuto en nivel medio}. entradas y salidas: [[calle, peso]] o una función del pasillo. bajadas: {carril, en: [x, z], nodo, paso: [[x, z]…]}.
 * cotas: altura del piso a lo largo de cada carril y de cada nodo a pie, medida sobre el modelo con «capturar-nodo.mjs cotas».
 */
export function reglasDeUnidad(trazo, {calles, entradas, salidas, enCurso, raiz, bajadas = [], visitas = 9, rotan = 24, cotas = {}, angulo = .74, avenidas = [], peatones = {bajo: 24, medio: 46, alto: 80}}) {
  const {CARRILES} = trazo, lista = Object.entries(calles), nivel = (k, tope) => ({visitas: visitas * k, bajan: 1.5 * k, ...Object.fromEntries(lista.map(([id, n]) => [id, Math.min(tope, n * k)]))});
  const perfil = (id, s) => { const p = cotas.carriles?.[id]; if (!p) return 0; let i = 1; while (i < p.length - 1 && p[i][0] < s) i++; const a = p[i - 1], b = p[i] ?? a; return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0] || 1))); };
  const BAJADAS = bajadas.map(({carril, en, nodo, paso = [], desde}) => { const c = CARRILES[carril].c; return {carril, s: c.cerca(...en)[0], nodo, desde: desde ?? [[carril, 1]],
    camino: (_, n, p, k) => { const y = perfil(carril, c.cerca(p[0], p[1])[0]), q = d => ({x: p[0] + p[2] * k - p[3] * d, z: p[1] + p[3] * k + p[2] * d, y: y + (d > 2 ? .12 : 0), calle: 0}); return [q(1.6), q(3), ...paso.map(([x, z]) => ({x, z, y: n.y, calle: 0}))]; }}; });
  return {
    NIVELES: {bajo: nivel(.5, 8), medio: nivel(1, 15), alto: nivel(1.45, 18)}, PEATONES: peatones, ROTAN: rotan, RAIZ: raiz, ANGULO: angulo, D_MIN: 4.1, BAJADAS, ALTO_PIE: id => cotas.pie?.[id],
    DE_PASO: lista.map(([id]) => [id, id]), fuentes: Object.fromEntries(lista.map(([id], i) => [id, 1 + i % 3])), DESTINO: Object.fromEntries(lista.map(([id]) => [id, [[id, 1]]])),
    via: origen => avenidas.includes(origen) ? 'avenida' : 'calle', viaInicial: origen => avenidas.includes(origen) ? 'avenida' : 'calle',
    LLEGAN: carril => typeof entradas === 'function' ? entradas(carril) : entradas, SE_VAN: carril => typeof salidas === 'function' ? salidas(carril) : salidas,
    inicial: tasa => lista.map(([id]) => [id, tasa[id] * CARRILES[id].c.largo / 60 / CARRILES[id].v * 1.25]), enCurso, perfil,
    /** Altura de un vehículo: la del carril que pisa; en una vuelta o un cajón, entre la de donde sale y la de donde llega. */
    piso: (patio, x, z, v, tr) => {
      if (!tr) { const m = v.lugar.m, a = perfil(m.carril, m.s), t = v.u / m.c.largo; return a + ((v.lugar.y ?? a) - a) * t; }
      if (!tr.de) return perfil(tr.id, v.s); const t = Math.max(0, Math.min(1, v.s / tr.c.largo)), a = perfil(tr.de, tr.s0); return a + (perfil(tr.a, tr.s1) - a) * t;
    },
  };
}
