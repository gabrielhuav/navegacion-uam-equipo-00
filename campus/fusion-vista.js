// fusion-vista.js · Dibuja el campus con pocas llamadas: junta en mallas por sector las piezas quietas que comparten acabado.
// Sólo vista: las mallas cuelgan de `scene`, no de `world`. El árbol del modelo, la edición, la selección y el GLB conservan una malla por pieza.
//
// Motivo: Azcapotzalco tiene unas 20 000 piezas con 1 500 materiales que casi sólo difieren en el color. Por lotes instanciados (lotes-vista.js)
// quedaban en 2 900 llamadas por cuadro, sin descarte de lo que está fuera de cuadro, y había que recorrer el árbol completo tres veces en cada
// cuadro. Aquí el color va en los vértices, cada sector se descarta solo y el árbol se revisa cuando algo pudo cambiar. Ninguna pieza se quita:
// lo que se oculta o se muestra en el modelo se oculta o se muestra igual aquí.
import * as THREE from 'three';

/** Capa a la que pasan las piezas agrupadas: siguen en el árbol, pero la cámara (capa 0) ya no las dibuja una por una. */
export const CAPA_PIEZAS = 1;

const REVISION = 4000;          // nodos que se revisan por cuadro cuando nada avisó de un cambio
const huella = e => e[12] * 1.13 + e[13] * 2.71 + e[14] * 3.37 + e[0] * 5.1 + e[5] * 7.7 + e[10] * 11.3 + e[2] * 13.7 + e[8] * 17.9;

/** ¿Se puede sustituir su material por otro igual con el color en los vértices? `__sinFusion` marca los que cambian de brillo por la noche. */
const uniforme = m => m.isMeshStandardMaterial && !m.isMeshPhysicalMaterial && !m.transparent && m.depthWrite !== false && !m.map && !m.normalMap && !m.bumpMap && !m.roughnessMap && !m.metalnessMap
  && !m.emissiveMap && !m.alphaMap && !m.aoMap && !m.lightMap && !m.alphaTest && !m.wireframe && !m.vertexColors && !m.emissive.getHex() && m.visible && !m.__sinFusion;
// La rugosidad no cuenta: el acabado de cada clase pone la suya.
const claveMaterial = (m, acabado) => [acabado, m.metalness, m.side, m.flatShading ? 1 : 0, m.polygonOffset ? m.polygonOffsetFactor + ',' + m.polygonOffsetUnits : 0, m.envMapIntensity, m.fog ? 1 : 0].join('|');

/**
 * acabado: {claveDe(material), gemelo(material)} de acabado-vista.js. suelta(objeto): piezas que se mueven solas (plumas) y se dibujan aparte.
 * celda: lado de cada sector en unidades del modelo.
 */
