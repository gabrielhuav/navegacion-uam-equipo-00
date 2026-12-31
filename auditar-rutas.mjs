// Divide el predio de cada unidad en 10 × 10 y compara su red con la publicada.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { ROUTE_FRAME, geoDistance, obstacles, pointInside, segmentCuts } from './campus/route-space.js';

const raiz = fileURLToPath(new URL('.', import.meta.url));
const base = 'b8be20d2ff183aaf999d580b0cac0898a83f971e';
const salida = new URL('./docs/auditoria-rutas/', import.meta.url);
const sedes = ['Azcapotzalco', 'Cuajimalpa', 'Iztapalapa', 'Lerma', 'Xochimilco'];
const leer = async ruta => JSON.parse(await readFile(new URL(ruta, import.meta.url), 'utf8'));
const git = (...args) => execFileSync('git', args, {cwd: raiz, encoding: 'utf8'});
const versionAnterior = ruta => JSON.parse(git('show', base + ':' + ruta));
const vacia = {nodos: [], aristas: [], destinos: []};
const redondear = valor => Math.round(valor * 100) / 100;

function revisar(red, geo, marco, edificios) {
  const nodos = new Map(red.nodos.map(n => [n.id, n]));
  const vecinos = new Map(red.nodos.map(n => [n.id, []]));
  const accesos = red.destinos.filter(d => nodos.get(d.nodo)?.tipo === 'acceso');
  assert.ok(accesos.length && red.perimetro.length >= 3, red.unidad);
  if (red.unidad !== 'azcapotzalco') {
    assert.equal(red.aproximada, true);
    assert.ok(accesos.every(d => d.id.startsWith('ACCESO_PEATONAL_')));
  }
  assert.equal(nodos.size, red.nodos.length);
  assert.equal(new Set(red.destinos.map(d => d.id)).size, red.destinos.length);
  for (const d of red.destinos) assert.ok(d.nombre && nodos.has(d.nodo), d.id);
  for (const n of red.nodos) {
    const [u, v] = fracciones(n, marco);
    assert.ok(u >= 0 && u <= 1 && v >= 0 && v <= 1, 'Fuera de plano: ' + n.id);
    const [lat, lon] = geo.superiorIzquierda.map((valor, i) =>
      valor + u * (geo.superiorDerecha[i] - valor) + v * (geo.inferiorIzquierda[i] - valor));
    assert.ok(geoDistance({lat, lon}, n) < 0.08, 'Error de georreferencia: ' + n.id);
  }
  for (const e of red.aristas) {
    const a = nodos.get(e.de), b = nodos.get(e.a);
    const tramo = red.unidad + ' ' + e.de + '–' + e.a;
    assert.ok(a && b && a !== b && !vecinos.get(e.de).includes(e.a), tramo);
    assert.ok(e.metros > 0 && Math.abs(geoDistance(a, b) - e.metros) < 0.08, tramo);
    assert.ok(['exterior', 'pasillo', 'escalera', 'rampa'].includes(e.tipo), tramo);
    if (e.tipo === 'escalera') assert.equal(e.accesible, false);
    for (const {id, poly} of edificios) {
      assert.ok(!segmentCuts(a, b, poly), tramo + ' cruza la huella de ' + id);
    }
    vecinos.get(e.de).push(e.a);
    vecinos.get(e.a).push(e.de);
  }
  const vistos = new Set([accesos[0].nodo]);
  for (const id of vistos) for (const vecino of vecinos.get(id)) vistos.add(vecino);
  assert.equal(vistos.size, nodos.size, 'Red desconectada en ' + red.unidad);
}

function fracciones({x, z}, {xMin, xMax, zMin, zMax}) {
  return [(x - xMin) / (xMax - xMin), (z - zMin) / (zMax - zMin)];
}

