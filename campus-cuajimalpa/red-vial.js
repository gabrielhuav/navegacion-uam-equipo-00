// red-vial.js · Calle, puerta y retorno por los que circula el tráfico de UAM Cuajimalpa. Sólo capa de vista.
// El camino poniente y el retorno frente a la Torre III salen del modelo. Vasco de Quiroga no estaba dibujada: su eje se situó con puntos vistos en Maps
// (un solo sentido, hacia el oriente) y su ancho es aproximado. El sentido del retorno es supuesto: falta confirmarlo en sitio.
import {crearTrazo, curva, redondear, reglasDeUnidad} from 'red-vial-base';
import {COTAS} from 'cotas-trafico';

const t = crearTrazo(), {carril, doble, girar} = t;
export const VASCO = [[11.3, -239.7], [32.5, -211.5], [46.6, -194], [67.8, -172.9], [81.9, -160], [103, -149.5], [131.2, -144.8], [159.3, -145.9], [187.4, -154.2], [222.5, -173.9], [253, -198.8]];
const eje = redondear(VASCO, 9), calle = {patio: false, fila: 12}, paralelo = d => { const l = []; for (let i = 0; i < eje.length; i++) { const a = eje[Math.max(0, i - 1)], b = eje[Math.min(eje.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); l.push([eje[i][0] - (b[1] - a[1]) / L * d, eje[i][1] + (b[0] - a[0]) / L * d]); } return l; };
carril('V1', paralelo(-3.3), 12, calle); carril('V2', paralelo(0), 11.5, calle); carril('V3', paralelo(3.3), 10.5, calle);
/** Calle que el modelo no dibujaba: el visor la tiende sólo como referencia. La bocacalle va del portón a la calzada. */
export const CALLES = [{eje, ancho: 13.5, y: .1, curva: curva(eje), rayas: [-1.65, 1.65]}, {eje: [[60, -182.5], [54, -174.6], [46, -163.7], [37.5, -152.2]], ancho: 7.5, y: .09, curva: null}];
// ───── Puerta y camino poniente ─────
export const LLEGADA = [[56.5, -178], [36.2, -150.4], [31.2, -141], [20.6, -122], [12.2, -112], [-1.4, -88.4], [-19.8, -62.4], [-23.4, -57.4]];
doble('OS', 'ON', redondear(LLEGADA, 5), 1.55, 6);
// ───── Retorno frente a la Torre III ─────
carril('RN', redondear([[-36.6, -44.5], [-34.6, -36], [-26.8, -29], [2, -11.9], [10.6, -6.8], [18.6, -9.8], [20.8, -18.6], [15.6, -26.4], [5.6, -31.4], [-14, -44.6], [-19.5, -48.2]], 5), 4, {lote: true});

// ───── Vueltas ─────
girar('V3', 'OS', [58.5, -179.8], 7, 0, 3.6); girar('ON', 'V3', [61.5, -177], 0, 8, 3.6); girar('OS', 'RN', null, 0, 0, 3.4); girar('RN', 'ON', null, 0, 0, 3.4);

export const {CARRILES, VUELTAS, VUELTA, ALTOS, PLUMAS, ANGOSTOS, SENDEROS, COTA, REGLAS} = t.cerrar({reglas: reglasDeUnidad(t, {
  calles: {V1: 12, V2: 12, V3: 9}, entradas: [['V3', 1]], salidas: [['V3', 1]], enCurso: () => 'OS', raiz: 'n1', visitas: 6, rotan: 12, cotas: COTAS, avenidas: ['V1', 'V2'], peatones: {bajo: 18, medio: 34, alto: 60},
  bajadas: [{carril: 'V3', en: [79, -158.5], nodo: 'n1', paso: [[62, -142], [57, -135.5]]}],
})});
