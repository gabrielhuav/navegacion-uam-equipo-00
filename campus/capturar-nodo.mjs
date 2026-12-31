// Ejecuta el visor de Azcapotzalco (app.js) sin navegador para guardar capturas y medir el costo de cada cuadro.
// Necesita `gl` (WebGL por software) y `@napi-rs/canvas`, que no se versionan: instálalos fuera del repositorio e indica su carpeta en NODO_GL.
//   NODO_GL=/ruta xvfb-run -a node campus/capturar-nodo.mjs capturas <vistas.json> <carpeta>   [{nombre, camara, objetivo, fov, tamano} | {nombre, planta:[x0,z0,x1,z1]}]; opcionales: ocultar:['arboles','autos','gente','sombras'], controles:{nivelTrafico:'alto'…}, segundos y seguir
//   NODO_GL=/ruta xvfb-run -a node campus/capturar-nodo.mjs medir [nivel…]                     ms de cálculo, llamadas de dibujo y triángulos por vista
//   NODO_GL=/ruta xvfb-run -a node campus/capturar-nodo.mjs exportar <carpeta>                 modelo.glb y plano.png, para comparar dos versiones
// UAM_APP permite medir otra copia de la carpeta campus/ (por ejemplo, la versión anterior) con el mismo guion.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire, registerHooks} from 'node:module';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';

const aqui = path.resolve(process.env.UAM_APP || path.dirname(fileURLToPath(import.meta.url))), args = process.argv.slice(2), orden = ['capturas', 'exportar', 'cotas'].includes(args[0]) ? args[0] : 'medir';
const salida = path.resolve(orden === 'capturas' ? args[2] : orden === 'exportar' ? args[1] : '.');
const pedir = createRequire(path.join(process.env.NODO_GL || aqui, 'x.js')), crearGL = pedir('gl'), {createCanvas, loadImage, ImageData} = pedir('@napi-rs/canvas'); globalThis.ImageData ??= ImageData;
await fs.mkdir(salida, {recursive: true});