export function crearFusion({scene, acabado, suelta = () => false, celda = 150}) {
  const grupo = new THREE.Group(); grupo.name = 'Fusion_de_vista'; scene.add(grupo);
  let raiz = null, sucio = true, bloques = [], sueltas = [], copas = [], nodos = [], padres = null, vistos = null, cursor = 0, estadistica = {piezas: 0, bloques: 0, sueltas: 0};
  const comunes = new Map(), v = new THREE.Vector3(), N = new THREE.Matrix3(), identidad = new THREE.Matrix4();

  function limpiar() {
    for (const b of bloques) b.malla.geometry.dispose(); for (const c of copas) c.malla.dispose();
    if (raiz) raiz.traverse(o => { if (o.isMesh) o.layers.set(0); }); if (raiz) raiz.matrixWorldAutoUpdate = true;
    grupo.clear(); bloques = []; sueltas = []; copas = []; nodos = []; raiz = null; sucio = true;
  }
  function comun(m, clave, porVertice = true) { clave += porVertice ? '|v' : '|i'; if (!comunes.has(clave)) comunes.set(clave, acabado.gemelo(m, porVertice)); return comunes.get(clave); }

  /** Llamar al terminar de generar el campus y después de asignar los materiales. */
  function preparar(mundo) {
    limpiar(); raiz = mundo; mundo.updateMatrixWorld(true);
    const porClave = new Map(), porCopa = new Map(), porIgual = new Map(), centro = new THREE.Vector3(); let piezas = 0; nodos = []; const indice = new Map(), padre = [];
    mundo.traverse(o => { indice.set(o, nodos.length); nodos.push(o); padre.push(o === mundo ? -1 : indice.get(o.parent)); });
    padres = Int32Array.from(padre); vistos = new Uint8Array(nodos.length);
    nodos.forEach((o, i) => {
      if (!o.isMesh && !o.isLine && !o.isPoints && !o.isSprite) return; const m = o.material, geo = o.geometry;
      const pieza = {o, i, visible: false, firma: NaN}, simple = o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !Array.isArray(m) && !geo.morphAttributes?.position && !suelta(o) && uniforme(m) && acabado.claveDe(m) !== null;
      o.layers.set(CAPA_PIEZAS); piezas++;
      if (!simple) {
        // Rótulos planos con la misma textura (la marca repartida por las azoteas): una sola malla que conserva sus coordenadas de textura.
        if (o.isMesh && !o.isInstancedMesh && !Array.isArray(m) && m.transparent && m.map && geo.attributes.uv && !suelta(o)) { const k = 'uv|' + m.uuid + '|' + o.renderOrder; if (!porClave.has(k)) porClave.set(k, []); porClave.get(k).push(pieza); return; }
        // Con textura o con brillo nocturno: se instancian las que comparten geometría y material; las traslúcidas y las que se mueven van solas.
        const junta = o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !Array.isArray(m) && !m.transparent && m.depthWrite !== false && !suelta(o) && o.matrixWorld.determinant() > 0;
        const k = junta ? geo.uuid + '|' + m.uuid + '|' + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0) + '|' + o.renderOrder : 'sola' + i; if (!porIgual.has(k)) porIgual.set(k, []); porIgual.get(k).push(pieza); return;
      }
      const e = o.matrixWorld.elements, clase = acabado.claveDe(m), base = claveMaterial(m, clase) + '|' + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0) + '|' + o.renderOrder;
      if (!geo.boundingSphere) geo.computeBoundingSphere(); centro.copy(geo.boundingSphere.center).applyMatrix4(o.matrixWorld);
      const lugar = Math.floor(centro.x / celda) + ',' + Math.floor(centro.z / celda);
      // El sombreador reconoce las copas de los árboles por el origen de cada pieza: ésas siguen instanciadas.
      if (acabado.esCopa(m) && e[13] > 1.2) { const k = base + '|' + geo.uuid + '|' + lugar; if (!porCopa.has(k)) porCopa.set(k, []); porCopa.get(k).push(pieza); return; }
      const k = base + '|' + lugar; if (!porClave.has(k)) porClave.set(k, []); porClave.get(k).push(pieza);
    });
    for (const [k, l] of porCopa) {
      const p = l[0].o, malla = new THREE.InstancedMesh(p.geometry, comun(p.material, claveMaterial(p.material, acabado.claveDe(p.material)), false), l.length); malla.name = 'Copas_del_modelo'; malla.castShadow = p.castShadow; malla.receiveShadow = p.receiveShadow; malla.renderOrder = p.renderOrder; malla.matrixAutoUpdate = false;
      l.forEach((q, n) => malla.setColorAt(n, q.o.material.color)); malla.count = 0; const c = {malla, piezas: l}; for (const q of l) q.copa = c; copas.push(c); grupo.add(malla);
    }
    for (const l of porIgual.values()) { if (l.length < 3) { sueltas.push(...l); continue; } const p = l[0].o, malla = new THREE.InstancedMesh(p.geometry, p.material, l.length); malla.name = 'Iguales_' + p.name; malla.castShadow = p.castShadow; malla.receiveShadow = p.receiveShadow; malla.renderOrder = p.renderOrder; malla.matrixAutoUpdate = false; malla.count = 0; copas.push({malla, piezas: l}); grupo.add(malla); }
    for (const [k, l] of porClave) { const p = l[0].o, conUV = k.startsWith('uv|'), b = {piezas: l, conUV, malla: new THREE.Mesh(new THREE.BufferGeometry(), conUV ? p.material : comun(p.material, claveMaterial(p.material, acabado.claveDe(p.material)))), rehacer: true, indices: true}; b.malla.name = 'Sector_' + k.split('|')[0]; b.malla.castShadow = p.castShadow; b.malla.receiveShadow = p.receiveShadow; b.malla.renderOrder = p.renderOrder; b.malla.matrixAutoUpdate = false; for (const q of l) q.bloque = b; bloques.push(b); grupo.add(b.malla); }
    for (const s of sueltas) { const o = s.o, c = o.isInstancedMesh ? copiaInstanciada(o) : o.isSprite ? new THREE.Sprite(o.material) : new o.constructor(o.geometry, o.material); c.name = o.name; c.castShadow = o.castShadow; c.receiveShadow = o.receiveShadow; c.renderOrder = o.renderOrder; c.frustumCulled = o.frustumCulled; c.matrixAutoUpdate = false; c.matrixWorldAutoUpdate = false; s.copia = c; grupo.add(c); o.__copia = c; }
    // El árbol ya no se dibuja ni se recalcula en cada cuadro: sus matrices se ponen al día en `actualizar`.
    mundo.matrixWorldAutoUpdate = false; estadistica = {piezas, bloques: bloques.length + copas.length, sueltas: sueltas.length}; actualizar();
  }
  function copiaInstanciada(o) { const c = new THREE.InstancedMesh(o.geometry, o.material, o.count); c.instanceMatrix = o.instanceMatrix; c.instanceColor = o.instanceColor; return c; }

  /** Vértices de un sector en coordenadas del mundo, con el color de cada pieza. */
  function levantar(b) {
    let nv = 0; for (const p of b.piezas) nv += p.o.geometry.attributes.position.count;
    const pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 4), col = new Uint16Array(nv * 3), uv = b.conUV ? new Float32Array(nv * 2) : null; let a = 0;
    for (const p of b.piezas) {
      const g = p.o.geometry, P = g.attributes.position, Q = g.attributes.normal, e = p.o.matrixWorld.elements, c = p.o.material.color, r = Math.round(Math.min(1, c.r) * 65535), s = Math.round(Math.min(1, c.g) * 65535), t = Math.round(Math.min(1, c.b) * 65535);
      p.inicio = a; p.volteada = p.o.matrixWorld.determinant() < 0; N.getNormalMatrix(p.o.matrixWorld); const n = N.elements, A = P.isInterleavedBufferAttribute || P.normalized ? null : P.array, B = !Q || Q.isInterleavedBufferAttribute || Q.normalized ? null : Q.array;
      for (let i = 0; i < P.count; i++, a++) {
        const x = A ? A[i * 3] : P.getX(i), y = A ? A[i * 3 + 1] : P.getY(i), z = A ? A[i * 3 + 2] : P.getZ(i), k = a * 3;
        pos[k] = e[0] * x + e[4] * y + e[8] * z + e[12]; pos[k + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; pos[k + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
        if (Q) { const u = B ? B[i * 3] : Q.getX(i), v0 = B ? B[i * 3 + 1] : Q.getY(i), w = B ? B[i * 3 + 2] : Q.getZ(i), nx = n[0] * u + n[3] * v0 + n[6] * w, ny = n[1] * u + n[4] * v0 + n[7] * w, nz = n[2] * u + n[5] * v0 + n[8] * w, l = 127 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1); nor[a * 4] = Math.round(nx * l); nor[a * 4 + 1] = Math.round(ny * l); nor[a * 4 + 2] = Math.round(nz * l); }
        if (uv) { uv[a * 2] = p.o.geometry.attributes.uv.getX(i); uv[a * 2 + 1] = p.o.geometry.attributes.uv.getY(i); }
        col[k] = r; col[k + 1] = s; col[k + 2] = t;
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); g.setAttribute(uv ? 'uv' : 'color', uv ? new THREE.BufferAttribute(uv, 2) : new THREE.BufferAttribute(col, 3, true)); g.computeBoundingSphere();
    b.malla.geometry.dispose(); b.malla.geometry = g; b.vertices = nv; b.rehacer = false; b.indices = true;
    // La copia en memoria ya no hace falta cuando los datos están en la tarjeta gráfica.
    if (nv > 200) for (const k of Object.keys(g.attributes)) g.attributes[k].onUpload(function () { this.array = new this.array.constructor(0); });
  }
  function enlistar(b) {
    let n = 0; for (const p of b.piezas) if (p.visible) n += p.o.geometry.index ? p.o.geometry.index.count : p.o.geometry.attributes.position.count;
    const idx = b.vertices > 65535 ? new Uint32Array(n) : new Uint16Array(n); let k = 0;
    for (const p of b.piezas) { if (!p.visible) continue; const I = p.o.geometry.index, c = I ? I.count : p.o.geometry.attributes.position.count, de = p.inicio, A = I?.array; for (let i = 0; i < c; i++) idx[k + i] = de + (A ? A[i] : i); if (p.volteada) for (let i = 0; i < c; i += 3) { const t = idx[k + i]; idx[k + i] = idx[k + i + 1]; idx[k + i + 1] = t; } k += c; }
    b.malla.geometry.setIndex(new THREE.BufferAttribute(idx, 1)); b.malla.visible = n > 0; b.indices = false;
  }

  let aviso = 0;
  /** Avisa que algo del campus pudo cambiar (un control, la edición, otra parada): se revisa todo en los próximos cuadros. */
  function invalidar(cuadros = 2) { aviso = Math.max(aviso, cuadros); }
  /** Revisión de fondo: unos cuantos nodos por cuadro, por si algo cambió sin avisar. */
  function vigilar() {
    const fin = Math.min(nodos.length, cursor + REVISION);
    for (let i = cursor; i < fin; i++) { const o = nodos[i], p = padres[i], ve = o.visible && (p < 0 || vistos[p]) ? 1 : 0; if (ve !== vistos[i]) { cursor = 0; return true; } }
    cursor = fin >= nodos.length ? 0 : fin; return false;
  }
  /**
   * Llamar antes de cada dibujo. Devuelve true si algo se movió, apareció o desapareció: sirve para saber cuándo recalcular las sombras.
   * Las piezas sueltas que se mueven con `mover` no cuentan.
   */
  function actualizar(forzar = false) {
    if (!raiz) return false; if (!sucio && !forzar && aviso <= 0 && !vigilar()) return false; aviso--; sucio = false; cursor = 0;
    raiz.updateMatrixWorld(); let cambio = false, afuera = true; for (let p = raiz.parent; p; p = p.parent) if (!p.visible) afuera = false;
    for (let i = 0; i < nodos.length; i++) { const p = padres[i]; vistos[i] = nodos[i].visible && (p < 0 ? afuera : vistos[p]) ? 1 : 0; }
    for (const b of bloques) { for (const p of b.piezas) { const ve = !!vistos[p.i], f = huella(p.o.matrixWorld.elements); if (ve !== p.visible) { p.visible = ve; b.indices = true; } if (f !== p.firma) { p.firma = f; b.rehacer = true; } } if (b.rehacer) { levantar(b); cambio = true; } if (b.indices) { enlistar(b); cambio = true; } }
    for (const c of copas) { let n = 0, suma = 0; const A = c.malla.instanceMatrix.array, K = c.malla.instanceColor?.array; for (const p of c.piezas) if (vistos[p.i]) { const e = p.o.matrixWorld.elements, m = p.o.material.color; suma += huella(e); A.set(e, n * 16); if (K) { K[n * 3] = m.r; K[n * 3 + 1] = m.g; K[n * 3 + 2] = m.b; } n++; } if (n !== c.malla.count || suma !== c.suma) { c.malla.count = n; c.suma = suma; c.malla.visible = n > 0; c.malla.instanceMatrix.needsUpdate = true; if (K) c.malla.instanceColor.needsUpdate = true; if (n) c.malla.computeBoundingSphere(); cambio = true; } }
    for (const s of sueltas) { if (s.copia.material !== s.o.material) { s.copia.material = s.o.material; cambio = true; } if (s.o.isInstancedMesh) s.copia.count = s.o.count; const ve = !!vistos[s.i], f = huella(s.o.matrixWorld.elements); if (ve !== s.visible || f !== s.firma) { s.visible = ve; s.firma = f; s.copia.visible = ve; if (!s.movida) { s.copia.matrixWorld.copy(s.o.matrixWorld); s.copia.matrix.copy(s.o.matrixWorld); } cambio = true; } }
    return cambio;
  }
  /** Dibuja con el campus agrupado: el árbol original queda fuera del recorrido del renderizador. */
  function dibujar(render) { if (!raiz) return render(); const ve = raiz.visible; raiz.visible = false; try { return render(); } finally { raiz.visible = ve; } }
  /** Coloca una pieza suelta en otra posición sólo para la vista; null la regresa a la del modelo. */
  function mover(objeto, matriz) { const c = objeto.__copia; if (!c) return; const s = sueltas.find(q => q.copia === c); if (s) s.movida = !!matriz; c.matrixWorld.copy(matriz ?? objeto.matrixWorld); }

  return {grupo, preparar, actualizar, limpiar, invalidar, dibujar, mover, get estadistica() { return {...estadistica}; }};
}

