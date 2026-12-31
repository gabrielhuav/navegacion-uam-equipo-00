// vista-unidad.js · Capa de vista común de Cuajimalpa, Iztapalapa, Lerma y Xochimilco.
// Reúne lo que en Azcapotzalco está repartido en app.js: cielo con hora del día (efectos.js), acabados y azoteas observadas
// (acabado-vista.js), arbolado y autos (vida-vista.js) y el suelo observado en la imagen aérea.
// Sólo vista: todo cuelga de `scene` o se inyecta en el sombreador. Nada entra a `world`, de modo que el GLB, el plano 2D y
// campus_editado.json salen igual que antes y la app móvil no cambia.
import * as THREE from 'three';
import {createEfectos, formatoHora} from 'efectos';
import {crearAcabado, tonoAzotea} from 'acabado-vista';
import {crearVida, crearAcumulador} from 'vida-vista';
import {crearFusion, CAPA_PIEZAS} from 'fusion-vista';
import {cajonesDe, cancha, mallaDeRayas} from 'estacionados-unidad';
import {crearTraficoAzc} from 'trafico-azc-visor';
import {maniobra} from 'trafico-azc';
import {crearCalidad} from 'calidad-visor';
import * as redVial from 'red-vial';

// Suelo observado: superficies que la imagen aérea muestra y el modelo no trae (estacionamientos, plazas, canchas…).
// tipo → [color, clase de acabado, admite árboles observados].
const SUELO = {
  asfalto:         ['#4b4e51', 'asfalto',   false],
  estacionamiento: ['#505356', 'asfalto',   false],
  pavimento:       ['#c8c1ad', 'concreto',  true],
  concreto:        ['#b7b4a8', 'concreto',  true],
  adoquin:         ['#a8776a', 'terracota', true],
  tierra:          ['#9c8660', 'pasto',     true],
  pasto:           ['#86a474', 'pasto',     true],
  cancha:          ['#3f8a5c', 'pintura',   false],
  tartan:          ['#a5533f', 'pintura',   false],
  duela:           ['#4d7fb0', 'pintura',   false],
  agua:            ['#5d8a95', 'pintura',   false],
  huella:          ['#b4b5ad', 'concreto',  false],   // construcción visible en la imagen y ausente del modelo: volumen bajo de contexto
};

const dentro = (x, z, poly) => { let v = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j];
    if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) v = !v; }
  return v; };
const azarDe = semilla => { let s = semilla >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };

