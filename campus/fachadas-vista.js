// fachadas-vista.js · Remates y equipos de azotea para la vista (sólo vista: cuelga de `scene`, no entra al GLB ni al plano).
//  · Remates: se mide el modelo ya generado (altura de cada azotea y de su borde, con rayos verticales). Donde el borde ya tiene
//    pretil se le pone encima una albardilla; donde la losa llega al borde sin pretil se añade pretil y albardilla. Las huellas
//    cuya cubierta no es plana (bóvedas, conos, nervaduras, patios, canchas) no reciben nada.
//  · Equipos: tabla OBSERVADO, con lo que se distingue sobre cada azotea en la imagen aérea. Son estimaciones visuales a partir
//    de Esri World Imagery (Esri, Maxar, Earthstar Geographics), teselas z19 consultadas el 16 de diciembre de 2026 con
//    muestreo-aereo.html; no es un levantamiento. La imagen no se guarda: aquí sólo quedan posiciones y tamaños aproximados.
//    Los edificios que no aparecen en la tabla (o cuya azotea se ve tapada, inclinada o no coincide con la huella) sólo llevan remate.
import * as THREE from 'three';

// Por edificio: `visto` = rectángulo [x0, z0, x1, z1] que ocupa la azotea en la imagen (metros de mundo; el paralaje y la
// georreferencia la desplazan unos metros respecto de la huella) y `piezas` en esas mismas coordenadas. Al construir, cada punto
// se lleva de `visto` a la huella del modelo. Sin `visto`, las coordenadas se usan tal cual.
// Pieza: [tipo, x, z, ancho en x, fondo en z, extra]. Fila de piezas iguales: ['fila', tipo, x0, z0, x1, z1, cuántas, ancho, fondo].
//  domo     ventila o domo pequeño (ancho = diámetro)      aire    equipo de aire claro          equipo  equipo oscuro
//  marco    tubería en cuadro sobre soportes, con un equipo al centro (extra = 0: sólo la tubería)
//  cubo     cubo de escalera o cuarto (extra = altura)     registro  caja baja de concreto        ducto   ducto o tubería gruesa
//  tanque   tanque horizontal                              boveda  tragaluz de cañón             tragaluz  tragaluz plano
const OBSERVADO = {
  B: {visto: [-313, 36, -205, 46.5], piezas: [
    ['equipo', -306.8, 39.5, 1.6, 1.4], ['equipo', -304.8, 39.5, 1.6, 1.4], ['domo', -258, 39.5],
    ['fila', 'aire', -215.7, 43.5, -213.3, 43.5, 3, 1, 2.6]]},
  C: {visto: [-201.5, -29, -182.5, 92.6], piezas: [
    ['domo', -197, -24.3], ['marco', -190, -19.5, 6, 5], ['domo', -196, -11.5], ['domo', -190, -11.2], ['registro', -191, 1, 2.6, 3],
    ['fila', 'domo', -193, 9, -193, 31.5, 8], ['fila', 'domo', -190, 9, -190, 32, 8],
    ['domo', -199, 3.5], ['domo', -198.5, 6.5], ['domo', -199, 15], ['domo', -199, 26.5],
    ['domo', -186, 12], ['domo', -186, 18.5], ['domo', -186, 26], ['domo', -186, 31.5],
    ['fila', 'domo', -196.5, 43, -196.5, 53, 4], ['fila', 'domo', -190, 43, -190, 53, 4], ['marco', -191, 61, 6, 4.5]]},
  D: {visto: [-271, -47, -165.5, -35], piezas: [
    ['domo', -186.5, -44], ['domo', -180, -43.5], ['domo', -178.2, -43.3], ['domo', -175.5, -43.2], ['domo', -171.8, -43],
    ['equipo', -168.3, -42.8, 1.6, 1.4], ['equipo', -167.8, -40.3, 1.6, 1.4]]},
  E: {visto: [-183, -4.5, -62, 7.5], piezas: [
    ['marco', -167.5, 0, 7, 6], ['domo', -133, .5], ['domo', -112, -1.5], ['marco', -83.5, 3.5, 7, 6.5]]},
  F: {visto: [-185, 80, -110, 91], piezas: [
    ['domo', -176, 85], ['domo', -163, 85], ['domo', -151, 85.5], ['domo', -139.5, 86], ['domo', -134.8, 88.6], ['marco', -126.5, 85.5, 7, 6]]},
  G: {visto: [-109.5, 9, -95.5, 118], piezas: [
    ['marco', -102, 20, 5, 4], ['equipo', -103, 87, 1.4, 2], ['equipo', -98.5, 88, 1.4, 2],
    ['tanque', -104.6, 110.5, 1, 5], ['tanque', -103, 110.5, 1, 5], ['cubo', -103.5, 115, 7, 2.6, 2.2]]},
  H: {visto: [-62, -49, -5, 10], piezas: [
    ['aire', -39, -39.5, 1.8, 1.6], ['equipo', -27.5, -38.7, 1.8, 1.6], ['equipo', -41, 1, 1.8, 1.6], ['equipo', -28, 1.5, 1.8, 1.6], ['domo', -54.5, -24.5]]},
  I: {piezas: [
    ['ducto', -45.5, 109, 9, 1.2], ['ducto', -47, 111.5, 6, 1.2], ['aire', -43.5, 109.5, 1.8, 1.6], ['aire', -3, 110, 1.8, 1.8],
    ['domo', -40, 98, .7], ['domo', -37, 98.5, .7], ['domo', -22, 98.5, .7], ['domo', -17, 101, .7], ['domo', -11, 97.5, .7]]},
  K: {visto: [-.9, 2, 116.1, 14], piezas: [['marco', 10, 7, 7, 5], ['marco', 97, 8.5, 7, 6]]},
  P: {visto: [117, 3, 233, 17], piezas: [
    ['cubo', 161.5, 8, 6, 6, 2.8], ['domo', 120, 5], ['domo', 142, 6], ['domo', 180, 6.5], ['domo', 219, 8.5],
    ['tragaluz', 141, 12, 8, 3], ['marco', 153.5, 10, 7, 4, 0], ['marco', 195, 9.5, 9, 3, 0]]},
  P4: {piezas: [['equipo', 206, 47, 1.6, 2.4], ['equipo', 206, 51, 1.6, 2.4]]},
  T: {visto: [10, 103, 58, 120], piezas: [
    ['boveda', 18, 110.5, 14, 5], ['ducto', 25, 104.3, 26, .5],
    ['aire', 33, 107.5, 1.6, 1.4], ['aire', 35.5, 113, 1.6, 1.4], ['aire', 41, 113, 1.6, 1.4], ['aire', 43.5, 114, 1.6, 1.4], ['cubo', 47.5, 108.5, 3, 4, 2.4]]},
};

