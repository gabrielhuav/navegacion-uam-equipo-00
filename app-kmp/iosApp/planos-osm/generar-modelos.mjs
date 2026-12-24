import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BoxGeometry, ExtrudeGeometry, Path, Shape, ShapeGeometry } from '../../../campus/vendor/three.module.js';

const carpeta = fileURLToPath(new URL('.', import.meta.url));
const repositorio = fileURLToPath(new URL('../../../', import.meta.url));
const sedes = {
  azcapotzalco: ['campus', 'Azcapotzalco'],
  cuajimalpa: ['campus-cuajimalpa', 'Cuajimalpa'],
  iztapalapa: ['campus-iztapalapa', 'Iztapalapa'],
  lerma: ['campus-lerma', 'Lerma'],
  xochimilco: ['campus-xochimilco', 'Xochimilco'],
};

const licencia = 'https://opendatacommons.org/licenses/odbl/1-0/';
const credito = '© OpenStreetMap contributors';
const suelos = {
  predio: [0.70, 0.78, 0.65],
  campo: [0.46, 0.63, 0.43],
  jardin: [0.57, 0.70, 0.51],
  agua: [0.36, 0.60, 0.74],
  plaza: [0.78, 0.74, 0.65],
  via: [0.50, 0.51, 0.50],
  senda: [0.87, 0.82, 0.70],
  edificio: [0.73, 0.63, 0.51],
  exterior: [0.72, 0.70, 0.65],
  marcaEstacionamiento: [0.92, 0.91, 0.83],
};
// Separación gráfica entre capas superpuestas. Las cotas reales no están en el conjunto de datos.
const cotas = { predio: 0, jardin: 0.04, campo: 0.08, agua: 0.09, plaza: 0.12, via: 0.16, senda: 0.20 };

function leer(ruta) {
  return JSON.parse(readFileSync(ruta, 'utf8'));
}

function proyectarMercator([longitud, latitud]) {
  return [longitud * Math.PI / 180, -Math.log(Math.tan(Math.PI / 4 + latitud * Math.PI / 360))];
}

function proyeccionModelo(geo, limites) {
  const [origen, este, sur] = [geo.superiorIzquierda, geo.superiorDerecha, geo.inferiorIzquierda]
    .map(par => proyectarMercator([...par].reverse()));
  const ax = este[0] - origen[0];
  const ay = este[1] - origen[1];
  const bx = sur[0] - origen[0];
  const by = sur[1] - origen[1];
  const determinante = ax * by - ay * bx;
  if (!Number.isFinite(determinante) || Math.abs(determinante) < 1e-18) {
    throw new Error('Georreferencia no invertible');
  }

  return punto => {
    const [mx, my] = proyectarMercator(punto);
    const dx = mx - origen[0];
    const dy = my - origen[1];
    const u = (dx * by - dy * bx) / determinante;
    const v = (ax * dy - ay * dx) / determinante;
    return [
      limites.xMin + u * (limites.xMax - limites.xMin),
      limites.zMin + v * (limites.zMax - limites.zMin),
    ];
  };
}

function dibujarAnillo(tipo, coordenadas, proyectar) {
  const camino = new tipo();
  coordenadas.forEach((punto, indice) => {
    const [x, z] = proyectar(punto);
    if (indice === 0) camino.moveTo(x, -z);
    else camino.lineTo(x, -z);
  });
  camino.closePath();
  return camino;
}

function geometriaPoligono([exterior, ...huecos], proyectar, y, altura) {
  const forma = dibujarAnillo(Shape, exterior, proyectar);
  forma.holes = huecos.map(anillo => dibujarAnillo(Path, anillo, proyectar));
  const geometria = altura
    ? new ExtrudeGeometry(forma, { depth: altura, bevelEnabled: false, steps: 1 })
    : new ShapeGeometry(forma).toNonIndexed();
  geometria.rotateX(-Math.PI / 2);
  geometria.translate(0, y, 0);
  return geometria;
}

