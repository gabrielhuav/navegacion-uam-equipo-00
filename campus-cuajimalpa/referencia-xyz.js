// referencia-xyz.js · UAM Cuajimalpa · cotejo XYZ del 30 de diciembre de 2026: Google Maps, capas Mapa y Satélite, sólo como medida.
// Cada punto se leyó en la vista registrada en docs/revision-2500/xyz/cuajimalpa y se pasó a X/Z con la georreferencia de la unidad, redondeado a 0,5 m.
// Capa de vista: no cambia edificios, rutas, plano ni GLB. Los formatos de FILAS y CANCHAS están en campus/estacionados-unidad.js.
// Las canchas del modelo quedan 3 m al este y 5,3 m al norte de su imagen en Maps. Ese desfase se sumó a cada medida; no se movió ningún edificio.
export const HILERAS = [];
export const ARBOLES = [
  [106.5, -77.8, 4],
  [108, -67.3, 4],
  [82.5, -76.3, 3.5],
  [75, -67.3, 3],
  [69.5, -60.3, 3],
  [115, -95.8, 4],
  [124, -88.8, 4],
  [35, 46.2, 4.5],
  [42, 37.7, 5],
  [56.5, 7.2, 2.5],
  [93.5, -53.8, 2],
  [39.5, 42.2, 4.5],
  [29, 55.2, 5],
  [14, 80.2, 7],
  [-12, 99.7, 4.5],
  [-5, 95.2, 4],
];
export const CLAROS = [];
export const SETOS = [];
export const SUELOS = [];
export const FILAS = [
  {a: [-23, -35.5], b: [5, -19], lado: -1, ocupacion: .8},   // canto sur de la isleta frente a la torre; las demás hileras ya estaban en el modelo
];
export const CANCHAS = [];
export const SIN_ARBOLES = [
  [[22, -150], [150, -150], [150, -80], [95, -20], [60, 30], [35, 75], [-5, 122], [-60, 122], [-60, 104], [5, 60], [12, 30], [12, 0], [25, -20], [30, -45], [52, -52]],   // franja oriente: jardín con árboles contados; el bosque queda fuera del predio
];
export const OCULTAR = [];
