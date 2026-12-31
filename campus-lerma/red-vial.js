// red-vial.js · Calles, puerta y pasillos por los que circula el tráfico de UAM Lerma. Sólo capa de vista.
// El circuito interior y la puerta de Las Garzas salen del modelo. La avenida de las Garzas no estaba dibujada: su eje se situó con cinco puntos vistos
// en Maps y su ancho es aproximado. Los pasillos siguen las hileras de referencia-xyz.js; su sentido es supuesto y falta confirmarlo en sitio.
import {crearTrazo, curva, redondear, reglasDeUnidad} from 'red-vial-base';
import {COTAS} from 'cotas-trafico';

const t = crearTrazo(), {carril, doble, girar} = t;
export const GARZAS = [[-419.5, -300], [-420.6, -244.7], [-422.3, -180.9], [-423.2, -157.2], [-424.1, -132], [-425.3, -93.7], [-426.6, -15.4]];
doble('GS', 'GN', GARZAS, 1.9, 9, {patio: false, fila: 14});
/** Calle que el modelo no dibujaba: el visor la tiende sólo como referencia. */
export const CALLES = [{eje: GARZAS, ancho: 9, y: .1, curva: curva(GARZAS), rayas: [0]}, {eje: [[-419.5, -157.1], [-399, -156.2]], ancho: 8, y: .09, curva: null}];
// ───── Circuito interior ───── junto a la hilera larga el eje se recorre 1,2 m al norte para librar los cofres.
doble('IE', 'IO', redondear([[-414, -157.3], [-397, -155.9], [-380, -157.2], [-356.2, -166], [-300, -167.4], [-128, -167.2], [15.2, -160], [57.3, -144.4], [174.4, -143.2], [286, -155.4], [328, -156.9]], 8), 1.6, 8, {lote: true});
// ───── Estacionamiento de F ─────
carril('F1', redondear([[66.4, -151.5], [70.4, -161.4], [97.5, -186.7], [103.5, -192.6], [115.5, -192.6], [121.4, -187.4], [83.6, -151.9]], 4), 4.2, {lote: true});
// ───── Estacionamiento de G ─────
carril('G1', redondear([[338.2, -162.4], [339.4, -167.2], [349, -167.4], [349, -177], [338.5, -177.2], [334.2, -173.5], [333.8, -163.6]], 3.5), 3.8, {lote: true});

// ───── Vueltas ─────
girar('GN', 'IE', [-421.4, -155.7], 6, 0, 3.8); girar('GS', 'IE', [-425.1, -155.7], 6, 0, 3.8); girar('IO', 'GN', [-421.3, -158.9], 0, 7, 3.8); girar('IO', 'GS', [-425, -158.9], 0, 7, 3.8);
girar('IE', 'F1', [66.4, -142.8], 6, 0); girar('IO', 'F1', [66.4, -146], 6, 0); girar('F1', 'IO', [81.5, -145.8], 0, 6); girar('F1', 'IE', [82, -142.6], 0, 6);
girar('IE', 'G1', null); girar('G1', 'IO', null, 5, 5);

const entradas = [['GN', .55], ['GS', .45]];
export const {CARRILES, VUELTAS, VUELTA, ALTOS, PLUMAS, ANGOSTOS, SENDEROS, COTA, REGLAS} = t.cerrar({reglas: reglasDeUnidad(t, {
  calles: {GN: 11, GS: 11}, entradas, salidas: entradas, enCurso: (carril, azar) => azar() < .6 ? 'IE' : 'IO', raiz: 'n1', visitas: 12, rotan: 34, cotas: COTAS,
  bajadas: [{carril: 'GN', en: [-421.8, -147], nodo: 'n1', paso: [[-404, -149.8]]}],
})});
