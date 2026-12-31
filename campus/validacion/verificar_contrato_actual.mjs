// Comprueba el campus exportado sin editar archivos ni anular guardas históricas.
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

const campus=path.resolve(process.argv[2]||'campus');
const baseline=process.argv[3]?path.resolve(process.argv[3]):null;
const file=n=>fs.readFile(path.join(campus,n));
const read=async n=>(await file(n)).toString('utf8');
const data=JSON.parse(await read('campus_editado.json'));
const geo=JSON.parse(await read('georreferencia.json'));
const net=JSON.parse(await read('rutas.json'));
const {ORIGINAL}=await import(pathToFileURL(path.join(campus,'model-data.js')).href);
const {routeIssues,modelToGeo,pointInside,segmentCuts,ejePasoE,obstacles}=await import(pathToFileURL(path.join(campus,'route-space.js')).href);
const three=pathToFileURL(path.join(campus,'vendor/three.module.js')).href;
const {Box3,Matrix4,Vector3,Group,Mesh,Scene,BufferGeometry,BufferAttribute}=await import(three);
const vida=(await read('vida-vista.js')).replace("from 'three'", "from '"+three+"'");
const {crearVida}=await import('data:text/javascript;base64,'+Buffer.from(vida).toString('base64'));
const {BASE_ROUTES,ROUTE_GEO}=await import(pathToFileURL(path.join(campus,'route-data.js')).href);
const {zonasAzc}=await import(pathToFileURL(path.join(campus,'zonas-azc.js')).href);
const parseGlb=async name=>{
  const raw=await file(name);
  assert.equal(raw.subarray(0,4).toString(),'glTF');
  assert.equal(raw.readUInt32LE(4),2);assert.equal(raw.readUInt32LE(8),raw.length);
  const gltf=JSON.parse(raw.subarray(20,20+raw.readUInt32LE(12)).toString('utf8'));
  const bin=raw.subarray(28+raw.readUInt32LE(12));
  return {gltf,bin,sha256:crypto.createHash('sha256').update(raw).digest('hex'),bytes:raw.length};
};
assert.deepEqual(JSON.parse(await read('campus_base.json')),ORIGINAL,'Base incompatible con model-data.js');
assert.deepEqual(net,BASE_ROUTES,'Portátil/red incorporada obsoletos');assert.deepEqual(geo,ROUTE_GEO);
assert.deepEqual(routeIssues(net,data,geo),[],'Rutas cortan obstáculos canónicos o tienen datos inválidos');
assert.ok(net.nodos.length>=115&&net.aristas.length>=120);
const exteriores = net.destinos.filter(d => !d.edificio);
assert.equal(exteriores.length, 36);
for (const id of ['AJEDREZ_HO', 'AJEDREZ_HP', 'PIEL_DEL_MAR', 'JARDINERA_WPR']) {
  assert.ok(exteriores.some(d => d.id === id && d.referencia), 'Falta referencia de llegada a ' + id);
}
assert.ok(net.perimetro?.length>=3,'Falta el límite para iniciar rutas desde el GPS');
assert.ok(net.destinos.some(d=>d.edificio==='G'&&d.id==='G302-A'));
assert.ok(net.destinos.some(d=>d.edificio==='T'&&d.id==='T_CSE'));
assert.ok(net.destinos.some(d=>d.edificio==='I'&&d.id==='I_HEMEROTECA'));
const entradaW=net.destinos.find(d=>d.id==='W').nodo;
for(const [id,nivel] of [['W_LAPLACE',1],['W_TELETRAFICO',3]]){
  const destino=net.destinos.find(d=>d.id===id);
  assert.ok(destino?.edificio==='W'&&destino.nodo===entradaW&&destino.nivel===nivel,
            'Laboratorio sin piso documentado o llegada a W: '+id);
}
assert.equal(data.buildings.length,26);
assert.equal(data.gates.filter(x=>x.type==='vehicle').length,3);
assert.equal(data.gates.filter(x=>x.type==='pedestrian').length,3);
assert.equal(data.buildings.find(x=>x.id==='T').noStreetExit,true);
assert.deepEqual([geo.ancho,geo.alto],[1560,640]);
for(const [x,z,key] of [[-390,-150,'superiorIzquierda'],[390,-150,'superiorDerecha'],[-390,170,'inferiorIzquierda']]){
  const p=modelToGeo(x,z,geo);assert.ok(Math.abs(p.lat-geo[key][0])<1e-8&&Math.abs(p.lon-geo[key][1])<1e-8);
}
// Las pruebas negativas se ejecutan sobre copias: nunca se modifica rutas.json.
for(const [mutate,pattern] of [
  [n=>n.nodos.push({...n.nodos[0]}),/repetido/],
  [n=>n.aristas.push({...n.aristas[0],a:'no-existe'}),/inexistente/],
  [n=>n.aristas[0].metros+=10,/Metros incoherentes/],
  [n=>n.nodos[0].lat+=.001,/Lat\/lon/],
  [n=>n.destinos[0].nodo='no-existe',/Destino sin nodo/],
  [n=>n.destinos=n.destinos.filter(d=>d.id!=='T'),/Falta destino/],
  [n=>n.perimetro[0].lat+=.001,/perímetro GPS/],
  [n=>n.nodos.find(p=>p.id===n.destinos.find(d=>d.id==='ACCESO_P3').nodo).tipo='cruce',/Acceso peatonal sin tipo/],
  [n=>n.destinos.find(d=>d.id==='G302-A').nodo='n1',/Destino interior/],
]){const copy=structuredClone(net);mutate(copy);assert.ok(routeIssues(copy,data,geo).some(x=>pattern.test(x)));}
// Conectividad real, no sólo cantidad de nodos.
const links=new Map(net.nodos.map(n=>[n.id,[]]));
for(const e of net.aristas){links.get(e.de).push(e.a);links.get(e.a).push(e.de);}
const seen=new Set(),queue=[net.nodos[0].id];
while(queue.length){const id=queue.pop();if(seen.has(id))continue;seen.add(id);queue.push(...links.get(id));}
assert.equal(seen.size,net.nodos.length);
const puertasPeatonales = new Map([
  ['V1', 'ACCESO_PUERTA_2'], ['P1', 'ACCESO_P1'], ['P2', 'ACCESO_P2'], ['P3', 'ACCESO_P3'],
]);
assert.deepEqual(net.destinos.filter(d => d.id.startsWith('ACCESO_')).map(d => d.id).sort(),
  [...puertasPeatonales.values()].sort());
