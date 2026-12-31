// trafico-azc-visor.js · Dibuja la simulación de trafico-azc.js: vehículos, autos estacionados, gente a pie y plumas. Sólo vista: no entra al GLB ni al plano 2D.
// Cada diseño se dibuja con más o menos detalle según su distancia a la cámara (fino, sencillo o de cajas); nada desaparece por estar lejos.
// Los diseños se arman de uno en uno, el primer cuadro que hacen falta: mientras tanto se ve la versión de cajas.
import * as THREE from 'three';
import {crearSimulacion, CUPO} from 'trafico-azc';
import {REGLAS} from 'red-vial';
import {Tela, unirPartes, C} from 'carros-dibujo';
import {material, geometria, pintura, partesDe, largoDe, anchoDe, esMoto, tipoDeVia, autoDeCampus, motoAlAzar} from 'flota-azc';

/** Hasta qué distancia de la cámara se usa cada versión, según la calidad gráfica. */
export const DETALLE = {alta: {fino: 40, sencillo: 130}, automatica: {fino: 28, sencillo: 90}, ligera: {fino: 12, sencillo: 48}};
const CELDA = 26, TURQUESA = new THREE.Color('#00f5e5');
const PIEL = ['#c99a78', '#b98562', '#a8734f', '#d6ab8b', '#96643f'], ROPA = ['#3d4a5c', '#7b2f33', '#2f4f46', '#c9c5bb', '#4a5d7a', '#93744f', '#1f2328', '#a8483e', '#d8d4cc', '#5d6f52'], PANTALON = ['#27303d', '#1d1f24', '#3a4658', '#5b5142', '#2d3a4f'], MOCHILA = ['#1c1d20', '#2b3340', '#5a2326', '#33402f'];
const de = (l, u) => l[Math.floor(u * l.length) % l.length], hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

function unir(piezas) {
  const pos = [], nor = [], col = [], v = new THREE.Vector3(), n = new THREE.Vector3(), N = new THREE.Matrix3();
  for (const [geo, m, c = [1, 1, 1]] of piezas) { const g = geo.index ? geo.toNonIndexed() : geo; N.getNormalMatrix(m); for (let i = 0; i < g.attributes.position.count; i++) { v.fromBufferAttribute(g.attributes.position, i).applyMatrix4(m); n.fromBufferAttribute(g.attributes.normal, i).applyMatrix3(N).normalize(); pos.push(v.x, v.y, v.z); nor.push(n.x, n.y, n.z); col.push(...c); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
}
const M = (x, y, z, sx = 1, sy = 1, sz = 1, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, rz)), new THREE.Vector3(sx, sy, sz));
/** Caminante de 1,70 m que mira a +z. La pierna cuelga de la cadera (y = 0) para poder balancearla. */
function figura() {
  const K = THREE.CylinderGeometry;
  return {
    pierna: unir([[new K(.088, .062, .8, 5, 1, true), M(0, -.4, 0)], [new THREE.BoxGeometry(.1, .075, .25), M(0, -.832, .055), [.16, .15, .15]]]),
    torso: unir([[new K(.185, .15, .62, 6), M(0, 1.135, 0, 1, 1, .6)], [new K(.05, .04, .6, 4), M(-.225, 1.12, 0, 1, 1, 1, -.1)], [new K(.05, .04, .6, 4), M(.225, 1.12, 0, 1, 1, 1, .1)]]),
    cabeza: unir([[new K(.05, .058, .1, 5, 1, true), M(0, 1.47, 0)], [new THREE.SphereGeometry(.104, 7, 5), M(0, 1.6, .005, .95, 1.16, 1)], [new THREE.SphereGeometry(.113, 7, 3, 0, 6.2832, 0, 1.76), M(0, 1.612, -.018, .97, 1.13, 1.02), [.2, .15, .13]]]),
    mochila: unir([[new THREE.BoxGeometry(.27, .38, .13), M(0, 1.18, -.165)]]),
  };
}
/** Versiones de cajas, de 1 m de largo y 1 m de ancho: se estiran a la medida de cada diseño. */
function deCajas() {
  const arma = f => { const P = new Tela(30), V = new Tela(30), R = new Tela(30); f(P, V, R); return unirPartes(P, V, R); };
  return {
    auto: arma((P, V, R) => { R.caja(-.47, .47, .1, .5, -.46, .46, C.llanta); P.caja(-.5, .5, .34, .92, -.5, .5); V.caja(-.43, .43, .92, 1.34, -.34, .2); P.caja(-.41, .41, 1.34, 1.42, -.3, .13); }),
    alta: arma((P, V, R) => { R.caja(-.47, .47, .1, .5, -.46, .46, C.llanta); P.caja(-.5, .5, .36, 1.05, -.5, .5); V.caja(-.45, .45, 1.05, 1.56, -.46, .24); P.caja(-.43, .43, 1.56, 1.66, -.44, .18); }),
    pesado: arma((P, V, R) => { R.caja(-.46, .46, .1, .7, -.47, .47, C.llanta); P.caja(-.5, .5, .5, 1.5, -.5, .5); V.caja(-.49, .49, 1.5, 2.35, -.49, .49); P.caja(-.5, .5, 2.35, 2.85, -.5, .5); }),
    moto: arma((P, V, R) => { R.caja(-.1, .1, .02, .6, -.5, .5, C.llanta); P.caja(-.24, .24, .5, .86, -.3, .28); R.caja(-.27, .27, .9, 1.5, -.22, .06, '#596d82'); R.caja(-.2, .2, 1.4, 1.72, -.16, .14, C.llanta); }),
    motoSola: arma((P, V, R) => { R.caja(-.1, .1, .02, .6, -.5, .5, C.llanta); P.caja(-.24, .24, .5, .86, -.3, .28); R.caja(-.5, .5, .94, 1.02, .2, .26, C.llanta); }),
  };
}
function manchas() {
  const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), im = x.createImageData(32, 32);
  for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) { const u = Math.abs(i / 15.5 - 1), v = Math.abs(j / 15.5 - 1), s = q => { const t = Math.max(0, Math.min(1, (1 - q) / .34)); return t * t * (3 - 2 * t); }; im.data[(j * 32 + i) * 4 + 3] = 150 * s(u) * s(v); }
  x.putImageData(im, 0, 0);
  return {geo: new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mat: new THREE.MeshBasicMaterial({map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2})};
}

