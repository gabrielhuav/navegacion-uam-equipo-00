import {Combinador} from 'geometria';

// Reserva fija del frente de Vasco de Quiroga. Cubre el acceso rodado del
// poniente y la portería existente, no representa una segunda boca de entrada.
export const FRENTE_PORTERIA = [-49.1, -8.5];
const corto = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const interp = (a, b, t) => a + (b - a) * t;

export function bordeOriente(anillo, z) {
  const xs = [];
  for (let i = 1; i < anillo.length; i++) {
    const [xa, za] = anillo[i - 1], [xb, zb] = anillo[i];
    if (z < Math.min(za, zb) || z > Math.max(za, zb)) continue;
    if (za === zb) xs.push(xa, xb);
    else xs.push(interp(xa, xb, (z - za) / (zb - za)));
  }
  return Math.max(...xs);
}

export function tramosPerimetro(anillo, niveles = [], trazado = anillo) {
  const tramos = [], bocas = [];
  for (let i = 1; i < anillo.length; i++) {
    const a = anillo[i - 1], b = anillo[i], [ax, az] = a, [bx, bz] = b;
    if (corto(a, b) < .01) continue;
    const frente = Math.max(az, bz) < -174;
    const oeste = !frente && Math.max(ax, bx) < -50 && Math.min(az, bz) < 45.2;
    const oriente = !frente && Math.min(ax, bx) > 55;
    const cortes = [0, 1], insertar = t => { if (t > 0 && t < 1) cortes.push(t); };
    if (frente && bx !== ax) FRENTE_PORTERIA.forEach(x => insertar((x - ax) / (bx - ax)));
    if (oriente) {
      const za = trazado[i - 1][1], zb = trazado[i][1];
      if (za !== zb) niveles.forEach(z => insertar((z - za) / (zb - za)));
    }
    cortes.sort((x, y) => x - y);
    const en = t => [interp(ax, bx, t), interp(az, bz, t)];
    for (let j = 1; j < cortes.length; j++) {
      const t = cortes[j - 1], u = cortes[j], x = en((t + u) / 2)[0];
      const inicio = en(t), fin = en(u), largo = corto(inicio, fin);
      if (largo < 1e-7) continue;
      const pieza = {inicio, fin, largo, indice: i, t, u, tipo: frente ? 'frente' : oeste ? 'muro' : oriente ? 'oriente' : 'posterior'};
      (frente && x > FRENTE_PORTERIA[0] && x < FRENTE_PORTERIA[1] ? bocas : tramos).push(pieza);
    }
  }
  return {tramos, bocas};
}

function lineaInterior(anillo, reserva) {
  const borde = anillo.slice(0, -1), n = borde.length;
  const area = borde.reduce((s, a, i) => {
    const b = borde[(i + 1) % n];
    return s + a[0] * b[1] - a[1] * b[0];
  }, 0);
  const signo = Math.sign(area);
  const normal = (a, b) => {
    const l = corto(a, b) || 1;
    return [-(b[1] - a[1]) * signo / l, (b[0] - a[0]) * signo / l];
  };
  const interior = borde.map((v, i) => {
    const a = normal(borde[(i - 1 + n) % n], v), b = normal(v, borde[(i + 1) % n]);
    const k = reserva / Math.max(.28, 1 + a[0] * b[0] + a[1] * b[1]);
    return [v[0] + k * (a[0] + b[0]), v[1] + k * (a[1] + b[1])];
  });
  return [...interior, interior[0]];
}

