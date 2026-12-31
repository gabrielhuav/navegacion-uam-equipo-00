// estacionados-unidad.js · Cajones, canchas y rayas pintadas de Cuajimalpa, Iztapalapa, Lerma y Xochimilco.
// Los autos los dibuja trafico-azc-visor.js. Sólo vista: nada entra a `world`, al GLB ni al plano.
import * as THREE from 'three';

const BLANCO = '#e9e8df';

/**
 * Hileras medidas: {a:[x,z], b:[x,z], lado, giro, paso, fondo, ocupacion, rayas}.
 * De `a` a `b` corre el fondo de los cajones; `lado` 1 los abre a la izquierda del recorrido, -1 a la derecha y 0 a ambos.
 * `hueco` separa las dos hileras de un camellón; `cordon` pone los autos a lo largo de la fila.
 * `giro` inclina el cajón respecto a la perpendicular, en grados.
 */
export function cajonesDe(filas, admite = () => true) {
  const lugares = [], rayas = [];
  for (const f of filas || []) {
    const dx = f.b[0] - f.a[0], dz = f.b[1] - f.a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, paso = f.paso ?? (f.cordon ? 5.8 : 2.6), fondo = f.fondo ?? (f.cordon ? 2.3 : 5), hueco = f.hueco ?? 0, n = Math.floor(L / paso + .02), g = (f.giro ?? 0) * Math.PI / 180;
    for (const lado of f.lado ? [f.lado] : [1, -1]) {
      const px = lado * uz, pz = -lado * ux, vx = px * Math.cos(g) + ux * Math.sin(g), vz = pz * Math.cos(g) + uz * Math.sin(g), inicio = (L - n * paso) / 2, ox = px * hueco, oz = pz * hueco;
      let previo = false;
      for (let i = 0; i <= n; i++) {
        const s = inicio + i * paso, x = f.a[0] + ux * s + ox, z = f.a[1] + uz * s + oz, q = {x: x + ux * paso / 2 + vx * fondo * .5, z: z + uz * paso / 2 + vz * fondo * .5, giro: f.cordon ? Math.atan2(ux, uz) : Math.atan2(vx, vz), ocupacion: f.ocupacion ?? .62}, cabe = i < n && admite(q.x, q.z, q.giro);
        if (f.rayas !== false && (cabe || previo)) rayas.push([x, z, x + vx * fondo, z + vz * fondo, .1]);
        if (i < n) lugares.push({...q, cabe, cordon: !!f.cordon}); previo = cabe;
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