// Diez franjas de norte a sur del plano. Cada franja se ajusta a la proyección
// del predio en X para que los márgenes de los PNG no cuenten como zonas revisadas.
function franjas(predio, nodos) {
  const limites = [...predio, ...nodos].map(p => p.z);
  const inicio = Math.min(...limites), alto = (Math.max(...limites) - inicio) / 10;
  return Array.from({length: 10}, (_, fila) => {
    const zMin = inicio + fila * alto, zMax = inicio + (fila + 1) * alto;
    const xs = [];
    for (const [i, a] of predio.entries()) {
      const b = predio[(i + 1) % predio.length];
      if (a.z >= zMin && a.z <= zMax) xs.push(a.x);
      for (const z of [zMin, zMax]) {
        const t = (z - a.z) / (b.z - a.z);
        if (t >= 0 && t <= 1) xs.push(a.x + (b.x - a.x) * t);
      }
    }
    // Incluye los umbrales peatonales situados justo al exterior del cerramiento.
    for (const n of nodos) if (n.z >= zMin && n.z <= zMax) xs.push(n.x);
    return {xMin: Math.min(...xs), xMax: Math.max(...xs), zMin, zMax};
  });
}

function casilla(filas, punto) {
  const fila = filas.findIndex(f => punto.z < f.zMax);
  const i = fila < 0 ? 9 : fila;
  const [u, v] = fracciones(punto, filas[i]);
  if (Math.min(u, v) < -1e-7 || Math.max(u, v) > 1 + 1e-7) return null;
  return i * 10 + Math.max(0, Math.min(9, Math.floor(u * 10)));
}

// Cada fragmento se asigna una sola vez, incluso si sigue una línea de la cuadrícula.
function distribuir(red, filas) {
  const zonas = Array.from({length: 100}, () => ({metros: 0, destinos: []}));
  const puntos = new Map(red.nodos.map(n => [n.id, n]));
  for (const d of red.destinos) zonas[casilla(filas, puntos.get(d.nodo))].destinos.push(d.nombre);
  for (const tramo of red.aristas) {
    const a = puntos.get(tramo.de), b = puntos.get(tramo.a);
    const dx = b.x - a.x, dz = b.z - a.z;
    const cortes = new Set([0, 1]);
    for (const f of filas) {
      const entrada = (f.zMin - a.z) / dz;
      if (entrada > 0 && entrada < 1) cortes.add(entrada);
      for (let paso = 1; paso < 10; paso++) {
        const t = (f.xMin + (f.xMax - f.xMin) * paso / 10 - a.x) / dx;
        const z = a.z + t * dz;
        if (t > 0 && t < 1 && z >= f.zMin && z <= f.zMax) cortes.add(t);
      }
    }
    const orden = [...cortes].sort((a, b) => a - b);
    for (let i = 1; i < orden.length; i++) {
      const medio = (orden[i - 1] + orden[i]) / 2;
      const k = casilla(filas, {x: a.x + medio * dx, z: a.z + medio * dz});
      assert.notEqual(k, null, red.unidad + ' fuera de la cuadrícula en ' + tramo.de);
      zonas[k].metros += tramo.metros * (orden[i] - orden[i - 1]);
    }
  }
  const total = red.aristas.reduce((s, e) => s + e.metros, 0);
  assert.ok(Math.abs(total - zonas.reduce((s, z) => s + z.metros, 0)) < 1e-6);
  assert.equal(zonas.flatMap(z => z.destinos).length, red.destinos.length);
  for (const z of zonas) z.metros = redondear(z.metros);
  return {zonas, metros: redondear(total), destinos: red.destinos.length};
}

// La envolvente de un edificio puede abarcar más de una celda.
function solapa(poligono, rectangulo) {
  return poligono.some(p => pointInside(p, rectangulo, true)) ||
    rectangulo.some((p, i) => segmentCuts(p, rectangulo[(i + 1) % 4], poligono)) ||
    pointInside({x: (rectangulo[0].x + rectangulo[2].x) / 2,
                 z: (rectangulo[0].z + rectangulo[2].z) / 2}, poligono);
}