function geometriaLinea(coordenadas, proyectar, y, ancho) {
  const puntos = coordenadas.map(proyectar);
  const posiciones = [];
  for (let i = 1; i < puntos.length; i++) {
    const [x1, z1] = puntos[i - 1];
    const [x2, z2] = puntos[i];
    const longitud = Math.hypot(x2 - x1, z2 - z1);
    if (longitud < 0.01) continue;
    const dx = -(z2 - z1) * ancho / 2 / longitud;
    const dz = (x2 - x1) * ancho / 2 / longitud;
    const a = [x1 + dx, y, z1 + dz];
    const b = [x2 + dx, y, z2 + dz];
    const c = [x2 - dx, y, z2 - dz];
    const d = [x1 - dx, y, z1 - dz];
    posiciones.push(...a, ...b, ...c, ...a, ...c, ...d);
  }

  return new Float32Array(posiciones);
}

function recortarVertice(previo, siguiente, plano) {
  const { eje, valor } = plano;
  const t = (valor - previo[eje]) / (siguiente[eje] - previo[eje]);
  return previo.map((v, i) => i === eje ? valor : v + (siguiente[i] - v) * t);
}

function recortar(posicion, limites) {
  const planos = [
    { eje: 0, valor: limites.xMin, sentido: 1 },
    { eje: 0, valor: limites.xMax, sentido: -1 },
    { eje: 2, valor: limites.zMin, sentido: 1 },
    { eje: 2, valor: limites.zMax, sentido: -1 },
  ];
  const posicionesDentro = [];
  const normalesDentro = [];
  for (let i = 0; i < posicion.length; i += 9) {
    let poligono = [0, 3, 6].map(delta => [...posicion.subarray(i + delta, i + delta + 3)]);
    for (const plano of planos) {
      if (poligono.length === 0) break;
      const anterior = poligono;
      poligono = [];
      let previo = anterior.at(-1);
      for (const vertice of anterior) {
        const dentro = (vertice[plano.eje] - plano.valor) * plano.sentido >= 0;
        const previoDentro = (previo[plano.eje] - plano.valor) * plano.sentido >= 0;
        if (dentro !== previoDentro) poligono.push(recortarVertice(previo, vertice, plano));
        if (dentro) poligono.push(vertice);
        previo = vertice;
      }
    }
    for (let j = 2; j < poligono.length; j++) {
      const [a, b, c] = [poligono[0], poligono[j - 1], poligono[j]];
      const [ux, uy, uz] = b.map((v, k) => v - a[k]);
      const [vx, vy, vz] = c.map((v, k) => v - a[k]);
      const normal = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
      const magnitud = Math.hypot(...normal);
      if (magnitud < 1e-8) continue;
      const unitaria = normal.map(v => v / magnitud);
      posicionesDentro.push(...a, ...b, ...c);
      normalesDentro.push(...unitaria, ...unitaria, ...unitaria);
    }
  }
  return { posicion: new Float32Array(posicionesDentro), normales: new Float32Array(normalesDentro) };
}

function dentroDeAnillo([x, y], anillo) {
  let dentro = false;
  let [ax, ay] = anillo.at(-1);
  for (const [bx, by] of anillo) {
    if ((ay > y) !== (by > y) && x < ax + (bx - ax) * (y - ay) / (by - ay)) dentro = !dentro;
    ax = bx;
    ay = by;
  }
  return dentro;
}

function alturaEdificio(propiedades) {
  const especificada = propiedades.height?.match(/^(\d+(?:\.\d+)?)\s*m?$/i);
  if (especificada && +especificada[1] > 0) return { metros: +especificada[1], fuente: 'height en OSM' };
  const niveles = Number(propiedades['building:levels']);
  if (Number.isFinite(niveles) && niveles > 0) return { metros: niveles * 3.2, fuente: '3.2 m por nivel indicado en OSM' };
  return { metros: 3.6, fuente: 'altura esquemática de 3.6 m' };
}

