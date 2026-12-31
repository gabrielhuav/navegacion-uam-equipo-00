// red-vial.js · Calles, puertas y pasillos por los que circula el tráfico de UAM Xochimilco. Sólo capa de vista.
// Calzadas del Hueso y de las Bombas, puertas, vialidad oriente y accesos a los estacionamientos salen del modelo; los pasillos, de las hileras de
// referencia-xyz.js. El sentido de cada pasillo es supuesto: falta confirmarlo en sitio.
import {crearTrazo, redondear, reglasDeUnidad} from 'red-vial-base';
import {COTAS} from 'cotas-trafico';

const t = crearTrazo(), {carril, doble, girar} = t;
// ───── Calles ─────
const BOMBAS = [[-151.8, -481.8], [10.5, -398.4], [51.5, -377.4], [130.4, -337], [159.8, -321.9]], HUESO = [[86.8, 474], [52.3, 475.8], [2.1, 478.5], [-42, 480.8], [-87.6, 483.3]], calle = {patio: false, fila: 9};
doble('BE1', 'BO1', BOMBAS, 1.6, 11, calle); doble('BE2', 'BO2', BOMBAS, 4.7, 10, calle);
doble('HO1', 'HE1', HUESO, 1.7, 11, calle); doble('HO2', 'HE2', HUESO, 5, 10, calle);
// ───── Vialidad oriente ─────
carril('HI', [[70, 466.5], [70.2, 458], [70.4, 449]], 4); carril('HS', [[80, 445], [80.2, 456], [80, 466.5]], 4);
doble('VN', 'VS', [[78.3, 433], [78.3, 405], [80.7, 370], [84.7, 340], [88.9, 310], [91.9, 280], [94.8, 250], [97.7, 220], [100.2, 190], [104.3, 150], [107.3, 120], [109.7, 90], [112.3, 60], [115, 30], [117.8, 0], [120.5, -30], [123.3, -60], [126.2, -90], [129, -120], [131.7, -150], [134.4, -180], [136.8, -210], [138.9, -240], [141.2, -270], [140.6, -302]], 1.4, 7);
carril('NE', [[139.3, -312], [140, -319.6]], 3.5); carril('NI', [[136.2, -318.4], [136.6, -311.6]], 3.5);
// ───── Estacionamiento principal ─────
carril('PA', [[113.4, -29], [109.4, -20.4], [98, -15.6], [88, -16.9], [54, -18.7], [43.4, -18.8]], 4.4, {lote: true});
carril('D1', [[38.8, -11], [37.7, 10.5]], 4, {lote: true}); carril('D2', [[56.9, -12.5], [54.9, 12]], 4, {lote: true}); carril('D3', [[73.6, -12.5], [71.6, 13]], 4, {lote: true});
carril('PS', [[42.4, 15.7], [84, 18]], 4.4); carril('U', [[87.7, 14], [89.2, -5]], 4.2, {lote: true});
carril('PO', [[92.4, -8.8], [98.5, -10.4], [111.4, -16.4], [116.6, -27]], 4.4);
// ───── Estacionamiento entre L y AB ─────
carril('QI', [[89.6, 235.6], [80, 240.4], [72, 243.6]], 4.2); carril('Q1', [[65.5, 248.4], [18, 246.9]], 4.2, {lote: true}); carril('QP', [[13.2, 252], [13.4, 262.5]], 3.6);
carril('Q0', [[18, 267.3], [64.5, 268.6]], 4.2, {lote: true}); carril('QN', [[70.4, 263], [70.5, 249.8]], 3.6); carril('QO', [[75.2, 245], [79, 243.8], [90, 238.4]], 4.2);

// ───── Vueltas ─────
girar('HO2', 'HI', [70, 469.9], 7, 0, 3.4); girar('HE1', 'HI', [70, 476.6], 7, 0, 3.6); girar('HS', 'HO2', [80, 469.4], 0, 7, 3.4);
girar('HI', 'VN', null, 0, 4); girar('VS', 'HS', null, 4, 0); girar('VN', 'NE'); girar('NE', 'BE2', [139.6, -326.6], 0, 7, 3.4); girar('BE2', 'NI', [136, -328], 7, 0, 3.4); girar('NI', 'VS');
girar('VS', 'PA', [120, -43], 6, 0); girar('PO', 'VN', [122.5, -34], 0, 7);
girar('PA', 'D1', null); girar('PA', 'D2', [56.9, -18.5], 5, 0); girar('PA', 'D3', [73.6, -17.6], 5, 0);
girar('D1', 'PS', null); girar('D2', 'PS', [54.8, 16.4], 0, 5); girar('D3', 'PS', [71.6, 17.3], 0, 5); girar('PS', 'U'); girar('U', 'PO');
girar('VN', 'QI', [97.8, 233], 7, 0); girar('VS', 'QI', [95, 233], 7, 0); girar('QI', 'Q1'); girar('Q1', 'QP'); girar('QP', 'Q0'); girar('Q0', 'QN'); girar('QN', 'QO'); girar('QO', 'VS', [94.6, 238.4], 0, 7); girar('QO', 'VN', [97.4, 236], 0, 7);

// Al estacionamiento principal se llega y se sale por Bombas: la bocacalle es muy cerrada para quien viene de Hueso.
const entradas = carril => carril[0] === 'Q' ? [['HO2', .3], ['HE1', .4], ['BE2', .3]] : [['BE2', 1]], salidas = carril => carril[0] === 'Q' ? [['HO2', .6], ['BE2', .4]] : [['BE2', 1]];
export const {CARRILES, VUELTAS, VUELTA, ALTOS, PLUMAS, ANGOSTOS, SENDEROS, COTA, REGLAS} = t.cerrar({reglas: reglasDeUnidad(t, {
  calles: {BE1: 7, BE2: 5, BO1: 7, BO2: 6, HO1: 6, HO2: 4, HE1: 6, HE2: 7}, entradas, salidas, enCurso: (carril, azar) => carril[0] === 'Q' && azar() < .6 ? 'VN' : 'VS', raiz: 'n126', visitas: 12, rotan: 36, cotas: COTAS, avenidas: ['BE1', 'BO1', 'BO2', 'HO1', 'HE2'],
  bajadas: [{carril: 'HO2', en: [40, 471], nodo: 'n126', paso: [[44, 466]]}, {carril: 'BE2', en: [122, -335], nodo: 'n1', paso: [[123.6, -330.5]]}],
})});
