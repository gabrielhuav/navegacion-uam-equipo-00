// Cortes en metros locales. Cada par contiene ojo y objetivo, con Y vertical.
// El orden de las salas se comparte con la colocación en el GLB de interiores.
export const tomasInteriores = {
  escalerasC: {
    desde: [-.48, 1.64, 4.54, .25, 3.34, -.7],
    hasta: [-.30, 4.28, -.10, .69, 4.03, -5.56],
  },
  puenteG: {
    desde: [.28, 1.64, 4.15, -.16, 1.88, -1.40],
    hasta: [-.21, 1.64, -4.81, .05, 2.21, -9.46],
  },
  biblioteca: {
    desde: [-1.32, 1.61, 5.79, -4.53, 1.83, -1.04],
    hasta: [-1.32, 1.61, 1.78, 1.35, 2.67, -7.23],
  },
  cafeteria: {
    desde: [-2.34, 1.62, 5.68, 1.23, 1.59, -4.45],
    hasta: [-2.24, 1.62, 1.23, -.13, 1.78, -4.45],
  },
  cyad: {
    desde: [-8.04, 1.57, 5.49, -7.72, 1.64, -2.93],
    hasta: [-8.36, 1.57, 1.27, -7.24, 1.43, -2.37],
  },
  atrioW: {
    desde: [-1.15, 1.63, 20.90, .81, 3.44, 11.84],
    hasta: [-2.03, 1.63, 16.61, 1.56, 2.28, 11.24],
  },
};

// La separación evita solapes entre los seis cortes del archivo independiente.
// No corresponde a distancias reales entre edificios.
export const desplazamientoSala = id => Object.keys(tomasInteriores).indexOf(id) * 64;

// Los cortes del editor mezclan Mesh e InstancedMesh. Hornear las matrices de
// ambas en lotes indexados evita depender de EXT_mesh_gpu_instancing y conserva
// los colores en los tres reproductores sin añadir un nodo por libro o silla.
function agruparSala(THREE, id, original) {
  const sala = new THREE.Group();
  sala.name = 'Interior_' + id;
  sala.userData = {aproximado: true, uso: 'Corte de reconocimiento sin georreferencia interior'};
  const lotes = new Map();
  original.updateMatrixWorld(true);
  original.traverseVisible(obj => {
    if (!obj.isMesh) return;
    const m = obj.material;
    const clave = [m.opacity, m.side, m.emissive.getHex(), m.emissiveIntensity].join('/');
    if (!lotes.has(clave)) lotes.set(clave, {material: m, piezas: [], vertices: 0, indices: 0});
    const lote = lotes.get(clave);
    const n = obj.isInstancedMesh ? obj.count : 1;
    const g = obj.geometry;
    lote.piezas.push(obj);
    lote.vertices += n * g.attributes.position.count;
    lote.indices += n * (g.index?.count ?? g.attributes.position.count);
  });

  const matriz = new THREE.Matrix4(), normal = new THREE.Matrix3(), v = new THREE.Vector3();
  for (const {material, piezas, vertices, indices} of lotes.values()) {
    const xyz = new THREE.BufferAttribute(new Float32Array(3 * vertices), 3);
    const normales = new THREE.BufferAttribute(new Float32Array(3 * vertices), 3);
    const tonos = new THREE.BufferAttribute(new Uint8Array(4 * vertices), 4, true);
    const caras = new (vertices > 65535 ? Uint32Array : Uint16Array)(indices);
    let base = 0, indice = 0;
    for (const pieza of piezas) {
      const {attributes: {position, normal: n}, index} = pieza.geometry;
      const color = pieza.material.color;
      const veces = pieza.isInstancedMesh ? pieza.count : 1;
      for (let i = 0; i < veces; i++) {
        if (pieza.isInstancedMesh) {
          pieza.getMatrixAt(i, matriz);
          matriz.premultiply(pieza.matrixWorld);
        } else matriz.copy(pieza.matrixWorld);
        normal.getNormalMatrix(matriz);
        for (let j = 0; j < position.count; j++) {
          v.fromBufferAttribute(position, j).applyMatrix4(matriz);
          xyz.setXYZ(base + j, v.x, v.y, v.z);
          v.fromBufferAttribute(n, j).applyNormalMatrix(normal);
          normales.setXYZ(base + j, v.x, v.y, v.z);
          tonos.setXYZW(base + j, color.r, color.g, color.b, 1);
        }
        for (let j = 0; j < (index?.count ?? position.count); j++) {
          caras[indice++] = base + (index ? index.getX(j) : j);
        }
        base += position.count;
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', xyz);
    geo.setAttribute('normal', normales);
    geo.setAttribute('color', tonos);
    geo.setIndex(new THREE.BufferAttribute(caras, 1));
    const acabado = material.clone();
    acabado.vertexColors = true;
    acabado.color.set(0xffffff);
    const malla = new THREE.Mesh(geo, acabado);
    malla.name = sala.name + (material.transparent ? '_vidrio_' : '_lote_') + sala.children.length;
    sala.add(malla);
  }
  return sala;
}

// Instancias propias. No mover ni modificar el grupo que esté abierto en el
// menú Interiores. El mismo detalle aplica ocultaciones y añadidos del editor.
export function crearInterioresRecorrido(THREE, interiores, detallarInterior) {
  const salas = {};
  for (const id of Object.keys(tomasInteriores)) {
    const modelo = interiores[id].crear(THREE, {recorrido: true});
    detallarInterior(id, modelo);
    salas[id] = agruparSala(THREE, id, modelo.group);
    salas[id].position.x = desplazamientoSala(id);
  }
  return salas;
}
