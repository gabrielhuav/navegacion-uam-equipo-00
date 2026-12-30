// estacionados-unidad.js · Cajones, canchas y autos quietos de Cuajimalpa, Iztapalapa, Lerma y Xochimilco.
// Los 250 diseños salen del mismo catálogo que Azcapotzalco (flota-azc.js). Sólo vista: nada entra a `world`, al GLB ni al plano.
import * as THREE from 'three';
import {material, geometria, pintura, autoDeCampus} from 'flota-azc';

const CELDA = 110, CERCA = 45, BLANCO = '#e9e8df';

/**
 * Hileras medidas: {a:[x,z], b:[x,z], lado, giro, paso, fondo, ocupacion, rayas}.
 * De `a` a `b` corre el fondo de los cajones; `lado` 1 los abre a la izquierda del recorrido, -1 a la derecha y 0 a ambos.
 * `hueco` separa las dos hileras de un camellón; `cordon` pone los autos a lo largo de la fila.
 * `giro` inclina el cajón respecto a la perpendicular, en grados.
 */
export function cajonesDe(filas) {
  const lugares = [], rayas = [];
  for (const f of filas || []) {
    const dx = f.b[0] - f.a[0], dz = f.b[1] - f.a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, paso = f.paso ?? (f.cordon ? 5.8 : 2.6), fondo = f.fondo ?? (f.cordon ? 2.3 : 5), hueco = f.hueco ?? 0, n = Math.floor(L / paso + .02), g = (f.giro ?? 0) * Math.PI / 180;
    for (const lado of f.lado ? [f.lado] : [1, -1]) {
      const px = lado * uz, pz = -lado * ux, vx = px * Math.cos(g) + ux * Math.sin(g), vz = pz * Math.cos(g) + uz * Math.sin(g), inicio = (L - n * paso) / 2, ox = px * hueco, oz = pz * hueco;
      for (let i = 0; i <= n; i++) {
        const s = inicio + i * paso, x = f.a[0] + ux * s + ox, z = f.a[1] + uz * s + oz;
        if (f.rayas !== false) rayas.push([x, z, x + vx * fondo, z + vz * fondo, .1]);
        if (i < n) lugares.push({x: x + ux * paso / 2 + vx * fondo * .5, z: z + uz * paso / 2 + vz * fondo * .5, giro: f.cordon ? Math.atan2(ux, uz) : Math.atan2(vx, vz), ocupacion: f.ocupacion ?? .62});
      }
    }
  }
  return {lugares, rayas};
}

/** Marcas blancas de una cancha: {tipo, centro:[x,z], ancho, largo, giro}. `giro`: grados del eje largo respecto a +z, hacia +x. */
export function cancha(c) {
  const g = (c.giro ?? 0) * Math.PI / 180, s = Math.sin(g), k = Math.cos(g), P = (u, v) => [c.centro[0] + u * k + v * s, c.centro[1] - u * s + v * k], W = c.ancho / 2, H = c.largo / 2, r = [], e = c.linea ?? .12;
  const raya = (a, b, p, q) => r.push([...P(a, b), ...P(p, q), e, c.y]), marco = (a, b, p, q) => { raya(a, b, p, b); raya(p, b, p, q); raya(p, q, a, q); raya(a, q, a, b); };
  const arco = (cu, cv, R, i0 = 0, i1 = 24) => { for (let i = i0; i < i1; i++) { const t = i / 24 * 2 * Math.PI, w = (i + 1) / 24 * 2 * Math.PI; raya(cu + Math.cos(t) * R, cv + Math.sin(t) * R, cu + Math.cos(w) * R, cv + Math.sin(w) * R); } };
  const m = c.margen ?? 0, w = W - m, h = H - m;
  if (c.tipo !== 'arena') marco(-w, -h, w, h);
  if (/^futbol/.test(c.tipo)) { const q = c.tipo === 'futbol'; raya(-w, 0, w, 0); arco(0, 0, q ? 9.15 : w * .22); for (const d of [-1, 1]) if (q) { marco(-20.16, d * h, 20.16, d * (h - 16.5)); marco(-9.16, d * h, 9.16, d * (h - 5.5)); } else arco(0, d * h, w * .42, d > 0 ? 12 : 0, d > 0 ? 24 : 12); }
  else if (c.tipo === 'basquet') { raya(-w, 0, w, 0); arco(0, 0, 1.8); for (const d of [-1, 1]) { marco(-2.45, d * h, 2.45, d * (h - 5.8)); arco(0, d * (h - 1.2), Math.min(6.4, w - .6), d > 0 ? 12 : 0, d > 0 ? 24 : 12); } }
  else if (c.tipo === 'voley') { raya(-w, 0, w, 0); for (const d of [-3, 3]) raya(-w, d, w, d); }
  else if (c.tipo === 'tenis') { raya(-w, 0, w, 0); for (const d of [-1, 1]) { raya(d * w * .75, -h, d * w * .75, h); raya(-w * .75, d * 6.4, w * .75, d * 6.4); } raya(0, -6.4, 0, 6.4); }
  return {contorno: [P(-W, -H), P(W, -H), P(W, H), P(-W, H)], rayas: r};
}