function inventario(datos, marco, nodos) {
  const modelo = ([x, y]) => ({x: (x - 895) * datos.metersPerPixel, z: (y - 390) * datos.metersPerPixel});
  const predio = datos.site.map(modelo);
  const edificios = datos.unit ? datos.buildings.flatMap(b => b.polygons.map(poligono => ({
    id: b.id, poly: poligono.map(p => {
      const {x, z} = modelo(p);
      return {x: x + (b.offsetX ?? 0), z: z + (b.offsetZ ?? 0)};
    })
  }))) : obstacles(datos);
  const filas = franjas(predio, nodos);
  const zonas = Array.from({length: 100}, (_, i) => {
    const f = filas[Math.floor(i / 10)];
    const dx = (f.xMax - f.xMin) / 10, dz = f.zMax - f.zMin;
    const x = f.xMin + dx * (i % 10), z = f.zMin;
    const rect = [{x,z}, {x:x+dx,z}, {x:x+dx,z:z+dz}, {x,z:z+dz}];
    const ids = edificios.filter(b => solapa(b.poly, rect)).map(b => b.id);
    return {id: 'ABCDEFGHIJ'[Math.floor(i / 10)] + (i % 10 + 1),
      limites: [...fracciones(rect[0], marco), ...fracciones(rect[2], marco)].map(v => +v.toFixed(7)),
      predio: solapa(predio, rect), edificios: [...new Set(ids)]};
  });
  return {zonas, edificios, filas};
}

// Vincula las 500 referencias nominales anteriores sin reasignar coordenadas a un corte interior.
const original = await readFile(new URL('./docs/auditoria-500-zonas/index.html', import.meta.url), 'utf8');
const archivoVisual = JSON.parse(original.match(/<script id="datos" type="application\/json">(.*?)<\/script>/s)[1]);

function proximidad(red, punto) {
  if (!red.aristas.length || !punto) return null;
  const nodos = new Map(red.nodos.map(n => [n.id, n]));
  let minimo = Infinity;
  for (const e of red.aristas) {
    const a = nodos.get(e.de), b = nodos.get(e.a);
    const dx = b.x - a.x, dz = b.z - a.z;
    const px = punto.x - a.x, pz = punto.z - a.z;
    const t = Math.max(0, Math.min(1, (px * dx + pz * dz) / (dx * dx + dz * dz)));
    minimo = Math.min(minimo, Math.hypot(px - t * dx, pz - t * dz));
  }
  return redondear(minimo);
}

function referencias(nombre, marco, anterior, red, filas) {
  const {sede, tamano: [ancho, alto]} = archivoVisual.sedes.find(s => s.nombre === nombre);
  const ppm = marco.pxPorMetro ?? 2;
  assert.deepEqual([ancho, alto], [(marco.xMax - marco.xMin) * ppm, (marco.zMax - marco.zMin) * ppm]);
  const fichas = archivoVisual.inventario.filter(f => f.sede === sede);
  assert.equal(fichas.length, 100);
  return fichas.map(({id, nombre, punto}) => {
    const p = punto && {x: marco.xMin + punto[0] / ppm, z: marco.zMin + punto[1] / ppm};
    const zona = p ? casilla(filas, p) : null;
    return {id, nombre, zona, antes: proximidad(anterior, p), despues: proximidad(red, p)};
  });
}

