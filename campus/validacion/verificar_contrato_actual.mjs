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
const {Box3,Matrix4,Vector3}=await import(pathToFileURL(path.join(campus,'vendor/three.module.js')).href);
const {BASE_ROUTES,ROUTE_GEO}=await import(pathToFileURL(path.join(campus,'route-data.js')).href);
const {zonasAzc}=await import(pathToFileURL(path.join(campus,'zonas-azc.js')).href);
const parseGlb=async name=>{
  const raw=await file(name);
  assert.equal(raw.subarray(0,4).toString(),'glTF');
  assert.equal(raw.readUInt32LE(4),2);assert.equal(raw.readUInt32LE(8),raw.length);
  const gltf=JSON.parse(raw.subarray(20,20+raw.readUInt32LE(12)).toString('utf8'));
  return {gltf,sha256:crypto.createHash('sha256').update(raw).digest('hex'),bytes:raw.length};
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
for (const {gltf} of [marked, plain]) {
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
  assert.equal(piezasB.filter(n=>n.name==='B_poste_lateral_del_andador').length,10);
  assert.equal(piezasB.filter(n=>n.name==='B_perfil_transversal_de_cubierta').length,5);
  assert.ok(lamina.count>6);
  assert.ok(Math.abs(lamina.min[0] - routeNodes.get('n3').x - .30) < .001);
  assert.ok(Math.abs(lamina.max[0]+332.2)<.05,'La lámina termina en el tramo de salida a San Pablo');
  assert.ok(lamina.max[2] < routeNodes.get('n27').z - 3, 'La cubierta deja libre la llegada a la fachada de B');
  const llegadaB = gltf.nodes.find(nodo => nodo.name === 'Andador_enrasado_de_llegada_al_B');
  assert.deepEqual(llegadaB?.extras.nodos, ['n3', 'n4', 'n134']);

  const porNombre = nombre => gltf.nodes.find(n => n.name === nombre);
  assert.deepEqual(porNombre('B_galeria_de_planta_baja')?.extras.nodos,['n134','n5','n6','n27']);
  assert.ok(!porNombre('Andador_lateral_n28_n36')&&!porNombre('Encuentro_n36_con_andador_E'));
  assert.equal(primitiva(porNombre('Tabique_rojo_bajo_E')).material,primitiva(porNombre('Panos_loseta_artesanal_Plaza_Roja')).material);
  for (const camino of [['n4','n134','n5','n6'],['n28','n35','n36','n135','n72']]){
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
  const cajas=new Map();
  function recoger(i,padre) {
    const n=gltf.nodes[i], matriz=n.matrix?new Matrix4().fromArray(n.matrix).premultiply(padre):padre;
    if(n.mesh!=null) {
      const {min,max}=posiciones(n);
      cajas.set(n,new Box3(new Vector3(...min),new Vector3(...max)).applyMatrix4(matriz));
    }
    for(const j of n.children||[]) recoger(j,matriz);
  }
  for(const i of gltf.scenes[0].nodes) recoger(i,new Matrix4());
  const paso=cajas.get(porNombre('Paso_peatonal_E'));
  assert.ok(coincide(paso.max.z,e.ejeXZ[0][1]) && coincide(paso.min.x+1.5,e.ejeXZ[0][0]));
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
  for(const dx of [-1.49,0,1.49]) {
    assert.ok(obstacles(data).filter(o=>o.id==='E').every(o=>!segmentCuts({x:xe+dx,z:libre.min.z},
      {x:xe+dx,z:libre.max.z},o.poly)),'El paso de E también debe quedar libre en el cálculo de obstáculos');
  }
  for(const [id,x,z] of [['Isleta_D',391.45,175.1],['Egresados',594.55,209.76]]) {
    const centro=cajas.get(porNombre('Techo_caseta_'+id)).getCenter(new Vector3());
    assert.ok(Math.hypot(centro.x-(x-895)*s,centro.z-(z-390)*s)<.10,'Ubicación de caseta '+id);
  }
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