const GRIS_PRETIL = '#c2c5b7', GRIS_REMATE = '#d3d5ca', GRIS_BASE = '#b4b7ab', CLARO = '#dcdfda', OSCURO = '#565d60', TUBO = '#3f4548', VIDRIO = '#3b4a4f';
const NO_ES_TECHO = /copa|[áa]rbol|follaje|jacaranda|palmera|tronco|rama|seto|arbusto|copyright/i;
const CELDA = 4, PASO = 1.25, ALTO_PRETIL = .5, GRUESO_PRETIL = .25;

/** Alturas del modelo vistas desde arriba: altura(x, z) → y de la primera cara que toca un rayo vertical (−∞ si no hay nada, +∞ si lo más alto es una pieza que no se mide). */
function medirModelo(mundo, rects) {
  mundo.updateMatrixWorld(true);
  const celdas = new Map(), caja = new THREE.Box3(), rayo = new THREE.Raycaster(), abajo = new THREE.Vector3(0, -1, 0), toques = [];
  const cerca = b => rects.some(r => b.max.x > r[0] - 1.5 && b.min.x < r[2] + 1.5 && b.max.z > r[1] - 1.5 && b.min.z < r[3] + 1.5);
  (function recorrer(o) {
    if (!o.visible || NO_ES_TECHO.test(o.name)) return;
    if (o.isMesh && !o.isInstancedMesh && o.geometry?.attributes?.position) {
      const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox();
      caja.copy(g.boundingBox).applyMatrix4(o.matrixWorld);
      if (caja.max.y > 2.5 && cerca(caja)) {
        // Una caja alineada con los ejes del mundo coincide con su envolvente: su tapa se conoce sin lanzar el rayo.
        const e = o.matrixWorld.elements; let exacta = g.type === 'BoxGeometry';
        for (let c = 0; exacta && c < 3; c++) { let n = 0; for (let f = 0; f < 3; f++) if (Math.abs(e[c * 4 + f]) > 1e-5) n++; exacta = n === 1; }
        const dato = {x0: caja.min.x, x1: caja.max.x, z0: caja.min.z, z1: caja.max.z, y: caja.max.y, exacta, malla: o};
        for (let i = Math.floor(dato.x0 / CELDA); i <= Math.floor(dato.x1 / CELDA); i++) for (let j = Math.floor(dato.z0 / CELDA); j <= Math.floor(dato.z1 / CELDA); j++) {
          const k = i * 4096 + j; let lista = celdas.get(k); if (!lista) celdas.set(k, lista = []); lista.push(dato);
        }
      }
    }
    for (const hijo of o.children) recorrer(hijo);
  })(mundo);
  for (const lista of celdas.values()) lista.sort((a, b) => b.y - a.y);
  return (x, z) => {
    const lista = celdas.get(Math.floor(x / CELDA) * 4096 + Math.floor(z / CELDA)); let mejor = -Infinity;
    if (lista) for (const d of lista) {
      if (d.y <= mejor) break;
      if (x < d.x0 || x > d.x1 || z < d.z0 || z > d.z1) continue;
      if (d.exacta) { mejor = d.y; break; }
      // Geometrías grandes (extrusiones, lucernarios fundidos): no se miden; el punto se da por ocupado (+∞) y ahí no se pone
      // nada ni cuenta como azotea plana. Sólo las piezas pequeñas (cajas giradas, cilindros) se miden con el rayo.
      if (d.malla.geometry.attributes.position.count > 160) return Infinity;
      rayo.ray.origin.set(x, 200, z); rayo.ray.direction.copy(abajo); toques.length = 0; d.malla.raycast(rayo, toques);
      for (const t of toques) if (t.point.y > mejor) mejor = t.point.y;
    }
    return mejor;
  };
}