async function comparar(nombre) {
  const slug = nombre.toLowerCase();
  const carpeta = slug === 'azcapotzalco' ? 'campus' : 'campus-' + slug;
  const archivo = carpeta + '/rutas.json';
  const datos = await leer(carpeta + '/campus_editado.json');
  const geo = await leer(carpeta + '/georreferencia.json');
  const red = await leer(archivo);
  assert.equal(red.unidad, slug);
  const marco = datos.unit?.plan ?? ROUTE_FRAME;
  assert.deepEqual(geo, versionAnterior(carpeta + '/georreferencia.json'));
  const anterior = git('ls-tree', '--name-only', base, '--', archivo).trim() ? versionAnterior(archivo) : vacia;
  const {zonas, edificios, filas} = inventario(datos, marco, [...anterior.nodos, ...red.nodos]);
  assert.ok(zonas.every(z => z.predio && z.limites.every(t => t >= 0 && t <= 1)),
    nombre + ' contiene una celda fuera del predio o del plano');
  revisar(red, geo, marco, edificios);
  const antes = distribuir(anterior, filas), despues = distribuir(red, filas);
  for (const [i, zona] of zonas.entries()) {
    zona.antes = antes.zonas[i];
    zona.despues = despues.zonas[i];
  }
  const referenciasVisuales = referencias(nombre, marco, anterior, red, filas);
  for (const ref of referenciasVisuales) {
    if (ref.zona !== null) ref.zona = zonas[ref.zona].id;
  }
  const resumen = ({metros, destinos}) => ({metros, destinos});
  const lineas = grafo => {
    const puntos = new Map(grafo.nodos.map(n => [n.id, fracciones(n, marco).map(v => +v.toFixed(6))]));
    return grafo.aristas.map(e => [...puntos.get(e.de), ...puntos.get(e.a)]);
  };
  const sha256 = createHash('sha256').update(JSON.stringify(red)).digest('hex');
  const conRed = zonas.filter(z => z.despues.metros > 0).length;
  const pendientes = zonas.filter(z => z.edificios.length && !z.despues.metros).length;
  console.log(nombre, {antes: resumen(antes), despues: resumen(despues), conRed, pendientes});
  return {nombre, slug, sha256, antes: resumen(antes), despues: resumen(despues),
    trazosAntes: lineas(anterior), trazosDespues: lineas(red), zonas, referenciasVisuales};
}

const unidades = [];
for (const nombre of sedes) unidades.push(await comparar(nombre));
const filas = [['unidad', 'zona', 'predio', 'edificios', 'metros_antes', 'metros_despues',
  'destinos_antes', 'destinos_despues', 'nombres_antes', 'nombres_despues', 'u0', 'v0', 'u1', 'v1']];
for (const {nombre, zonas} of unidades) {
  for (const {id, predio, edificios, antes, despues, limites} of zonas) {
    filas.push([nombre, id, predio ? 'sí' : 'no', edificios.join(' | '), antes.metros, despues.metros,
      antes.destinos.length, despues.destinos.length, antes.destinos.join(' | '), despues.destinos.join(' | '), ...limites]);
  }
}
assert.equal(filas.length, 501);
const campo = v => /[",\n]/.test(v) ? '"' + v.replaceAll('"', '""') + '"' : v;
const anclas = [['unidad', 'referencia', 'nombre', 'zona', 'distancia_antes_m', 'distancia_despues_m', 'evidencia']];
for (const u of unidades) {
  for (const f of u.referenciasVisuales) {
    anclas.push([u.nombre, f.id, f.nombre, f.zona ?? '', f.antes ?? '', f.despues ?? '',
      'https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/auditoria/#' + f.id]);
  }
}
assert.equal(anclas.length, 501);
const archivos = {
  'referencias.csv': anclas.map(fila => fila.map(campo).join(',')).join('\n') + '\n',
  'zonas.csv': filas.map(fila => fila.map(campo).join(',')).join('\n') + '\n',
  'datos.json': JSON.stringify({base, unidades}) + '\n'
};
if (process.argv.includes('--escribir')) await mkdir(salida, {recursive:true});
for (const [nombre, contenido] of Object.entries(archivos)) {
  const url = new URL(nombre, salida);
  if (process.argv.includes('--escribir')) await writeFile(url, contenido);
  else assert.ok((await readFile(url, 'utf8')).replaceAll('\r\n', '\n') === contenido,
    nombre + ' desactualizado. Ejecuta node auditar-rutas.mjs --escribir');
}
