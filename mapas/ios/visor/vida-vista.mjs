// vida-vista.js · Arbolado observado en la imagen aérea y autos en los cajones del modelo.
// Sólo vista: todo es instanciado y cuelga de `scene`; nada entra al GLB ni al plano 2D.
//  · Arbolado: puntos de copa de referencia-aerea.js, plantados sólo donde el modelo tiene área verde (ver `esVerde`).
//    No es un inventario: da la densidad y la distribución que se observan desde arriba.
//  · Autos: decorativos y deterministas, uno por tope de cajón con una ocupación parcial. No son un conteo de plazas.
import * as THREE from './vendor/three.module.js';

function azarDe(semilla) { let s = semilla >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

const medidasCajas = new WeakMap();

function leerCaja(objeto, centro, ejeX, ejeZ) {
  const {geometry, matrixWorld} = objeto;
  let medidas = medidasCajas.get(geometry);
  if (!medidas) {
    if (!geometry.boundingBox) geometry.computeBoundingBox();
    const centroLocal = geometry.boundingBox.getCenter(new THREE.Vector3());
    const dimensiones = geometry.boundingBox.getSize(new THREE.Vector3());
    let coseno = 1, seno = 0, ancho = dimensiones.x, fondo = dimensiones.z;
    // Una normal horizontal oblicua identifica una caja cuyo giro quedó en los vértices.
    const normales = geometry.getAttribute('normal');
    for (let i = 0; i < (normales?.count ?? 0); i++) {
      const x = normales.getX(i), y = normales.getY(i), z = normales.getZ(i);
      if (Math.abs(y) > 1e-6 || Math.abs(x) < 1e-6 || Math.abs(z) < 1e-6) continue;
      const longitud = Math.hypot(x, z);
      coseno = x / longitud;
      seno = z / longitud;
      ancho = 0;
      fondo = 0;
      const vertices = geometry.getAttribute('position');
      for (let j = 0; j < vertices.count; j++) {
        const dx = vertices.getX(j) - centroLocal.x, dz = vertices.getZ(j) - centroLocal.z;
        ancho = Math.max(ancho, 2 * Math.abs(dx * coseno + dz * seno));
        fondo = Math.max(fondo, 2 * Math.abs(-dx * seno + dz * coseno));
      }
      break;
    }
    medidas = {centroLocal, xX: ancho * coseno, xZ: ancho * seno, zX: -fondo * seno, zZ: fondo * coseno};
    medidasCajas.set(geometry, medidas);
  }
  const {centroLocal, xX, xZ, zX, zZ} = medidas;
  const m = matrixWorld.elements;
  centro.copy(centroLocal).applyMatrix4(matrixWorld);
  ejeX.set(m[0] * xX + m[8] * xZ, 0, m[2] * xX + m[10] * xZ);
  ejeZ.set(m[0] * zX + m[8] * zZ, 0, m[2] * zX + m[10] * zZ);
}

/** Copa irregular: icosaedro con los vértices desplazados (misma geometría para todas las copas; cada una gira y se escala distinto). */
/** detalle 1: 80 caras; 0: 20 caras sobre los mismos doce vértices principales, para los árboles lejanos. */
function geometriaCopa(detalle = 1, bultos = new Map()) {
  const geo = new THREE.IcosahedronGeometry(1, detalle), p = geo.attributes.position, v = new THREE.Vector3(), azar = azarDe(4711);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const clave = v.x.toFixed(3) + ',' + v.y.toFixed(3) + ',' + v.z.toFixed(3);
    if (!bultos.has(clave)) bultos.set(clave, .8 + azar() * .42);
    v.multiplyScalar(bultos.get(clave) * (detalle ? 1 : 1.1)); if (v.y < 0) v.y *= .72;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

const VERDES = ['#2f5630', '#3a6634', '#35602f', '#44703a', '#2c4f2d', '#4d7440', '#3f6a3c', '#5a7a3e', '#36592b', '#476f36'];
const AUTOS = ['#e8e8e4', '#e8e8e4', '#c9ccd0', '#c9ccd0', '#8e9399', '#55595f', '#2c2f33', '#2c2f33', '#8c1f24', '#b3262b', '#1f3f73', '#3a5f8f', '#d8d2c2', '#6e2a2a', '#3d5a45'];

/**
 * Acumula primitivas sueltas en pocas mallas fusionadas (posición, normal e índice de 16 bits; parte nueva al llegar a 65 535
 * vértices). Sirve para la versión ligera de la capa que entra al GLB de la app: glTF básico, sin instancias ni extensiones.
 */
export function crearAcumulador() {
  const partes = [];
  let actual = null;
  return {
    /** vertices: [x, y, z, nx, ny, nz, …]; indices relativos a esos vértices. */
    agregar(vertices, indices) {
      const n = vertices.length / 6;
      if (!actual || actual.n + n > 65535) { actual = {pos: [], nor: [], idx: [], n: 0}; partes.push(actual); }
      for (let i = 0; i < vertices.length; i += 6) { actual.pos.push(vertices[i], vertices[i + 1], vertices[i + 2]); actual.nor.push(vertices[i + 3], vertices[i + 4], vertices[i + 5]); }
      for (const k of indices) actual.idx.push(actual.n + k);
      actual.n += n;
    },
    get vacio() { return !partes.length; },
    mallas(nombre, material) {
      return partes.map((q, i) => {
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(q.pos), 3));
        geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(q.nor), 3));
        geo.setIndex(new THREE.BufferAttribute(new Uint16Array(q.idx), 1));
        const malla = new THREE.Mesh(geo, material); malla.name = partes.length > 1 ? nombre + '_' + (i + 1) : nombre;
        return malla;
      });
    },
  };
}