export function crearTraficoAzc() {
  const grupo = new THREE.Group(); grupo.name = 'Trafico_del_campus';
  const color = new THREE.Color(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), eje = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), e = new THREE.Vector3(), tmp = new THREE.Matrix4(), donde = {}, pieza = {};
  const tronco = new THREE.Frustum(), vista = new THREE.Matrix4(), esfera = new THREE.Sphere();
  let sim = null, detalle = DETALLE.automatica, rutas = null, actual = {}, reloj = 0, cuadro = 0;

  const instancias = (geo, mat, cupo, nombre, donde = grupo, conColor = true) => {
    const x = new THREE.InstancedMesh(geo, mat, cupo); x.name = nombre; x.count = 0; x.visible = false; x.frustumCulled = false; x.receiveShadow = true; x.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    if (conColor) { x.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cupo * 3), 3); x.instanceColor.setUsage(THREE.DynamicDrawUsage); } donde.add(x); return x;
  };

  // ───── Diseños ───── los que faltan se arman de uno en uno para no trabar el cuadro.
  const armados = new Set(), cola = new Set(), clave = (tipo, fino, parte) => tipo + (fino ? '|1|' : '|0|') + parte;
  function lista(tipo, fino, parte = 0) { const k = clave(tipo, fino, parte); if (armados.has(k)) return true; cola.add(k); return false; }
  // Cuando no hay prisa se adelantan las versiones sencillas de lo que está estacionado, para que al acercarse ya estén.
  let porAdelantar = [];
  function armarUno() { if (!cola.size) { while (porAdelantar.length && armados.has(porAdelantar.at(-1))) porAdelantar.pop(); if (porAdelantar.length) cola.add(porAdelantar.pop()); } for (const k of cola) { cola.delete(k); const [tipo, fino, parte] = k.split('|'); geometria(tipo, fino === '1', +parte); armados.add(k); return; } }
  const flota = new Map();
  function circulante(tipo, fino, parte) { const k = clave(tipo, fino, parte); let x = flota.get(k); if (!x) flota.set(k, x = instancias(geometria(tipo, fino, parte), material, 10, 'Trafico_' + k)); return x; }
  const cajas = deCajas(), claseDe = tipo => esMoto(tipo) ? 'moto' : largoDe(tipo) > 6 ? 'pesado' : tipo === 'u03' || anchoDe(tipo) > 1.84 ? 'alta' : 'auto';
  const lejanos = Object.fromEntries(Object.entries(cajas).map(([k, g]) => [k, instancias(g, material, CUPO.vehiculos * 2, 'Trafico_lejos_' + k)]));
  const {geo: gs, mat: ms} = manchas(), sombras = instancias(gs, ms, CUPO.vehiculos * 2 + CUPO.peatones, 'Trafico_sombra', grupo, false); sombras.receiveShadow = false; sombras.renderOrder = 1;
  // Faros y calaveras encendidos de noche en los vehículos que circulan.
  const luces = instancias(new THREE.SphereGeometry(.5, 6, 4), new THREE.MeshBasicMaterial({color: '#ffffff', toneMapped: false}), CUPO.vehiculos * 4, 'Trafico_luces'), FARO = new THREE.Color('#fff3cf'), CALAVERA = new THREE.Color('#ff2a1e'); luces.receiveShadow = false; let deNoche = false;
  const cuerpo = figura(), tela = new THREE.MeshStandardMaterial({color: '#ffffff', roughness: .9, vertexColors: true}), gente = {pierna: instancias(cuerpo.pierna, tela, CUPO.peatones * 2, 'Peatones_piernas'), torso: instancias(cuerpo.torso, tela, CUPO.peatones, 'Peatones_torso'), cabeza: instancias(cuerpo.cabeza, tela, CUPO.peatones, 'Peatones_cabeza'), mochila: instancias(cuerpo.mochila, tela, CUPO.peatones, 'Peatones_mochila')};

  const poner = (malla, x, y, z, giro, sx, sy = sx, sz = sx) => { q.setFromAxisAngle(eje, giro); m.compose(p.set(x, y, z), q, e.set(sx, sy, sz)); m.toArray(malla.instanceMatrix.array, malla.count++ * 16); };
  const tinte = (malla, c) => c.toArray(malla.instanceColor.array, malla.count * 3);
  const enCuadro = (x, y, z, r) => tronco.intersectsSphere(esfera.set(p.set(x, y, z), r));
  function encender(v, x, y, z, giro, s) {
    const A = anchoDe(v.tipo), sn = Math.sin(giro), cs = Math.cos(giro), alto = v.L > 6 ? .85 : .7, atras = partesDe(v.tipo)?.length > 1 ? 0 : v.L / 2 - .04;
    for (const [d, c, r] of [[v.L / 2 - .1, FARO, .2], [-atras, CALAVERA, .15]]) { if (!d) continue; for (const l of v.moto ? [0] : [-A * .34, A * .34]) { c.toArray(luces.instanceColor.array, luces.count * 3); poner(luces, x + (sn * d + cs * l) * s, y + alto * s, z + (cs * d - sn * l) * s, giro, r * 1.3 * s, r * s, r * s); } }
  }
  function vehiculo(tipo, parte, tono, x, y, z, giro, s, largo, d2) {
    color.set(tono); const nivel = d2 < detalle.fino ** 2 ? 2 : d2 < detalle.sencillo ** 2 ? 1 : 0;
    for (let k = nivel; k > 0; k--) if (lista(tipo, k === 2, parte)) { const malla = circulante(tipo, k === 2, parte); if (malla.count >= malla.instanceMatrix.count) continue; tinte(malla, color); poner(malla, x, y, z, giro, s); return; }
    const malla = lejanos[claseDe(tipo)]; if (malla.count >= malla.instanceMatrix.count) return; tinte(malla, color); poner(malla, x, y, z, giro, anchoDe(tipo) * s, s, largo * s);
  }

  // ───── Autos que no se mueven ───── una malla por zona del estacionamiento, con más detalle en las cercanas.
  const quietos = new THREE.Group(); quietos.name = 'Autos_de_los_cajones'; let zonas = [], cajasQuietas = null, resaltado = null, revisar = true, ultima = new THREE.Vector3(1e9, 0, 0);
  const matSombra = new THREE.MeshBasicMaterial({colorWrite: false, depthWrite: false}), cubo = new THREE.BoxGeometry(1, 1, 1);
  function vaciar() { for (const z of zonas) for (const x of z.mallas) x?.geometry.dispose(); for (const o of quietos.children) o.isInstancedMesh && o.dispose(); quietos.clear(); zonas = []; cajasQuietas = null; }
  function estacionar(autos) {
    vaciar(); const porZona = new Map(), n = autos.length; if (!n) return;
    const sombra = instancias(cubo, matSombra, n * 2, 'Autos_sombra', quietos, false), piso = instancias(gs, ms, n, 'Autos_sombra_de_contacto', quietos, false); sombra.castShadow = true; sombra.receiveShadow = piso.receiveShadow = false; piso.renderOrder = 1;
    cajasQuietas = Object.fromEntries(Object.entries(cajas).map(([k, g]) => [k, instancias(g, material, n, 'Autos_lejos_' + k, quietos)]));
    for (const a of autos) {
      const L = largoDe(a.tipo), A = anchoDe(a.tipo), moto = esMoto(a.tipo); a.matriz = new THREE.Matrix4().compose(new THREE.Vector3(a.x, a.y, a.z), new THREE.Quaternion().setFromAxisAngle(eje, a.giro), new THREE.Vector3(1, 1, 1)); a.color = new THREE.Color(a.tono);
      // La sombra del sol sale de dos cuerpos por dentro de la carrocería: así no mancha al propio auto y no cambia con el detalle.
      poner(sombra, a.x, a.y + .5, a.z, a.giro, A * (moto ? .3 : .86), .5, L * .88); poner(sombra, a.x - Math.sin(a.giro) * L * .07, a.y + (moto ? .8 : 1), a.z - Math.cos(a.giro) * L * .07, a.giro, A * (moto ? .3 : .68), moto ? .2 : .55, L * .4);
      poner(piso, a.x, a.y + .012, a.z, a.giro, A + .4, 1, L + .6);
      const k = Math.floor(a.x / CELDA) + ',' + Math.floor(a.z / CELDA); if (!porZona.has(k)) porZona.set(k, {autos: [], centro: new THREE.Vector3(), nivel: 0, mallas: [null, null, null]}); porZona.get(k).autos.push(a);
    }
    for (const x of [sombra, piso]) { x.visible = true; x.computeBoundingSphere(); x.frustumCulled = true; }
    zonas = [...porZona.values()]; for (const z of zonas) { for (const a of z.autos) z.centro.add(p.set(a.x, 1, a.z)); z.centro.divideScalar(z.autos.length); } revisar = true;
  }
  function detallarQuietos(camara) {
    if (!cajasQuietas || (!revisar && camara.distanceToSquared(ultima) < 9)) return; ultima.copy(camara); revisar = false; let cambio = false;
    for (const z of zonas) {
      const d = Math.max(0, camara.distanceTo(z.centro) - CELDA * .35), quiere = d < detalle.fino ? 2 : d < detalle.sencillo ? 1 : 0; let nivel = quiere;
      for (; nivel > 0 && !z.mallas[nivel]; nivel--) { let listos = true; for (const a of z.autos) if (!lista(a.tipo, nivel === 2, sola(a))) listos = false; if (listos && cuadro !== z.armada) { z.armada = cuadro; z.mallas[nivel] = mallaDeZona(z, nivel === 2); break; } revisar = true; }
      if (nivel !== z.nivel || z.rehecha) { z.nivel = nivel; z.rehecha = false; cambio = true; } z.mallas.forEach((x, k) => { if (x) x.visible = k === nivel; });
      // Las zonas que quedaron lejos sueltan su versión más pesada.
      if (z.mallas[2] && d > detalle.fino * 3) { z.mallas[2].geometry.dispose(); quietos.remove(z.mallas[2]); z.mallas[2] = null; }
    }
    if (!cambio && cajasQuietas.listas) return; cajasQuietas.listas = true; const l = Object.keys(cajas).map(k => cajasQuietas[k]); for (const x of l) x.count = 0;
    for (const z of zonas) if (!z.nivel) for (const a of z.autos) { const x = cajasQuietas[sola(a) ? 'motoSola' : claseDe(a.tipo)]; tinte(x, colorDe(a)); poner(x, a.x, a.y, a.z, a.giro, anchoDe(a.tipo), 1, largoDe(a.tipo)); }
    for (const x of l) { x.visible = x.count > 0; x.instanceMatrix.needsUpdate = x.instanceColor.needsUpdate = true; }
  }
  const sola = a => esMoto(a.tipo) ? 1 : 0;   // las motos estacionadas no llevan conductor
  const colorDe = a => resaltado?.(a.x, a.z) ? TURQUESA : a.color;
  function mallaDeZona(z, fino) {
    const g = juntar(z.autos.map(a => ({geo: geometria(a.tipo, fino, sola(a)), matriz: a.matriz, color: colorDe(a)}))), x = new THREE.Mesh(g, material); x.name = 'Autos_de_zona'; x.receiveShadow = true; g.computeBoundingSphere(); quietos.add(x); return x;
  }

  // ───── Plumas ───── la barda y las casetas son del modelo; aquí sólo giran el brazo y sus bandas.
  let brazos = [];
  function leerPlumas(mundo) {
    const c = o => { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); return o.geometry.boundingBox.getCenter(new THREE.Vector3()).applyMatrix4(o.matrixWorld); }, bases = [], moviles = [];
    mundo?.traverse(o => { if (!o.isMesh) return; if (/^Base_pluma_/.test(o.name)) bases.push(c(o)); else if (ES_PLUMA.test(o.name)) moviles.push([o, c(o)]); });
    brazos = bases.map(base => ({base, piezas: [], abierta: 0, sim: sim ? sim.plumas.map((s, i) => [Math.hypot(s.x - base.x, s.base - base.z), i]).filter(([d]) => d < 2.5).map(([, i]) => i) : []}));
    for (const [o, centro] of moviles) { const b = brazos.reduce((a, b) => b.base.distanceTo(centro) < a.base.distanceTo(centro) ? b : a, brazos[0]); if (b && b.base.distanceTo(centro) < 7) b.piezas.push([o, centro]); }
    for (const b of brazos) { const br = b.piezas.find(([o]) => /^Pluma/.test(o.name)); if (!br) continue; const d = br[1].clone().sub(b.base).setY(0).normalize(); b.giro = new THREE.Vector3(d.z, 0, -d.x).negate(); b.pivote = new THREE.Vector3(b.base.x, br[1].y, b.base.z); }
  }
  function moverPlumas(fusion, extra) {
    for (const b of brazos) { if (!b.pivote) continue; let a = 0; for (const i of b.sim) a = Math.max(a, sim.plumas[i].abierta); if (a === b.abierta) continue; b.abierta = a;
      m.makeRotationAxis(b.giro, a * Math.PI / 2 * .97); p.copy(b.pivote).applyMatrix4(m); m.setPosition(b.pivote.x - p.x, b.pivote.y - p.y, b.pivote.z - p.z); for (const [o] of b.piezas) fusion.mover(o, a > 0 ? tmp.multiplyMatrices(m, o.matrixWorld) : null); }
  }

  // ───── Cuadro ─────
  function dibujar(camara, conQuietos) {
    const todas = [sombras, luces, ...Object.values(gente), ...Object.values(lejanos), ...flota.values()]; for (const x of todas) x.count = 0;
    camara.updateMatrixWorld(); tronco.setFromProjectionMatrix(vista.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse)); const cp = p.setFromMatrixPosition(camara.matrixWorld).clone(), persp = camara.isPerspectiveCamera;
    const lejos = (x, y, z) => persp ? ((cp.x - x) ** 2 + (cp.y - y) ** 2 + (cp.z - z) ** 2) * (camara.fov / 42) ** 2 : 1e9;
    for (const v of sim.vehiculos) {
      if (v.estado === 'quieto' && !conQuietos) continue; sim.pose(v, donde); const {x, y, z, giro, escala: s} = donde; if (!enCuadro(x, y + 1, z, v.L * .62 + .8)) continue; const d2 = lejos(x, y, z), partes = partesDe(v.tipo), A = anchoDe(v.tipo);
      if (deNoche && v.estado !== 'quieto') encender(v, x, y, z, giro, s);
      const marcado = resaltado && v.estado === 'quieto' && resaltado(x, z);
      if (partes?.length > 1) partes.forEach(([centro, largo], parte) => { const r = sim.posePieza(v, centro, largo, pieza); vehiculo(v.tipo, parte, pintura(v.tipo, v.tono, parte), r.x, r.y, r.z, r.giro, r.escala, largo, d2); poner(sombras, r.x, r.y + .012, r.z, r.giro, (A + .4) * r.escala, 1, (largo + .7) * r.escala); });
      else { vehiculo(v.tipo, 0, marcado ? TURQUESA : pintura(v.tipo, v.tono), x, y, z, giro, s, v.L, d2); poner(sombras, x, y + .012, z, giro, (A + (v.moto ? .1 : .4)) * s, 1, (v.L + .6) * s); }
    }
    for (const g of sim.gente) {
      if (!enCuadro(g.x, g.y + .9, g.z, 1.1)) continue; const a = Math.sin(g.paso) * .5 * g.andando, h = g.alto * (g.escala ?? 1); q.setFromAxisAngle(eje, g.giro); m.compose(p.set(g.x, g.y, g.z), q, e.set(h, h, h)); const cuerpoM = vista.copy(m);
      const pon = (malla, matriz, tono) => { color.set(tono); tinte(malla, color); matriz.toArray(malla.instanceMatrix.array, malla.count++ * 16); };
      for (const lado of [-1, 1]) { tmp.makeRotationX(-a * lado).setPosition(lado * .092, .87, 0); pon(gente.pierna, tmp.premultiply(cuerpoM), de(PANTALON, g.tonos[0])); }
      pon(gente.torso, cuerpoM, de(ROPA, g.tonos[1])); pon(gente.cabeza, cuerpoM, de(PIEL, g.tonos[2])); if (g.tonos[3] < .6) pon(gente.mochila, cuerpoM, de(MOCHILA, g.tonos[3] / .6));
      poner(sombras, g.x, g.y + .012, g.z, g.giro, .75, 1, .75);
    }
    for (const x of todas) { x.visible = x.count > 0; if (!x.count) continue; const s = x.instanceMatrix; s.clearUpdateRanges(); s.addUpdateRange(0, x.count * 16); s.needsUpdate = true; if (x.instanceColor) { x.instanceColor.clearUpdateRanges(); x.instanceColor.addUpdateRange(0, x.count * 3); x.instanceColor.needsUpdate = true; } }
    if (quietos.visible) detallarQuietos(persp ? cp : p.set(1e6, 0, 0).clone());
  }

  return {
    grupo, quietos, get simulacion() { return sim; }, get armando() { return cola.size; },
    /** Cada vez que se reconstruye el campus: `lugares` y `motos` de vida-vista.js y el árbol del modelo, para las plumas. */
    construir({lugares, motos = [], mundo}) {
      sim = crearSimulacion({lugares, rutas, tipoDeVia, autoDeCampus, motoAlAzar, esMoto, largoDe, anchoDe}); sim.ajustar(actual);
      const autos = sim.quietos.map((o, i) => { const tipo = autoDeCampus(hash(i + o.a[0] * 91)); return {tipo, x: o.x, y: o.y ?? .306, z: o.z, giro: o.giro, tono: pintura(tipo, hash(i * 3 + o.a[1] * 57))}; });
      for (const [i, o] of motos.entries()) { const tipo = motoAlAzar(hash(i * 7 + 3)); autos.push({tipo, x: o.x, y: .306, z: o.z, giro: o.giro, tono: pintura(tipo, hash(i * 5 + 1))}); }
      porAdelantar = autos.map(a => clave(a.tipo, false, sola(a))); resaltado = null; estacionar(autos); leerPlumas(mundo);
    },
    configurarRed(red) { rutas = red; sim?.configurarRed(red); },
    ajustar(cambios) { let nuevo = false; for (const k in cambios) if (actual[k] !== cambios[k]) nuevo = true; if (!nuevo) return; actual = {...cambios}; sim?.ajustar(actual); },
    calidad(nombre) { detalle = DETALLE[nombre] ?? DETALLE.automatica; revisar = true; },
    get resaltados() { return !!resaltado; },
    /** Pinta de turquesa los autos quietos para los que prueba(x, z) sea cierta; null regresa a sus colores. */
    resaltar(prueba) { if (!prueba && !resaltado) return; resaltado = prueba; for (const z of zonas) { z.mallas.forEach((x, k) => { if (x) { x.geometry.dispose(); quietos.remove(x); z.mallas[k] = null; } }); z.rehecha = true; } if (cajasQuietas) cajasQuietas.listas = false; revisar = true; ultima.x = 1e9; },
    /** Avanza y dibuja. `entorno`: {bus, vadoAPie}. Devuelve lo que necesita el corredor de Eje 5. */
    paso(segundos, camara, entorno = {}, conQuietos = true, noche = 0) {
      deNoche = noche > .3;
      const fases = REGLAS.fases?.(segundos) ?? {}; if (!sim) return {enCruce: false, enVado: false, fases};
      const dt = Math.max(0, Math.min(.12, segundos - reloj)); reloj = segundos; const n = dt > .055 ? 2 : 1; for (let k = 0; k < n && dt; k++) sim.avanzar(dt / n, {fases, ...entorno});
      cuadro++; armarUno(); quietos.visible = conQuietos; if (camara) dibujar(camara, conQuietos); return {enCruce: sim.enCruce, enVado: sim.enVado, fases};
    },
    moverPlumas,
  };
}
export const ES_PLUMA = /^(Pluma_vehicular|Banda_pluma)_/;