/**
 * Junta, dentro de cada grupo, las piezas lisas que comparten acabado (una estación, un autobús, el brazo de una persona). El grupo conserva
 * su nombre, su posición, su giro y su visibilidad, así que las animaciones siguen igual. Quedan fuera las que llevan textura, emiten luz,
 * se instancian o están marcadas con userData.suelta (las que alguien mueve u oculta por separado). Las originales no se borran: cambian de capa.
 */
export function compactar(raiz, {salvo = () => false} = {}) {
  const hechos = new Map(), v = new THREE.Vector3(), N = new THREE.Matrix3(), nodos = []; raiz.traverse(o => nodos.push(o));
  const liso = o => o.isMesh && !o.isInstancedMesh && !o.children.length && o.visible && !o.userData.suelta && !Array.isArray(o.material) && o.material.type === 'MeshStandardMaterial' && !o.material.transparent && !o.material.map && !o.material.emissive.getHex() && !o.material.emissiveMap && !o.material.normalMap && !o.material.vertexColors;
  for (const g of nodos) {
    if (g.isMesh || salvo(g)) continue; const grupos = new Map();
    for (const o of g.children) if (liso(o) && !salvo(o)) { const m = o.material, k = [m.roughness, m.metalness, m.side, m.flatShading, m.polygonOffset ? m.polygonOffsetFactor : 0, o.castShadow, o.receiveShadow, o.renderOrder].join(); if (!grupos.has(k)) grupos.set(k, []); grupos.get(k).push(o); }
    for (const [k, l] of grupos) {
      if (l.length < 2) continue; const pos = [], nor = [], col = [], idx = [];
      for (const o of l) {
        o.updateMatrix(); N.getNormalMatrix(o.matrix); const G = o.geometry, base = pos.length / 3, c = o.material.color, P = G.attributes.position, Q = G.attributes.normal, voltea = o.matrix.determinant() < 0;
        for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrix); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(Q, i).applyMatrix3(N).normalize(); nor.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); }
        const n = G.index ? G.index.count : P.count; for (let i = 0; i < n; i += 3) { const t = [0, 1, 2].map(d => base + (G.index ? G.index.getX(i + d) : i + d)); if (voltea) t.reverse(); idx.push(...t); }
        o.layers.set(CAPA_PIEZAS);
      }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx);
      if (!hechos.has(k)) { const m = l[0].material.clone(); m.color.set('#ffffff'); m.vertexColors = true; hechos.set(k, m); }
      const malla = new THREE.Mesh(geo, hechos.get(k)); malla.name = 'Compacta_' + (g.name || 'grupo'); malla.castShadow = l[0].castShadow; malla.receiveShadow = l[0].receiveShadow; malla.renderOrder = l[0].renderOrder; g.add(malla);
    }
  }
  return raiz;
}