const mapa = JSON.parse((await fs.readFile(path.join(aqui, 'index.html'), 'utf8')).match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
const UNIDAD = !!mapa['vista-unidad']; // Cuajimalpa, Iztapalapa, Lerma y Xochimilco comparten vista-unidad.js; sólo admiten «capturas»
const APP = pathToFileURL(path.join(aqui, 'app.js')).href;
registerHooks({
  resolve: (n, ctx, sig) => (mapa[n] ? {url: pathToFileURL(path.resolve(aqui, mapa[n])).href, format: 'module', shortCircuit: true} : sig(n, ctx)),
  // El módulo no exporta nada: se le añade una línea que deja a la mano la escena y las funciones de guardado.
  load: (url, ctx, sig) => (url === APP ? {format: 'module', shortCircuit: true, source: readFileSync(new URL(url), 'utf8') + (UNIDAD ? '\n;globalThis.__uam={THREE,scene,renderer,efectos:typeof efectos==="undefined"?vista.efectos:efectos,vista,get world(){return world;},get vegetation(){return vegetation;},get camera(){return camera;},set camera(c){camera=c;},get listo(){return !!savedData&&!!world;},labelLayer,exportarGLB,planoBlob};' : '\n;globalThis.__uam={THREE,vida,gente,scene,renderer,efectos,lotes,metrobus,view,controls,get world(){return world;},get camera(){return camera;},set camera(c){camera=c;},get noche(){return typeof intensidadNocturna==="undefined"?0:intensidadNocturna;},get listo(){return !!routeEditor;},renderViewport,exportarGLB,planoBlob};')} : sig(url, ctx)),
});

// ── Lo mínimo del navegador ──
class Nodo {
  constructor(tipo = 'div') { this.tagName = tipo.toUpperCase(); this.style = {setProperty() {}}; this.dataset = {}; this.children = []; this.options = []; this.value = ''; this.checked = true; this.textContent = ''; this.classList = {add() {}, remove() {}, toggle() {}, contains: () => false}; this.hijos = {}; }
  append(...h) { this.children.push(...h); } add(h) { this.children.push(h); } prepend(...h) { this.children.unshift(...h); } appendChild(h) { this.children.push(h); return h; } insertBefore(h) { this.children.push(h); return h; } insertAdjacentElement() {} insertAdjacentHTML() {} after() {} before() {} replaceWith() {}
  replaceChildren(...h) { this.children = h; } remove() {} removeChild() {} addEventListener() {} removeEventListener() {} dispatchEvent() {} setAttribute(k, v) { this[k] = v; } getAttribute(k) { return this[k] ?? null; } removeAttribute() {} hasAttribute() { return false; } toggleAttribute() {}
  querySelector(q) { return this.hijos[q] ??= new Nodo(); } querySelectorAll() { return []; } closest() { return null; } contains() { return false; } focus() {} blur() {} click() {} setPointerCapture() {} releasePointerCapture() {} hasPointerCapture() { return false; } scrollIntoView() {} getRootNode() { return document; } get ownerDocument() { return document; }
  getBoundingClientRect() { return {left: 0, top: 0, width: 1280, height: 720, right: 1280, bottom: 720}; } get clientWidth() { return 1280; } get clientHeight() { return 720; } get offsetWidth() { return 100; } get offsetHeight() { return 20; } get parentElement() { return raiz; } get firstChild() { return this.children[0]; }
}
const raiz = new Nodo(), porId = {}, Lienzo = createCanvas(1, 1).constructor, Ctx = createCanvas(1, 1).getContext('2d').constructor;
const SS = 2; // sobremuestreo del búfer principal: gl no suaviza bordes
function contextoGL(c) {
  const gl = crearGL(c.width * SS, c.height * SS, {alpha: true, antialias: false, preserveDrawingBuffer: true, stencil: true}); if (!gl) throw Error('No hay WebGL: ejecuta con xvfb-run.');
  let principal = true, voltear = false; const viewport = gl.viewport.bind(gl), scissor = gl.scissor.bind(gl), marco = gl.bindFramebuffer.bind(gl), subir = gl.texImage2D.bind(gl), pixel = gl.pixelStorei.bind(gl);
  gl.viewport = (...v) => viewport(...(principal ? v.map(n => n * SS) : v)); gl.scissor = (...v) => scissor(...(principal ? v.map(n => n * SS) : v)); gl.bindFramebuffer = (t, f) => { principal = !f; marco(t, f); };
  gl.pixelStorei = (p, v) => { if (p === gl.UNPACK_FLIP_Y_WEBGL) { voltear = !!v; return; } pixel(p, v); };
  gl.texImage2D = (...a) => { if (a.length !== 6 || !a[5]?.width) return subir(...a);
    let img = a[5]; if (!img.__2d && !(img instanceof Lienzo)) { const t = createCanvas(img.width, img.height); t.getContext('2d').drawImage(img, 0, 0); img = t; }
    const {width: W, height: H} = img, d = (img.__2d || img.getContext('2d')).getImageData(0, 0, W, H).data, b = new Uint8Array(d.length); for (let y = 0; y < H; y++) b.set(d.subarray(y * W * 4, (y + 1) * W * 4), (voltear ? H - 1 - y : y) * W * 4); return subir(a[0], a[1], a[2], W, H, 0, a[3], a[4], b); };
  gl.getContextAttributes = () => ({alpha: true, antialias: false, preserveDrawingBuffer: true}); return gl;
}
/** Copia el búfer principal, promediando el sobremuestreo, a un lienzo 2D del tamaño pedido. */
function foto(c) {
  const gl = c.__gl, w = c.width, h = c.height, W = w * SS, H = h * SS, px = new Uint8Array(W * H * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
  const t = createCanvas(w, h), x = t.getContext('2d'), im = x.createImageData(w, h), d = im.data;
  // El búfer trae color premultiplicado por alfa; el lienzo lo espera sin premultiplicar.
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let r = 0, g = 0, b = 0, a = 0; for (let q = 0; q < SS; q++) for (let p = 0; p < SS; p++) { const k = ((H - 1 - (j * SS + q)) * W + i * SS + p) * 4; r += px[k]; g += px[k + 1]; b += px[k + 2]; a += px[k + 3]; } const o = (j * w + i) * 4, m = a ? 255 / a : 0; d[o] = Math.min(255, r * m); d[o + 1] = Math.min(255, g * m); d[o + 2] = Math.min(255, b * m); d[o + 3] = a / (SS * SS); }
  x.putImageData(im, 0, 0); return t;
}
const dibujar = Ctx.prototype.drawImage; Ctx.prototype.drawImage = function (img, ...r) { return dibujar.call(this, img?.__gl ? foto(img) : img, ...r); };
function lienzo() {
  const c = createCanvas(300, 150), previo = c.getContext.bind(c), n = new Nodo('canvas'), an = Object.getOwnPropertyDescriptor(Lienzo.prototype, 'width'), al = Object.getOwnPropertyDescriptor(Lienzo.prototype, 'height');
  for (const k of ['style', 'dataset', 'classList']) c[k] = n[k]; for (const k of ['addEventListener', 'removeEventListener', 'setAttribute', 'getAttribute', 'remove', 'getRootNode', 'getBoundingClientRect', 'closest', 'setPointerCapture', 'releasePointerCapture']) c[k] = n[k].bind(n);
  Object.defineProperties(c, {clientWidth: {get: () => 1280}, clientHeight: {get: () => 720}, parentElement: {get: () => raiz}, ownerDocument: {get: () => document}, data: {value: undefined}});
  let gl = null, w = 300, h = 150; const medir = () => gl?.getExtension('STACKGL_resize_drawingbuffer')?.resize(w * SS, h * SS);
  Object.defineProperties(c, {width: {get: () => w, set: v => { w = v | 0; if (gl) medir(); else an.set.call(c, w); }}, height: {get: () => h, set: v => { h = v | 0; if (gl) medir(); else al.set.call(c, h); }}});
  c.getContext = (t, a) => { if (t === '2d') return (c.__2d ??= previo('2d', a)); if (t !== 'webgl') return null; if (!gl) { gl = contextoGL(c); c.__gl = gl; } return gl; };
  c.toBlob = (f, tipo = 'image/png') => { const t = c.__gl ? foto(c) : c; f(new Blob([Lienzo.prototype.toBuffer.call(t, tipo)], {type: tipo})); };
  return c;
}
class Imagen { addEventListener(e, f) { (this.on ??= {})[e] = f; } removeEventListener() {} set src(u) { const r = u.startsWith('data:') ? Buffer.from(u.split(',')[1], 'base64') : readFileSync(u.startsWith('file:') ? fileURLToPath(u) : path.resolve(aqui, u)); loadImage(r).then(i => { const c = createCanvas(i.width, i.height), x = c.getContext('2d'); x.drawImage(i, 0, 0); c.__2d = x; this.width = i.width; this.height = i.height; const cb = this.on?.load; cb?.call(c); }).catch(e => this.on?.error?.call(this, e)); } }
Object.assign(globalThis, {Option: class extends Nodo { constructor(t, v) { super('option'); this.textContent = t; this.value = v; } }, HTMLElement: Nodo, HTMLCanvasElement: Lienzo, HTMLImageElement: class {}, ImageBitmap: class {}, OffscreenCanvas: undefined, devicePixelRatio: 1, innerWidth: 1280, innerHeight: 720, addEventListener() {}, removeEventListener() {}, requestAnimationFrame: () => 0, cancelAnimationFrame() {}, matchMedia: () => ({matches: false, addEventListener() {}}), getComputedStyle: () => ({getPropertyValue: () => ''}), ResizeObserver: class { observe() {} disconnect() {} }, localStorage: {getItem: () => null, setItem() {}, removeItem() {}}});
globalThis.window = globalThis; globalThis.self = globalThis; globalThis.location = new URL('http://localhost:8782/index.html');
globalThis.document = Object.assign(new Nodo('document'), {documentElement: new Nodo('html'), head: new Nodo('head'), body: raiz, getElementById: id => id === 'datosRecorrido' || id === 'red-peatonal' || id === 'ejes-peatonales' ? null : (porId[id] ??= Object.assign(new Nodo(), {id})), createElement: t => (t === 'canvas' ? lienzo() : t === 'img' ? new Imagen() : new Nodo(t)), createElementNS: (_, t) => document.createElement(t), createTextNode: t => t});
for (const id of ['zona', 'hora', 'nublado']) document.getElementById(id).value = '';
document.getElementById('names').checked = false;
globalThis.FileReader = class { readAsArrayBuffer(b) { b.arrayBuffer().then(r => { this.result = r; this.onloadend?.(); }); } readAsDataURL(b) { b.arrayBuffer().then(r => { this.result = `data:${b.type};base64,` + Buffer.from(r).toString('base64'); this.onloadend?.(); }); } };
const NOMBRES = {glb: 'ESCOM_IPN.glb', json: 'campus_editado.json', plano: 'plano_2d.png', rutas: 'rutas.json', 'glb-sin-marca': 'ESCOM_IPN_sin_marca.glb', 'plano-sin-marca': 'plano_2d_sin_marca.png'}, guardados = [];
globalThis.fetch = async (u, o) => {
  if (o?.method === 'POST') { const n = NOMBRES[String(u).split('/').pop()], b = Buffer.from(await o.body.arrayBuffer()); await fs.writeFile(path.join(salida, n), b); guardados.push(`${n} ${(b.length / 1e6).toFixed(2)} MB`); return {ok: true, json: async () => ({saved: n})}; }
  try { const b = await fs.readFile(path.resolve(aqui, String(u))); return {ok: true, json: async () => JSON.parse(b)}; } catch { return {ok: false}; }
};

// Los controles arrancan con el valor que declara index.html.
{
  const html = await fs.readFile(path.join(aqui, 'index.html'), 'utf8'), attr = (t, k) => t.match(new RegExp('\\s' + k + '="([^"]*)"'))?.[1];
  for (const [t, etiqueta] of html.matchAll(/<(input|select|button|section|div|dialog)\b[^>]*\bid="[^"]*"[^>]*>/g)) {
    const n = document.getElementById(attr(t, 'id')); n.tagName = etiqueta.toUpperCase(); n.type = attr(t, 'type') ?? ''; n.value = attr(t, 'value') ?? ''; n.checked = n.type !== 'checkbox' || /\schecked\b/.test(t); n.hidden = /\shidden\b/.test(t);
    Object.defineProperty(n, 'valueAsNumber', {get() { return Number(this.value); }});
    if (etiqueta !== 'select') continue;
    const cuerpo = html.slice(html.indexOf(t) + t.length).split('</select>')[0], op = [...cuerpo.matchAll(/<option\b([^>]*)>([^<]*)/g)].map(([, a, texto]) => ({value: attr(' ' + a, 'value') ?? texto, elegido: /\bselected\b/.test(a)}));
    n.options = op; n.value = (op.find(o => o.elegido) ?? op[0])?.value ?? '';
  }
  document.getElementById('names').checked = false;
}
if (UNIDAD) { const base = (await fs.readFile(path.join(aqui, 'index.html'), 'utf8')).match(/TEXTURAS_BASE='([^']+)'/)?.[1]; if (base) globalThis.TEXTURAS_BASE = base; }
await import(APP);
const e = globalThis.__uam; for (let i = 0; i < 1200 && !e?.listo; i++) await new Promise(r => setTimeout(r, 50));
await new Promise(r => setTimeout(r, 1500));
if (!e?.listo) throw Error('El visor no terminó de cargar.');
if (UNIDAD && !['capturas', 'cotas', 'exportar'].includes(orden)) throw Error('En esta unidad sólo se pueden guardar capturas, cotas, el modelo y el plano.');
const {THREE} = e, marca = e.world.getObjectByName('Marca_copyright_modelo');
let reloj = 60_000; const avanzar = (s, cam, paso = 1 / 30) => { for (let k = Math.round(s / paso); k > 0; k--) { reloj += paso * 1000; e.metrobus.actualizar(reloj, true, cam, e.vida.autos.visible, e.noche); } };
const poner = controles => { for (const [id, valor] of Object.entries(controles ?? {})) document.getElementById(id)[typeof valor === 'boolean' ? 'checked' : 'value'] = valor; };
function camaraDe(v) {
  const [w, h] = v.tamano ?? [1280, 720]; let cam;
  if (v.planta) { const [x0, z0, x1, z1] = v.planta; cam = new THREE.OrthographicCamera(x0, x1, -z0, -z1, 1, 2000); cam.position.set(0, 900, 0); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0); }
  else { cam = new THREE.PerspectiveCamera(v.fov ?? 42, w / h, .3, 3000); cam.position.set(...v.camara); cam.lookAt(...v.objetivo); }
  cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return cam;
}
if (UNIDAD && orden === 'cotas') {
  // Altura del piso bajo cada carril y cada nodo a pie: un rayo hacia abajo desde 1,1 m, sin contar plantas, autos ni letreros.
  const {CARRILES} = await import(pathToFileURL(path.join(aqui, 'red-vial.js')).href), rutas = JSON.parse(readFileSync(path.join(aqui, 'rutas.json'), 'utf8')), rayo = new THREE.Raycaster(), cajas = []; rayo.layers.enable(e.vista.capaDePiezas ?? 0);
  e.scene.updateMatrixWorld(true); e.scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh || !o.geometry.attributes.position) return; if (!/Calle_aproximada/.test(o.name)) for (let n = o; n; n = n.parent) if (n === e.vegetation || n === e.vista.vida?.grupo || n.userData?.arbol || /Marca_|Vida_decorativa|copyright/i.test(n.name)) return; const b = new THREE.Box3().setFromObject(o); if (b.min.y < 1 && b.max.y > -1) cajas.push([o, b]); });
  const abajo = new THREE.Vector3(0, -1, 0), alto = (x, z) => { const l = cajas.filter(([, b]) => x >= b.min.x && x <= b.max.x && z >= b.min.z && z <= b.max.z).map(([o]) => o); rayo.set(new THREE.Vector3(x, 1.1, z), abajo); rayo.far = 3; const q = rayo.intersectObjects(l, false).filter(h => h.face); return q.length ? q[0].point.y : 0; };
  const mediana = l => [...l].sort((a, b) => a - b)[l.length >> 1], r3 = v => Math.round(v * 1000) / 1000, carriles = {}, pie = {};
  for (const k of Object.values(CARRILES)) {
    const n = Math.max(2, Math.round(k.c.largo / 2)), p = Array.from({length: n + 1}, (_, i) => { const s = k.c.largo * i / n, d = [-.7, 0, .7].map(d => { const q = k.c.en(Math.max(.01, Math.min(s, k.c.largo - .01)), d); return alto(q[0], q[1]); }); return [s, mediana(d)]; });
    const liso = p.map(([s], i) => [r3(s), r3(mediana(p.slice(Math.max(0, i - 2), i + 3).map(q => q[1])))]), l = [liso[0]]; for (let i = 1; i < liso.length - 1; i++) if (Math.abs(liso[i][1] - l.at(-1)[1]) > .012 || Math.abs(liso[i][1] - liso[i + 1][1]) > .012) l.push(liso[i]); l.push(liso.at(-1)); carriles[k.id] = l;
  }
  for (const q of rutas.nodos) if ((q.nivel ?? 0) === 0 && Number.isFinite(q.x)) pie[q.id] = r3(mediana([[0, 0], [.4, 0], [-.4, 0], [0, .4], [0, -.4]].map(([a, b]) => alto(q.x + a, q.z + b))));
  await fs.writeFile(path.join(aqui, 'cotas-trafico.js'), `// cotas-trafico.js · Altura del piso en carriles y andadores. Lo escribe «capturar-nodo.mjs cotas»; no se edita a mano.\nexport const COTAS = ${JSON.stringify({carriles, pie})};\n`);
  // Los cajones que recibe la simulación, para probarla sin dibujar (verificar-trafico-unidad.mjs).
  await fs.writeFile(new URL(`./validacion/fixtures/cajones-${path.basename(aqui).replace('campus-', '')}.json`, import.meta.url), JSON.stringify(e.vista.lugares.map(q => [q.x, q.z, q.giro].map(r3).concat(q.ocupado ? 1 : 0))));
  const y = Object.values(carriles).flat().map(q => q[1]), z = Object.values(pie); console.log(`${y.length} cotas de carril (${Math.min(...y)} a ${Math.max(...y)}), ${z.length} de andador (${Math.min(...z)} a ${Math.max(...z)})`); process.exit(0);
}
const VISTAS = {general: {camara: [-230, 210, 330], objetivo: [-20, 0, 10]}, estacionamiento: {camara: [-300, 32, 60], objetivo: [-330, 0, -30]}, avenida: {camara: [-396, 14, 176], objetivo: [-330, 0, 120]}, k: {camara: [200, 40, 20], objetivo: [130, 0, -40]}};
if (orden === 'exportar') {
  // Para comprobar que un cambio de la vista no toca el modelo ni el plano: se comparan los archivos de dos versiones.
  await fs.writeFile(path.join(salida, 'modelo.glb'), Buffer.from(await e.exportarGLB())); await fs.writeFile(path.join(salida, 'plano.png'), Buffer.from(await (await e.planoBlob()).arrayBuffer()));
} else if (orden === 'medir') {
  const niveles = args.slice(1).length ? args.slice(1) : ['apagado', 'bajo', 'medio', 'alto'];
  e.renderer.setSize(640, 360, false);
  for (const nivel of niveles) {
    poner({nivelTrafico: nivel, nivelPeatones: nivel === 'apagado' ? 'bajo' : nivel});
    for (const [nombre, v] of Object.entries(VISTAS)) {
      const cam = camaraDe({...v, tamano: [640, 360]}); e.camera = cam; avanzar(20, cam);
      e.renderer.info.autoReset = false; e.renderViewport(); e.renderer.info.reset(); const ms = [], dib = []; // el primer cuadro calcula sombras
      for (let k = 0; k < 900; k++) { reloj += 1000 / 30; const t = performance.now(); e.metrobus.actualizar(reloj, true, cam); ms.push(performance.now() - t); }
      e.renderer.info.reset(); const calls0 = 0; let t = performance.now(); for (let k = 0; k < 10; k++) e.lotes.actualizar(); const lot = (performance.now() - t) / 10;
      reloj += 40; e.metrobus.actualizar(reloj, true, cam); e.renderer.info.reset(); t = performance.now(); e.renderViewport(); dib.push(performance.now() - t); const i = e.renderer.info.render;
      ms.sort((a, b) => a - b); console.log(`${nivel} · ${nombre}: ${i.calls} llamadas · ${i.triangles} triángulos · tráfico ${ms[450].toFixed(2)} ms (p95 ${ms[855].toFixed(2)}) · lotes ${lot.toFixed(1)} ms · dibujo ${dib[0].toFixed(0)} ms`);
    }
  }
} else if (UNIDAD) {
  for (const v of JSON.parse(await fs.readFile(path.resolve(args[1]), 'utf8'))) {
    const [w, h] = v.tamano ?? [1280, 720]; e.renderer.setSize(w, h, false); e.vista?.resize?.(w, h); if (marca) marca.visible = false; e.vista.invalidar?.(); e.camera = camaraDe(v);
    if (v.ocultar?.includes('arboles')) { e.vegetation.visible = false; e.scene.traverse(o => { if (/arbol|Árbol|copa|Vida/i.test(o.name)) o.visible = false; }); }
    if (v.hora !== undefined) e.efectos.setHora(v.hora);
    for (let k = 0; k < (v.segundos ?? 0) * 30; k++) e.vista.trafico?.paso(reloj += 1 / 30, e.camera, {}, true);
    e.renderer.shadowMap.enabled = !v.ocultar?.includes('sombras'); e.renderer.shadowMap.needsUpdate = true; e.renderer.setRenderTarget(null); e.vista.detallar?.(e.camera);
    if (v.cielo) e.vista.render(); else (e.vista.dibujar ?? (f => f()))(() => e.renderer.render(e.scene, e.camera));
    await fs.writeFile(path.join(salida, v.nombre + '.jpg'), Lienzo.prototype.toBuffer.call(foto(e.renderer.domElement), 'image/jpeg', 90)); console.log(v.nombre, e.renderer.info.render.calls, 'llamadas', e.renderer.info.render.triangles, 'triángulos,', e.vista.trafico?.simulacion?.gente.length ?? 0, 'personas');
  }
} else {
  for (const v of JSON.parse(await fs.readFile(path.resolve(args[1]), 'utf8'))) {
    const [w, h] = v.tamano ?? [1280, 720]; e.renderer.setSize(w, h, false); if (marca) marca.visible = false; const cam = camaraDe(v);
    for (const k of ['arboles', 'autos']) e.vida[k].visible = !v.ocultar?.includes(k); if (e.gente) e.gente.grupo.visible = !v.ocultar?.includes('gente'); e.renderer.shadowMap.enabled = !v.ocultar?.includes('sombras');
    if (v.hora !== undefined) { e.efectos.setHora(v.hora); } if (v.boton) document.getElementById(v.boton).onclick?.();
    poner(v.controles); e.camera = cam; avanzar(v.segundos ?? 0, cam); if (!v.segundos) avanzar(.1, cam);
    e.renderer.shadowMap.needsUpdate = true; e.renderer.setRenderTarget(null); e.renderViewport();
    await fs.writeFile(path.join(salida, v.nombre + '.jpg'), Lienzo.prototype.toBuffer.call(foto(e.renderer.domElement), 'image/jpeg', 90)); console.log(v.nombre, e.renderer.info.render.calls, 'llamadas', e.renderer.info.render.triangles, 'triángulos');
  }
}
process.exit(0);
