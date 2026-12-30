// flota-azc.js · Un solo acceso a todos los vehículos del mapa: los 220 autos y 5 taxis (catalogo-carros.js), los 30 micros, autobuses,
// motos, camiones y tráileres (catalogo-vehiculos.js) y los cuatro modelos sencillos que la maqueta de la UAM ya tenía.
// En qué auto real se inspira cada diseño: AUTOS_DE_REFERENCIA.md. En el mapa no llevan marca, emblema ni placa.
import * as THREE from 'three';
import {CATALOGO, MEZCLA, MEZCLA_AVENIDA, PINTURAS, pinturaDe, tipoAlAzar} from 'catalogo-carros';
import {VEHICULOS, esMoto as motoDeCatalogo, motoAlAzar as motoCatalogo, pinturaDeVehiculo, tipoEnVia} from 'catalogo-vehiculos';
import {Tela, unirPartes, tallerDeCarros, C} from 'carros-dibujo';
import {vehiculo} from 'vehiculos-dibujo';

/** Los modelos de siempre: el auto y la moto del corredor de Eje 5 y los dos de los cajones. Antes salían en 6 y 15 tonos; ahora en los 30 del catálogo. */
export const MODELOS_UAM = {
  u01: {nombre: 'Auto del corredor', largo: 4.2, ancho: 1.76},
  u02: {nombre: 'Auto bajo del estacionamiento', largo: 4.3, ancho: 1.74},
  u03: {nombre: 'Camioneta del estacionamiento', largo: 4.5, ancho: 1.78},
  u04: {nombre: 'Moto del corredor', largo: 1.95, ancho: .72, moto: true},
};
const caja = (t, x, y, z, a, h, l, color) => t.caja(x - a / 2, x + a / 2, y - h / 2, y + h / 2, z - l / 2, z + l / 2, color);
function rueda(t, x, z, r, a, lados) {
  const p = Array.from({length: lados}, (_, i) => { const g = i / lados * Math.PI * 2; return [r + Math.cos(g) * r, z + Math.sin(g) * r]; });
  for (let i = 0; i < lados; i++) {
    const [b, c] = [p[i], p[(i + 1) % lados]];
    t.cuad([x - a, b[0], b[1]], [x + a, b[0], b[1]], [x + a, c[0], c[1]], [x - a, c[0], c[1]], C.llanta);
    t.tri([x + a, r, z], [x + a, c[0], c[1]], [x + a, b[0], b[1]], C.rin); t.tri([x - a, r, z], [x - a, b[0], b[1]], [x - a, c[0], c[1]], C.rin);
  }
}
function modeloUam(id, fino, sola = false) {
  const P = new Tela(30), V = new Tela(30), R = new Tela(30), lados = fino ? 10 : 6;
  if (id === 'u04') {
    for (const z of [-.63, .67]) rueda(R, 0, z, .29, .08, lados);
    caja(P, 0, .64, .08, .42, .36, 1.08); caja(R, 0, .82, -.39, .33, .12, .61, C.llanta); caja(R, 0, 1.02, .47, .72, .074, .1, C.llanta);
    caja(R, 0, .82, .64, .26, .13, .08, C.faro);
    if (!sola) { caja(R, 0, 1.12, -.15, .37, .55, .32, '#596d82'); caja(R, 0, 1.52, -.04, .3, .32, .32, C.llanta); }
    return unirPartes(P, V, R);
  }
  const {largo: L, ancho: A} = MODELOS_UAM[id], alta = id === 'u03';
  if (id === 'u01') { caja(P, 0, .62, 0, A, .58, L); caja(V, 0, 1.02, -.17, 1.53, .43, 2.01); caja(P, 0, 1.26, -.25, 1.51, .11, 1.48); }
  else { caja(R, 0, .5, 0, A * .98, .5, L * .94, C.bajo); caja(P, 0, alta ? .98 : .86, 0, A, alta ? .78 : .6, L); caja(V, 0, alta ? 1.62 : 1.38, L * (alta ? -.1 : -.18), A * .88, alta ? .56 : .48, L * (alta ? .62 : .5)); }
  for (const x of [-A * .46, A * .46]) {
    for (const z of [-1.24, 1.23]) rueda(R, x, z, .3, .1, lados);
    caja(R, x * .72, alta ? .9 : .7, L / 2, .28, .1, .04, C.faro); caja(R, x * .72, alta ? .94 : .74, -L / 2, .3, .11, .04, C.calavera);
  }
  return unirPartes(P, V, R);
}

const taller = tallerDeCarros(), propias = new Map();
export const material = taller.mat;
/** Geometría de un diseño. `fino`: de cerca; sin él, la sencilla para lo lejano. `parte` 1 es el remolque de los tráileres; en las motos, la moto estacionada, sin conductor. */
export function geometria(tipo, fino = true, parte = 0) {
  if (MODELOS_UAM[tipo]) { const k = tipo + fino + parte; if (!propias.has(k)) propias.set(k, modeloUam(tipo, fino, parte === 1)); return propias.get(k); }
  return VEHICULOS[tipo] ? vehiculo(tipo, fino, parte) : taller.geometria(tipo, fino);
}
const dato = t => MODELOS_UAM[t] ?? CATALOGO[t] ?? VEHICULOS[t];
export const largoDe = t => dato(t)?.largo ?? 4.5;
export const anchoDe = t => dato(t)?.ancho ?? 1.8;
export const esMoto = t => !!MODELOS_UAM[t]?.moto || motoDeCatalogo(t);
export const partesDe = t => VEHICULOS[t]?.partes ?? null;
export function pintura(tipo, u, parte = 0) {
  if (MODELOS_UAM[tipo]) return PINTURAS[Math.floor(u * 9973) % PINTURAS.length];
  return VEHICULOS[tipo] ? pinturaDeVehiculo(tipo, u, parte) : pinturaDe(tipo, u);
}
const DE_SIEMPRE = .08;   // parte de la flota que usa los modelos de siempre
const conModelosUam = (u, elegir) => u < DE_SIEMPRE ? ['u01', 'u02', 'u03'][Math.floor(u / DE_SIEMPRE * 3)] : elegir((u - DE_SIEMPRE) / (1 - DE_SIEMPRE));
/** Autos que entran al campus o están estacionados. */
export const autoDeCampus = u => conModelosUam(u, v => tipoAlAzar(v, MEZCLA));
/** Qué circula por cada vía: 'central' (Eje 5 Norte de frente), 'avenida' (San Pablo de frente) o 'calle' (vueltas). */
export const tipoDeVia = (u, via) => conModelosUam(u, v => via === 'calle' ? tipoAlAzar(v, MEZCLA_AVENIDA) : tipoEnVia(v, via));
export const motoAlAzar = u => u < .12 ? 'u04' : motoCatalogo((u - .12) / .88);
export const todosLosTipos = () => [...Object.keys(MODELOS_UAM), ...Object.keys(CATALOGO), ...Object.keys(VEHICULOS)];
