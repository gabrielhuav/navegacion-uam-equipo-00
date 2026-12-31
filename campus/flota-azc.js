// flota-azc.js · Un solo acceso a todos los vehículos del mapa: los 220 autos y 5 taxis (catalogo-carros.js), los 30 micros, autobuses,
// motos, camiones y tráileres (catalogo-vehiculos.js). Los cuatro modelos sencillos que la maqueta de la UAM ya tenía (u01 a u04) se quitaron
// de todas las unidades el 31 de diciembre de 2026, porque Gabriel lo pidió. Sus claves no se reutilizan.
// En qué auto real se inspira cada diseño: AUTOS_DE_REFERENCIA.md. En el mapa no llevan marca, emblema ni placa.
import {CATALOGO, MEZCLA, MEZCLA_AVENIDA, pinturaDe, tipoAlAzar} from 'catalogo-carros';
import {VEHICULOS, esMoto as motoDeCatalogo, motoAlAzar, pinturaDeVehiculo, tipoEnVia} from 'catalogo-vehiculos';
import {tallerDeCarros} from 'carros-dibujo';
import {vehiculo} from 'vehiculos-dibujo';

const taller = tallerDeCarros();
export const material = taller.mat;
/** Geometría de un diseño. `fino`: de cerca; sin él, la sencilla para lo lejano. `parte` 1 es el remolque de los tráileres; en las motos, la moto estacionada, sin conductor. */
export function geometria(tipo, fino = true, parte = 0) {
  return VEHICULOS[tipo] ? vehiculo(tipo, fino, parte) : taller.geometria(tipo, fino);
}
const dato = t => CATALOGO[t] ?? VEHICULOS[t];
export const largoDe = t => dato(t)?.largo ?? 4.5;
export const anchoDe = t => dato(t)?.ancho ?? 1.8;
export const esMoto = motoDeCatalogo;
export const partesDe = t => VEHICULOS[t]?.partes ?? null;
export function pintura(tipo, u, parte = 0) {
  return VEHICULOS[tipo] ? pinturaDeVehiculo(tipo, u, parte) : pinturaDe(tipo, u);
}
/** Autos que entran al campus o están estacionados. */
export const autoDeCampus = u => tipoAlAzar(u, MEZCLA);
/** Qué circula por cada vía: 'central' (Eje 5 Norte de frente), 'avenida' (San Pablo de frente) o 'calle' (vueltas). */
export const tipoDeVia = (u, via) => via === 'calle' ? tipoAlAzar(u, MEZCLA_AVENIDA) : tipoEnVia(u, via);
export {motoAlAzar};
export const todosLosTipos = () => [...Object.keys(CATALOGO), ...Object.keys(VEHICULOS)];