/** Altura de la azotea de una huella si es plana y horizontal en la mayor parte; null si no (cubierta inclinada, patio, cancha…). */
function planoDeAzotea(altura, [x0, z0, x1, z1]) {
  const nx = Math.max(2, Math.min(28, Math.round((x1 - x0) / 3.5))), nz = Math.max(2, Math.min(28, Math.round((z1 - z0) / 3.5))), ys = [];
  const mx = Math.min(1.2, (x1 - x0) * .2), mz = Math.min(1.2, (z1 - z0) * .2);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) ys.push(altura(x0 + mx + (x1 - x0 - 2 * mx) * (i + .5) / nx, z0 + mz + (z1 - z0 - 2 * mz) * (j + .5) / nz));
  ys.sort((a, b) => a - b);
  let mejor = 0, desde = 0;
  for (let a = 0, b = 0; a < ys.length; a++) { while (b < ys.length && ys[b] - ys[a] <= .12) b++; if (b - a > mejor) { mejor = b - a; desde = a; } }
  const y = ys[desde + (mejor >> 1)];
  return mejor / ys.length >= .55 && y > 2.8 && y < 60 ? y : null;
}

export function crearFachadas({scene, acabado}) {
  const grupo = new THREE.Group(); grupo.name = 'Fachadas_de_vista'; scene.add(grupo);
  const geoCaja = new THREE.BoxGeometry(1, 1, 1), geoCilindro = new THREE.CylinderGeometry(.5, .5, 1, 12), geoDomo = new THREE.SphereGeometry(1, 12, 4, 0, Math.PI * 2, 0, Math.PI / 2);
  // El acabado de la vista da el tono de azotea a las caras altas de cualquier material gris o blanco: conviene en pretiles,
  // zócalos y muros, pero borraría las albardillas, las tapas y los equipos vistos desde arriba. Por eso esos materiales se
  // visten con un color provisional saturado y después vuelven a blanco (el color final de cada pieza va por instancia).
  const material = (clase, rugosidad, metal, conTonoDeAzotea) => {
    const m = new THREE.MeshStandardMaterial({color: conTonoDeAzotea ? '#ffffff' : '#3377aa', roughness: rugosidad, metalness: metal});
    acabado?.vestir?.(m, clase); m.color.set('#ffffff'); return m;
  };
  const tipos = {
    concreto: {geo: geoCaja, mat: material('concreto', .88, 0, true), nombre: 'Remates_y_cuartos_de_azotea'},
    remate: {geo: geoCaja, mat: material('piedra', .9, 0, false), nombre: 'Albardillas_de_azotea'},
    metal: {geo: geoCaja, mat: material('metal', .45, .5, false), nombre: 'Equipos_de_azotea'},
    cilindro: {geo: geoCilindro, mat: material('pintura', .55, 0, false), nombre: 'Tanques_de_azotea'},
    domo: {geo: geoDomo, mat: material('pintura', .3, .1, false), nombre: 'Domos_de_azotea'},
  };
  let resumen = {};

  function vaciar() { for (const m of grupo.children) m.dispose?.(); grupo.clear(); }

  /** ctx: {world, data, edificios, PLANO, X, Z, esVerde, autos}. Puede llamarse varias veces: vacía y reconstruye. */
  function construir(ctx) {
    vaciar();
    const inicio = performance.now(), listas = {concreto: [], remate: [], metal: [], cilindro: [], domo: []};
    // pieza = [x, y (centro), z, sx, sy, sz, color, giro: 0 normal, 1 acostada a lo largo de z]
    const pon = (lista, x, y, z, sx, sy, sz, color, giro = 0) => listas[lista].push([x, y, z, sx, sy, sz, color, giro]);
    // Piezas esquemáticas: x, z = centro; y = losa de la azotea; w en x, d en z.
    const zocalo = (x, y, z, w, d, alto = .12) => pon('concreto', x, y + alto / 2 - .01, z, w, alto + .02, d, GRIS_BASE);
    const unidad = (x, y, z, w, d, alto, color) => {
      zocalo(x, y, z, w + .2, d + .2);
      pon('metal', x, y + .12 + alto / 2, z, w, alto, d, color);
      pon('metal', x, y + .12 + alto + .015, z, w * .68, .03, d * .68, TUBO);                                  // rejilla del ventilador
    };
    const PIEZAS = {
      domo(x, y, z, w) { zocalo(x, y, z, w + .2, w + .2, .2); pon('domo', x, y + .2, z, w / 2, w * .3, w / 2, CLARO); },
      aire(x, y, z, w, d) { unidad(x, y, z, w, d, 1, CLARO); },
      equipo(x, y, z, w, d) { unidad(x, y, z, w, d, 1.15, OSCURO); },
      marco(x, y, z, w, d, conEquipo = 1) {
        for (const i of [-1, 1]) {
          pon('metal', x, y + .32, z + i * d / 2, w, .12, .12, TUBO); pon('metal', x + i * w / 2, y + .32, z, .12, .12, d + .12, TUBO);
          for (const j of [-1, 1]) pon('concreto', x + i * w / 2, y + .13, z + j * d / 2, .3, .28, .3, GRIS_BASE);     // dados de apoyo
        }
        if (conEquipo) unidad(x, y, z, Math.min(2.4, w * .4), Math.min(2, d * .4), 1.3, OSCURO);
      },
      cubo(x, y, z, w, d, alto = 2.5) {
        pon('concreto', x, y + alto / 2 - .01, z, w, alto + .02, d, GRIS_PRETIL);
        pon('remate', x, y + alto + .08, z, w + .3, .16, d + .3, GRIS_REMATE);
        const alFrente = w >= d;                                                                               // puerta en un lado largo
        pon('metal', x + (alFrente ? -w * .22 : w / 2 + .02), y + 1.02, z + (alFrente ? d / 2 + .02 : -d * .22), alFrente ? .9 : .05, 2, alFrente ? .05 : .9, OSCURO);
      },
      registro(x, y, z, w, d) { pon('concreto', x, y + .34, z, w, .7, d, GRIS_BASE); pon('remate', x, y + .72, z, w + .16, .08, d + .16, GRIS_REMATE); },
      ducto(x, y, z, w, d) {
        const alto = Math.min(.8, Math.min(w, d) * .8), largoEnX = w >= d, largo = Math.max(w, d);
        pon('metal', x, y + .3 + alto / 2, z, w, alto, d, CLARO);
        for (let n = Math.max(2, Math.round(largo / 3)), i = 0; i < n; i++) { const t = (i + .5) / n - .5; pon('concreto', x + (largoEnX ? t * w : 0), y + .14, z + (largoEnX ? 0 : t * d), .3, .3, .3, GRIS_BASE); }
      },
      tanque(x, y, z, w, d) {                                                                                  // acostado a lo largo de z
        pon('cilindro', x, y + .25 + w / 2, z, w, d, w, CLARO, 1);
        for (const i of [-1, 1]) pon('concreto', x, y + .2, z + i * d * .3, w * .9, .4, .3, GRIS_BASE);
      },
      boveda(x, y, z, w, d) { zocalo(x, y, z, w + .3, d + .3, .3); pon('domo', x, y + .3, z, w / 2, d * .36, d / 2, VIDRIO); },
      tragaluz(x, y, z, w, d) { zocalo(x, y, z, w + .24, d + .24, .3); pon('metal', x, y + .34, z, w, .08, d, VIDRIO); },
    };
    const todas = ctx.edificios.flatMap(e => e.rects), altura = medirModelo(ctx.world, todas);
    const cuenta = {pretiles: 0, albardillas: 0, equipos: 0, omitidos: 0, sinAzoteaPlana: []}, porEdificio = {};

    for (const edificio of ctx.edificios) {
      const planos = edificio.rects.map(r => planoDeAzotea(altura, r));
      porEdificio[edificio.id] = planos.map(y => y === null ? null : +y.toFixed(2));
      if (planos.every(y => y === null)) cuenta.sinAzoteaPlana.push(edificio.id);
      edificio.rects.forEach((r, k) => { if (planos[k] !== null) rematar(r, planos[k]); });
      const obs = OBSERVADO[edificio.id];
      if (obs) equipar(edificio, planos, obs);
    }

    /** Recorre los cuatro bordes de una huella y pone albardilla sobre el pretil del modelo, o pretil y albardilla donde falta. */
    function rematar([x0, z0, x1, z1], H) {
      // borde: origen, dirección a lo largo, normal hacia fuera y longitud
      const bordes = [[x0, z0, 1, 0, 0, -1, x1 - x0], [x0, z1, 1, 0, 0, 1, x1 - x0], [x0, z0, 0, 1, -1, 0, z1 - z0], [x1, z0, 0, 1, 1, 0, z1 - z0]];
      for (const [ox, oz, dx, dz, nx, nz, largo] of bordes) {
        const n = Math.max(1, Math.round(largo / PASO)), paso = largo / n;
        let tipo = 0, cota = 0, desde = 0;
        const cerrar = hasta => {
          if (!tipo) return;
          const a = Math.max(0, desde * paso), b = Math.min(largo, hasta * paso), medio = (a + b) / 2, cx = ox + dx * medio, cz = oz + dz * medio, l = b - a;
          const ancho = g => dx ? l + (tipo === 1 ? g : 0) : g, fondo = g => dz ? l + (tipo === 1 ? g : 0) : g;
          if (tipo === 1) {                                         // la losa llega al borde sin pretil: pretil nuevo
            pon('concreto', cx, cota + ALTO_PRETIL / 2 - .01, cz, ancho(GRUESO_PRETIL), ALTO_PRETIL + .02, fondo(GRUESO_PRETIL), GRIS_PRETIL); cuenta.pretiles++;
            cota += ALTO_PRETIL;
          }
          pon('remate', cx, cota + .03, cz, ancho(GRUESO_PRETIL + .13), .08, fondo(GRUESO_PRETIL + .13), GRIS_REMATE); cuenta.albardillas++;
        };
        for (let i = 0; i < n; i++) {
          const t = (i + .5) * paso, px = ox + dx * t, pz = oz + dz * t;
          const borde = altura(px - nx * .05, pz - nz * .05), dentro = Math.max(altura(px - nx * .35, pz - nz * .35), altura(px - nx * .7, pz - nz * .7));
          let ahora = 0, y = 0;
          if (borde > H + .2 && borde < H + 1.5 && borde >= dentro - .02) { ahora = 2; y = borde; }            // pretil del modelo: sólo albardilla
          else if (Math.abs(borde - H) < .1 && Math.abs(dentro - H) < .1 && altura(px + nx * .6, pz + nz * .6) < H - .3) { ahora = 1; y = H; }
          if (ahora !== tipo || Math.abs(y - cota) > .04) { cerrar(i); tipo = ahora; cota = y; desde = i; }
        }
        cerrar(n);
      }
    }

    /** Coloca las piezas observadas de un edificio; se omite la que no cae entera sobre una azotea plana y despejada. */
    function equipar(edificio, planos, obs) {
      const f = [Infinity, Infinity, -Infinity, -Infinity];
      for (const r of edificio.rects) { f[0] = Math.min(f[0], r[0]); f[1] = Math.min(f[1], r[1]); f[2] = Math.max(f[2], r[2]); f[3] = Math.max(f[3], r[3]); }
      const v = obs.visto || f, aX = x => f[0] + (x - v[0]) / (v[2] - v[0]) * (f[2] - f[0]), aZ = z => f[1] + (z - v[1]) / (v[3] - v[1]) * (f[3] - f[1]);
      const sueltas = [];
      for (const p of obs.piezas) {
        if (p[0] !== 'fila') { sueltas.push(p); continue; }
        const [, tipo, xa, za, xb, zb, n, ...resto] = p;
        for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0; sueltas.push([tipo, xa + (xb - xa) * t, za + (zb - za) * t, ...resto]); }
      }
      for (const [tipo, ox, oz, w0, d0, extra] of sueltas) {
        const x = aX(ox), z = aZ(oz), w = w0 ?? 1, d = d0 ?? w;
        const k = edificio.rects.findIndex((r, i) => planos[i] !== null && x - w / 2 > r[0] + .4 && x + w / 2 < r[2] - .4 && z - d / 2 > r[1] + .4 && z + d / 2 < r[3] - .4);
        const H = k < 0 ? null : planos[k];
        // La pieza debe apoyar entera en la losa: ni sobre algo que el modelo ya tiene ahí, ni volando sobre un patio.
        const libre = H !== null && [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]].every(([i, j]) => Math.abs(altura(x + i * w * .48, z + j * d * .48) - H) < .1);
        if (!libre) { cuenta.omitidos++; continue; }
        cuenta.equipos++;
        PIEZAS[tipo](x, H, z, w, d, extra);
      }
    }

    function armar() {
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), acostada = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
      let triangulos = 0, mallas = 0;
      for (const [clave, lista] of Object.entries(listas)) {
        if (!lista.length) continue;
        const {geo, mat, nombre} = tipos[clave], malla = new THREE.InstancedMesh(geo, mat, lista.length);
        lista.forEach(([x, y, z, sx, sy, sz, color, giro], i) => {
          m.compose(p.set(x, y, z), giro ? acostada : q, s.set(sx, sy, sz)); malla.setMatrixAt(i, m); malla.setColorAt(i, c.set(color));
        });
        malla.name = nombre; malla.castShadow = true; malla.receiveShadow = true; malla.frustumCulled = false;
        malla.instanceMatrix.needsUpdate = true; if (malla.instanceColor) malla.instanceColor.needsUpdate = true;
        grupo.add(malla); mallas++; triangulos += lista.length * (geo.index ? geo.index.count : geo.attributes.position.count) / 3;
      }
      return {mallas, triangulos};
    }

    resumen = {...cuenta, ...armar(), piezas: Object.values(listas).reduce((n, l) => n + l.length, 0), alturas: porEdificio, ms: +(performance.now() - inicio).toFixed(1)};
    grupo.userData.resumen = resumen;
  }

  return {grupo, construir, get resumen() { return resumen; }};
}
