import { Matrix4, Vector3 } from './vendor/three.module.js';

const baseV2 = /^Base_pluma_V2(?:_\d+)?$/;
const brazoV2 = /^Pluma_vehicular_V2(?:_\d+)?$/;
const bandaV2 = /^Banda_pluma_V2(?:_\d+)?$/;
const cache = new WeakMap();

export function esBrazoPlumaV2(objeto) {
  return brazoV2.test(objeto.name) || bandaV2.test(objeto.name);
}

function leerPlumas(raiz) {
  const vialidad = raiz.getObjectByName('Vialidad_y_accesos_estacionamiento');
  const piezas = (vialidad?.children ?? [])
    .filter(objeto => objeto.isMesh && (baseV2.test(objeto.name) || esBrazoPlumaV2(objeto)))
    .map(objeto => {
      if (!objeto.geometry.boundingBox) objeto.geometry.computeBoundingBox();
      if (objeto.matrixAutoUpdate) objeto.updateMatrix();
      const matrizCerrada = objeto.matrix.clone();
      // Usa el centro de la geometría, incluso cuando el GLB haya horneado la posición en los vértices.
      const centro = objeto.geometry.boundingBox.getCenter(new Vector3()).applyMatrix4(matrizCerrada);
      return { objeto, centro, matrizCerrada, actualizaMatriz: objeto.matrixAutoUpdate };
    });
  const bases = piezas.filter(({ objeto }) => baseV2.test(objeto.name)).sort((a, b) => a.centro.z - b.centro.z);
  const brazos = piezas.filter(({ objeto }) => brazoV2.test(objeto.name)).sort((a, b) => a.centro.z - b.centro.z);
  if (bases.length !== 2 || brazos.length !== 2) return [];

  const separacion = (bases[0].centro.z + bases[1].centro.z) / 2;
  return bases.map((base, lado) => {
    const brazo = brazos[lado];
    const pivote = new Vector3(base.centro.x, brazo.centro.y, base.centro.z);
    const sentido = Math.sign(pivote.z - brazo.centro.z);
    const moviles = piezas.filter(({ objeto, centro }) =>
      esBrazoPlumaV2(objeto) && (lado === 0 ? centro.z < separacion : centro.z >= separacion));
    return { pivote, sentido, moviles };
  });
}

// Cambia matrices sólo durante un dibujo síncrono. Los exportadores de la maqueta ven la posición cerrada.
export function dibujarConPlumasV2(raiz, apertura, dibujar) {
  if (!raiz || !apertura || !(apertura[0] > 0 || apertura[1] > 0)) return dibujar();
  if (!cache.has(raiz)) cache.set(raiz, leerPlumas(raiz));
  const plumas = cache.get(raiz);
  const giro = new Matrix4();
  const pivoteGirado = new Vector3();
  const traslacion = new Vector3();
  try {
    plumas.forEach(({ pivote, sentido, moviles }, lado) => {
      const fraccion = apertura[lado];
      if (!Number.isFinite(fraccion) || fraccion <= 0) return;
      giro.makeRotationX(sentido * Math.min(1, fraccion) * Math.PI / 2);
      pivoteGirado.copy(pivote).applyMatrix4(giro);
      giro.setPosition(traslacion.copy(pivote).sub(pivoteGirado));
      for (const { objeto, matrizCerrada } of moviles) {
        objeto.matrixAutoUpdate = false;
        objeto.matrix.multiplyMatrices(giro, matrizCerrada);
        objeto.matrixWorldNeedsUpdate = true;
      }
    });
    return dibujar();
  } finally {
    for (const { moviles } of plumas) {
      for (const { objeto, matrizCerrada, actualizaMatriz } of moviles) {
        objeto.matrix.copy(matrizCerrada);
        objeto.matrixAutoUpdate = actualizaMatriz;
        objeto.matrixWorldNeedsUpdate = true;
      }
    }
  }
}