// Icosaedro unitario indexado (12 vértices, 20 caras): la copa ligera de la exportación.
const ICO = (() => { const t = (1 + Math.sqrt(5)) / 2, n = Math.hypot(1, t);
  return {v: [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(p => p.map(c => c / n)),
    i: [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1]}; })();

/**
 * dibujaAutos: false cuando otra capa pinta los autos a partir de `lugares`; así se conservan sus obstáculos y la serie aleatoria.
 * celda: lado en metros de las celdas en que se reparte el arbolado; las que quedan fuera de cuadro no se dibujan (0 = una sola malla).
 */
export function crearVida({scene, vestir = null, dibujaAutos = true, celda = 0}) {
  const grupo = new THREE.Group(); grupo.name = 'Vida_del_visor'; scene.add(grupo);
  const arboles = new THREE.Group(); arboles.name = 'Arbolado_observado'; grupo.add(arboles);
  const autos = new THREE.Group(); autos.name = 'Autos_decorativos'; grupo.add(autos);
  const bultos = new Map(), copa = geometriaCopa(1, bultos), copaLejos = celda ? geometriaCopa(0, bultos) : null, tronco = new THREE.CylinderGeometry(.75, 1, 1, 6), caja = new THREE.BoxGeometry(1, 1, 1);
  const matCopa = new THREE.MeshStandardMaterial({color: '#ffffff', roughness: .95, metalness: 0});
  const matTronco = new THREE.MeshStandardMaterial({color: '#5b4a3a', roughness: .97, metalness: 0});
  const matCarro = new THREE.MeshStandardMaterial({color: '#ffffff', roughness: .38, metalness: .35});
  const matCabina = new THREE.MeshStandardMaterial({color: '#1d2429', roughness: .12, metalness: .6});
  const matBajo = new THREE.MeshStandardMaterial({color: '#17181a', roughness: .9, metalness: 0});
  vestir?.(matCopa, 'copa');
  let cuenta = {arboles: 0, autos: 0};
  let motosQuietas = [], lugares = [];   // todos los cajones con tope, ocupados o libres, en el orden de la última llamada a `estacionar`
  let plantado = {lista: [], piezas: [], cota: () => 0};   // lo último que plantó `plantar`, para `exportable`

  function vaciar(g) { for (const m of g.children) m.dispose?.(); g.clear(); }

  /**
   * puntos: Int16Array con x, z, radio en decímetros. esVerde(x, z) → true donde el modelo tiene área verde.
   * evitar: [[x, z, distancia]…] (árboles del modelo, autos…) para no encimar troncos.
   * fijos: [[x, z, radio]…] en metros, observados a mano: se plantan tal cual (sólo se omiten si chocan con `evitar`).
   * claros: [[x0, z0, x1, z1]…] donde no se plantan puntos automáticos. setos: [[x0, z0, x1, z1, ancho, alto]…].
   * vedado(x, z, r): true donde ningún tronco puede ir (bajo azoteas, canchas) o donde una copa de radio r taparía una cancha.
   *   Una copa que no cabe se hace más chica (como mínimo, al 42 %); un tronco vedado se omite, y si es de los fijos antes se busca el verde más próximo (4.5 m).
   * camaras: [[x, y, z]…] ojos de las vistas fijas del visor: se omite el árbol cuya copa encerraría la cámara.
   * altura(x, z): cota del terreno en ese punto, para los campus con relieve.
   */
  function plantar(puntos, esVerde, evitar = [], {fijos = [], claros = [], setos = [], altura = null, vedado = null, camaras = []} = {}) {
    const cota = (x, z) => altura ? altura(x, z) || 0 : 0;                                          // relieve (Cuajimalpa); 0 en los campus planos
    vaciar(arboles);
    const azar = azarDe(20261216), lista = [];
    const celdas = new Map(), clave = (x, z) => Math.round(x / 6) + ',' + Math.round(z / 6);
    for (const e of evitar) { const k = clave(e[0], e[1]); if (!celdas.has(k)) celdas.set(k, []); celdas.get(k).push(e); }
    const ocupado = (x, z) => { const cx = Math.round(x / 6), cz = Math.round(z / 6);
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const e of celdas.get((cx + i) + ',' + (cz + j)) || []) if (Math.hypot(e[0] - x, e[1] - z) < e[2]) return true;
      return false; };
    const registrar = (x, z, d) => { const k = clave(x, z); if (!celdas.has(k)) celdas.set(k, []); celdas.get(k).push([x, z, d]); };
    const enClaro = (x, z) => claros.some(c => x >= Math.min(c[0], c[2]) && x <= Math.max(c[0], c[2]) && z >= Math.min(c[1], c[3]) && z <= Math.max(c[1], c[3]));
    // Junto a una cancha la copa se hace más chica y, si el tronco queda pegado a ella, se aparta hasta metro y medio dentro del verde.
    // Sólo se omite el árbol cuyo tronco cae en lugar vedado. Devuelve [x, z, radio] o null.
    const acomodar = (x, z, r) => {
      if (!vedado) return [x, z, r];
      if (vedado(x, z, 0)) return null;
      for (const k of [1, .85, .7, .55]) if (!vedado(x, z, r * k)) return [x, z, r * k];
      if (!vedado(x, z, .45)) return [x, z, r * .42];
      for (const d of [.7, 1.1, 1.5]) for (let k = 0; k < 8; k++) { const u = x + Math.cos(k * .785) * d, w = z + Math.sin(k * .785) * d; if (esVerde(u, w) && !vedado(u, w, .45)) return [u, w, r * .42]; }
      return null; };
    for (const [x0, z0, radio] of fijos) {
      let q = acomodar(x0, z0, radio * .9);
      if (!q) { const c = esVerde.cercano?.(x0, z0, 4.5); q = c && acomodar(c[0], c[1], radio * .9); }
      if (!q) { azar(); azar(); azar(); azar(); continue; }   // misma serie de azar para los demás árboles
      const [x, z, r] = q;
      if (ocupado(x, z)) continue;
      lista.push({x, z, r, a: [azar(), azar(), azar(), azar()]}); registrar(x, z, Math.max(2.4, radio * .75));   // los automáticos no se enciman
    }
    for (let i = 0; i < puntos.length; i += 3) {
      let x = puntos[i] / 10, z = puntos[i + 1] / 10;
      if (enClaro(x, z)) continue;
      const r = puntos[i + 2] / 10 * .82, a = [azar(), azar(), azar(), azar()];
      if (!esVerde(x, z)) {
        // La copa se observa sobre pavimento: el tronco va en el verde más próximo (camellón, jardinera), si lo hay.
        const c = esVerde.cercano?.(x, z, 4.5); if (!c) continue;
        [x, z] = c;
        if (ocupado(x, z)) continue;
        const k = clave(x, z); if (!celdas.has(k)) celdas.set(k, []); celdas.get(k).push([x, z, 3.4]);   // no encimar los que se acercan al mismo camellón
      } else if (ocupado(x, z)) continue;
      const q = acomodar(x, z, r); if (q) lista.push({x: q[0], z: q[1], r: q[2], a});
    }
    // Vistas fijas: fuera el árbol cuya copa (mismas medidas que abajo) envolvería el ojo de la cámara.
    for (let i = lista.length - 1; i >= 0 && camaras.length; i--) {
      const t = lista[i], alto = 3.7 + t.r * .5 + t.a[0] * 2.2, y0 = cota(t.x, t.z);
      if (camaras.some(([cx, cy, cz]) => Math.hypot(cx - t.x, cz - t.z) < t.r * 1.2 && cy > y0 + alto - .5 && cy < y0 + alto + t.r * 1.9)) lista.splice(i, 1);
    }
    const M = 5, nCopas = lista.length * M, mTroncos = new THREE.InstancedMesh(tronco, matTronco, lista.length), mCopas = new THREE.InstancedMesh(copa, matCopa, nCopas);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Color();
    lista.forEach((t, i) => {
      const alto = 3.7 + t.r * .5 + t.a[0] * 2.2, grueso = .2 + t.r * .05;                        // fuste alto: la copa empieza arriba de la vista peatonal
      const y0 = cota(t.x, t.z);
      m.compose(p.set(t.x, y0 + alto / 2, t.z), q.identity(), s.set(grueso, alto, grueso)); mTroncos.setMatrixAt(i, m);
      const base = VERDES[Math.floor(t.a[1] * VERDES.length) % VERDES.length];
      for (let k = 0; k < M; k++) {
        // Una mancha central y cuatro alrededor a distinta altura: silueta irregular también de cerca.
        const u = t.a[k % 4], w = t.a[(k + 1) % 4], giro = t.a[2] * 6.283 + k * 1.571, fuera = k ? t.r * (.4 + u * .16) : 0, rr = t.r * (k ? .5 + w * .16 : .8);
        e.set((u - .5) * .6, giro * 1.7, (w - .5) * .6); q.setFromEuler(e);
        m.compose(p.set(t.x + Math.cos(giro) * fuera, y0 + alto + rr * (k ? .25 + u * .5 : .7), t.z + Math.sin(giro) * fuera), q, s.set(rr, rr * (.72 + u * .22), rr));
        mCopas.setMatrixAt(i * M + k, m);
        mCopas.setColorAt(i * M + k, c.set(base).multiplyScalar(.8 + ((u * 7.3 + k * .37) % 1) * .38));
      }
    });
    mTroncos.name = 'Troncos_observados'; mCopas.name = 'Copas_observadas';
    const mallas = celda && lista.length ? repartirEnCeldas(lista, [[mTroncos, 1], [mCopas, M]]) : [mTroncos, mCopas];
    for (const malla of mallas) { malla.castShadow = true; malla.receiveShadow = true; malla.frustumCulled = mallas.length > 2; malla.instanceMatrix.needsUpdate = true; arboles.add(malla); }
    if (mCopas.instanceColor) mCopas.instanceColor.needsUpdate = true;
    cuenta.arboles = lista.length;
    // Setos bajos: una fila de manchas de follaje achatadas a lo largo de cada trazo.
    const piezas = [];
    for (const [x0, z0, x1, z1, ancho = 1.2, alto = 1.1] of setos) {
      const largo = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(largo / (ancho * .8)));
      for (let i = 0; i <= n; i++) piezas.push([x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, ancho, alto, azar(), azar()]);
    }
    if (piezas.length) {
      const mSetos = new THREE.InstancedMesh(copa, matCopa, piezas.length);
      piezas.forEach(([x, z, ancho, alto, u, w], i) => {
        e.set(0, u * 6.283, 0); q.setFromEuler(e);
        m.compose(p.set(x, cota(x, z) + alto * .5, z), q, s.set(ancho * (.6 + u * .12), alto * (.62 + w * .14), ancho * (.6 + w * .12))); mSetos.setMatrixAt(i, m);
        mSetos.setColorAt(i, c.set(VERDES[Math.floor(u * VERDES.length) % VERDES.length]).multiplyScalar(.78 + w * .3));
      });
      mSetos.name = 'Setos_observados'; mSetos.castShadow = true; mSetos.receiveShadow = true; mSetos.frustumCulled = false; mSetos.instanceMatrix.needsUpdate = true;
      if (mSetos.instanceColor) mSetos.instanceColor.needsUpdate = true;
      arboles.add(mSetos);
    }
    cuenta.setos = piezas.length;
    plantado = {lista, piezas, cota};
    return lista.length;
  }

  /** Separa mallas instanciadas en otras más chicas, una por celda del terreno, con las mismas matrices y colores. */
  function repartirEnCeldas(puntos, mallas) {
    const celdas = new Map(), m = new THREE.Matrix4(), c = new THREE.Color(), salida = [];
    puntos.forEach((t, i) => { const k = Math.floor(t.x / celda) + ',' + Math.floor(t.z / celda); if (!celdas.has(k)) celdas.set(k, []); celdas.get(k).push(i); });
    for (const indices of celdas.values()) for (const [origen, veces] of mallas) {
      const parte = new THREE.InstancedMesh(origen.geometry, origen.material, indices.length * veces);
      parte.name = origen.name; let n = 0;
      for (const i of indices) for (let k = 0; k < veces; k++, n++) {
        origen.getMatrixAt(i * veces + k, m); parte.setMatrixAt(n, m);
        if (origen.instanceColor) { origen.getColorAt(i * veces + k, c); parte.setColorAt(n, c); }
      }
      parte.computeBoundingSphere(); salida.push(parte);
      if (origen.geometry !== copa) continue;
      // La misma copa con menos caras para cuando la celda está lejos; comparte posiciones y colores.
      const lejos = new THREE.InstancedMesh(copaLejos, origen.material, parte.count); lejos.name = 'Copas_observadas_lejos'; lejos.instanceMatrix = parte.instanceMatrix; lejos.instanceColor = parte.instanceColor; lejos.boundingSphere = parte.boundingSphere; lejos.visible = false; parte.userData.lejos = lejos; salida.push(lejos);
    }
    for (const [origen] of mallas) origen.dispose();
    return salida;
  }

  /**
   * Versión ligera del arbolado y los setos observados para el GLB que empaqueta la app: por árbol, una copa de 20 caras y un
   * fuste de 4 lados (≈0.65 kB), fusionados en pocas mallas por tono. Mismas posiciones, radios y alturas que en la vista.
   * Devuelve un grupo nuevo en coordenadas del mundo; quien lo pide lo añade al modelo sólo mientras exporta.
   */
  function exportable() {
    const g = new THREE.Group(); g.name = 'Arbolado_observado_ligero';
    const {lista, piezas, cota} = plantado, troncos = crearAcumulador(), copas = new Map(), c = new THREE.Color();
    const copaDe = (tono, brillo) => { const k = tono + '|' + brillo; if (!copas.has(k)) copas.set(k, {tono, brillo, acc: crearAcumulador()}); return copas.get(k).acc; };
    // Mancha elipsoidal con bultos fijos por vértice y giro propio: (cx, cy, cz) centro, (rx, ry, rz) radios.
    const mancha = (acc, cx, cy, cz, rx, ry, rz, giro, semilla) => {
      const co = Math.cos(giro), si = Math.sin(giro), v = [];
      ICO.v.forEach((p, k) => {
        const b = 1 + (((semilla * 9.7 + k * .618) % 1) - .5) * .26, x = (p[0] * co - p[2] * si) * b, y = p[1] * b, z = (p[0] * si + p[2] * co) * b;
        const nx = x / rx, ny = y / ry, nz = z / rz, nl = Math.hypot(nx, ny, nz) || 1;
        v.push(cx + x * rx, cy + y * ry, cz + z * rz, nx / nl, ny / nl, nz / nl);
      });
      acc.agregar(v, ICO.i);
    };
    for (const t of lista) {
      const alto = 3.7 + t.r * .5 + t.a[0] * 2.2, grueso = .2 + t.r * .05, y0 = cota(t.x, t.z), R = t.r * .95, ry = R * (.72 + t.a[3] * .22);
      const v = [], giro = t.a[2] * 6.283, cima = y0 + alto + ry * .3;
      for (let k = 0; k < 4; k++) { const a = giro + k * 1.5708, co = Math.cos(a), si = Math.sin(a);
        v.push(t.x + co * grueso, y0, t.z + si * grueso, co, 0, si, t.x + co * grueso * .75, cima, t.z + si * grueso * .75, co, 0, si); }
      const idx = []; for (let k = 0; k < 4; k++) { const a = k * 2, b = ((k + 1) % 4) * 2; idx.push(a, a + 1, b, b, a + 1, b + 1); }
      troncos.agregar(v, idx);
      mancha(copaDe(VERDES[Math.floor(t.a[1] * VERDES.length) % VERDES.length], t.a[0] < .5 ? .88 : 1.1), t.x, y0 + alto + ry * .8, t.z, R, ry, R, giro, t.a[1] + t.a[2]);
    }
    for (const [x, z, ancho, alto, u, w] of piezas)
      mancha(copaDe(VERDES[Math.floor(u * VERDES.length) % VERDES.length], w < .5 ? .84 : 1.02), x, cota(x, z) + alto * .5, z, ancho * (.6 + u * .12), alto * (.62 + w * .14), ancho * (.6 + w * .12), u * 6.283, u + w);
    const matFuste = new THREE.MeshStandardMaterial({color: '#5b4a3a', roughness: .97, metalness: 0}); matFuste.name = 'Fuste_observado';
    g.add(...troncos.mallas('Troncos_observados', matFuste));
    let n = 0;
    for (const {tono, brillo, acc} of [...copas.values()].sort((a, b) => (a.tono + a.brillo).localeCompare(b.tono + b.brillo))) {
      const m = new THREE.MeshStandardMaterial({color: c.set(tono).multiplyScalar(brillo).clone(), roughness: .95, metalness: 0}); m.name = 'Follaje_observado_' + (++n);
      g.add(...acc.mallas('Copas_observadas_' + n, m));
    }
    g.userData = {aproximado: true, uso: 'Arbolado observado en la imagen aérea (' + lista.length + ' árboles): referencia visual, no es un inventario.'};
    return g;
  }

  /** Coloca un auto por cada tope de cajón del modelo (nodos `Tope_cajon` y líneas `Cajón`), con ocupación parcial y determinista. */
  function estacionar(mundo, ocupacion = .68, {altura = null, admiteAuto = null} = {}) {
    vaciar(autos); cuenta.autos = 0; lugares = [];
    if (!mundo) return [];
    mundo.updateMatrixWorld(true);
    const topes = [], lineas = [], rayas = [], nuevos = [], yaContados = new Set();
    const esTope = o => o.isMesh && /^Tope_cajon(?:_\d+)?$/.test(o.name);
    const ex = new THREE.Vector3(), ez = new THREE.Vector3(), u = new THREE.Vector3(), t = new THREE.Vector3();
    mundo.traverse(o => {
      // Un paño redistribuido conserva sus turnos en la secuencia original.
      // Los lugares añadidos reciben sus coches después de los demás paños.
      const turnos = o.userData?.turnosDeAutos;
      if (Number.isInteger(turnos) && turnos >= 0) {
        const fila = [];
        o.traverse(m => {
          if (esTope(m)) { fila.push(m); yaContados.add(m); }
        });
        for (let i = 0; i < turnos; i++) topes.push(fila[i] ?? null);
        nuevos.push(...fila.slice(turnos));
      }
      if (!o.isMesh) return;
      if (esTope(o) && !yaContados.has(o)) topes.push(o);
      else if (/^Cajón(?:_\d+)?$/.test(o.name)) {
        leerCaja(o, t, ex, ez);
        lineas.push(t.clone());
        rayas.push(o);
      }
      // Los huecos del paso de E y del extremo de la fila en cordón no
      // necesitan topes ficticios para conservar la secuencia de autos.
      const reserva = o.userData?.reservaDeCajon;
      if (reserva === true) topes.push(null);
      else if (Number.isInteger(reserva)) for (let i = 0; i < reserva; i++) topes.push(null);
    });
    topes.push(...nuevos);
    // Unidades cuyos cajones sólo son rayas (sin tope): un auto entre cada par de rayas vecinas.
    if (!topes.length && rayas.length) return autosEn(entreRayas(rayas, ocupacion), {altura, admiteAuto});
    const celdas = new Map(), clave = (x, z) => Math.round(x / 5) + ',' + Math.round(z / 5);
    for (const l of lineas) { const k = clave(l.x, l.z); if (!celdas.has(k)) celdas.set(k, []); celdas.get(k).push(l); }
    const azar = azarDe(1151055), lista = [];
    for (const tope of topes) {
      const a = [azar(), azar(), azar(), azar()];
      if (!tope) continue;
      leerCaja(tope, t, ex, ez);
      u.copy(ex.lengthSq() < ez.lengthSq() ? ex : ez).normalize();           // el lado corto del tope apunta al fondo del cajón
      let cerca = null, dist = 16;
      const cx = Math.round(t.x / 5), cz = Math.round(t.z / 5);
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const l of celdas.get((cx + i) + ',' + (cz + j)) || []) {
        const d = (l.x - t.x) ** 2 + (l.z - t.z) ** 2; if (d < dist) { dist = d; cerca = l; }
      }
      // Algunas filas de A tienen menor ocupación. El ensayo con todas
      // las plazas ocupadas sigue incluyendo cada tope del modelo.
      const factor = ocupacion < 1 ? (tope.userData?.ocupacionRelativa ?? 1) : 1;
      const ladoFijo = tope.userData?.ladoAuto;
      if (!cerca && !ladoFijo) continue;
      const lado = ladoFijo || Math.sign((cerca.x - t.x) * u.x + (cerca.z - t.z) * u.z) || 1;
      const lugar = {x: t.x + u.x * lado * 2.25, z: t.z + u.z * lado * 2.25, giro: Math.atan2(u.x * lado, u.z * lado), a, ocupado: a[0] <= ocupacion * factor};
      lugares.push(lugar);
      if (lugar.ocupado) lista.push(lugar);
    }
    if (!dibujaAutos) {
      cuenta.autos = lista.length;
      return lista.map(a => [a.x, a.z, 3.2]);
    }
    const mBajo = new THREE.InstancedMesh(caja, matBajo, lista.length), mCarro = new THREE.InstancedMesh(caja, matCarro, lista.length), mCabina = new THREE.InstancedMesh(caja, matCabina, lista.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), eje = new THREE.Vector3(0, 1, 0), s = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Color();
    lista.forEach((auto, i) => {
      const largo = 3.9 + auto.a[1] * .8, ancho = 1.68 + auto.a[2] * .14, alta = auto.a[3] > .7;      // algunos son camionetas
      const frente = (auto.a[2] - .5) * .5;                                                           // no todos quedan igual de metidos
      const cx = auto.x + Math.sin(auto.giro) * frente, cz = auto.z + Math.cos(auto.giro) * frente;
      q.setFromAxisAngle(eje, auto.giro);
      m.compose(p.set(cx, .5, cz), q, s.set(ancho * .98, .5, largo * .94)); mBajo.setMatrixAt(i, m);
      m.compose(p.set(cx, alta ? .98 : .86, cz), q, s.set(ancho, alta ? .78 : .6, largo)); mCarro.setMatrixAt(i, m);
      const atras = alta ? -.1 : -.18;
      m.compose(p.set(cx + Math.sin(auto.giro) * largo * atras, alta ? 1.62 : 1.38, cz + Math.cos(auto.giro) * largo * atras), q, s.set(ancho * .88, alta ? .56 : .48, largo * (alta ? .62 : .5))); mCabina.setMatrixAt(i, m);
      mCarro.setColorAt(i, c.set(AUTOS[Math.floor(auto.a[1] * 97) % AUTOS.length]));
    });
    for (const malla of [mBajo, mCarro, mCabina]) { malla.castShadow = true; malla.receiveShadow = true; malla.frustumCulled = false; malla.instanceMatrix.needsUpdate = true; autos.add(malla); }
    mBajo.name = 'Autos_bajos'; mCarro.name = 'Autos_carroceria'; mCabina.name = 'Autos_cabina';
    if (mCarro.instanceColor) mCarro.instanceColor.needsUpdate = true;
    cuenta.autos = lista.length;
    return lista.map(a => [a.x, a.z, 3.2]);
  }

  /** Posiciones {x, z, giro, a} entre rayas de cajón paralelas y vecinas (2,2 a 3 m), con ocupación parcial y determinista. */
  function entreRayas(rayas, ocupacion) {
    const azar = azarDe(1151055), lista = [], datos = [], ex = new THREE.Vector3(), ez = new THREE.Vector3(), centro = new THREE.Vector3();
    for (const r of rayas) {
      leerCaja(r, centro, ex, ez);
      const largo = ex.lengthSq() > ez.lengthSq() ? ex.clone() : ez.clone(), L = largo.length();
      if (L < 3.5) continue;
      datos.push({x: centro.x, z: centro.z, ux: largo.x / L, uz: largo.z / L});
    }
    const celdas = new Map(), clave = (x, z) => Math.round(x / 4) + ',' + Math.round(z / 4);
    for (const d of datos) { const k = clave(d.x, d.z); if (!celdas.has(k)) celdas.set(k, []); celdas.get(k).push(d); }
    for (const d of datos) {
      const nx = -d.uz, nz = d.ux, cx = Math.round(d.x / 4), cz = Math.round(d.z / 4);
      let vecina = null;
      for (let i = -1; i <= 1 && !vecina; i++) for (let j = -1; j <= 1 && !vecina; j++) for (const o of celdas.get((cx + i) + ',' + (cz + j)) || []) {
        const dx = o.x - d.x, dz = o.z - d.z, lado = dx * nx + dz * nz, largo = dx * d.ux + dz * d.uz;
        if (lado > 2.2 && lado < 3 && Math.abs(largo) < .4 && Math.abs(o.ux * d.ux + o.uz * d.uz) > .98) { vecina = o; break; }
      }
      const a = [azar(), azar(), azar(), azar()];
      if (!vecina || a[0] > ocupacion) continue;
      lista.push({x: (d.x + vecina.x) / 2, z: (d.z + vecina.z) / 2, giro: Math.atan2(d.ux, d.uz) + (a[3] > .5 ? Math.PI : 0), a});
    }
    return lista;
  }

  /** Dibuja autos en las posiciones dadas ({x, z, giro, a: [4 azares]}). Se suman a los que ya haya; devuelve sus obstáculos. */
  function autosEn(lista, {altura = null, admiteAuto = null} = {}) {
    // Conservar las posiciones y los colores del resto de la serie aleatoria.
    // El arbolado también debe evitar los huecos reservados para el paso.
    const reservas = lista.map(a => [a.x, a.z, 3.2]);
    if (admiteAuto) lista = lista.filter(({x, z, giro, a}) => admiteAuto(x, z, giro, 1.68 + a[2] * .14, 3.9 + a[1] * .8));
    if (!lista.length) return reservas;
    const mBajo = new THREE.InstancedMesh(caja, matBajo, lista.length), mCarro = new THREE.InstancedMesh(caja, matCarro, lista.length), mCabina = new THREE.InstancedMesh(caja, matCabina, lista.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), eje = new THREE.Vector3(0, 1, 0), s = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Color();
    lista.forEach((auto, i) => {
      const largo = 3.9 + auto.a[1] * .8, ancho = 1.68 + auto.a[2] * .14, alta = auto.a[3] > .7, y0 = altura ? altura(auto.x, auto.z) || 0 : 0;
      q.setFromAxisAngle(eje, auto.giro);
      m.compose(p.set(auto.x, y0 + .5, auto.z), q, s.set(ancho * .98, .5, largo * .94)); mBajo.setMatrixAt(i, m);
      m.compose(p.set(auto.x, y0 + (alta ? .98 : .86), auto.z), q, s.set(ancho, alta ? .78 : .6, largo)); mCarro.setMatrixAt(i, m);
      const atras = alta ? -.1 : -.18;
      m.compose(p.set(auto.x + Math.sin(auto.giro) * largo * atras, y0 + (alta ? 1.62 : 1.38), auto.z + Math.cos(auto.giro) * largo * atras), q, s.set(ancho * .88, alta ? .56 : .48, largo * (alta ? .62 : .5))); mCabina.setMatrixAt(i, m);
      mCarro.setColorAt(i, c.set(AUTOS[Math.floor(auto.a[1] * 97) % AUTOS.length]));
    });
    for (const malla of [mBajo, mCarro, mCabina]) { malla.castShadow = true; malla.receiveShadow = true; malla.frustumCulled = false; malla.instanceMatrix.needsUpdate = true; autos.add(malla); }
    mBajo.name = 'Autos_bajos'; mCarro.name = 'Autos_carroceria'; mCabina.name = 'Autos_cabina';
    if (mCarro.instanceColor) mCarro.instanceColor.needsUpdate = true;
    cuenta.autos = (cuenta.autos || 0) + lista.length;
    return reservas;
  }

  /**
   * Vehículos que no ocupan cajón de auto: autobuses y motos, bajo el mismo interruptor que los autos.
   * Autobús: {x, z, giro, largo, alto, color, franja, techo, moderno}; moto: {x, z, giro, tono}. El largo corre sobre el eje local z.
   */
  function estacionarEspeciales({autobuses = [], motos = []} = {}) {
    motosQuietas = motos; if (!dibujaAutos) motos = [];
    for (const viejo of autos.children.filter(n => n.userData.especial)) { viejo.dispose?.(); autos.remove(viejo); }
    const color = [], vidrio = [], bajo = [];
    const pieza = (lista, v, dl, y, ancho, alto, largo, tono) => lista.push([v.x + Math.sin(v.giro) * dl, y, v.z + Math.cos(v.giro) * dl, v.giro, ancho, alto, largo, tono]);
    for (const b of autobuses) {
      const L = b.largo, faldon = 1.15, banda = b.moderno ? 1.3 : .92, base = .5 + faldon;
      pieza(bajo, b, 0, .32, 2.42, .56, L * .9);                                       // chasis y ruedas
      pieza(color, b, 0, .5 + faldon / 2, 2.55, faldon, L, b.color);                   // faldón
      pieza(color, b, 0, .5 + faldon * .78, 2.57, .2, L * .985, b.franja);             // franja
      pieza(vidrio, b, 0, base + banda / 2, 2.5, banda, L * (b.moderno ? .97 : .9));   // ventanillas
      pieza(color, b, 0, (base + banda + b.alto) / 2, 2.55, b.alto - base - banda, L, b.techo);
      pieza(vidrio, b, L / 2 - .03, base + banda / 2 - .18, 2.36, banda + .5, .1);     // parabrisas
      if (!b.moderno) for (let t = -L * .36; t <= L * .36; t += 1.5) pieza(color, b, t, base + banda / 2, 2.53, banda, .16, b.color); // postes entre ventanillas
      if (b.moderno) pieza(color, b, -L * .12, b.alto + .14, 1.7, .28, 3.2, '#e4e4df'); // equipo de aire en la azotea
    }
    for (const mo of motos) {
      const tono = AUTOS[Math.floor(mo.tono * 97) % AUTOS.length];
      for (const dl of [-.6, .6]) pieza(bajo, mo, dl, .3, .13, .6, .6);
      pieza(color, mo, 0, .62, .3, .42, 1.25, tono);
      pieza(bajo, mo, -.18, .88, .32, .12, .7);
      pieza(bajo, mo, .52, 1.02, .62, .06, .08);
    }
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), eje = new THREE.Vector3(0, 1, 0), s = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Color();
    for (const [nombre, lista, material] of [['Especiales_carroceria', color, matCarro], ['Especiales_vidrio', vidrio, matCabina], ['Especiales_bajos', bajo, matBajo]]) {
      if (!lista.length) continue;
      const malla = new THREE.InstancedMesh(caja, material, lista.length);
      lista.forEach(([x, y, z, giro, ancho, alto, largo, tono], i) => {
        q.setFromAxisAngle(eje, giro); m.compose(p.set(x, y, z), q, s.set(ancho, alto, largo)); malla.setMatrixAt(i, m);
        if (tono) malla.setColorAt(i, c.set(tono));
      });
      malla.name = nombre; malla.userData.especial = true; malla.castShadow = true; malla.receiveShadow = true; malla.frustumCulled = false; malla.instanceMatrix.needsUpdate = true;
      if (malla.instanceColor) malla.instanceColor.needsUpdate = true;
      autos.add(malla);
    }
    cuenta.autobuses = autobuses.length; cuenta.motos = motosQuietas.length;
    return autobuses.map(b => [b.x, b.z, b.largo / 2 + .6]);
  }

  /** Copas de 80 caras cerca y de 20 a partir de `distancia` metros de la cámara. Ningún árbol deja de dibujarse. */
  function detallar(camara, distancia) {
    for (const o of arboles.children) { const l = o.userData.lejos; if (!l) continue; const b = o.boundingSphere, d = camara.isPerspectiveCamera ? camara.position.distanceTo(b.center) - b.radius : Infinity, lejos = d > distancia; o.visible = !lejos; l.visible = lejos; }
  }

  return {grupo, arboles, autos, plantar, detallar, exportable, estacionar, autosEn, estacionarEspeciales, get lugares() { return lugares; }, get motos() { return motosQuietas; }, get cuenta() { return {...cuenta}; }};
}