function materialSuperficie({ landuse, leisure, natural, water, highway, capa }) {
  if (capa === 'predio') return 'predio';
  if (capa === 'senda') return 'senda';
  if (capa === 'via') return 'via';
  if (natural === 'water' || water) return 'agua';
  if (leisure === 'pitch' || leisure === 'sports_centre') return 'campo';
  if (['grass', 'forest', 'meadow'].includes(landuse) || ['garden', 'park'].includes(leisure) || natural === 'wood') return 'jardin';
  return highway ? 'senda' : 'plaza';
}

function idsEdificios(modelo) {
  const ids = new Set();
  const porOSM = new Map();
  for (const edificio of modelo.buildings) {
    ids.add(edificio.id);
    const way = edificio.source?.match(/^https:\/\/www\.openstreetmap\.org\/(way|relation)\/(\d+)|^OSM\s+(way|relation)\s+(\d+)/);
    if (way) porOSM.set([way[1] ?? way[3], way[2] ?? way[4]].join('/'), edificio.id);
  }
  return entidad => {
    const nombre = entidad.properties.name?.normalize('NFD').replace(/\p{M}/gu, '');
    const ref = entidad.properties.ref ?? nombre?.match(/^Edificio\s+([A-Z0-9-]+)(?:\s|$)/i)?.[1]?.toUpperCase();
    return porOSM.get(entidad.id) ?? (ids.has(ref) ? ref : null);
  };
}

