export const motosA = {
  filas: [[-362.6, -360.3], [-344.3, -342], [-342, -339.7], [-326.5, -324.2]],
  z0: -24,
  z1: -2,
};

export const camionesA = {x0: -362.6, x1: -349.6, z0: 2.5, paso: 3.6, bahias: 4};

export function estacionarEspecialesAzc(vida) {
  const giro = Math.PI / 2;
  const cx = (camionesA.x0 + camionesA.x1) / 2;
  const bahia = indice => camionesA.z0 + (indice + .5) * camionesA.paso;
  const motos = [];
  motosA.filas.forEach(([x0, x1], fila) => {
    for (let z = motosA.z0 + .5, i = 0; z < motosA.z1; z++, i++) {
      const tono = ((i * 37 + fila * 101) * 2654435761 >>> 0) / 4294967296;
      if (tono < .58) motos.push({x: (x0 + x1) / 2, z, giro: fila % 2 ? -giro : giro, tono});
    }
  });
  return vida.estacionarEspeciales({motos, autobuses: [
    {x: -312.4, z: 85.9, giro, largo: 12.6, alto: 3.5, color: '#b3202a', franja: '#f2f2ee', techo: '#f2f2ee', moderno: true},
    {x: -297.2, z: 85.9, giro, largo: 10.8, alto: 3.05, color: '#9d2a2c', franja: '#e3dccb', techo: '#9d2a2c'},
    {x: cx, z: bahia(0), giro, largo: 12, alto: 3.3, color: '#ecece8', franja: '#2f7d4f', techo: '#ecece8'},
    {x: cx, z: bahia(1), giro, largo: 12, alto: 3.3, color: '#ecece8', franja: '#2a5ea8', techo: '#ecece8'},
    {x: cx, z: bahia(3), giro, largo: 11.4, alto: 3.2, color: '#c9ccd0', franja: '#d0762a', techo: '#c9ccd0'},
  ]});
}