// El visor autónomo incorpora los segmentos sin duplicar la edición de rutas.
async function redPeatonal() {
  const copia = document.getElementById('red-peatonal');
  return copia ? JSON.parse(copia.textContent) : (await fetch('./rutas.json', {cache: 'no-store'})).json();
}
/** Carriles de la unidad (red-vial.js): distancia al más cercano y cota del pavimento en ese punto. */
const {CARRILES, VUELTAS, REGLAS, CALLES = []} = redVial, TRAMOS = [...Object.values(CARRILES), ...VUELTAS];
function carrilCercano(x, z, tope = 1e9, lista = TRAMOS) { let m = null; for (const k of lista) { const [s, d] = k.c.cerca(x, z); if (d < tope) { tope = d; m = {k, s, d}; } } return m; }
/** ¿Un auto en (x, z) deja libre el paso de los carriles? */
function dejaPaso(x, z, giro) { const s = Math.sin(giro) * 2.2, c = Math.cos(giro) * 2.2; for (const f of [-1, -.5, 0, .5, 1]) if (carrilCercano(x + s * f, z + c * f, 1.65)) return false; return true; }
/** Franja continua a lo largo de una polilínea. */
function franja(puntos, ancho, y) {
  const pos = [], idx = []; puntos.forEach((p, i) => { const a = puntos[Math.max(0, i - 1)], b = puntos[Math.min(puntos.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L * ancho / 2, nz = (b[0] - a[0]) / L * ancho / 2; pos.push(p[0] + nx, y, p[1] + nz, p[0] - nx, y, p[1] - nz); if (i) idx.push(2 * i - 2, 2 * i, 2 * i - 1, 2 * i - 1, 2 * i, 2 * i + 1); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export async function ejesPeatonales() {
  const copia = document.getElementById('ejes-peatonales');
  if (copia) return JSON.parse(copia.textContent);
  const red = await (await fetch('./rutas.json', {cache: 'no-store'})).json();
  const puntos = new Map(red.nodos.map(n => [n.id, [n.x, n.z]]));
  return red.aristas.map(a => [puntos.get(a.de), puntos.get(a.a)]);
}

// Prueba en planta del rectángulo completo, incluidas las hileras oblicuas.
// En el marco local del auto o raya, los ejes de separación son sus dos
// lados y la normal del segmento. También se detecta un objeto interior.
export function reservaEstacionamiento(data, X, Z, observados, ejes) {
  const rect = ([a, b, c, d]) => [[a,b], [a,d], [c,d], [c,b]];
  const areas = [
    ...data.buildings.flatMap(b => (b.polygons || b.rects.map(rect)).map(p =>
      p.map(([u,v]) => [X(u) + (b.offsetX || 0), Z(v) + (b.offsetZ || 0)]))),
    ...observados.filter(s => s.tipo === 'huella' || s.reemplaza).map(s => s.puntos),
    ...data.paths.map(r => rect(r).map(([u,v]) => [X(u), Z(v)])),
  ];
  return fueraDe(areas, ejes);
}

function fueraDe(areas, ejes = []) {
  const segmentos = [...ejes, ...areas.flatMap(p => p.map((a,i) => [a, p[(i+1) % p.length]]))];
  return (x, z, giro, ancho, largo) => {
    const c = Math.cos(giro), s = Math.sin(giro), w = ancho / 2, h = largo / 2;
    if (areas.some(p => dentro(x, z, p))) return false;
    return !segmentos.some(([[ax,az],[bx,bz]]) => {
      const u = (ax-x)*c - (az-z)*s, v = (ax-x)*s + (az-z)*c;
      const r = (bx-x)*c - (bz-z)*s, t = (bx-x)*s + (bz-z)*c;
      if (Math.min(u,r) > w || Math.max(u,r) < -w || Math.min(v,t) > h || Math.max(v,t) < -h) return false;
      return Math.abs(u*t - v*r) <= w*Math.abs(t-v) + h*Math.abs(r-u);
    });
  };
}

/** Para juntar piezas de una unidad que trae sus propios sombreadores: los materiales lisos se unen por su aspecto y los que llevan sombreador, sólo entre piezas del mismo material. */
function conSombreadorPropio() {
  const propio = m => Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile');
  return {claveDe: m => propio(m) ? m.uuid : 'liso' + m.roughness, esCopa: () => false,
    gemelo(m) { const g = m.clone(); g.color.set('#ffffff'); g.vertexColors = true; if (propio(m)) { g.onBeforeCompile = m.onBeforeCompile; g.customProgramCacheKey = m.customProgramCacheKey; } return g; }};
}

/**
 * renderer, scene, hemi, sun: los del visor. getCamera(): cámara activa. plano: {xMin, xMax, zMin, zMax}.
 * referencia: módulo referencia-aerea.js de la unidad ({AZOTEAS, ARBOLADO, HILERAS, ARBOLES, CLAROS, SETOS, SUELOS, TONOS_HUELLA}).
 * efectos: instancia propia de createEfectos si la unidad ya la tiene (Cuajimalpa); si no, se crea aquí.
 * opciones: {efectos: {...createEfectos}, ocupacion, alturaSuelos, acabado, autosDelModelo, autosDecorativos(mundo), sombreadoresPropios}. Con `acabado: false` no se tocan los
 * materiales ni las azoteas del modelo y con `autosDelModelo: false` no se llenan sus cajones (Cuajimalpa ya trae ambos).
 */
export function crearVistaUnidad({renderer, scene, hemi, sun, getCamera, plano, referencia = {}, efectos = null, opciones = {}}) {
  efectos = efectos || createEfectos({renderer, scene, getCamera, getSun: () => sun, hemi, fog: scene.fog,
    opciones: {exposicion: .8, ambiente: .62, exposicionNoche: 1.9, ambienteNoche: 2.6, entornoIntensidad: .2, ...(opciones.efectos || {})}});
  const acabado = crearAcabado({scene});
  const vida = crearVida({scene, vestir: acabado.vestir, celda: 90});   // arbolado por celdas: lo que queda fuera de cuadro no se dibuja
  // Tráfico, autos de los cajones y gente a pie: el mismo motor de Azcapotzalco con los carriles de esta unidad.
  const trafico = crearTraficoAzc(), calles = new THREE.Group(); calles.name = 'Calles_vistas_en_Maps'; vida.grupo.add(trafico.grupo, calles);
  redPeatonal().then(red => trafico.configurarRed(red)).catch(() => {});
  // Piezas lisas del modelo juntas por sectores, como en Azcapotzalco. Cuajimalpa dibuja con sombreadores propios y no la usa.
  const fusion = opciones.acabado === false ? opciones.sombreadoresPropios ? crearFusion({scene, acabado: conSombreadorPropio(), celda: 90}) : null : crearFusion({scene, acabado});
  const suelos = new THREE.Group(); suelos.name = 'Suelo_observado_del_visor'; scene.add(suelos);
  const materiales = new Map();
  const material = (tipo, tono) => {   // `tono`: color observado de esa superficie, si difiere del habitual de su tipo
    const clave = tipo + (tono || '');
    if (!materiales.has(clave)) {
      const [color, clase] = SUELO[tipo] || SUELO.pavimento;
      const m = new THREE.MeshStandardMaterial({color: tono || color, roughness: .92, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6});
      acabado.vestir(m, tono ? 'terracota' : clase); materiales.set(clave, m);   // con tono propio, grano neutro de concreto
    }
    return materiales.get(clave);
  };
  let resumen = {}, calidad = null, lugaresDelTrafico = [];
  // Piezas del modelo que el cotejo XYZ contradice: se ocultan en el visor; el plano y el GLB las conservan.
  let escondidas = []; const esconder = si => { for (const o of escondidas) o.visible = !si; };
  let ultimo = {world: null, vegetation: null, altura: null, observados: []};   // lo último que vistió `vestir`, para `exportable`

  const cubiertas = new Map();
  const cubierta = color => {
    if (!cubiertas.has(color)) { const m = new THREE.MeshStandardMaterial({color, roughness: .9, metalness: 0}); acabado.vestir(m, 'concreto'); cubiertas.set(color, m); }
    return cubiertas.get(color);
  };
  const muro = new THREE.MeshStandardMaterial({color: '#c4c1b6', roughness: .95, metalness: 0}); acabado.vestir(muro, 'concreto');

  /**
   * Dibuja las superficies observadas como láminas a ras de suelo, en el orden dado (las últimas quedan encima).
   * Las «huellas» (construcciones que la imagen muestra y el modelo no tiene) se levantan como volúmenes bajos de contexto:
   * planta y tono de cubierta observados, altura supuesta (`alto`, 3.6 m si no se indica). No son edificios del modelo.
   */
  function tenderSuelos(lista, altura, rayas = []) {
    for (const m of suelos.children) m.geometry.dispose();
    suelos.clear();
    let nHuella = 0;
    lista.forEach((s, i) => {
      if (!s.puntos || s.puntos.length < 3) return;
      const forma = new THREE.Shape();
      s.puntos.forEach((p, k) => k ? forma.lineTo(p[0], -p[1]) : forma.moveTo(p[0], -p[1]));
      forma.closePath();
      const cx = s.puntos.reduce((a, p) => a + p[0], 0) / s.puntos.length, cz = s.puntos.reduce((a, p) => a + p[1], 0) / s.puntos.length;
      const piso = altura ? altura(cx, cz) || 0 : 0;
      let malla;
      if (s.tipo === 'huella') {
        const tono = s.color || referencia.TONOS_HUELLA?.[nHuella] || SUELO.huella[0]; nHuella++;
        malla = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, {depth: s.alto ?? 3.6, bevelEnabled: false}), [cubierta(tono), muro]);
        malla.position.y = piso + (s.base ?? 0); malla.castShadow = true;
        malla.userData = {aproximado: true, uso: 'Construcción observada en la imagen aérea y sin levantamiento: volumen de contexto con altura supuesta. No forma parte del modelo exportado.'};
      } else {
        malla = new THREE.Mesh(new THREE.ShapeGeometry(forma), material(s.tipo, s.color));
        malla.position.y = piso + (s.y ?? opciones.alturaSuelos ?? .125) + i * .0006;   // `y`: sobre qué cota del modelo se apoya
        malla.renderOrder = 1;
        malla.userData = {aproximado: true, uso: 'Superficie observada en la imagen aérea; no forma parte del modelo exportado.'};
      }
      malla.rotation.x = -Math.PI / 2; malla.receiveShadow = true; malla.name = 'Suelo_observado_' + s.tipo;
      suelos.add(malla);
    });
    if (rayas.length) suelos.add(mallaDeRayas(rayas, (x, z, y) => (altura ? altura(x, z) || 0 : 0) + (y ?? opciones.alturaSuelos ?? .125) + lista.length * .0006 + .012));
  }

  /** Autos decorativos en los estacionamientos observados: hileras dobles con pasillo, sólo dentro del contorno. */
  function autosObservados(lista) {
    const azar = azarDe(771199), salida = [];
    for (const s of lista) {
      if (s.tipo !== 'estacionamiento' || !s.puntos || s.puntos.length < 3) continue;
      const giro = (s.giro || 0) * Math.PI / 180, c = Math.cos(giro), sn = Math.sin(giro);   // giro: eje de las hileras respecto a +x, en grados
      const local = s.puntos.map(([x, z]) => [x * c + z * sn, -x * sn + z * c]);
      const u0 = Math.min(...local.map(p => p[0])), u1 = Math.max(...local.map(p => p[0])), v0 = Math.min(...local.map(p => p[1])), v1 = Math.max(...local.map(p => p[1]));
      const ocupacion = s.ocupacion ?? .6, pasillo = s.pasillo ?? 6.4;
      for (let v = v0 + 2.9, fila = 0; v < v1 - 2.6; v += fila % 2 ? pasillo + 5.2 : 5.2, fila++) {
        for (let u = u0 + 1.6; u < u1 - 1.4; u += 2.55) {
          const a = [azar(), azar(), azar(), azar()];
          if (a[0] > ocupacion) continue;
          const esquinas = [[u - 1, v - 2.4], [u + 1, v - 2.4], [u + 1, v + 2.4], [u - 1, v + 2.4]];
          if (!esquinas.every(q => dentro(q[0], q[1], local))) continue;
          salida.push({x: u * c - v * sn, z: u * sn + v * c, giro: Math.atan2(-sn, c) + (fila % 2 ? Math.PI : 0), a});
        }
      }
    }
    return salida;
  }

  /** Mapa cenital del suelo del modelo (2 px = 1 m, colores planos): dónde hay área verde o tierra para el arbolado. */
  function mapaDeSuelo(world, ocultar) {
    const E = 2, ancho = Math.round((plano.xMax - plano.xMin) * E), fondo = Math.round((plano.zMax - plano.zMin) * E);
    const destino = new THREE.WebGLRenderTarget(ancho, fondo), px = new Uint8Array(ancho * fondo * 4);
    const cam = new THREE.OrthographicCamera(plano.xMin, plano.xMax, -plano.zMin, -plano.zMax, 1, 2500);
    cam.position.set(0, 1000, 0); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0);
    const ocultos = [...ocultar, world.getObjectByName('Marca_copyright_modelo'), vida.grupo, suelos].filter(Boolean).map(node => ({node, visible: node.visible}));
    const salir = efectos.modoPlano(), fog = scene.fog; acabado.activar(false);
    for (const o of ocultos) o.node.visible = false; scene.fog = null;
    try { renderer.setRenderTarget(destino); renderer.clear(); renderer.render(scene, cam); renderer.readRenderTargetPixels(destino, 0, 0, ancho, fondo, px); }
    finally { renderer.setRenderTarget(null); for (const o of ocultos) o.node.visible = o.visible; scene.fog = fog; salir(); acabado.activar(true); destino.dispose(); }
    const tono = v => Math.pow(v / 255, 1 / 2.2), verde = new Uint8Array(ancho * fondo);
    for (let k = 0, n = 0; n < verde.length; k += 4, n++) { const R = tono(px[k]), G = tono(px[k + 1]), B = tono(px[k + 2]);
      verde[n] = (G > R * 1.03 && G > B * 1.06) || (R > B * 1.2 && G > R * .8 && G > B * 1.1 && R + G + B < 2.25) ? 1 : 0; }
    return (x, z) => { const i = Math.floor((x - plano.xMin) * E), j = Math.floor((plano.zMax - z) * E); return i >= 0 && j >= 0 && i < ancho && j < fondo && verde[j * ancho + i] === 1; };
  }

  /**
   * Llamar al terminar de generar el campus. world: raíz del modelo; vegetation: grupo de árboles del modelo;
   * data, X, Z: datos y conversión de la unidad; ocultar: nodos que no deben salir en el mapa de suelo (ayudas de edición…);
   * altura(x, z): cota del terreno si la unidad tiene relieve.
   */
  function vestir({world, vegetation, data, X, Z, ocultar = [], altura = null, ejes = null, aceptaArbol = null}) {
    let cuenta = 0; fusion?.limpiar();
    if (opciones.acabado !== false) {
      cuenta = acabado.aplicar(world);
      const huella = (b, p) => [X(p[0]) + (b.offsetX || 0), Z(p[1]) + (b.offsetZ || 0)];
      acabado.azoteas(data.buildings.map(b => ({id: b.id, color: tonoAzotea(referencia.AZOTEAS?.[b.id], b.roof),
        poligonos: (b.polygons || []).map(poly => poly.map(p => huella(b, p))),
        rects: b.polygons?.length ? [] : (b.rects || []).map(r => [...huella(b, r), ...huella(b, [r[2], r[3]])])})), plano);
    }
    const canchas = (referencia.CANCHAS || []).map(c => ({...cancha(c), c})), {lugares, rayas} = cajonesDe(referencia.FILAS, dejaPaso);
    const observados = [...(referencia.SUELOS || []), ...canchas.map(({contorno, c}) => ({tipo: c.tipo === 'arena' ? 'tierra' : 'cancha', color: c.color, y: c.y, puntos: contorno, sinArboles: true}))];
    const reemplazos = observados.filter(s => s.reemplaza).map(s => s.puntos);
    ultimo = {world, vegetation, altura, observados};
    escondidas = []; world.updateMatrixWorld(true);
    world.traverse(o => { if ((referencia.OCULTAR || []).includes(o.name) || (/^Estacionamiento_editable_/.test(o.name) && reemplazos.some(p => dentro(o.matrixWorld.elements[12], o.matrixWorld.elements[14], p)))) escondidas.push(o); });
    esconder(true);
    const admiteAuto = ejes && reservaEstacionamiento(data, X, Z, observados, ejes), quietos = [], cota = (x, z) => { const m = carrilCercano(x, z, 30, Object.values(CARRILES)); return m ? REGLAS.perfil(m.k.id, m.s) : altura ? altura(x, z) || 0 : 0; };
    // El sorteo de lugares es el de siempre; el dibujo lo hace el catálogo de 250 diseños (estacionados-unidad.js).
    const anotar = pasa => (x, z, giro, ancho, largo) => { if ((!pasa || pasa(x, z, giro, ancho, largo)) && dejaPaso(x, z, giro)) quietos.push({x, y: cota(x, z), z, giro, ocupado: true}); return false; };
    const autos = opciones.autosDelModelo === false ? [] : vida.estacionar(world, opciones.ocupacion ?? .62, {altura, admiteAuto: anotar(admiteAuto)});
    // El asfalto editable ya tiene su propia hilera. No duplicar coches de
    // la referencia aérea, incluso si el estacionamiento se mueve o gira.
    const plazas = [];
    if (admiteAuto && opciones.autosDelModelo !== false) world.traverse(o => {
      if (o.name !== 'Asfalto' || !o.parent?.name.startsWith('Estacionamiento_editable_') || escondidas.includes(o.parent)) return;
      const m = o.matrixWorld.elements;
      plazas.push([[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([x,z]) =>
        [m[12] + m[0]*x + m[8]*z, m[14] + m[2]*x + m[10]*z]));
    });
    const libre = fueraDe(plazas), delSuelo = anotar(plazas.length ? (...p) => libre(...p) && admiteAuto(...p) : admiteAuto);
    for (const {x, z, giro, a} of autosObservados(observados)) { autos.push([x, z, 3.2]); delSuelo(x, z, giro, 1.68 + a[2] * .14, 3.9 + a[1] * .8); }
    // Hileras medidas en el cotejo XYZ: sólo ceden ante construcciones y andadores.
    const azarFila = azarDe(20261230), pasoLibre = ejes && fueraDe(observados.filter(s => s.tipo === 'huella').map(s => s.puntos), ejes);
    for (const l of lugares) { const ocupado = azarFila() < l.ocupacion; autos.push([l.x, l.z, 2]); if (l.cabe && (!pasoLibre || pasoLibre(l.x, l.z, l.giro, 1.8, 4.5))) quietos.push({x: l.x, z: l.z, giro: l.giro, ocupado, y: cota(l.x, l.z)}); }
    // Los autos que ya traía el modelo ocupan su lugar con un diseño del catálogo; los que estaban sobre un carril salen del visor.
    for (const o of opciones.autosDecorativos?.(world) ?? []) { escondidas.push(o); o.visible = false; const m = o.matrixWorld.elements, x = m[12], z = m[14], giro = Math.atan2(m[8], m[10]); if (dejaPaso(x, z, giro)) quietos.push({x, z, giro, y: m[13], ocupado: true}); }
    // Las figuras quietas del modelo que quedaban en la calzada dejan su lugar a la gente que camina.
    if (opciones.autosDecorativos) world.traverse(o => { if (o.name === 'Persona_decorativa' && !escondidas.includes(o) && carrilCercano(o.matrixWorld.elements[12], o.matrixWorld.elements[14], 2.6)) { escondidas.push(o); o.visible = false; } });
    // Cada cajón conserva sus números entre visitas: salen de su posición. Si de frente no hay maniobra, se prueba al revés.
    for (const q of quietos) { const h = k => { const s = Math.sin(q.x * 12.9898 * k + q.z * 78.233 + k * 4.7) * 43758.5453; return s - Math.floor(s); }; q.a = [h(1), h(2), h(3), h(4)]; if (!maniobra(q) && maniobra({...q, giro: q.giro + Math.PI})) q.giro += Math.PI; }
    trafico.construir({lugares: lugaresDelTrafico = quietos}); vida.autos.add(trafico.quietos); tenderCalles();
    for (const k of Object.values(CARRILES)) if (k.patio) for (let s = 0; s < k.c.largo; s += 2.5) { const p = k.c.en(s); autos.push([p[0], p[1], 2.4]); }
    tenderSuelos(observados, altura, [...rayas, ...canchas.flatMap(q => q.rayas)]);
    // La selección de coches ya consumió la secuencia de todas las rayas.
    // onlyVisible del exportador excluye las rayas en conflicto también del GLB.
    const admiteAntes = admiteAuto && reservaEstacionamiento(data, X, Z, observados.filter(q => !q.reemplaza && !canchas.some(k => k.contorno === q.puntos)), ejes);
    if (admiteAuto) world.traverse(o => {
      // Un estacionamiento reemplazado sale completo del visor; en el plano y el GLB conserva sus rayas de antes.
      if (!o.isMesh || o.name !== 'Cajón') return;
      const m = o.matrixWorld.elements;
      o.visible = (escondidas.includes(o.parent) ? admiteAntes : admiteAuto)(m[12], m[14], Math.atan2(m[8], m[10]), Math.hypot(m[0],m[2]), Math.hypot(m[8],m[10]));
    });
    // Árboles del modelo: no se enciman con los observados.
    const caja = new THREE.Box3(), centro = new THREE.Vector3(), delModelo = [];
    const arboles = new Set(vegetation?.children || []); world.traverse(o => { if (o.userData?.arbol) arboles.add(o); });   // también los de los conjuntos (userData.arbol)
    for (const n of arboles) { caja.setFromObject(n); if (!caja.isEmpty()) { caja.getCenter(centro); delModelo.push([centro.x, centro.z, 3.2]); } }
    const modeloVerde = mapaDeSuelo(world, [vegetation, ...ocultar]);
    const vedados = [...(referencia.SIN_ARBOLES || []), ...observados.filter(s => s.sinArboles || !(SUELO[s.tipo] || SUELO.pavimento)[2]).map(s => s.puntos), ...(data.courts || []).map(poly => poly.map(p => [X(p[0]), Z(p[1])]))];
    const admitidos = observados.filter(s => (SUELO[s.tipo] || SUELO.pavimento)[2]).map(s => s.puntos);
    const esVerde = (x, z) => (!aceptaArbol || aceptaArbol(x,z)) && !vedados.some(poly => dentro(x, z, poly)) && (modeloVerde(x, z) || admitidos.some(poly => dentro(x, z, poly)));
    esVerde.cercano = (x, z, radio = 4) => { let mejor = null, d2 = radio * radio;
      for (let dz = -radio; dz <= radio; dz += .5) for (let dx = -radio; dx <= radio; dx += .5) { const d = dx * dx + dz * dz; if (d < d2 && esVerde(x + dx, z + dz)) { d2 = d; mejor = [x + dx, z + dz]; } }
      return mejor; };
    // Observaciones a mano: las hileras se reparten en árboles con un vaivén fijo para que no queden en línea recta.
    const fijos = [...(referencia.ARBOLES || [])];
    for (const [x0, z0, x1, z1, paso, radio] of referencia.HILERAS || []) {
      const largo = Math.hypot(x1 - x0, z1 - z0) || 1, n = Math.max(1, Math.round(largo / paso)), nx = -(z1 - z0) / largo, nz = (x1 - x0) / largo;
      for (let i = 0; i <= n; i++) { const d = ((i * 7) % 3 - 1) * .9; fijos.push([x0 + (x1 - x0) * i / n + nx * d, z0 + (z1 - z0) * i / n + nz * d, radio * (.9 + ((i * 5) % 4) * .06)]); }
    }
    // Ningún tronco bajo la azotea de un edificio, bajo una cubierta ni sobre una cancha (revisión por zonas, 17 dic 2026).
    // Lo bajo de un conjunto (patios, atrios, jardineras y setos a menos de 2.5 m) sí admite árboles.
    const ids = new Set(data.buildings.map(b => b.id)), techos = [], deJuego = [];
    world.updateMatrixWorld(true);
    world.traverse(o => {
      if (!o.isMesh) return;
      let edificio = false; for (let n = o; n && n !== world; n = n.parent) { if (n.userData?.arbol || n.userData?.decorativo || n === vegetation) return; if (ids.has(n.userData?.id) && n.userData.floors !== undefined) edificio = true; }
      const caja = new THREE.Box3().setFromObject(o);
      if ((edificio && !/seto|jardinera/i.test(o.name)) || /^Cubierta/i.test(o.name)) techos.push([o, caja]);
      else if (/^(Pasto_sintetico|Losa_concreto_cancha|Cancha_|Campo_futbol|Multicancha|Duela|Suelo_observado_(cancha|duela))/i.test(o.name) && !/murete|linea|línea|red|poste/i.test(o.name)) deJuego.push([o, caja]);
    });
    // Las canchas y duelas del suelo observado viven fuera de world: también cuentan como canchas.
    suelos.updateMatrixWorld(true);
    for (const m of suelos.children) if (/^Suelo_observado_(cancha|duela)$/i.test(m.name)) deJuego.push([m, new THREE.Box3().setFromObject(m)]);
    const rayo = new THREE.Raycaster(); rayo.layers.enableAll(); const abajo = new THREE.Vector3(0, -1, 0), desde = new THREE.Vector3();
    // Cada pieza se apunta en las celdas de 8 m que toca: un árbol sólo se compara con lo que tiene encima.
    const celdasDe = lista => { const m = new Map(); for (const [o, c] of lista) for (let i = Math.floor(c.min.x / 8); i <= Math.floor(c.max.x / 8); i++) for (let k = Math.floor(c.min.z / 8); k <= Math.floor(c.max.z / 8); k++) {
      const n = i + ',' + k; if (!m.has(n)) m.set(n, []); m.get(n).push([o, c]); } return m; };
    const techosPorCelda = celdasDe(techos), juegoPorCelda = celdasDe(deJuego);
    const bajo = (celdas, x, z, minimo = -Infinity) => {
      const m = (celdas.get(Math.floor(x / 8) + ',' + Math.floor(z / 8)) || []).filter(([, c]) => c.max.y > minimo && x >= c.min.x && x <= c.max.x && z >= c.min.z && z <= c.max.z).map(([o]) => o);
      if (!m.length) return null; rayo.set(desde.set(x, 600, z), abajo); return rayo.intersectObjects(m, false)[0]; };
    // La copa tampoco cae sobre una cancha: se prueba el tronco y ocho puntos al 110 % del radio de la copa (23 dic 2026).
    const sobreCancha = (x, z, r = 0) => !!bajo(juegoPorCelda, x, z) || (r > 0 && [0, 1, 2, 3, 4, 5, 6, 7].some(k => bajo(juegoPorCelda, x + Math.cos(k * .785) * r * 1.1, z + Math.sin(k * .785) * r * 1.1)));
    const vedado = (x, z, r) => { if (sobreCancha(x, z, r)) return true; const piso = (altura?.(x, z) ?? 0) + 2.5, h = bajo(techosPorCelda, x, z, piso); return !!h && h.point.y > piso; };
    vida.plantar(referencia.ARBOLADO || new Int16Array(0), esVerde, [...autos, ...delModelo], {fijos, claros: referencia.CLAROS || [], setos: referencia.SETOS || [], altura, vedado});
    sincronizar(); fusion?.preparar(world); renderer.shadowMap.needsUpdate = true;
    resumen = {materiales: cuenta, suelos: suelos.children.length, ...vida.cuenta, autos: quietos.filter(q => q.ocupado).length};
    return resumen;
  }
  /** Calles que rodean la unidad y que el modelo no dibujaba: sólo vista, con ancho aproximado. */
  function tenderCalles() {
    for (const o of calles.children) { o.geometry.dispose(); o.material.dispose?.(); } calles.clear();
    for (const c of CALLES) {
      const m = new THREE.Mesh(franja(c.eje, c.ancho, c.y), new THREE.MeshStandardMaterial({color: '#55585a', roughness: .95, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6})); m.name = 'Calle_aproximada'; m.receiveShadow = true;
      const rayas = []; for (const d of c.rayas ?? []) { const k = c.curva; for (let s = 2; s < k.largo - 5; s += 9) { const a = k.en(s, d), b = [k.en(s + 3.5, d)].flat(); rayas.push([a[0], a[1], b[0], b[1], .13, c.y + .01]); } }
      calles.add(m); if (rayas.length) calles.add(mallaDeRayas(rayas, (x, z, y) => y));
    }
  }

  const casilla = id => typeof document === 'undefined' ? null : document.getElementById(id);
  function sincronizar() {
    const arboles = casilla('trees'), autos = casilla('autos');
    if (arboles) vida.arboles.visible = arboles.checked;
    if (autos) vida.autos.visible = autos.checked;
  }

  /** Conecta los controles de «Ambiente» y «Capas» que existan en la página (hora, nublado, efectosPost, autos, trees). */
  function conectarControles(mensaje = () => {}, {ambiente = true} = {}) {
    for (const id of ['trees', 'autos']) casilla(id)?.addEventListener('change', sincronizar);
    const nivel = casilla('nivelTrafico'), pie = casilla('nivelPeatones'), grafica = casilla('calidadGrafica'), densidad = () => trafico.ajustar({nivel: nivel?.value || 'medio', nivelPeatones: pie?.value && pie.value !== 'apagado' ? pie.value : 'medio', peatones: pie?.value !== 'apagado', motos: true, maniobras: true});
    for (const s of [nivel, pie]) s?.addEventListener('change', densidad); densidad();
    if (grafica) calidad = crearCalidad({renderer, metrobus: {alCambiarCalidad: f => { const cambia = () => { trafico.calidad(grafica.value); f(grafica.value); }; grafica.addEventListener('change', cambia); cambia(); }}, dimensionar: () => { const t = renderer.getSize(new THREE.Vector2()); efectos.resize(t.x, t.y, renderer.getPixelRatio()); renderer.shadowMap.needsUpdate = true; }});
    if (!ambiente) return;   // la unidad ya conecta sus propios controles de hora, nublado y efectos
    const hh = casilla('hora'), nn = casilla('nublado'), pp = casilla('efectosPost');
    const pintar = () => { if (casilla('horaTxt') && hh) casilla('horaTxt').textContent = formatoHora(Number(hh.value)); if (casilla('nubladoTxt') && nn) casilla('nubladoTxt').textContent = Math.round(nn.value * 100) + ' %'; };
    if (hh) { hh.value = efectos.getHora(); hh.oninput = () => { efectos.setHora(Number(hh.value)); pintar(); }; hh.onchange = () => efectos.actualizarEntorno(); }
    if (nn) { nn.value = efectos.getNublado(); nn.oninput = () => { efectos.setNublado(Number(nn.value)); pintar(); }; nn.onchange = () => efectos.actualizarEntorno(); }
    if (pp) pp.onchange = () => { efectos.usePost = pp.checked; pp.checked = efectos.usePost; mensaje(efectos.usePost ? 'Efectos activados: más carga de GPU.' : 'Efectos desactivados.'); };
    pintar();
  }

  /**
   * Para exportar el plano 2D o el modelo: luz original, colores planos y sin capas de vista. Devuelve la función que lo deshace.
   * Llamar antes de copiar renderer.toneMappingExposure al render del plano.
   */
  function modoPlano() {
    fusion?.limpiar();   // el plano y el GLB salen de las piezas originales
    const salir = efectos.modoPlano(), ocultos = [vida.grupo, suelos].map(node => ({node, visible: node.visible}));
    acabado.activar(false); esconder(false); for (const o of ocultos) o.node.visible = false;
    let listo = false;
    return () => { if (listo) return; listo = true; for (const o of ocultos) o.node.visible = o.visible; esconder(true); acabado.activar(true); salir(); if (ultimo.world) fusion?.preparar(ultimo.world); };
  }

  /**
   * Capa observada en versión ligera para el GLB que empaqueta la app: arbolado fusionado de pocos polígonos, suelos como
   * láminas y construcciones de contexto como volúmenes. Materiales planos, glTF básico. No lleva cielo, acabados ni autos.
   * Devuelve un grupo nuevo: el visor lo añade a `world` sólo mientras exporta y luego llama a `liberar`.
   * Las láminas no tienen `polygonOffset` en glTF: cada una se apoya 2 cm sobre el suelo bajo del modelo en ese sitio
   * (cuartil inferior de un muestreo por rayos), las que se enciman se escalonan 1.2 cm en el orden de SUELOS y ninguna
   * queda a menos de 1 cm de una superficie del modelo que pise (se sube lo necesario).
   */
  function exportable() {
    const {world, vegetation, altura, observados} = ultimo; esconder(false);
    const g = new THREE.Group(); g.name = 'Entorno_observado';
    g.userData = {aproximado: true, uso: 'Arbolado, suelo y construcciones observados en la imagen aérea, en versión ligera. Referencia visual sin levantamiento: no son elementos del modelo.'};
    g.add(vida.exportable());
    if (!world) return g;
    const rayo = new THREE.Raycaster(); rayo.layers.enable(CAPA_PIEZAS); const  origen = new THREE.Vector3(), abajo = new THREE.Vector3(0, -1, 0), mallas = [];
    world.updateMatrixWorld(true);
    world.traverse(o => { if (!o.isMesh) return;
      for (let n = o; n && n !== world; n = n.parent) if (n === vegetation || n.userData?.arbol || n.userData?.decorativo || n.name === 'Marca_copyright_modelo' || n.name === 'Vida_decorativa') return;
      mallas.push(o); });
    // Sólo cuentan las mallas que llegan al suelo y, por punto, las que lo tienen dentro de su caja: así el muestreo puede ser denso.
    const bajas = mallas.map(o => ({o, b: new THREE.Box3().setFromObject(o)})).filter(q => q.b.min.y <= 1.2);
    const cotaBaja = (x, z, cerca) => { rayo.set(origen.set(x, 400, z), abajo);
      for (const h of rayo.intersectObjects(cerca.filter(q => q.b.min.x <= x && q.b.max.x >= x && q.b.min.z <= z && q.b.max.z >= z).map(q => q.o), false)) if (h.point.y <= 1.2) return h.point.y;
      return 0; };
    const planos = new Map(), cajas = [], plano_ = (clave, color) => { if (!planos.has(clave)) planos.set(clave, {color, acc: crearAcumulador()}); return planos.get(clave).acc; };
    const materiales = new Map(), material = (nombre, color, roughness = .92) => { const k = nombre + color;
      if (!materiales.has(k)) { const m = new THREE.MeshStandardMaterial({color, roughness, metalness: 0}); m.name = nombre; materiales.set(k, m); }
      return materiales.get(k); };
    const construcciones = new THREE.Group(); construcciones.name = 'Construcciones_observadas';
    let nHuella = 0;
    observados.forEach(s => {
      if (!s.puntos || s.puntos.length < 3) return;
      const cx = s.puntos.reduce((a, p) => a + p[0], 0) / s.puntos.length, cz = s.puntos.reduce((a, p) => a + p[1], 0) / s.puntos.length;
      if (s.tipo === 'huella') {
        const tono = s.color || referencia.TONOS_HUELLA?.[nHuella] || SUELO.huella[0]; nHuella++;
        const forma = new THREE.Shape(); s.puntos.forEach((p, k) => k ? forma.lineTo(p[0], -p[1]) : forma.moveTo(p[0], -p[1])); forma.closePath();
        const geo = new THREE.ExtrudeGeometry(forma, {depth: s.alto ?? 3.6, bevelEnabled: false}); geo.deleteAttribute('uv');
        geo.rotateX(-Math.PI / 2); geo.translate(0, (altura ? altura(cx, cz) || 0 : 0) + (s.base ?? 0), 0);
        const malla = new THREE.Mesh(geo, [material('Cubierta_observada', tono, .9), material('Muro_observado', '#c4c1b6', .95)]); malla.name = 'Construccion_observada_' + nHuella;
        malla.userData = {aproximado: true, uso: 'Construcción observada en la imagen aérea y sin levantamiento: volumen de contexto con altura supuesta.'};
        construcciones.add(malla); return;
      }
      const xs = s.puntos.map(p => p[0]), zs = s.puntos.map(p => p[1]), caja = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
      const capa = cajas.reduce((m, q) => q.caja[0] < caja[2] && q.caja[2] > caja[0] && q.caja[1] < caja[3] && q.caja[3] > caja[1] ? Math.max(m, q.capa + 1) : m, 0);
      let y;
      if (altura) y = (altura(cx, cz) || 0) + (opciones.alturaSuelos ?? .125) + capa * .012;
      else {
        // Muestras: el centro, los vértices hacia dentro y una rejilla (~150 puntos, a no menos de 1.5 m) dentro del polígono.
        const muestras = [[cx, cz], ...s.puntos.map(p => [cx + (p[0] - cx) * .85, cz + (p[1] - cz) * .85])], paso = Math.max(1.5, Math.sqrt((caja[2] - caja[0]) * (caja[3] - caja[1]) / 150));
        for (let x = caja[0] + paso / 2; x < caja[2]; x += paso) for (let z = caja[1] + paso / 2; z < caja[3]; z += paso) muestras.push([x, z]);
        const cerca = bajas.filter(q => q.b.min.x < caja[2] && q.b.max.x > caja[0] && q.b.min.z < caja[3] && q.b.max.z > caja[1]);
        const cotas = muestras.filter(q => dentro(q[0], q[1], s.puntos)).map(q => cotaBaja(q[0], q[1], cerca)).sort((a, b) => a - b);
        y = (cotas.length ? cotas[Math.floor((cotas.length - 1) * .25)] : 0) + .02;
        for (const q of cajas) if (q.caja[0] < caja[2] && q.caja[2] > caja[0] && q.caja[1] < caja[3] && q.caja[3] > caja[1]) y = Math.max(y, q.y + .012);
        // A menos de 1 cm de una superficie del modelo que pisa, la lámina parpadearía (misma profundidad): se sube hasta librarlas todas.
        const pisadas = [...new Set(cotas.map(c => Math.round(c * 1000) / 1000))];
        for (let k = 0; k < 40; k++) { const h = pisadas.find(h => Math.abs(y - h) < .0099); if (h === undefined) break; y = h + .01; }
      }
      cajas.push({caja, capa, y});
      const contorno = s.puntos.map(p => new THREE.Vector2(p[0], p[1])), v = [], idx = [];
      for (const p of s.puntos) v.push(p[0], y, p[1], 0, 1, 0);
      for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(contorno, [])) {
        const arriba = (s.puntos[b][1] - s.puntos[a][1]) * (s.puntos[c][0] - s.puntos[a][0]) - (s.puntos[b][0] - s.puntos[a][0]) * (s.puntos[c][1] - s.puntos[a][1]) > 0;
        idx.push(a, arriba ? b : c, arriba ? c : b); }
      const color = s.color || (SUELO[s.tipo] || SUELO.pavimento)[0];
      plano_(s.tipo + (s.color || ''), color).agregar(v, idx);
      plano_(s.tipo + (s.color || ''), color).tipo = s.tipo;
    });
    const laminas = new THREE.Group(); laminas.name = 'Suelo_observado';
    for (const {color, acc} of planos.values()) laminas.add(...acc.mallas('Suelo_observado_' + acc.tipo, material('Suelo_observado_' + acc.tipo, color)));
    if (laminas.children.length) g.add(laminas);
    if (construcciones.children.length) g.add(construcciones);
    return g;
  }
  /** Libera la geometría y los materiales de un grupo devuelto por `exportable`. */
  function liberar(grupo) { esconder(true); grupo.traverse(o => { o.geometry?.dispose(); for (const m of [].concat(o.material || [])) m.dispose(); }); }

  return {
    efectos, acabado, vida, suelos, vestir, conectarControles, modoPlano, exportable, liberar,
    /** Dibuja con otro renderer (el del plano 2D) sin la inyección del acabado: sus sombreadores son los originales. */
    crudo(dibujar) { acabado.sinInyeccion(true); try { return dibujar(); } finally { acabado.sinInyeccion(false); } },
    /** Árboles y autos sencillos a lo lejos y completos de cerca. Una vez por cuadro. */
    detallar(camara = getCamera(), tiempo = performance.now()) { calidad?.cuadro(tiempo); vida.detallar(camara, 120); if (vida.grupo.visible) trafico.paso(tiempo / 1000, camara, {}, vida.autos.visible, sun.intensity < .5 ? 1 : 0); },
    trafico, get lugares() { return lugaresDelTrafico; },
    /** Ejecuta un dibujo con las piezas agrupadas. */
    dibujar(dibujo) { if (!fusion) return dibujo(); fusion.actualizar(); return fusion.dibujar(dibujo); },
    render() { this.detallar(); this.dibujar(() => efectos.render()); },
    invalidar() { fusion?.invalidar(); }, capaDePiezas: CAPA_PIEZAS,
    resize(w, h, pr = renderer.getPixelRatio()) { efectos.resize(w, h, pr); },
    norte(n) { if (n && Number.isFinite(n.x) && Number.isFinite(n.z)) { efectos.setNorte(n); acabado.orientar(n); } },
    get resumen() { return {...resumen}; },
  };
}