function ensamblar(datos, geo, modelo, sede, limites) {
  const proyectar = proyeccionModelo(geo, limites);
  const predio = datos.features.filter(f => f.properties.capa === 'predio');
  if (predio.length !== 1) throw new Error('Se esperaba un predio OSM');
  const geometriaPredio = predio[0].geometry;
  const anillosPredio = geometriaPredio.type === 'Polygon' ? [geometriaPredio.coordinates] : geometriaPredio.coordinates;
  const idLocal = idsEdificios(modelo);
  const conteoIds = new Map();
  for (const f of datos.features.filter(f => f.properties.capa === 'edificio')) {
    const id = idLocal(f);
    if (id) conteoIds.set(id, (conteoIds.get(id) ?? 0) + 1);
  }

  const gltf = {
    asset: { version: '2.0', generator: 'Salones UAM · modelo esquemático OSM',
      extras: { fuente: credito, licencia, atribucion: 'https://www.openstreetmap.org/copyright' } },
    scene: 0, scenes: [{ nodes: [0] }],
    nodes: [{ name: 'UAM_' + sede, children: [] }],
    materials: [], meshes: [], accessors: [], bufferViews: [], buffers: [{ byteLength: 0 }],
  };
  const binario = [];
  const materiales = new Map();

  function accesor(valores, medir) {
    const bloque = Buffer.from(valores.buffer, valores.byteOffset, valores.byteLength);
    const vista = gltf.bufferViews.length;
    gltf.bufferViews.push({ buffer: 0, byteOffset: gltf.buffers[0].byteLength, byteLength: bloque.length, target: 34962 });
    gltf.buffers[0].byteLength += bloque.length;
    binario.push(bloque);
    const cantidad = valores.length / 3;
    const accesor = { bufferView: vista, componentType: 5126, count: cantidad, type: 'VEC3' };
    if (medir) {
      accesor.min = [Infinity, Infinity, Infinity];
      accesor.max = [-Infinity, -Infinity, -Infinity];
      for (let i = 0; i < valores.length; i++) {
        const eje = i % 3;
        accesor.min[eje] = Math.min(accesor.min[eje], valores[i]);
        accesor.max[eje] = Math.max(accesor.max[eje], valores[i]);
      }
      if (![...accesor.min, ...accesor.max].every(Number.isFinite)) throw new Error('Vértices inválidos');
    }
    return gltf.accessors.push(accesor) - 1;
  }

  function incorporar(nombre, extras, geometria, color) {
    const { posicion, normales } = recortar(geometria, limites);
    if (!posicion.length) return;
    if (!materiales.has(color)) {
      const factor = (suelos[color] ?? [0.21, 0.26, 0.22]).map(v => v ** 2.2);
      materiales.set(color, gltf.materials.push({
        name: color,
        pbrMetallicRoughness: { baseColorFactor: [...factor, 1], roughnessFactor: 0.9, metallicFactor: 0 },
      }) - 1);
    }
    const mesh = gltf.meshes.push({ primitives: [{
      attributes: { POSITION: accesor(posicion, true), NORMAL: accesor(normales, false) },
      material: materiales.get(color),
    }] }) - 1;
    const nodo = gltf.nodes.push({ name: nombre, extras, mesh }) - 1;
    gltf.nodes[0].children.push(nodo);
  }

  for (const f of datos.features) {
    const { properties: p, geometry: geom } = f;
    const extras = { osmId: f.id, capa: p.capa };
    const idEdificio = p.capa === 'edificio' ? idLocal(f) : null;
    const osm = f.id.replace('/', '_');
    const nombre = idEdificio && conteoIds.get(idEdificio) === 1
      ? 'Edificio_' + idEdificio
      : p.capa + '_OSM_' + osm;
    if (p.name) extras.nombre = p.name;
    if (idEdificio && conteoIds.get(idEdificio) === 1) extras.idCampus = idEdificio;

    if (geom.type === 'LineString') {
      const tipo = materialSuperficie(p);
      incorporar(nombre, extras, geometriaLinea(geom.coordinates, proyectar, cotas[tipo], tipo === 'senda' ? 1.7 : 4.2), tipo);
    } else if (geom.type === 'Polygon' || geom.type === 'MultiPolygon') {
      const poligonos = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
      for (let i = 0; i < poligonos.length; i++) {
        const poligono = poligonos[i];
        const edificio = p.capa === 'edificio';
        const centro = poligono[0].reduce((par, [x, y]) => [par[0] + x / poligono[0].length, par[1] + y / poligono[0].length], [0, 0]);
        const enCampus = anillosPredio.some(([ext, ...huecos]) => dentroDeAnillo(centro, ext) && !huecos.some(h => dentroDeAnillo(centro, h)));
        const altura = edificio ? alturaEdificio(p) : null;
        const tipo = edificio ? enCampus ? 'edificio' : 'exterior' : materialSuperficie(p);
        const malla = geometriaPoligono(poligono, proyectar, cotas[tipo] ?? 0, altura ? altura.metros / (geo.metrosPorUnidad || 1) : null);
        const detalles = altura ? { ...extras, alturaMetros: altura.metros, fuenteAltura: altura.fuente } : extras;
        incorporar(nombre + (i ? '_' + i : ''), detalles, malla.getAttribute('position').array, tipo);
      }
    } else {
      throw new Error('Tipo geométrico no previsto: ' + geom.type);
    }
  }

  return { gltf, binario, incorporar };
}

const letras = {
  '©': [14, 17, 23, 21, 23, 17, 14], '@': [14, 17, 23, 21, 23, 16, 14],
  G: [14, 17, 16, 23, 17, 17, 14], A: [14, 17, 17, 31, 17, 17, 17],
  B: [30, 17, 17, 30, 17, 17, 30], R: [30, 17, 17, 30, 20, 18, 17],
  I: [14, 4, 4, 4, 4, 4, 14], E: [31, 16, 16, 30, 16, 16, 31],
  L: [16, 16, 16, 16, 16, 16, 31], H: [17, 17, 17, 31, 17, 17, 17],
  U: [17, 17, 17, 17, 17, 17, 14], V: [17, 17, 17, 17, 17, 10, 4],
};