export function construirPerimetro(grupo, anillo, cerros, torrePorteria, material) {
  const niveles = cerros.flatMap(c => c.estaciones);
  const interior = lineaInterior(anillo, .41);
  const {tramos, bocas} = tramosPerimetro(anillo, niveles, interior);
  const cota = ([x, z]) => Math.max(.1, ...cerros.map(c => c.cota(x, z)));
  const situar = (i, t) => interior[i - 1].map((n, k) => interp(n, interior[i][k], t));
  const juegos = new Map();
  const juego = exterior => {
    if (!juegos.has(exterior)) juegos.set(exterior, {metales: {}, pared: new Combinador(), coronacion: new Combinador(), juntas: new Combinador()});
    return juegos.get(exterior);
  };
  let finOrienteAnterior = null;
  const barrera = (a, b, tipo, exterior = false) => {
    const {metales, pared, coronacion, juntas} = juego(exterior), yA = cota(a), yB = cota(b);
    const [ax, az] = a, [bx, bz] = b, l = corto(a, b);
    if (l < .04) return;
    const p = t => [interp(ax, bx, t), interp(yA, yB, t), interp(az, bz, t)];
    const alza = (p, h) => [p[0], p[1] + h, p[2]];
    if (tipo === 'muro') {
      // 0088: cara mineral en el corte junto a la vialidad poniente. Las
      // cotas de esta cara esquemática no representan el terreno vecino.
      const alto = p => p[2] < -145 ? 1.45 : p[2] < -65 ? interp(1.45, 2.0, (p[2] + 145) / 80)
        : interp(2.0, 1.18, Math.min(1, (p[2] + 65) / 132));
      const rumbo = [-(bz - az) / l, (bx - ax) / l];
      const lados = (p, y, w) => [-1, 1].map(s => [p[0] + rumbo[0] * w * s, y, p[2] + rumbo[1] * w * s]);
      const n = Math.ceil(l / 4.5);
      for (let i = 0; i < n; i++) {
        const p0 = p(i / n), p1 = p((i + 1) / n);
        const [a0, a1] = lados(p0, p0[1] - .18, .27),
          [b0, b1] = lados(p1, p1[1] - .18, .27),
          [a2, a3] = lados(p0, p0[1] + alto(p0), .17),
          [b2, b3] = lados(p1, p1[1] + alto(p1), .17);
        pared.cuadro(a0, a2, b2, b0).cuadro(a1, b1, b3, a3);
        if (i === 0) pared.cuadro(a0, a1, a3, a2);
        if (i === n - 1) pared.cuadro(b0, b2, b3, b1);
        coronacion.viga(alza(p0, alto(p0)), alza(p1, alto(p1)), .43, .14);
        if (i) juntas.viga([a0[0] + rumbo[0] * -.018, a0[1], a0[2] + rumbo[1] * -.018],
          [a2[0] + rumbo[0] * -.018, a2[1] - .04, a2[2] + rumbo[1] * -.018], .04);
      }
      return;
    }
    const metal = metales[tipo] ??= new Combinador();
    const frontal = tipo === 'frente', h = frontal ? 2.15 : 1.68, paso = frontal ? .37 : .61;
    const paneles = Math.max(1, Math.ceil(l / 3));
    const perfil = [];
    const compartePoste = tipo === 'oriente' && finOrienteAnterior && corto(a, finOrienteAnterior) < 1e-6;
    if (tipo === 'oriente') finOrienteAnterior = b;
    const sobreTerreno = t => {
      const v = p(t);
      if (tipo === 'oriente') {
        v[1] = cota([v[0], v[2]]);
        perfil.push(v);
      }
      return v;
    };
    const travesanos = (inicio, fin) => {
      for (const rail of [.24, h - .2]) metal.viga(alza(inicio, rail), alza(fin, rail), frontal ? .085 : .055);
    };
    if (tipo !== 'oriente') travesanos(p(0), p(1));
    for (let i = 0; i <= paneles; i++) {
      const v = sobreTerreno(i / paneles), w = frontal ? .14 : .105;
      if (i > 0 || !compartePoste) metal.viga(alza(v, -.06), alza(v, h), w);
      if (i === paneles) break;
      const n = Math.max(1, Math.ceil(l / paneles / paso));
      for (let j = 1; j < n; j++) {
        const q = sobreTerreno((i + j / n) / paneles);
        metal.viga(alza(q, .12), alza(q, h - .035), frontal ? .071 : .052);
      }
    }
    // Los postes y barrotes son equidistantes en planta. Se unen los paños
    // que quedan a menos de 1.5 cm de un solo travesaño recto.
    function travesanosDelPerfil(inicio, fin) {
      let quiebre = inicio, errorMaximo = .015;
      for (let i = inicio + 1; i < fin; i++) {
        const y = interp(perfil[inicio][1], perfil[fin][1], (i - inicio) / (fin - inicio));
        const error = Math.abs(perfil[i][1] - y);
        if (error > errorMaximo) { quiebre = i; errorMaximo = error; }
      }
      if (quiebre === inicio) travesanos(perfil[inicio], perfil[fin]);
      else {
        travesanosDelPerfil(inicio, quiebre);
        travesanosDelPerfil(quiebre, fin);
      }
    }
    if (perfil.length) travesanosDelPerfil(0, perfil.length - 1);
  };
  for (const t of tramos) barrera(situar(t.indice, t.t), situar(t.indice, t.u), t.tipo);
  // La aleta corta enlaza la reja fija con el ala del tótem. Solo se dibuja
  // si la portería activa sigue en su emplazamiento de Vasco de Quiroga.
  if (torrePorteria && bocas.length) {
    const puntos = bocas.flatMap(t => [situar(t.indice, t.t), situar(t.indice, t.u)]);
    const remate = puntos.reduce((a, b) => a[0] > b[0] ? a : b);
    if (corto(remate, torrePorteria) < 9 && torrePorteria[0] < remate[0] + .5) {
      barrera(remate, torrePorteria, 'frente', true);
      const entrada = puntos.reduce((a, b) => a[0] < b[0] ? a : b);
      // El ala de poniente acompaña la calzada sin cruzarla. Las barras
      // de la portería existente y sus pasos peatonales se dejan intactos.
      if (torrePorteria[1] < remate[1] - 1) barrera(entrada, [entrada[0], entrada[1] - 7.4], 'muro', true);
    }
  }
  const nombres = {frente: 'Reja_frente_Vasco_de_Quiroga', oriente: 'Cerco_sobre_borde_del_talud', posterior: 'Cerco_posterior_trazo_aproximado'};
  for (const [exterior, {metales, pared, coronacion, juntas}] of juegos) {
    const destino = exterior ? new grupo.constructor() : grupo;
    if (exterior) {
      destino.name = 'Aletas_exteriores_porteria_Vasco';
      destino.userData.fueraDelPredio = true;
      grupo.add(destino);
    }
    const sufijo = exterior ? '_aleta' : '';
    pared.malla(destino, 'Muro_poniente_de_contencion_aproximado' + sufijo, material('#a4a59b'));
    coronacion.malla(destino, 'Remate_muro_poniente' + sufijo, material('#c0c1b6'));
    juntas.malla(destino, 'Juntas_muro_poniente' + sufijo, material('#848980'), {sombra: false});
    for (const [tipo, mesh] of Object.entries(metales))
      mesh.malla(destino, nombres[tipo] + sufijo, material(tipo === 'frente' ? '#353e39' : '#626c65'), {sombra: tipo === 'frente'});
  }
  const suma = lista => lista.reduce((n, t) => n + t.largo, 0);
  grupo.userData = {approximate: true, source: 'OSM 370898699; fotos 0014, 0018, 0088; cotas y tramos no visibles esquemáticos',
    longitudAnillo: suma(tramos) + suma(bocas), longitudCerramientoFijo: suma(tramos), reservaPorteria: suma(bocas)};
}