/** Une autos quietos en una sola geometría por zona, con su pintura en los vértices. */
function juntar(autos) {
  let v = 0, n = 0; for (const {geo} of autos) { v += geo.attributes.position.count; n += geo.index.count; }
  const pos = new Float32Array(v * 3), nor = new Int8Array(v * 4), col = new Uint16Array(v * 3), aca = new Float32Array(v), idx = v > 65535 ? new Uint32Array(n) : new Uint16Array(n); let a = 0, b = 0;
  for (const {geo, x, y, z, giro, color} of autos) {
    const s = Math.sin(giro), c = Math.cos(giro), P = geo.attributes.position.array, N = geo.attributes.normal.array, K = geo.attributes.color.array, A = geo.attributes.acabado.array, I = geo.index.array, tinte = [color.r, color.g, color.b];
    for (let i = 0; i < A.length; i++) { const j = i * 3, k = (a + i) * 3, w = (a + i) * 4;
      pos[k] = c * P[j] + s * P[j + 2] + x; pos[k + 1] = P[j + 1] + y; pos[k + 2] = c * P[j + 2] - s * P[j] + z;
      nor[w] = (c * N[j] + s * N[j + 2]) * 127; nor[w + 1] = N[j + 1] * 127; nor[w + 2] = (c * N[j + 2] - s * N[j]) * 127;
      for (let q = 0; q < 3; q++) col[k + q] = 65535 * Math.min(1, K[j + q] * (A[i] === 1 ? tinte[q] : 1)); aca[a + i] = A[i]; }
    for (let i = 0; i < I.length; i++) idx[b + i] = I[i] + a; a += A.length; b += I.length;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(col, 3, true)); g.setAttribute('acabado', new THREE.BufferAttribute(aca, 1)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere(); return g;
}

export function crearEstacionados(grupo) {
  let zonas = [], cuenta = 0; const vacio = new THREE.Vector3();
  const malla = (z, fino) => { const m = new THREE.Mesh(juntar(z.autos.map(a => ({...a, geo: geometria(a.tipo, fino)}))), material); m.name = 'Autos_estacionados'; m.receiveShadow = true; m.castShadow = !fino; grupo.add(m); return m; };
  function vaciar() { for (const z of zonas) for (const m of [z.lejos, z.cerca]) if (m) { grupo.remove(m); m.geometry.dispose(); } zonas = []; cuenta = 0; }
  return {
    /** lista: [{x, y, z, giro}]. El diseño y la pintura de cada lugar salen de su posición: no cambian entre visitas. */
    poner(lista) {
      vaciar(); const celdas = new Map();
      lista.forEach(({x, y, z, giro}, i) => {
        const h = Math.abs(Math.sin(x * 12.9898 + z * 78.233 + i) * 43758.5453) % 1, u = (h * 97.31 + i * .61803) % 1, tipo = autoDeCampus(u), clave = Math.floor(x / CELDA) + ',' + Math.floor(z / CELDA);
        if (!celdas.has(clave)) celdas.set(clave, {autos: []});
        celdas.get(clave).autos.push({tipo, x, y: y ?? 0, z, giro: giro + (h > .7 ? Math.PI : 0), color: new THREE.Color(pintura(tipo, h))});
      });
      zonas = [...celdas.values()]; cuenta = lista.length;
      for (const z of zonas) z.lejos = malla(z, false);
    },
    /** De cerca, la zona se cambia por la versión detallada: a lo más una por cuadro y sólo se conservan las cercanas. */
    detallar(camara) {
      let armada = false;
      for (const z of zonas) {
        const b = z.lejos.geometry.boundingSphere, d = camara.isPerspectiveCamera ? vacio.copy(camara.position).distanceTo(b.center) - b.radius : Infinity;
        if (d < CERCA && !z.cerca && !armada) { z.cerca = malla(z, true); armada = true; }
        if (d > CERCA * 2.5 && z.cerca) { grupo.remove(z.cerca); z.cerca.geometry.dispose(); z.cerca = null; }
        z.lejos.visible = !z.cerca;
      }
    },
    get cuenta() { return cuenta; },
  };
}

/** Rayas pintadas en una sola malla: [x0, z0, x1, z1, ancho, y]. `cota(x, z, y)`: altura del piso. */
export function mallaDeRayas(rayas, cota) {
  const pos = [], idx = [];
  for (const [x0, z0, x1, z1, e, y] of rayas) {
    const L = Math.hypot(x1 - x0, z1 - z0) || 1, nx = -(z1 - z0) / L * e / 2, nz = (x1 - x0) / L * e / 2, k = pos.length / 3;
    for (const [x, z] of [[x0 + nx, z0 + nz], [x0 - nx, z0 - nz], [x1 - nx, z1 - nz], [x1 + nx, z1 + nz]]) pos.push(x, cota(x, z, y), z);
    idx.push(k, k + 2, k + 1, k, k + 3, k + 2);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({color: BLANCO, roughness: .95, metalness: 0, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -10}));
  m.name = 'Rayas_observadas'; m.renderOrder = 2; m.receiveShadow = true; return m;
}