function marca(incorporar, limites) {
  const texto = [...'© @GABRIELHUAV'];
  const alto = limites.zMax - limites.zMin;
  const paso = Math.min(0.55, alto / 360);
  const x0 = limites.xMin + 5;
  const z0 = limites.zMax - 7 * paso - 4;
  const posicion = [];
  texto.forEach((letra, columna) => {
    letras[letra]?.forEach((mascara, fila) => {
      for (let i = 0; i < 5; i++) {
        if (!(mascara & (16 >> i))) continue;
        const x = x0 + (columna * 6 + i) * paso;
        const z = z0 + fila * paso;
        const lado = paso * 0.86;
        const a = [x, 0.24, z];
        const b = [x, 0.24, z + lado];
        const c = [x + lado, 0.24, z + lado];
        const d = [x + lado, 0.24, z];
        posicion.push(...a, ...b, ...c, ...a, ...c, ...d);
      }
    });
  });
  incorporar('Marca_copyright_modelo', { creditos: '© @gabrielhuav' }, new Float32Array(posicion), 'marca');
}

function guardarGLB(ruta, gltf, binario) {
  const json = Buffer.from(JSON.stringify(gltf), 'utf8');
  const relleno = Buffer.alloc((4 - json.length % 4) % 4, 0x20);
  const cabecera = Buffer.alloc(20);
  const cabeceraBinario = Buffer.alloc(8);
  cabecera.write('glTF');
  cabecera.writeUInt32LE(2, 4);
  cabecera.writeUInt32LE(cabecera.length + json.length + relleno.length + cabeceraBinario.length + gltf.buffers[0].byteLength, 8);
  cabecera.writeUInt32LE(json.length + relleno.length, 12);
  cabecera.write('JSON', 16);
  cabeceraBinario.writeUInt32LE(gltf.buffers[0].byteLength, 0);
  cabeceraBinario.write('BIN\0', 4);
  writeFileSync(ruta, Buffer.concat([cabecera, json, relleno, cabeceraBinario, ...binario]));
}

const seleccion = process.argv.slice(2);
for (const sede of seleccion.length ? seleccion : Object.keys(sedes)) {
  if (!Object.hasOwn(sedes, sede)) throw new Error('Sede desconocida: ' + sede);
  const [origen, nombre] = sedes[sede];
  const base = join(repositorio, origen);
  const geo = leer(join(base, 'georreferencia.json'));
  const modelo = leer(join(base, 'campus_editado.json'));
  const datos = leer(join(carpeta, 'datos', sede + '.geojson'));
  // Marco de campus/app.js para el PNG de Azcapotzalco y de unit.plan para las otras cuatro unidades.
  const limites = sede === 'azcapotzalco'
    ? { xMin: -390, xMax: 390, zMin: -150, zMax: 170 }
    : modelo.unit.plan;
  const destino = join(carpeta, 'modelos', sede);
  mkdirSync(destino, { recursive: true });
  const { gltf, binario, incorporar } = ensamblar(datos, geo, modelo, nombre, limites);
  if (sede === 'azcapotzalco') {
    const { estacionamiento } = leer(join(base, 'entorno-movil.json'));
    const extras = { fuente: 'Geometría original de la maqueta UAM', aproximado: true };
    incorporar('Vado_vehicular_V2', extras, new Float32Array(estacionamiento.vado), 'via');
    estacionamiento.marcasMotos.forEach(([x0, z0, x1, z1], indice) => {
      const geometria = new BoxGeometry(x1 - x0, 0.016, z1 - z0).toNonIndexed();
      geometria.translate((x0 + x1) / 2, 0.32, (z0 + z1) / 2);
      incorporar('Cajon_moto_' + (indice + 1), extras, geometria.getAttribute('position').array, 'marcaEstacionamiento');
    });
  }
  guardarGLB(join(destino, 'modelo_sin_marca.glb'), gltf, binario);
  marca(incorporar, limites);
  guardarGLB(join(destino, 'modelo.glb'), gltf, binario);
  console.log(sede + ': ' + (gltf.meshes.length - 1) + ' formas + marca opcional');
}
