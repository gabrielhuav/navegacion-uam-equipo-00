// red-vial.js · Calles, puertas y pasillos por los que circula el tráfico de UAM Iztapalapa. Sólo capa de vista.
// Las calles siguen las calzadas del modelo. Se entra y se sale por la Caseta 5 (San Rafael Atlixco); los pasillos siguen las hileras medidas en
// referencia-xyz.js. El sentido de cada pasillo es supuesto: falta confirmarlo en sitio.
import {crearTrazo, redondear, reglasDeUnidad} from 'red-vial-base';
import {COTAS} from 'cotas-trafico';

const t = crearTrazo(), {carril, doble, girar} = t;
// ───── Calles ─────
doble('AS', 'AN', redondear([[-116.7, -457.3], [-155.3, -466.8], [-209.5, -480], [-209.6, -446.6], [-205.8, -352.4], [-202.7, -272.7], [-201.6, -259.3], [-197.6, -153.6], [-196.7, -91.3], [-197.5, -48.9], [-197.4, -7], [-194.8, 38.5], [-195.4, 110], [-192.7, 167], [-190.4, 202.4], [-184.8, 242.5], [-176.9, 273.7]], 7), 2.2, 10, {patio: false, fila: 14});
doble('PS', 'PN', redondear([[209, -414.6], [130.1, -168.2], [92.4, -45.6], [181, -31.4], [178, -19.4], [176.4, -11], [166, 14.5], [158, 40], [142, 98.7], [125.2, 160.5], [97.4, 250.5], [90.6, 267.5]], 6), 2.1, 9, {patio: false, fila: 12});
// ───── Estacionamiento de la Puerta 5 ─────
carril('EA', [[-193.8, -239.2], [-187, -239.2], [-181, -236.2], [-176.6, -230], [-171.5, -226.4], [-139.5, -217.5]], 4.2, {lote: true});
carril('SA', [[-138.5, -234.8], [-170, -243.6], [-178, -244.9], [-187, -244.6], [-193.8, -244.6]], 4.2, {lote: true});
carril('NO', redondear([[-82.2, -243], [-85, -249.6], [-112, -256.9], [-123, -256.6]], 3), 4.2, {lote: true});
carril('CC', redondear([[-124.6, -254.8], [-127.6, -249.5], [-130.6, -242], [-133, -228], [-136, -215], [-137.6, -207], [-141.6, -192], [-147, -177], [-153.5, -160], [-160, -143.5], [-165.2, -128], [-165.4, -120], [-160, -115.8], [-141, -111], [-122.5, -107.2]], 3), 4.6);
carril('PE', [[-119.6, -111], [-114.3, -135], [-84.4, -227.4], [-82.2, -240.5]], 4.8);
const HILERAS = [[-250, -122, .2817], [-235, -126, .2727], [-219.5, -129, .2742], [-206, -133.5, .2742], [-191.5, -138, .2656], [-176, -143, .2903], [-159.5, -148.5, .2903], [-144, -155, .2857], [-128, -159.5, .2857]];
const ORIENTE = [-126, -128.6, -132, -136.2, -141, -146.2, -151.8, -157.6], PONIENTE_FIN = [-86.4, -90.4, -94.6, -99, -103.6, -108.4, -113.4, -118.2];
for (let i = 0; i < 8; i++) { const [a, b] = [HILERAS[i], HILERAS[i + 1]], z = x => (a[0] + (x - a[1]) * a[2] + b[0] + (x - b[1]) * b[2]) / 2; carril('B' + (i + 1), [[ORIENTE[i] + 3, z(ORIENTE[i] + 3)], [PONIENTE_FIN[i] - 2.5, z(PONIENTE_FIN[i] - 2.5)]], 4.2, {lote: true}); }
// ───── Vialidad diagonal y estacionamiento oriente ─────
doble('DE', 'DO', [[-116, -98.4], [-88, -90], [-38, -76.2], [10, -62.8], [46, -54.2], [64, -50]], 1.75, 5.5);
carril('L1', redondear([[52.4, -61], [54.6, -70], [69.6, -127.5], [72.5, -132.6], [81.5, -132.6], [86.4, -126.5], [85.4, -119], [77.4, -95], [70.8, -64], [68.6, -57]], 3), 4.2, {lote: true});

// ───── Vueltas ─────
girar('AN', 'EA', [-193.8, -239.2], 6, 0, 3.4); girar('AS', 'EA', [-193.8, -239.2], 6, 0, 3.4); girar('SA', 'AN', [-198.7, -244.6], 0, 7, 3.6); girar('SA', 'AS', [-203.4, -244.6], 0, 7, 3.6);
girar('EA', 'CC', [-135.4, -217.2], 0, 5); girar('CC', 'SA', [-132, -233.6], 4, 0); girar('NO', 'CC'); girar('PE', 'NO');
for (let i = 1; i <= 8; i++) { const k = t.CARRILES['B' + i].c; girar('CC', 'B' + i, k.p[0], 5, 0); girar('B' + i, 'PE', k.p.at(-1), 0, 5); }
girar('CC', 'PE'); girar('CC', 'DE', [-124, -107.5], 6, 0); girar('DO', 'PE');
girar('DE', 'L1', [51.5, -53.5], 6, 0); girar('L1', 'DO', [63, -52.6], 0, 6);

const entradas = [['AN', .55], ['AS', .45]];
export const {CARRILES, VUELTAS, VUELTA, ALTOS, PLUMAS, ANGOSTOS, SENDEROS, COTA, REGLAS} = t.cerrar({reglas: reglasDeUnidad(t, {
  calles: {AN: 9, AS: 9, PS: 6, PN: 6}, entradas, salidas: entradas, enCurso: () => 'EA', raiz: 'n88', visitas: 11, rotan: 34, cotas: COTAS,
  bajadas: [{carril: 'AN', en: [-193, 97], nodo: 'n88', paso: [[-187.5, 91]]}, {carril: 'PS', en: [143.5, 82], nodo: 'n68', paso: [[138.5, 86]]}, {carril: 'PS', en: [120, -146], nodo: 'n1', paso: [[115, -146.5]]}],
})});