/** Junta autos quietos en una sola geometría: [{geo, matriz, color}]. */
function juntar(autos) {
  let v = 0, n = 0; for (const {geo} of autos) { v += geo.attributes.position.count; n += geo.index.count; }
  const pos = new Float32Array(v * 3), nor = new Int8Array(v * 4), col = new Uint16Array(v * 3), aca = new Float32Array(v), idx = v > 65535 ? new Uint32Array(n) : new Uint16Array(n); let a = 0, b = 0;
  for (const {geo, matriz, color: c} of autos) {
    const t = matriz.elements, P = geo.attributes.position.array, N = geo.attributes.normal.array, K = geo.attributes.color.array, A = geo.attributes.acabado.array, I = geo.index.array;
    for (let i = 0; i < A.length; i++) { const j = i * 3, k = (a + i) * 3, w = (a + i) * 4, x = P[j], y = P[j + 1], z = P[j + 2], u = N[j], o = N[j + 1], r = N[j + 2], pinta = A[i] === 1;
      pos[k] = t[0] * x + t[4] * y + t[8] * z + t[12]; pos[k + 1] = t[1] * x + t[5] * y + t[9] * z + t[13]; pos[k + 2] = t[2] * x + t[6] * y + t[10] * z + t[14];
      nor[w] = (t[0] * u + t[4] * o + t[8] * r) * 127; nor[w + 1] = (t[1] * u + t[5] * o + t[9] * r) * 127; nor[w + 2] = (t[2] * u + t[6] * o + t[10] * r) * 127;
      col[k] = 65535 * Math.min(1, K[j] * (pinta ? c.r : 1)); col[k + 1] = 65535 * Math.min(1, K[j + 1] * (pinta ? c.g : 1)); col[k + 2] = 65535 * Math.min(1, K[j + 2] * (pinta ? c.b : 1)); aca[a + i] = A[i]; }
    for (let i = 0; i < I.length; i++) idx[b + i] = I[i] + a; a += A.length; b += I.length;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(col, 3, true)); g.setAttribute('acabado', new THREE.BufferAttribute(aca, 1)); g.setIndex(new THREE.BufferAttribute(idx, 1)); return g;
}