const cruz = (a, b, c) => (b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x);
const mismosLados = (a, b, c, d) => cruz(a, b, c) * cruz(a, b, d) >= -1e-8;
const enModelo = ([x, z]) => ({ x, z });
const app=await read('app.js'),html=await read('Visor_UAM_autonomo.html');
assert.ok(html.includes(app),'Código portátil obsoleto: ejecutar build.mjs');
assert.ok(/xMin:\s*-390,\s*xMax:\s*390,\s*zMin:\s*-150,\s*zMax:\s*170,\s*pxPorMetro:\s*2/.test(app));
const imports=JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
assert.deepEqual(zonasAzc.map(zona=>zona.id),Array.from({length:50},(_,i)=>String(i+1).padStart(2,'0')));
assert.equal(new Set(zonasAzc.map(zona=>zona.focus)).size,50);
const vector=coordinates=>Array.isArray(coordinates)&&coordinates.length===3&&coordinates.every(Number.isFinite);
for(const zona of zonasAzc){
  assert.ok(zona.title&&zona.focus.startsWith('Zona50_'+zona.id+'_'));
  assert.ok(vector(zona.target)&&vector(zona.offset),'Encuadre inválido: '+zona.id);
}
const embedded=Buffer.from(imports['model-data'].split(',')[1],'base64').toString('utf8');
assert.deepEqual(JSON.parse(embedded.match(/export const ORIGINAL = ([\s\S]*);$/)[1]),data,'Portátil pierde datos guardados');
const marked=await parseGlb('UAM_Azcapotzalco.glb'),plain=await parseGlb('UAM_Azcapotzalco_sin_marca.glb');
assert.deepEqual(data.cosei.caracol,[894,462]);
for(const {gltf} of [marked,plain]){
  const caracoles=gltf.nodes.filter(n=>n.name==='Caracol_COSEI');
  assert.equal(caracoles.length,1,'Debe haber un solo Caracol');
  const [caracol]=caracoles;
  assert.equal(caracol.extras.editableId,'caracol_COSEI');
  const plaza=caracol.children.map(i=>gltf.nodes[i]).find(n=>n.name==='Plazuela_bancas_curvas_J');
  assert.ok(plaza,'El Caracol debe contener las bancas de Cafetería J');
  const hijos=plaza.children.map(i=>gltf.nodes[i]);
  assert.equal(hijos.filter(n=>n.name==='Banca_curva_plazuela_J').length,2);
  assert.ok(hijos.some(n=>n.name==='Zona50_29_J_bancas_curvas'));
  assert.ok(!gltf.nodes.some(n=>n.name==='Banca_curva_caracol'),'Quedaron bancas duplicadas en COSEI');
}
// Las superficies de juego no son pasos peatonales hacia Q ni hacia los talleres.
const routeNodes=new Map(net.nodos.map(node=>[node.id,node]));
for(const name of ['Cancha_borde_terracota','Campo_futbol']){
  const surface=marked.gltf.nodes.find(node=>node.name===name);
  assert.ok(surface?.matrix?.length===16,'Falta la superficie exportada '+name);
  const matrix=surface.matrix;
  const footprint=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([u,v])=>({
    x:matrix[12]+u*matrix[0]+v*matrix[8],
    z:matrix[14]+u*matrix[2]+v*matrix[10],
  }));
  for(const {de,a} of net.aristas){
    assert.ok(!segmentCuts(routeNodes.get(de),routeNodes.get(a),footprint),
      `El tramo ${de}–${a} atraviesa la superficie de juego ${name}`);
  }
}
for(const {gltf} of [marked,plain]){
  const zonasExportadas=gltf.nodes.filter(n=>/^Zona50_\d{2}_/.test(n.name||''));
  assert.deepEqual([...new Set(zonasExportadas.map(n=>n.name.slice(7,9)))].sort(),zonasAzc.map(zona=>zona.id));
  const nombresDeZona=new Set(zonasExportadas.map(n=>n.name));
  for(const zona of zonasAzc)assert.ok(nombresDeZona.has(zona.focus),'Falta el detalle principal: '+zona.id);
  for(const grupo of zonasExportadas){
    assert.ok(grupo.children?.length&&grupo.extras?.reference,'Zona sin detalle o fuente: '+grupo.name);
  }
  const buildingRoots=gltf.nodes.filter(x=>/^Edificio_/.test(x.name||''));
  assert.equal(buildingRoots.length,data.buildings.length);
  for(const b of data.buildings){const node=buildingRoots.find(x=>x.name==='Edificio_'+b.id);assert.ok(node);assert.equal(node.extras.floors,b.floors);}
  const ids=gltf.nodes.filter(n=>n.extras?.editableId).map(n=>n.extras.editableId);
  assert.equal(new Set(ids).size,ids.length);
  for(let i=0;i<data.parking.length;i++)assert.ok(ids.includes('parking_'+i));
  assert.ok(!gltf.nodes.some(n=>['Selección_editor','Vista_previa_estacionamiento'].includes(n.name)||/Editor_red|^Nodo_n|^Arista_/.test(n.name||'')));
  assert.ok(!gltf.nodes.some(n=>/^Interior_(I_|J_|L_|G302_)/.test(n.name||'')),'Una vista interior entró en el GLB del campus');
}
// Cada encuentro equivale al extremo de dos paños. Los únicos extremos
// de grado uno son los apoyos que dejan libre el vano de un acceso.
const claveExtremo = punto => punto.map(coordenada => Math.round(coordenada * 1e5)).join('/');
for (const {gltf,bin} of [marked, plain]) {
  const cierre = gltf.nodes.find(nodo => nodo.name === 'Cierres_Maps_poniente');
  assert.ok(cierre?.children?.length, 'Falta el cierre perimetral exportado');
  const vanos = cierre.extras.vanos;
  // V2 abre desde el 16 dic 2026: es la entrada vehicular de la Puerta 5 (corrección de campo del usuario).
  assert.deepEqual(vanos.map(vano => vano.id).sort(), ['P1', 'P2', 'P3', 'V1', 'V2', 'V3']);
  const libres = new Set(vanos.flatMap(vano => vano.extremosXZ.map(claveExtremo)));
  assert.equal(libres.size, 12); // dos extremos por cada uno de los seis vanos
  const incidencias = new Map();
  const paños = cierre.children.map(indice => gltf.nodes[indice]);
  for (const paño of paños) {
    if (paño.name.startsWith('Poste_reja_')) continue;
    assert.equal(paño.extras.extremosXZ.length, 2);
    for (const extremo of paño.extras.extremosXZ) {
      const llave = claveExtremo(extremo);
      incidencias.set(llave, (incidencias.get(llave) || 0) + 1);
    }
  }
  assert.deepEqual(new Set([...incidencias].filter(([, grado]) => grado === 1).map(([extremo]) => extremo)), libres,
    'El perímetro tiene un extremo libre fuera de un vano');
  assert.ok([...incidencias.values()].every(grado => grado === 1 || grado === 2), 'Hay paños solapados en una unión');
  for (const acceso of ['V1', 'P1', 'P2']) {
    assert.equal(paños.filter(paño => paño.name === 'Encuentro_reja_' + acceso).length, 2);
  }
  assert.equal(paños.filter(paño => paño.name === 'Vuelta_exterior_Futbol_7').length, 3);
  const tramosReja = paños.filter(paño => !paño.name.startsWith('Poste_reja_'))
    .map(paño => paño.extras.extremosXZ.map(enModelo));
  for (const { de, a } of net.aristas) {
    const inicio = routeNodes.get(de), fin = routeNodes.get(a);
    assert.ok(tramosReja.every(([c, d]) => mismosLados(inicio, fin, c, d) || mismosLados(c, d, inicio, fin)),
      'La reja atraviesa el eje peatonal ' + de + '–' + a);
  }
  for (const [puerta, destino] of puertasPeatonales) {
    const acceso = net.destinos.find(d => d.id === destino);
    const piso = gltf.nodes.find(nodo => nodo.name === 'Andador_Puerta_' + puerta);
    assert.ok(piso?.mesh >= 0 && gltf.nodes.some(nodo => nodo.name === 'Banqueta_Puerta_' + puerta && nodo.mesh >= 0),
      'Falta el pavimento desde la banqueta de ' + puerta);
    const { nodos, huellaXZ } = piso.extras;
    assert.equal(nodos[0], acceso.nodo);
    const primero = routeNodes.get(nodos[0]);
    assert.equal(primero.tipo, 'acceso');
    const retornos = paños.filter(paño => paño.name === 'Encuentro_reja_' + puerta);
    const umbral = retornos.length ? retornos.map(paño => paño.extras.extremosXZ[0]) :
      vanos.find(vano => vano.id === puerta).extremosXZ;
    const [a, b] = umbral.map(enModelo);
    assert.ok(Math.abs(cruz(a, b, primero)) < .002 &&
      (primero.x - a.x) * (primero.x - b.x) + (primero.z - a.z) * (primero.z - b.z) < 0,
      'El inicio no está sobre el vano de ' + puerta);
    const huella = huellaXZ.map(enModelo);
    for (let i = 1; i < nodos.length; i++) {
      assert.ok(links.get(nodos[i - 1]).includes(nodos[i]), 'Falta enlazar el andador de ' + puerta);
      const inicio = routeNodes.get(nodos[i - 1]), fin = routeNodes.get(nodos[i]);
      for (const t of [0, .25, .5, .75, 1]) {
        assert.ok(pointInside({ x: inicio.x + t * (fin.x - inicio.x), z: inicio.z + t * (fin.z - inicio.z) }, huella),
          'El eje sale del pavimento de ' + puerta);
      }
    }
    assert.ok(links.get(nodos.at(-1)).some(id => !nodos.includes(id)), 'Andador sin salida a la red: ' + puerta);
  }
  assert.ok(gltf.nodes.some(nodo => nodo.name === 'Continuidad_vehicular_Puerta_7' && nodo.mesh >= 0));
  // Verificar las losas exportadas en los dos GLB, independientemente del
  // dibujo de rutas. También debe quedar libre el borde de los edificios.
  const losas = ['Entrada','Frente_M','Entre_T_y_L','Enlace_J_T','Ramal_K'].map(id => {
    const pieza = gltf.nodes.find(n => n.name === 'Paso_P6_'+id);
    assert.ok(pieza?.mesh >= 0, 'Falta el andador '+id);
    const m = pieza.matrix, ancho = Math.min(m[0], m[10]);
    assert.ok(Math.abs(pieza.extras.ancho-ancho)<1e-5 && ancho>1.4);
    const u = data.metersPerPixel;
    return {ancho, x0:895+(m[12]-m[0]/2)/u, x1:895+(m[12]+m[0]/2)/u,
      z0:390+(m[14]-m[10]/2)/u, z1:390+(m[14]+m[10]/2)/u};
  });
  const [entrada, m, tl, jt, k] = losas;
  const coincide = (a,b) => Math.abs(a-b)<1e-4;
  assert.ok(losas.slice(0,4).every(l => coincide(l.ancho,m.ancho)) && k.ancho<m.ancho);
  assert.ok(coincide(entrada.x0,m.x1) && coincide(m.x0,tl.x1) && coincide(tl.x0,jt.x1));
  assert.ok(coincide(m.z0,entrada.z0) && coincide(m.z1,tl.z1) && coincide(tl.z0,jt.z0));
  assert.ok(coincide(k.z1,m.z0) && k.x0>m.x0 && k.x1<m.x1);
  const rect = id => data.buildings.find(b => b.id===id).rects[0];
  assert.ok(coincide(k.z0,rect('K')[3]) && k.x0>rect('L')[2] && k.x1<rect('K')[2]);
  assert.ok(m.z0>rect('L')[3] && m.z1<rect('M')[1] && tl.x1<rect('L')[0]);
  const alaT = data.buildings.find(b=>b.id==='T').rects[1];
  assert.ok(tl.x0>alaT[2] && jt.z1<alaT[1] && coincide(jt.x0,data.paths[5][2]));
  const acceso6 = gltf.nodes.find(n=>n.name==='Andador_Puerta_P3');
  const fin = {x:((entrada.x0+entrada.x1)/2-895)*data.metersPerPixel,z:(entrada.z1-390)*data.metersPerPixel};
  assert.ok(pointInside(fin,acceso6.extras.huellaXZ.map(enModelo)),'El andador debe enlazar con Puerta 6');
  const andadorB = gltf.nodes.find(nodo => nodo.name === 'Andador_techado_Puerta_4_Edificio_B');
  assert.deepEqual(andadorB?.extras.nodos, ['n3', 'n4']);
  const piezasB = andadorB.children.map(indice => gltf.nodes[indice]);
  const primitiva = nodo => gltf.meshes[nodo.mesh].primitives[0];
  const posiciones = nodo => gltf.accessors[primitiva(nodo).attributes.POSITION];
  const lamina = posiciones(piezasB.find(n => n.name === 'B_laminas_terracota_salida_San_Pablo'));
  assert.ok(!gltf.nodes.some(n=>['Remate_terracota_cubierta_B','B_cubierta_ligera_del_andador_Puerta_4'].includes(n.name)));
  assert.equal(piezasB.filter(n=>n.name==='B_poste_lateral_del_andador').length,12);
  assert.equal(piezasB.filter(n=>n.name==='B_riostra_lateral_del_andador').length,12);
  assert.equal(piezasB.filter(n=>n.name==='B_perfil_transversal_de_cubierta').length,6);
  assert.equal(piezasB.filter(n=>n.name==='Luminaria').length,6);
  const inicioB=routeNodes.get('n3'), cruceB=routeNodes.get('n4'), cruce5=routeNodes.get('n136');
  // Desde San Pablo el portón, la lámina, el cruce y el vano de B
  // comparten eje. La conexión a Puerta 5 mantiene su posición.
  const ejeSanPablo=['n1','n2','n3','n4','n134'].map(id=>routeNodes.get(id));
  assert.ok(ejeSanPablo.every((p,i)=>coincide(p.z,inicioB.z)&&(!i||ejeSanPablo[i-1].x<p.x)));
  assert.ok(coincide(cruceB.x,(159-895)*data.metersPerPixel) && coincide(cruceB.x,cruce5.x));
  assert.equal(lamina.count,2334);
  assert.ok(coincide(lamina.min[0],inicioB.x+.30) && coincide(lamina.max[0]-lamina.min[0],32));
  assert.ok(coincide((lamina.min[2]+lamina.max[2])/2,inicioB.z) && coincide(lamina.max[2]-lamina.min[2],8.30));
  assert.ok(lamina.max[0]<cruceB.x-1.35, 'El cruce de Puerta 5 queda después de la lámina');
  const llegadaB = gltf.nodes.find(nodo => nodo.name === 'Andador_enrasado_de_llegada_al_B');
  assert.deepEqual(llegadaB?.extras.nodos, ['n3', 'n4', 'n134']);

  const porNombre = nombre => gltf.nodes.find(n => n.name === nombre);
  assert.deepEqual(porNombre('B_galeria_de_planta_baja')?.extras.nodos,['n134','n25','n5','n6','n27']);
  assert.deepEqual(porNombre('Llegada_exterior_jardin_A')?.extras.nodos,['n25','n26']);
  assert.ok(!porNombre('Paso_entre_panos_Puerta_2')&&!porNombre('Franja_enrasada_A')&&porNombre('Guarnicion_amarilla_A'));
  assert.deepEqual(porNombre('B_ensanche_tras_Puerta_4')?.extras.nodos,['n2','n3']);
  assert.deepEqual(porNombre('B_andador_hacia_Puerta_5')?.extras.nodos,['n4','n136']);
  assert.ok(!links.get('n2').includes('n8'));
  assert.deepEqual([...links.get('n129')].sort(),['n128','n24']);
  assert.deepEqual([...links.get('n25')].sort(),['n134','n26','n5']);
  assert.deepEqual(links.get('n26'),['n25']);
  assert.ok(!porNombre('Andador_lateral_n28_n36')&&!porNombre('Encuentro_n36_con_andador_E'));
  assert.ok(!porNombre('Tabique_rojo_bajo_E'),'No duplicar el pavimento exterior de E');
  for (const camino of [['n1','n2','n3','n4','n134','n25','n5','n6'],['n25','n26'],['n4','n136','n8'],
    ['n28','n35','n36','n135','n72']]){
    for(let i=1;i<camino.length;i++)assert.ok(links.get(camino[i-1]).includes(camino[i]));
  }
  assert.equal(gltf.nodes.filter(n=>n.name==='Cruce_peatonal_frente_A').length,14);
  assert.equal(gltf.nodes.filter(n=>n.name==='Sentido_calzada_Puerta_2').length,2);
  const tabique=porNombre('Tabique_rojo_frente_D_y_costado_C');
  assert.equal(primitiva(tabique).material,primitiva(porNombre('Panos_loseta_artesanal_Plaza_Roja')).material);
  const cd=porNombre('Sendero_jardin_C_D').extras;
  assert.ok(cd.ancho>2 && cd.ejeXZ.length>=3 && gltf.nodes.filter(n=>n.name==='Farol_rojo_sendero_CD').length>=4);
  const s=data.metersPerPixel;
  for (const id of ['n125','n126','n127','n128','n129','n24','n28','n29'])
    assert.ok(Math.abs(routeNodes.get(id).z-(240-390)*s)<.001,'Banqueta recta de Puerta 2 hacia D y E');
  assert.ok(coincide(cd.ejeXZ[0][1],(rect('C')[1]-390)*s) && coincide(cd.ejeXZ.at(-1)[0],(rect('C')[0]-895)*s));
  assert.ok(coincide(posiciones(tabique).min[2],(rect('D')[3]-390)*s));
  const e=porNombre('Andador_Plaza_Roja_bajo_E_al_estacionamiento').extras;
  const [xe,ze]=e.ejeXZ.at(-1);
  assert.ok(coincide(xe,ejePasoE) && coincide(ze,(data.plazas.find(p=>p.name==='Plaza Roja').rect[1]-390)*s));
  assert.ok(coincide(e.ancho,3) && porNombre('Paso_peatonal_E').extras.reservaDeCajon);
  // Comprobar el paso libre real, incluidos aparatos de fachada y pilares.
  // Las cajas de los hijos del volumen de E tienen su origen en el edificio.
  const cajas=new Map(),matricesTroncos=new Map();
  // El GLB contiene los topes y la pintura. Conservar el orden y los turnos
  // de todos los paños para ejecutar la misma ocupación que el visor.
  const aparcamiento=new Group(),geometrias=new Map();
  function recoger(i,padre,grupo=aparcamiento) {
    const n=gltf.nodes[i], matriz=n.matrix?new Matrix4().fromArray(n.matrix).premultiply(padre):padre;
    if(Number.isInteger(n.extras?.turnosDeAutos)){
      const paño=new Group();
      paño.userData=n.extras;
      grupo.add(paño);
      grupo=paño;
    }
    if(n.mesh!=null) {
      if(n.name?.startsWith('Troncos_observados'))matricesTroncos.set(n,matriz);
      const {min,max}=posiciones(n);
      cajas.set(n,new Box3(new Vector3(...min),new Vector3(...max)).applyMatrix4(matriz));
      if(n.name==='Tope_cajon'||n.name==='Cajón'||n.extras?.reservaDeCajon){
        if(!geometrias.has(n.mesh)){
          const g=new BufferGeometry();
          for(const nombre of ['POSITION','NORMAL']){
            const a=gltf.accessors[primitiva(n).attributes[nombre]],v=gltf.bufferViews[a.bufferView];
            assert.ok(a.componentType===5126&&a.type==='VEC3'&&(v.byteStride??12)===12);
            const inicio=bin.byteOffset+(v.byteOffset||0)+(a.byteOffset||0);
            g.setAttribute(nombre.toLowerCase(),new BufferAttribute(new Float32Array(bin.buffer,inicio,3*a.count),3));
          }
          geometrias.set(n.mesh,g);
        }
        const pieza=new Mesh(geometrias.get(n.mesh));
        pieza.name=n.name;
        pieza.userData=n.extras||{};
        pieza.matrixAutoUpdate=false;
        pieza.matrix.copy(matriz);
        grupo.add(pieza);
      }
    }
    for(const j of n.children||[]) recoger(j,matriz,grupo);
  }
  for(const i of gltf.scenes[0].nodes) recoger(i,new Matrix4());
  // En ambos GLB los cuatro paños de H comparten el material de Plaza COSEI.
  {
    const nombrePisos=['Explanada_de_Serpentina_II','Andador_frente_H','Andador_costado_H_hacia_HO','Andador_costado_H_hacia_HP'];
    const pisos=nombrePisos.map(nombre=>cajas.get(porNombre(nombre)));
    for(const nombre of nombrePisos)
      assert.equal(primitiva(porNombre(nombre)).material,primitiva(porNombre('Plataforma_elevada_COSEI')).material);
    const [plaza,frente,poniente,oriente]=pisos;
    const losasI3=cajas.get(porNombre('Andador_losas_H_HP'));
    const aro=cajas.get(porNombre('Serpentina_plazoleta_circular'));
    const centro=aro.getCenter(new Vector3()),radio=(aro.max.x-aro.min.x)/2;
    assert.ok(coincide(plaza.getCenter(new Vector3()).x,centro.x) && plaza.max.y<aro.max.y);
    assert.ok(coincide(plaza.min.z,losasI3.max.z) && coincide(plaza.max.z,frente.min.z));
    assert.ok(coincide(frente.max.z,(rect('H')[1]-390)*s) && coincide(frente.max.z-frente.min.z,2));
    assert.ok(coincide(frente.min.x,poniente.min.x) && coincide(frente.max.x,oriente.max.x));
    for(const [ala,costado] of [['HO',poniente],['HP',oriente]]){
      assert.ok(coincide(costado.min.z,frente.max.z) && coincide(costado.max.x-costado.min.x,2));
      const paso=new Box3(new Vector3(ala==='HO'?routeNodes.get('n40').x-1:costado.min.x+.1,.37,costado.min.z),
        new Vector3(costado.max.x-.1,2.95,costado.max.z));
      const enlace=porNombre('Conexion_integrada_'+ala+'_H');
      for(const i of enlace.children){
        const pieza=gltf.nodes[i];
        assert.ok(!paso.intersectsBox(cajas.get(pieza)),'Paso de '+ala+' obstruido por '+pieza.name);
      }
      for(const nivel of [1,2]){
        const losa=enlace.children.map(i=>gltf.nodes[i]).find(n=>n.name==='Losa_piso_'+nivel);
        const techo=cajas.get(losa);
        assert.ok(techo.min.x<costado.min.x && techo.max.x>costado.max.x && coincide(techo.max.y,nivel*data.storeyHeight));
        assert.ok(techo.min.z>costado.min.z && techo.max.z<costado.max.z);
      }
    }
    // El ramal sale por el costado de la escultura y empalma con el andador I3.
    const superficies=[...pisos,losasI3,...[...cajas].filter(([n])=>n.name==='Superficie').map(([,p])=>p)]
      .map(c=>c.clone().expandByScalar(.0001)); // Coordenadas de la red redondeadas a cuatro decimales.
    for(const recorrido of [['n39','n40','n41','n137','n138'],['n29','n138','n30']]){
      for(let i=1;i<recorrido.length;i++){
        const de=recorrido[i-1],a=recorrido[i];
        assert.ok(links.get(de).includes(a));
        const p=routeNodes.get(de),q=routeNodes.get(a),dx=q.x-p.x,dz=q.z-p.z;
        const largo=Math.hypot(dx,dz),pasos=Math.ceil(largo/.1);
        for(let j=0;j<=pasos;j++)for(const lado of [-.68,0,.68]){
          const x=p.x+dx*j/pasos-lado*dz/largo,z=p.z+dz*j/pasos+lado*dx/largo;
          assert.ok(superficies.some(c=>c.containsPoint({x,y:.30,z})),'Falta piso entre '+de+' y '+a);
          assert.ok(Math.hypot(x-centro.x,z-centro.z)>radio,'Ruta sobre el aro de Serpentina II');
        }
      }
    }
    assert.ok(!links.get('n41').includes('n42'),'Se conserva el atajo por el jardín');
    const isla=new Box3().setFromCenterAndSize(new Vector3((903-895)*s,0,(226-390)*s),new Vector3(1.6,1,1.6));
    const reservas=[...pisos,isla],punto=new Vector3();
    for(const [n,caja] of cajas){
      if(['Árbol_tronco','Palmera_tronco','Zapata_farol_I3','Seto_recortado_I3'].includes(n.name))
        assert.ok(!reservas.some(c=>c.intersectsBox(caja)),n.name+' invade el pavimento de H o la calzada');
      if(!n.name?.startsWith('Troncos_observados'))continue;
      const p=posiciones(n),vista=gltf.bufferViews[p.bufferView];
      for(let j=0;j<p.count;j++){
        const o=(vista.byteOffset||0)+(p.byteOffset||0)+j*(vista.byteStride||12);
        punto.set(bin.readFloatLE(o),bin.readFloatLE(o+4),bin.readFloatLE(o+8)).applyMatrix4(matricesTroncos.get(n));
        punto.y=.3;
        assert.ok(!reservas.some(c=>c.containsPoint(punto)),'Tronco observado en el pavimento de H o la calzada');
      }
    }
  }
  const pisoB=cajas.get(porNombre('B_piso_galeria_PB')), llegada=cajas.get(llegadaB);
  const ramal=cajas.get(porNombre('B_andador_hacia_Puerta_5')), camino5=cajas.get(porNombre('Andador_Puerta_P2'));
  const vestibuloB=cajas.get(porNombre('B_piso_vestibulo_PB')), llegadaA=cajas.get(porNombre('Llegada_exterior_jardin_A'));
  assert.ok(coincide(llegada.max.x,vestibuloB.min.x) && coincide(vestibuloB.min.x,routeNodes.get('n134').x));
  assert.equal(posiciones(llegadaB).count,36,'La llegada es rectangular, sin chaflanes');
  assert.ok(coincide(llegada.getCenter(new Vector3()).z,inicioB.z) && coincide(llegada.max.z-llegada.min.z,18*s));
  assert.ok(lamina.min[2]<llegada.min.z && lamina.max[2]>llegada.max.z);
  assert.ok(coincide(vestibuloB.max.z,llegada.max.z) && coincide(vestibuloB.min.z,pisoB.max.z));
  assert.ok(coincide(llegadaA.max.z,pisoB.min.z) && coincide(llegadaA.getCenter(new Vector3()).x,routeNodes.get('n26').x));
  assert.ok(llegadaA.min.z>(rect('A')[3]-390)*s && llegadaA.min.z<routeNodes.get('n26').z);
  assert.ok([llegada,vestibuloB,llegadaA].every(c=>coincide(c.max.y,pisoB.max.y)));
  assert.ok(coincide(ramal.min.z,llegada.max.z) && coincide(ramal.max.z,camino5.min.z));
  assert.ok(coincide(ramal.min.y+.25,pisoB.max.y) && coincide(ramal.max.y,camino5.max.y));
  assert.ok(coincide(ramal.getCenter(new Vector3()).x,cruce5.x) && coincide(ramal.max.x-ramal.min.x,6*s));
  const postes=piezasB.filter(n=>n.name==='B_poste_lateral_del_andador');
  for (const n of postes) {
    const p=cajas.get(n);
    assert.ok(p.min.x>=lamina.min[0] && p.max.x<=lamina.max[0] && p.min.z>lamina.min[2] && p.max.z<lamina.max[2]);
    assert.ok(coincide(p.min.y,llegada.max.y) && (p.min.z>inicioB.z+3.65 || p.max.z<inicioB.z-3.65));
    assert.ok(p.min.z>llegada.min.z && p.max.z<llegada.max.z);
  }
  // Foto desde C hacia la salida. El lado abierto queda a la derecha (−Z).
  const ejeB=routeNodes.get('n6').z;
  const claroB=new Box3(new Vector3(pisoB.min.x,.34,ejeB-1.30),new Vector3(pisoB.max.x,2.48,ejeB+1.30));
  function revisarPasilloB(n) {
    if(cajas.has(n))assert.ok(!cajas.get(n).intersectsBox(claroB),'Obstáculo en la galería de B: '+n.name);
    for(const i of n.children||[])revisarPasilloB(gltf.nodes[i]);
  }
  revisarPasilloB(porNombre('Edificio_B'));
  const deB=nombre=>gltf.nodes.filter(n=>n.name===nombre).map(n=>cajas.get(n));
  const rotulo=cajas.get(porNombre('B_rotulo_desde_C'));
  assert.ok(rotulo.min.x>routeNodes.get('n6').x && rotulo.max.x<pisoB.max.x && rotulo.min.y>2.48);
  assert.ok(deB('B_luz_galeria_PB').length>=30 && deB('B_luz_galeria_PB').every(p=>
    p.min.y>rotulo.max.y && p.max.z-p.min.z>1 && coincide(p.getCenter(new Vector3()).z,ejeB)));
  assert.ok(deB('B_seto_jardin_PB').length>0 && deB('B_seto_jardin_PB').every(p=>
    p.max.z<pisoB.min.z && !llegadaA.intersectsBox(p)));
  for(const ladoMuro of ['B_puerta_roja_PB','B_carteles_vitrina_PB']){
    const piezas=deB(ladoMuro);
    assert.ok(piezas.length>=2 && piezas.every(p=>p.min.z>ejeB+1.30));
  }
  const antiguos=[[110,459],[85,535],[172,259],[172,410],[172,445]].map(([x,z])=>new Vector3((x-895)*s,.28,(z-390)*s));
  for(const [n,caja] of cajas) if(n.name==='Superficie')
    assert.ok(!antiguos.some(p=>caja.containsPoint(p)),'Queda pavimento genérico en el trazado anterior de A o B');
  const paso=cajas.get(porNombre('Paso_peatonal_E'));
  assert.ok(coincide(paso.max.z,e.ejeXZ[0][1]) && coincide(paso.min.x+1.5,e.ejeXZ[0][0]));
  const suelosE=['Llegada_andador_E','Franja_amarilla_andador_E','Franja_clara_andador_E','Adoquin_andador_E'].map(porNombre);
  const [llegadaE,amarilla,clara,adoquin]=suelosE.map(n=>cajas.get(n));
  assert.ok(coincide(llegadaE.min.z,paso.max.z) && coincide(llegadaE.max.z,amarilla.min.z));
  assert.ok(coincide(clara.max.z,adoquin.min.z) && coincide(adoquin.max.z,(rect('E')[1]-390)*s));
  assert.ok(suelosE.every(n=>coincide(cajas.get(n).min.y,.362)&&coincide(cajas.get(n).max.y,.362)));
  assert.ok(suelosE.slice(1,3).every(n=>posiciones(n).count===36));
  assert.ok(gltf.materials[primitiva(suelosE[3]).material].pbrMetallicRoughness.baseColorTexture);
  assert.ok(cajas.get(porNombre('Base_bote_andador_E')).max.x<llegadaE.min.x);
  const setos=gltf.nodes.filter(n=>n.name==='Seto_andador_E');
  assert.ok(setos.length>=6 && gltf.nodes.filter(n=>n.name==='Farol_rojo_andador_E').length>=4);
  const centroE=z=>{
    const i=e.ejeXZ.findIndex((p,j)=>j>0&&p[1]>=z);
    const [x0,z0]=e.ejeXZ[i-1], [x1,z1]=e.ejeXZ[i];
    return x0+(x1-x0)*(z-z0)/(z1-z0);
  };
  for(const n of setos) {
    // Los setos siguen los quiebres del andador. Sus cajas por sí solas
    // aparentan invadirlo, así que se comprueban los vértices de cada paño.
    const p=posiciones(n), vista=gltf.bufferViews[p.bufferView], caja=cajas.get(n);
    assert.equal(p.componentType,5126);
    for(let j=0;j<p.count;j++){
      const o=(vista.byteOffset||0)+(p.byteOffset||0)+j*(vista.byteStride||12);
      assert.ok(Math.abs(bin.readFloatLE(o)-centroE(bin.readFloatLE(o+8)))>e.ancho/2,'Seto dentro del andador de E');
    }
    for(const id of ['n35','n36']){
      const z=routeNodes.get(id).z;
      assert.ok(caja.min.z>z+1.5||caja.max.z<z-1.5,'Seto que corta el cruce '+id);
    }
  }
  for(const [n,caja] of cajas) if(n.name==='Zapata_farol_andador_E'){
    const centro=centroE(caja.getCenter(new Vector3()).z);
    assert.ok(caja.max.x<centro-e.ancho/2||caja.min.x>centro+e.ancho/2);
    assert.ok(setos.every(seto=>!cajas.get(seto).intersectsBox(caja)));
  }
  const accesoD=cajas.get(porNombre('D_piso_del_vestibulo'));
  assert.ok(coincide(accesoD.max.z,posiciones(tabique).min[2]) && coincide(accesoD.max.y,posiciones(tabique).max[1]));
  assert.ok(coincide(accesoD.getCenter(new Vector3()).x,cd.ejeXZ[0][0]));
  assert.ok(porNombre('D_escalon') && porNombre('D_pasamanos') && porNombre('D_batiente_rojo'));
  const libre=new Box3(new Vector3(xe-1.49,.38,(rect('E')[1]-390)*s-.25),
    new Vector3(xe+1.49,2.65,(rect('E')[3]-390)*s+.25));
  function comprobarVano(n) {
    if (cajas.has(n)) assert.ok(!libre.intersectsBox(cajas.get(n)),'Paso de E bloqueado por '+n.name);
    for(const i of n.children||[]) comprobarVano(gltf.nodes[i]);
  }
  comprobarVano(porNombre('Edificio_E'));
  const terrazo=cajas.get(porNombre('E_terrazo_pasaje')),salidaE=cajas.get(porNombre('E_salida_a_la_plaza'));
  assert.ok(coincide(adoquin.max.z,terrazo.min.z) && coincide(terrazo.max.z,salidaE.min.z));
  assert.ok(coincide(terrazo.max.y,adoquin.max.y) && coincide(terrazo.max.y,salidaE.max.y) && coincide(salidaE.max.z,ze));
  assert.equal(gltf.nodes.filter(n=>n.name==='E_panel_empotrado').length,15);
  assert.ok(cajas.get(porNombre('E_vitrina')).min.x>libre.max.x && cajas.get(porNombre('E_costado_escalera')).max.x<libre.min.x);
  assert.ok(cajas.get(porNombre('E_indicador_Plaza_Roja')).min.y>libre.max.y);
  for(const dx of [-1.49,0,1.49]) {
    assert.ok(obstacles(data).filter(o=>o.id==='E').every(o=>!segmentCuts({x:xe+dx,z:libre.min.z},
      {x:xe+dx,z:libre.max.z},o.poly)),'El paso de E también debe quedar libre en el cálculo de obstáculos');
  }
  for(const [id,x,z] of [['Isleta_D',391.45,175.1],['Egresados',594.55,228.60]]) {
    const centro=cajas.get(porNombre('Techo_caseta_'+id)).getCenter(new Vector3());
    assert.ok(Math.hypot(centro.x-(x-895)*s,centro.z-(z-390)*s)<.10,'Ubicación de caseta '+id);
  }
  // La quinta batería de H comparte paño y cotas de Z con las cortas
  // de K. Separarlas por X a la mitad del primer pasillo entre ambas.
  const piezasHP=[];
  function recogerHP(n){
    if(n.mesh!=null)piezasHP.push(n);
    for(const i of n.children||[])recogerHP(gltf.nodes[i]);
  }
  recogerHP(porNombre('Trazado_en_metros_parking_2'));
  const enK=n=>cajas.get(n)?.getCenter(new Vector3()).x>(945.5-895)*s;
  {
    const centro=n=>cajas.get(n).getCenter(new Vector3());
    const X=x=>(x-895)*s,Z=z=>(z-390)*s;
    const topes=piezasHP.filter(n=>n.name==='Tope_cajon'&&enK(n));
    const topesK=topes.filter(n=>centro(n).z<Z(355));
    const cordon=topes.filter(n=>centro(n).z>=Z(355)).sort((a,b)=>centro(a).x-centro(b).x);
    assert.ok(cordon.length===13&&cordon.every((n,i)=>{
      const p=cajas.get(n);
      return n.extras?.ladoAuto===1&&coincide(centro(n).z,Z(365)-2.075)&&p.max.x-p.min.x<.3&&p.max.z-p.min.z>1&&
        (!i||centro(n).x-centro(cordon[i-1]).x>5);
    }),'El cordón de K debe quedar al sur, paralelo a la fachada y separado de las diagonales');
    assert.ok(topesK.every(({matrix:m})=>coincide(Math.atan2(Math.abs(m[10]),Math.abs(m[8])),22*Math.PI/180)));
    // Contar por cara del camellón. Una suma global ocultaría un lado
    // incompleto o un tope duplicado en la isleta de al lado.
    const islas=piezasHP.filter(n=>n.name==='Camellon_estacionamiento'&&enK(n)).sort((a,b)=>centro(a).x-centro(b).x);
    const cortas=topesK.filter(n=>centro(n).z<Z(240));
    const finales=[224,228,232,236,236,237.85];
    assert.equal(islas.length,finales.length);
    assert.equal(cortas.length,42);
    for(const [i,isla] of islas.entries()){
      const x=centro(isla).x,remate=i===islas.length-1;
      assert.ok(coincide(x,X(966+39*i))&&coincide(cajas.get(isla).max.z,Z(finales[i])));
      for(const lado of [-1,1]){
        const cara=cortas.filter(n=>{
          const dx=(centro(n).x-x)*lado;
          return dx>0&&dx<2;
        }).sort((a,b)=>centro(a).z-centro(b).z);
        assert.equal(cara.length,remate?(lado<0?2:0):4,'Cajones de K en isleta '+(i+1)+', lado '+lado);
        // El módulo de la pareja final se mide perpendicular a las rayas.
        const paso=(remate?2.30:2.45)/Math.cos(22*Math.PI/180);
        assert.ok(cara.every((n,j)=>lado*n.matrix[8]>0&&(!j||coincide(centro(n).z-centro(cara[j-1]).z,paso))));
      }
    }
    const filas=new Map();
    for(const n of topesK.filter(n=>centro(n).z>=Z(240))){
      const x=+centro(n).x.toFixed(3);
      if(!filas.has(x))filas.set(x,[]);
      filas.get(x).push(n);
    }
    assert.equal(filas.size,10,'Dos filas laterales y ocho a los lados de los cuatro jardines de K');
    const hileras=[...filas.values()].sort((a,b)=>centro(a[0]).x-centro(b[0]).x);
    assert.deepEqual(hileras.map(fila=>fila.length),[15,15,14,14,14,14,13,13,12,11],'Cambió el reparto de plazas de K');
    for(const [i,fila] of hileras.entries()){
      fila.sort((a,b)=>centro(a).z-centro(b).z);
      const lado=i%2?-1:1;
      assert.ok(fila.length>1&&fila.every(n=>lado*n.matrix[8]>0),'Hilera sin frente al pasillo de K');
      if(i===0||i===9){
        const borde=i===0?963.1:1172.7;
        assert.ok(Math.abs(centro(fila[0]).x-X(borde)-lado*.73*Math.cos(22*Math.PI/180))<.01);
        assert.ok(centro(fila[0]).z<Z(i===0?258:282)&&centro(fila.at(-1)).z>Z(334)&&
          fila.every((n,j)=>!j||centro(n).z-centro(fila[j-1]).z<3),
          'Fila lateral interrumpida en '+(i===0?'HP':'W'));
      }
    }
    const jardines=gltf.nodes.filter(n=>/^Cesped_camellon_H_HP_\d+$/.test(n.name))
      .sort((a,b)=>centro(a).x-centro(b).x);
    const troncos=gltf.nodes.filter(n=>n.name==='Árbol_tronco');
    assert.equal(jardines.length,4);
    for(const [i,jardin] of jardines.entries()){
      const p=cajas.get(jardin);
      assert.ok(Math.abs(centro(jardin).x-X(1002.8+43.4*i))<.5);
      assert.ok(centro(hileras[2*i+1][0]).x<p.min.x&&centro(hileras[2*i+2][0]).x>p.max.x);
      assert.equal(troncos.filter(n=>{
        const t=centro(n);
        return p.min.x<t.x&&t.x<p.max.x&&p.min.z<t.z&&t.z<p.max.z;
      }).length,5,'Faltan árboles en el jardín de K '+(i+1));
    }
    const idsArboles=new Set(gltf.nodes.map(n=>n.extras?.editableId));
    assert.equal(gltf.nodes.filter(n=>n.name==='Árbol_isleta_HP'&&!n.extras?.editableId).length,5);
    for(const id of ['1012_268','1011_287','1013_307','1013_325','1013_342','1078_253','1079_273','1081_290',
      '1078_313','1077_328','1142_262','1143_281','1142_303','1144_323','1143_337']){
      assert.ok(idsArboles.has('tree_'+id),'Se perdió la referencia editable del árbol '+id);
    }
    // HP conserva el pavimento de paths. Sólo W necesita un andador nuevo.
    const aceraHP=gltf.nodes.filter(n=>n.name==='Superficie'&&coincide(centro(n).x,X(960))&&
      coincide(cajas.get(n).min.z,Z(242.75))&&coincide(cajas.get(n).max.z,Z(372.1)));
    assert.equal(aceraHP.length,1);
    assert.ok(!porNombre('Andador_lateral_HP'));
    const andadorW=porNombre('Andador_lateral_W');
    const pasosW=piezasHP.filter(n=>n.name==='Encuentro_portico_W').sort((a,b)=>centro(a).z-centro(b).z);
    assert.equal(pasosW.length,2);
    for(const [i,n] of pasosW.entries()){
      const p=cajas.get(n),destino=cajas.get(porNombre(i?'W_rampa_acceso_portico':'W_piso_portico_acceso'));
      assert.ok(p.min.x<=cajas.get(andadorW).max.x+.001&&p.max.x>=destino.min.x-.001&&
        p.max.z-p.min.z>=2.39&&coincide(centro(n).z,Z(i?309.68:276.24)),'Falta conexión de W con su andador');
    }
    for(const n of [aceraHP[0],andadorW]){
      const p=cajas.get(n);
      assert.ok(p.max.z-p.min.z>40&&p.max.x-p.min.x>1.3);
      for(const plaza of piezasHP.filter(pieza=>['Cajón','Tope_cajon'].includes(pieza.name))){
        const q=cajas.get(plaza);
        assert.ok(p.min.x>=q.max.x||p.max.x<=q.min.x||p.min.z>=q.max.z||p.max.z<=q.min.z,
          'Cajones sobre la acera de '+(n===aceraHP[0]?'HP':'W'));
      }
    }
  }
  const enFrenteH=p=>p.x>(740-895)*s&&p.x<(945.5-895)*s&&p.z<(240-390)*s;
  const piezasH=porNombre('Trazado_en_metros_parking_6').children.map(i=>gltf.nodes[i])
    .concat(piezasHP.filter(n=>enFrenteH(cajas.get(n).getCenter(new Vector3()))));
  const topesH=piezasH.filter(n=>n.name==='Tope_cajon');
  assert.equal(porNombre('Estacionamiento_editable_parking_6').extras.turnosDeAutos,18);
  assert.equal(porNombre('Estacionamiento_editable_parking_2').extras.turnosDeAutos,94);
  assert.equal(topesH.length,40);
  assert.equal(piezasH.filter(n=>n.name==='Cajón').length,50);
  assert.equal(piezasH.filter(n=>n.name==='Aleta_amarilla_isleta_H').length,10);
  assert.ok(topesH.every(({matrix:m})=>coincide(Math.atan2(Math.abs(m[10]),Math.abs(m[8])),22*Math.PI/180)),
    'Los topes de H deben mantener la diagonal de D');
  const visor=crearVida({scene:new Scene()});
  visor.estacionar(aparcamiento);
  const carrocerias=visor.autos.getObjectByName('Autos_carroceria'),cochesH=new Set();
  for(let i=0;i<carrocerias.count;i++){
    const matriz=new Matrix4();
    carrocerias.getMatrixAt(i,matriz);
    const centro=new Vector3().setFromMatrixPosition(matriz);
    if(enFrenteH(centro))cochesH.add({centro,eje:new Vector3().setFromMatrixColumn(matriz,2).normalize()});
  }
  assert.equal(cochesH.size,40,'El visor debe llenar los cuarenta cajones de H y HP');
  const isletasH=piezasH.filter(n=>n.name==='Camellon_estacionamiento').map(n=>cajas.get(n));
  assert.equal(isletasH.length,5);
  const centroH=n=>cajas.get(n).getCenter(new Vector3());
  const pasoH=2.30/Math.cos(22*Math.PI/180);
  for(const [i,p] of isletasH.entries()){
    const x=p.getCenter(new Vector3()).x;
    assert.ok(coincide(p.max.x-p.min.x,2.12) && coincide(p.max.z,((i?214.8:211.82)-390)*s));
    assert.ok(coincide(x,([764,804.6,845.2,884.4,925][i]-895)*s));
    for(const lado of [-1,1]){
      const cara=topesH.filter(n=>{
        const dx=centroH(n).x-x;
        return Math.abs(dx)<2&&Math.sign(dx)===lado;
      }).sort((a,b)=>centroH(a).z-centroH(b).z);
      assert.equal(cara.length,4,'Faltan cajones en la isleta '+(i+1)+' de H y HP');
      assert.ok(cara.every((n,j)=>!j||coincide(centroH(n).z-centroH(cara[j-1]).z,pasoH)),
        'La separación perpendicular entre cajones de H y HP debe medir 2,30 m');
      for(const n of cara){
        const tope=centroH(n);
        const eje=new Vector3(n.matrix[8],0,n.matrix[10]).normalize();
        assert.ok(lado*eje.x>0&&n.extras?.ocupacionRelativa*.68>=1);
        // El visor separa el centro de cada coche de su tope 2,25 ± 0,25 m.
        const coche=[...cochesH].find(c=>{
          const d=c.centro.clone().sub(tope),avance=d.dot(eje);
          return avance>=1.999&&avance<=2.501&&Math.abs(d.x*eje.z-d.z*eje.x)<.001&&c.eje.dot(eje)>.99999;
        });
        assert.ok(cochesH.delete(coche),'Falta un coche alineado con su tope en la isleta '+(i+1)+' de H y HP');
      }
    }
  }
  assert.equal(cochesH.size,0);
}
assert.equal(plain.gltf.nodes.some(x=>x.name==='Marca_copyright_modelo'||x.name?.startsWith('Copyright_integrado_')),false);
if(data.showCopyright!==false){
  assert.equal(marked.gltf.nodes.length-plain.gltf.nodes.length,34);
  assert.equal(marked.gltf.nodes.filter(x=>x.name?.startsWith('Copyright_integrado_')).length,33);
}
for(const name of ['plano_2d.png','plano_2d_sin_marca.png']){
  const png=await file(name);assert.equal(png.subarray(1,4).toString(),'PNG');
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1560,640]);
  assert.equal(png[25],6,'Conservar PNG RGBA/transparencia');
}
if(baseline){
  const old=JSON.parse(await fs.readFile(path.join(baseline,'campus_editado.json'),'utf8'));
  assert.deepEqual(geo,JSON.parse(await fs.readFile(path.join(baseline,'georreferencia.json'),'utf8')));
  const oldNet=JSON.parse(await fs.readFile(path.join(baseline,'rutas.json'),'utf8'));
  for(const key of ['nodos','destinos']){
    const ids=new Set(net[key].map(item=>item.id));
    for(const item of oldNet[key])assert.ok(ids.has(item.id),'Falta el ID previo '+item.id);
  }
  assert.equal(data.metersPerPixel,old.metersPerPixel);assert.equal(data.storeyHeight,old.storeyHeight);
  assert.deepEqual(data.site,old.site);assert.deepEqual(data.parking,old.parking);assert.deepEqual(data.gates,old.gates);
  assert.deepEqual(data.buildings.map(b=>({id:b.id,rects:b.rects,offsetX:b.offsetX,offsetZ:b.offsetZ})),
                   old.buildings.map(b=>({id:b.id,rects:b.rects,offsetX:b.offsetX,offsetZ:b.offsetZ})));
}
console.log(JSON.stringify({pass:true,read_only:true,zones:zonasAzc.length,buildings:26,parking:data.parking.length,
  routeNodes:net.nodos.length,routeEdges:net.aristas.length,routeDestinations:net.destinos.length,routeComponent:1,png:[1560,640],
  marked:{sha256:marked.sha256,bytes:marked.bytes,nodes:marked.gltf.nodes.length},
  plain:{sha256:plain.sha256,bytes:plain.bytes,nodes:plain.gltf.nodes.length},
  savedEditsPreserved:Object.keys(data.elementEdits||{}).length,baselineCompared:!!baseline}));
