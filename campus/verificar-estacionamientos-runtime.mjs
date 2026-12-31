// Ejecuta las funciones reales de parking sin WebGL; audita la geometría emitida,
// no los centros. Los cuerpos mínimos de edificio/escultura son fixtures de planta.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as THREE from './vendor/three.module.js';
import * as clearance from './site-clearance.js';
import {andadorHHP,parcelasVerdesHHP,trazadosHHP,bateriasFrenteW} from './paisaje-h-hp.js';
import {andadorAcademico,jardinesAcademicos} from './paisaje-academico.js';
import {camionesA,motosA} from './vehiculos-estacionados-azc.js';

const source=fs.readFileSync(new URL('./app.js',import.meta.url),'utf8');
const original=JSON.parse(fs.readFileSync(new URL('./campus_editado.json',import.meta.url),'utf8'));
const net=JSON.parse(fs.readFileSync(new URL('./rutas.json',import.meta.url),'utf8'));
const accessSource=fs.readFileSync(new URL('./detalles-maps-accesos.js',import.meta.url),'utf8')
 .replace(/from '(route-data|site-clearance)'/g,(_,name)=>'from '+JSON.stringify(new URL('./'+name+'.js',import.meta.url).href));
const {crearDetallesMapsAccesos}=await import('data:text/javascript;base64,'+Buffer.from(accessSource).toString('base64'));
const vidaSource=fs.readFileSync(new URL('./vida-vista.js',import.meta.url),'utf8')
 .replace("from 'three'","from '"+new URL('./vendor/three.module.js',import.meta.url).href+"'");
const {crearVida}=await import('data:text/javascript;base64,'+Buffer.from(vidaSource).toString('base64'));
const register=source.slice(source.indexOf('function registerEditable('),source.indexOf('// Las reservas son visuales'));
const parking=source.slice(source.indexOf('let parkingObstaclesCache=null;'),source.indexOf('function editSnapshot()'));
const factory=new Function('THREE','rectanglePolygon','segmentPolygon','convexHull','polygonArea','polygonsOverlap','subtractObstacles','intersectConvex','data','world','editables','buildingGroups','routeEditor','BASE_ROUTES','S','X','Z','box','material','cylinder','parcelasVerdesHHP','trazadosHHP','andadorHHP','jardinesAcademicos','andadorAcademico','camionesA','motosA','bateriasFrenteW',register+parking+'\nreturn {parkingArea,vialidadEstacionamientos,parkingObstacles,registerEditable,frenteW};');

function projectedHull(mesh){const p=mesh.geometry.getAttribute('position'),points=[];for(let i=0;i<p.count;i++){const v=new THREE.Vector3(p.getX(i),p.getY(i),p.getZ(i)).applyMatrix4(mesh.matrixWorld);points.push({x:v.x,z:v.z});}return clearance.convexHull(points);}
function intersectionArea(a,b){return clearance.polygonArea(clearance.intersectConvex(a,b));}
function combinedArea(polygons){return polygons.reduce((sum,polygon)=>sum+clearance.polygonArea(polygon),0);}

function assertCoverage(actual,reference,label){
 const referenceArea=combinedArea(reference);
 assert(referenceArea>0&&actual.length>0,`${label} debe tener una reserva con área.`);
 assert(Math.abs(combinedArea(actual)-referenceArea)<1e-6,`${label} perdió o extendió área al formar la reserva.`);
 for(const [index,polygon] of actual.entries()){
  const area=clearance.polygonArea(polygon);
  const covered=reference.reduce((sum,part)=>sum+intersectionArea(polygon,part),0);
  assert(area>0&&Math.abs(area-covered)<1e-6,`${label} contiene un fragmento fuera del perímetro.`);
  assert(actual.slice(0,index).every(part=>intersectionArea(part,polygon)<1e-6),`${label} contiene fragmentos que se superponen.`);
 }
}
const checked=/^(Cajón|Tope_cajon|Poste_luz_estacionamiento|Luminaria_estacionamiento|Camellon_estacionamiento|Area_verde_camellon|Guarnicion_estacionamiento|Carril_circulacion_interna|Carril_vial_conexion|Carril_estacionamientos_conectados|Linea_carril_vial)$/;
const pavementNames=/^(Asfalto|Carril_vial_conexion(?:_V1)?|Carril_estacionamientos_conectados|Vado_vehicular_V2)$/;
const paintedNames=/^(Cajón|Linea_cabecera_bateria|Tope_cajon|Linea_carril_vial|Cajon_moto|Bahia_autobuses_UAM|Bahia_camion_foraneo|Franja_paso_HP_K|Linea_amarilla_W)$/;
const parkingGroup=/^(Estacionamiento_editable_|Vialidad_y_accesos_estacionamiento$)/;
const results=[];
for(const transformed of [false,true]){
 const data=structuredClone(original),world=new THREE.Group(),buildingGroups=new Map(),editables=new Map();
 if(transformed){
  data.elementEdits.parking_0={offsetX:6,offsetZ:-3,rotation:.21,width:78,depth:126};
  data.elementEdits.parking_2={offsetX:-9,offsetZ:7,rotation:-.23,width:105,depth:68};
  data.elementEdits.sculpture_casa_abierta={offsetX:14,offsetZ:11,rotation:.8};
  data.casaAbierta.scale=1.5;
  data.buildings.find(b=>b.id==='A').offsetX=4;
 }
 const S=()=>data.metersPerPixel,X=x=>(x-895)*S(),Z=z=>(z-390)*S(),cube=new THREE.BoxGeometry(1,1,1),material=()=>new THREE.MeshBasicMaterial();
 const accesos=crearDetallesMapsAccesos(THREE,data,net);
 world.add(accesos);
 function box(parent,name,x,y,z,w,h,d,color){const mesh=new THREE.Mesh(cube,material(color));mesh.name=name;mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);return mesh;}
 for(const b of data.buildings){
  const g=new THREE.Group();g.position.set(b.offsetX||0,0,b.offsetZ||0);world.add(g);buildingGroups.set(b.id,g);
  for(const r of b.rects){const factor=b.diamond?Math.SQRT1_2:1;const mesh=box(g,'fixture',X((r[0]+r[2])/2),3,Z((r[1]+r[3])/2),(r[2]-r[0])*S()*factor,6,(r[3]-r[1])*S()*factor);if(b.diamond)mesh.rotation.y=b.facadeYaw??Math.PI/4;}
 }
 const api=factory(THREE,...['rectanglePolygon','segmentPolygon','convexHull','polygonArea','polygonsOverlap','subtractObstacles','intersectConvex'].map(k=>clearance[k]),data,world,editables,buildingGroups,null,net,S,X,Z,box,material,new THREE.CylinderGeometry(1,1,1,7),parcelasVerdesHHP,trazadosHHP,andadorHHP,jardinesAcademicos,andadorAcademico,camionesA,motosA,bateriasFrenteW);
 for(const [key,id,radius] of [['serpentina','sculpture_serpentina_H',4],['universitas','sculpture_universitas',5.6],['casaAbierta','sculpture_casa_abierta',6.8],['habitacionesLuz','sculpture_habitaciones_luz',6.5]]){
  const spec=data[key];if(!spec)continue;const g=new THREE.Group();g.position.set(X(spec.position[0]),0,Z(spec.position[1]));g.scale.setScalar(spec.scale||1);world.add(g);api.registerEditable(id,id,'sculpture',g);box(g,'fixture sculpture',0,1,0,radius*2,2,radius*2);
 }
 for(const [i,r] of data.parking.entries())api.parkingArea(r,'parking_'+i,'fixture parking');
 api.parkingArea(api.frenteW,'parking_7','Estacionamiento de W');
 api.vialidadEstacionamientos();world.updateMatrixWorld(true);
 const masks=api.parkingObstacles(),failures=[];
 const gardenContours=[...parcelasVerdesHHP,...jardinesAcademicos].map(contour=>contour.map(([x,z])=>({x:X(x),z:Z(z)})));
 const gardenTriangles=gardenContours.flatMap(contour=>{
  const triangles=THREE.ShapeUtils.triangulateShape(contour.map(({x,z})=>new THREE.Vector2(x,z)),[])
   .map(indices=>indices.map(index=>contour[index]));
  assert(Math.abs(combinedArea(triangles)-clearance.polygonArea(contour))<1e-6,'La triangulación debe conservar el área completa de cada parcela.');
  return triangles;
 });
 const walks=[andadorHHP,andadorAcademico].map(([x0,z0,x1,z1])=>clearance.rectanglePolygon(X((x0+x1)/2),Z((z0+z1)/2),(x1-x0)*S(),(z1-z0)*S()));
 const reservasAccesos=accesos.userData.reservasAparcamiento;
 assert(!accesos.getObjectByName('Paso_entre_panos_Puerta_2')&&!accesos.getObjectByName('Franja_verde_entre_panos_Puerta_2'));
 assert.equal(masks.panosPuerta2.length,2,'Conservar los paños de cajones de Puerta 2.');
 assert(masks.gardens.every(triangle=>triangle.length===3),'Los fragmentos de la reserva verde deben ser triángulos.');
 assertCoverage(masks.gardens,gardenTriangles,'La reserva verde');
 // Franjas del croquis junto a la acera y HP. El antiguo islote del
 // encuentro de los dos paños, en cambio, debe ser todo transitable.
 const zonaH=(x,z,u,v)=>clearance.rectanglePolygon(X((x+u)/2),Z((z+v)/2),(u-x)*S(),(v-z)*S());
 for(const franja of [zonaH(740,233,960,237.25),zonaH(827,242.75,869,246),zonaH(944,242.75,957.5,322)]){
  assert(!clearance.subtractObstacles(franja,masks.gardens,.0001).length,'Falta césped en el borde de H o HP.');
 }
 if(!transformed){
  const union=zonaH(740,177,965,186);
  assert(!clearance.subtractObstacles(union,masks.paved,.001).length,'Falta firme entre el colector y las isletas de H y HP.');
  const giro=zonaH(889,215,916,233);
  assert(!clearance.subtractObstacles(giro,masks.paved,.001).length,'El giro de H a HP debe ser de asfalto continuo.');
  for(const id of ['parking_6','parking_2'])editables.get(id).node.traverse(m=>{
   if(m.isMesh&&m.name==='Guarnicion_estacionamiento')
    assert(intersectionArea(projectedHull(m),giro)<.001,'La unión de H con HP tiene un bordillo en la calzada.');
  });
 }
 assertCoverage(masks.pavimentosPeatonales,[...walks,...reservasAccesos],'Los andadores y reservas de los accesos');
 const landscapeMasks=[['garden',masks.gardens],['walkway',masks.pavimentosPeatonales]];
 let count=0,stalls=0,landscapeChecks=0,motorcycleMarkings=0,busMarkings=0,roadsideLamps=0,vadosV2=0,checkedPaint=0;
 const pavement=[];
 let franjasHP=0;
 // Revisar cualquier descendiente de los grupos de parking, incluidas las cebras,
 // cabeceras, casetas y demás objetos que no tienen exclusión peatonal general.
 for(const group of world.children.filter(node=>parkingGroup.test(node.name))){
  group.traverse(mesh=>{
   if(!mesh.isMesh)return;
   landscapeChecks++;
   const poly=projectedHull(mesh);
   if(pavementNames.test(mesh.name)){
    const levels=new THREE.Box3().setFromObject(mesh);
    if(mesh.name==='Vado_vehicular_V2'){
     vadosV2++;
     const p=mesh.geometry.getAttribute('position');
     for(let i=0;i<p.count;i++){
      const v=new THREE.Vector3(p.getX(i),p.getY(i),p.getZ(i)).applyMatrix4(mesh.matrixWorld);
      const height=.07+(.306-.07)*(v.x-X(48))/(X(62)-X(48));
      assert(Math.abs(v.y-height)<1e-5,'El vado debe llegar enrasado a San Pablo y a la calzada.');
     }
     assert(Math.abs(levels.min.y-.07)<1e-5&&Math.abs(levels.max.y-.306)<1e-5);
    }else{
     assert(Math.abs(levels.min.y-.306)<1e-5&&Math.abs(levels.max.y-.306)<1e-5,
      'El firme y el carril deben compartir rasante, no ser capas separadas.');
    }
    assert(pavement.every(part=>intersectionArea(part,poly)<1e-4),
     'Las superficies del estacionamiento deben empalmar sin superposición coplanar.');
    pavement.push(poly);
   }
   for(const [mask,obstacles] of landscapeMasks){
    const area=obstacles.reduce((sum,obstacle)=>sum+intersectionArea(poly,obstacle),0);
    if(area>1e-4)failures.push({group:group.name,mesh:mesh.name,mask,area});
   }
  });
 }
 assert(landscapeChecks>0,'La prueba del jardín y el andador requiere geometría de estacionamiento.');
 world.traverse(mesh=>{
  if(!mesh.isMesh)return;
  if(paintedNames.test(mesh.name)){
   checkedPaint++;
   assert(!clearance.subtractObstacles(projectedHull(mesh),masks.paved,.002).length,
    `La marca ${mesh.name} debe quedar sobre el firme.`);
   if(mesh.name==='Cajon_moto')motorcycleMarkings++;
   if(mesh.name==='Franja_paso_HP_K')franjasHP++;
   if(mesh.name==='Bahia_camion_foraneo')busMarkings++;
  }
  if(mesh.name==='Luminaria_estacionamiento'&&mesh.userData.approximate){
   roadsideLamps++;
   const poly=projectedHull(mesh);
   assert(![...masks.roads,...masks.paved].some(part=>clearance.polygonsOverlap(poly,part)),
    'Los nuevos postes y sus brazos deben quedar al margen del firme.');
  }
  if(!checked.test(mesh.name))return;count++;if(mesh.name==='Tope_cajon')stalls++;
  // Un firme enrasado no bloquea el eje matemático de ruta. La pintura y
  // demás elementos sí se apartan de él, y todo el firme respeta los
  // andadores materializados incluidos en hard.
  const poly=projectedHull(mesh),exclusions=pavementNames.test(mesh.name)?masks.hard:[...masks.hard,...masks.pedestrian];
  for(const obstacle of exclusions){const area=intersectionArea(poly,obstacle);if(area>1e-4){failures.push({mesh:mesh.name,area});break;}}
 });
 assert.equal(failures.length,0,JSON.stringify({transformed,failures:failures.slice(0,10)}));
 assert.equal([...editables.keys()].filter(k=>/^parking_\d$/.test(k)).length,8);
 assert(stalls>20,'El filtro no debe borrar todos los cajones para esconder colisiones.');
 assert(pavement.length>7,'El firme debe incluir varios paños y sus conexiones.');
 assert.equal(vadosV2,1,'El vano V2 necesita un vado continuo hasta la calle.');
 assert.equal(franjasHP,transformed?0:30,'Los cruces de HP deben corresponder al paño original.');
 if(!transformed){
  assert.equal(motorcycleMarkings,93,'Conservar las cuatro filas de la bahía de motos en el modelo base.');
  assert.equal(busMarkings,6,'Las cuatro bahías de camiones foráneos de A requieren cinco rayas transversales y una lateral.');
  assert.equal(roadsideLamps,5,'El modelo base debe incorporar las luminarias de los márgenes previstos.');
 }
 const stallsByLot={};
 for(const {id,node,kind} of editables.values())if(kind==='parking'){
  stallsByLot[id]=0;
  node.traverse(mesh=>{if(mesh.name==='Tope_cajon')stallsByLot[id]++;});
 }
 assert.equal(stallsByLot.parking_5,0,'La garganta entre paños no es una batería.');
 const loteA=editables.get('parking_0').node, piezasA=[];
 loteA.traverse(o=>{if(o.isMesh)piezasA.push(o);});
 const enA=nombre=>piezasA.filter(m=>m.name===nombre);
 assert.equal(loteA.userData.turnosDeAutos,transformed?38:43);
 if(!transformed){
  const topes=enA('Tope_cajon'),oblicuos=topes.filter(m=>Math.abs(Math.sin(m.rotation.y)*Math.cos(m.rotation.y))>.25);
  assert.equal(oblicuos.length,63);
  assert.equal(topes.length-oblicuos.length,60);
  assert.equal(topes.filter(m=>m.userData.ocupacionRelativa===.55).length,40);
  assert.equal(topes.filter(m=>m.userData.ocupacionRelativa===.70).length,20);
  assert.equal(enA('Cajón').length,136);
  assert.equal(enA('Luminaria_estacionamiento').length,1);
  const isletas=enA('Camellon_estacionamiento'),troncos=enA('Árbol_tronco');
  assert.equal(isletas.length,4);
  assert.equal(troncos.length,16);
  for(const i of isletas){
   const base=projectedHull(i);
   assert.equal(troncos.filter(m=>!clearance.subtractObstacles(projectedHull(m),[base],.001).length).length,4);
   assert(![...topes,...enA('Cajón')].some(m=>intersectionArea(base,projectedHull(m))>.001));
  }
 }
 const loteD=editables.get('parking_1').node, piezasD=new Map();
 loteD.traverse(m=>{
  if(!m.isMesh)return;
  if(!piezasD.has(m.name))piezasD.set(m.name,[]);
  piezasD.get(m.name).push(m);
 });
 const piezas=nombre=>piezasD.get(nombre)??[];
 const isletas=piezas('Camellon_estacionamiento'),flechas=piezas('Flecha_pasillo_D');
 const inclinados=piezas('Tope_cajon').filter(m=>Math.abs(Math.sin(m.rotation.y)*Math.cos(m.rotation.y))>.25);
 const bardaD=loteD.getObjectByName('Cordon_barda_D');
 const externos=piezas('Tope_cajon').filter(m=>m.parent===bardaD);
 assert.equal(externos.length,34,'Falta el cordón frente a la barda de D.');
 assert(externos.every(m=>m.userData.ladoAuto===1));
 assert(!bardaD.children.some(m=>['Cajón','Linea_cabecera_bateria'].includes(m.name)),'La barda de alumnos queda sin rayas.');
 assert(Math.abs(bardaD.rotation.y+Math.atan2(47,494))<1e-6,'El cordón debe seguir la pendiente del lindero.');
 assert(externos.every((m,i)=>m.scale.z>m.scale.x&&m.position.z===0&&
  (!i||Math.abs(m.position.x-externos[i-1].position.x-6.1)<1e-6)),'Mantener el eje y la separación de los autos de barda.');
 const cordon=piezas('Tope_cajon').filter(m=>!inclinados.includes(m)&&m.parent!==bardaD);
 assert.equal(cordon.length,23,'El paso de E y los once módulos de administrativos deben quedar libres.');
 const naranja=clearance.rectanglePolygon(X(662),Z(228),156*S(),14*S());
 for(const nombre of ['Tope_cajon','Cajón','Linea_cabecera_bateria']){
  assert(!piezas(nombre).some(m=>intersectionArea(projectedHull(m),naranja)>.001),nombre+' invade la franja de administrativos.');
 }
 const pasoE=piezas('Paso_peatonal_E');
 assert.equal(pasoE.length,1);
 const paso=pasoE[0],centroPaso=paso.getWorldPosition(new THREE.Vector3()),huellaPaso=projectedHull(paso);
 assert(paso.userData.reservaDeCajon&&Math.abs(centroPaso.x-X(559.5))<.001&&
  Math.abs(centroPaso.z+paso.scale.z/2-Z(233))<.001&&paso.scale.x>=3,
  'El paso libre de tres metros debe llegar hasta la acera de E.');
 assert(!clearance.subtractObstacles(huellaPaso,masks.paved,.002).length);
 // Volver a ocupar las plazas retiradas en una copia. La misma semilla
 // debe conservar orientación, posición y dimensiones del resto de autos.
 const anterior=world.clone(),losa=anterior.getObjectByName('Paso_peatonal_E');
 const vecino=cordon.find(m=>m.position.x>paso.position.x);
 losa.name='Tope_cajon';losa.userData={};losa.position.copy(vecino.position);losa.position.x-=6.1;
 losa.scale.copy(vecino.scale);
 box(losa.parent,'Cajón',losa.position.x+2.37,.325,losa.position.z+1.275,5.9,.032,.2);
 const fila=losa.parent.children,ultimo=fila.find(m=>m.userData.reservaDeCajon===11);
 assert(ultimo&&ultimo.name==='Tope_cajon');
 delete ultimo.userData.reservaDeCajon;
 const inicio=fila.indexOf(ultimo);
 for(let i=1;i<=11;i++){
  const x=ultimo.position.x+i*6.1;
  box(losa.parent,'Cajón',x+2.37,.325,ultimo.position.z+1.275,5.9,.032,.2);
  box(losa.parent,'Tope_cajon',x,.356,ultimo.position.z,.23,.1,1.4);
  fila.splice(inicio+i,0,fila.pop());
 }
 const vida=crearVida({scene:new THREE.Scene()});
 function autosEn(mundo,ocupacion=1){
  vida.estacionar(mundo,ocupacion);
  const autos=vida.autos.getObjectByName('Autos_carroceria'),m=new THREE.Matrix4();
  return Array.from({length:autos.count},(_,i)=>{autos.getMatrixAt(i,m);return m.toArray();});
 }
 const actuales=autosEn(world),previos=autosEn(anterior);
 if(!transformed){
  // Desde San Pablo, el carril amarillo separa la última isleta de
  // Puerta 2 de la primera de D. Debe poderse entrar por ambos lados.
  const carril=zonaH(224,129,246,205);
  assert(!clearance.subtractObstacles(carril,masks.paved,.001).length,'Falta firme entre las isletas 4 y 5.');
  const bordillos=[...enA('Guarnicion_estacionamiento'),...piezas('Guarnicion_estacionamiento')].map(projectedHull);
  const bocas=zonaH(222,129,248,193);
  assert(!bordillos.some(p=>intersectionArea(p,bocas)>.001),'Una guarnición cierra el acceso a la cuarta o quinta isleta.');
  const marcas=[...enA('Cajón'),...piezas('Cajón')].map(projectedHull);
  const filas=[...enA('Tope_cajon'),...inclinados];
  const separadores=[enA('Camellon_estacionamiento')[3],isletas[0]];
  const barreras=[...marcas,...bordillos,...separadores.map(projectedHull),
   ...piezas('Aleta_amarilla_isleta_D').map(projectedHull),...masks.roads];
  const dentro=m=>m[12]>X(190)&&m[12]<X(285)&&m[14]>Z(128)&&m[14]<Z(205);
  const ocupados=actuales.filter(dentro);
  for(const [i,separador] of separadores.entries()){
   const eje=separador.getWorldPosition(new THREE.Vector3()).x;
   for(const lado of [-1,1]){
    const mismaFila=x=>Math.sign(x-eje)===lado&&Math.abs(x-eje)<6;
    assert.equal(filas.filter(t=>mismaFila(t.getWorldPosition(new THREE.Vector3()).x)&&
     Math.abs(Math.sin(t.rotation.y)*Math.cos(t.rotation.y))>.25).length,9+i);
    assert.equal(ocupados.filter(m=>mismaFila(m[12])).length,9+i);
   }
  }
  for(const m of ocupados){
   const p=clearance.rectanglePolygon(m[12],m[14],Math.hypot(m[0],m[2]),Math.hypot(m[8],m[10]),Math.atan2(m[8],m[10]));
   assert(!barreras.some(b=>intersectionArea(p,b)>.001),'Conflicto en los cajones de las isletas 4 y 5.');
   barreras.push(p);
  }
  assert.deepEqual(autosEn(world,.68).filter(dentro),ocupados,'Las dos isletas deben verse completas de inicio.');
  const parcial=autosEn(world,.34).filter(dentro);
  assert(parcial.length>0&&parcial.length<ocupados.length,'La ocupación de las isletas debe poder reducirse.');
 }
 assert.equal(previos.length,actuales.length+12);
 const retirado=m=>Math.abs(m[14]-centroPaso.z)<=1&&(Math.abs(m[12]-centroPaso.x)<=2||m[12]>=X(584)&&m[12]<=X(740));
 assert.deepEqual(actuales,previos.filter(m=>!retirado(m)),'Los recortes de D no deben redistribuir los demás autos.');
 // Simular los turnos originales de A y sus plazas agregadas, también
 // al final de la secuencia y antes de las nuevas isletas de HP y H.
 const referencia=world.clone(),lotePrevio=referencia.getObjectByName(loteA.name);
 lotePrevio.clear();
 lotePrevio.userData.turnosDeAutos=transformed?38:43;
 for(let i=0;i<stallsByLot.parking_0;i++)box(lotePrevio,'Tope_cajon',-100,0,i,.23,.1,1.4);
 const fueraDeA=m=>m[12]>X(300);
 assert.deepEqual(actuales.filter(fueraDeA),autosEn(referencia).filter(fueraDeA),
  'La nueva distribución de A no debe cambiar los autos de D, H, HP ni W.');
 assert(cordon.every((m,i)=>m.scale.z>m.scale.x&&m.rotation.y===0&&
  Math.abs(m.position.z-cordon[0].position.z)<1e-6&&
  (!i||Math.abs(m.position.x-cordon[i-1].position.x-(m.position.x>paso.position.x&&
   cordon[i-1].position.x<paso.position.x?12.2:6.1))<1e-6)),
  'Los topes de la fila de D deben orientar los autos en paralelo al andador.');
 assert(isletas.length>=10&&flechas.length>=10&&inclinados.length>=120,'D debe conservar las baterías diagonales, isletas y pasillos transversales.');
 assert(isletas.every((m,i)=>!i||isletas[i-1].scale.z>m.scale.z),'La profundidad de las isletas debe seguir la calzada oblicua.');
 assert.equal(piezas('Aleta_amarilla_isleta_D').length,2*isletas.length);
 assert.equal(piezas('Luminaria_estacionamiento').length,8,'La sustitución del camellón conserva el alumbrado de D.');
 const senales=piezas('Flecha_punta_D');
 const giros=flechas.map((m,i)=>Math.sign(senales[i*2].position.z-m.position.z));
 assert(giros.every((s,i)=>s&&(!i||giros[i-1]===-s)),'Las flechas de las calles vecinas deben alternar.');
 const pintados=[...piezas('Cajón'),...piezas('Tope_cajon')].map(projectedHull);
 const noOcupar=[...pintados,...['Guarnicion_estacionamiento','Linea_cabecera_bateria','Árbol_tronco',
  'Poste_luz_estacionamiento'].flatMap(nombre=>piezas(nombre).map(projectedHull))];
 assert(!noOcupar.some(p=>intersectionArea(huellaPaso,p)>.001),'La salida de E debe quedar abierta.');
 const via=world.getObjectByName('Vialidad_y_accesos_estacionamiento');
 const borde=via.children.filter(n=>n.name==='Guarnicion_amarilla_administrativos');
 const plumas=via.children.filter(n=>n.name==='Pluma_vehicular_Egresados');
 assert.equal(plumas.length,2);
 assert.equal(borde.length,12,'Dos retornos de la pluma, siete paños de la barda y el cierre de tres piezas en W.');
 const cabina=via.getObjectByName('Techo_caseta_Egresados'),puesto=loteD.getObjectByName('Techo_caseta_Isleta_D');
 const punto=puesto.getWorldPosition(new THREE.Vector3());
 assert(Math.abs(punto.x-X(391.45))<.01&&Math.abs(punto.z-Z(175.1))<.01,'Falta la vigilancia de la isleta central.');
 assert(isletas.some(i=>!clearance.subtractObstacles(projectedHull(puesto),[projectedHull(i)],.001).length),
  'El alero de vigilancia debe quedar sobre su isleta.');
 const limite=borde.filter(n=>Math.abs(n.position.x-X(594.55))<.1);
 assert.equal(limite.length,2,'La guarnición debe prolongar la isleta de D por ambos extremos.');
 assert(Math.abs(cabina.position.x-X(594.55))<.1&&Math.abs(cabina.position.z-Z(228.6))<.01);
 assert(plumas.every(n=>n.position.z+n.scale.z/2<cabina.position.z-cabina.scale.z/2),'La caseta debe quedar del lado del andador.');
 assert(plumas.every(n=>Math.abs(n.position.x-cabina.position.x)<.001),'Las plumas se trasladan con la caseta.');
 for(const m of [puesto,cabina,...plumas,...borde]){
  const huella=projectedHull(m);
  assert(!noOcupar.some(p=>intersectionArea(huella,p)>.001),m.name+' invade una plaza, un árbol o una luminaria.');
 }
 const jardin=world.getObjectByName('Jardin_barda_D');
 const [inicioBarda,finBarda]=data.site;
 const anguloBarda=Math.atan2(finBarda[1]-inicioBarda[1],finBarda[0]-inicioBarda[0]);
 assert(jardin&&Math.abs(jardin.rotation.y+anguloBarda)<1e-6,'El jardín debe seguir la barda de D.');
 for(const nombre of ['Cesped_barda_D','Borde_jardin_barda_D']){
  const m=jardin.getObjectByName(nombre);
  assert(m?.scale.x>99&&m.scale.x<101&&m.scale.z>=(nombre==='Cesped_barda_D'?2.75:.15),nombre+' incompleto');
  const huella=projectedHull(m);
  assert(![...masks.paved,...masks.roads,...pintados].some(p=>intersectionArea(huella,p)>.001),
   nombre+' se solapa con el asfalto o los cajones');
 }
 for(const m of [...isletas,...piezas('Aleta_amarilla_isleta_D'),...flechas,...senales,...piezas('Árbol_tronco')]){
  const huella=projectedHull(m);
  assert(!clearance.subtractObstacles(huella,masks.paved,.002).length,m.name+' fuera del estacionamiento');
  assert(!pintados.some(p=>intersectionArea(huella,p)>.001),m.name+' invade las marcas de un cajón en D');
  assert(!masks.roads.some(p=>intersectionArea(huella,p)>.001),m.name+' invade un colector');
 }
 const loteW=editables.get('parking_7').node, topesW=[], marcasW=[];
 loteW.traverse(m=>{
  if(m.name==='Tope_cajon')topesW.push(m);
  if(m.name==='Linea_amarilla_W')marcasW.push(m);
 });
 const caraW=topesW.filter(m=>m.getWorldPosition(new THREE.Vector3()).z>Z(240));
 assert.equal(topesW.length-caraW.length,13,'Conservar los trece cajones del lado de la calzada en W.');
 assert.equal(caraW.length,7,'Conservar cinco plazas junto al pórtico y dos junto a R.');
 assert(topesW.every(m=>m.scale.x>m.scale.z&&m.rotation.y===0),'Las dos filas de W mantienen la orientación.');
 assert.equal(marcasW.length,1,'Falta la separación amarilla de W.');
 assert(marcasW[0].scale.x>49&&marcasW[0].userData.pintura,'La línea debe seguir el frente de W a ras del firme.');
 if(!transformed){
  const guarnicion=via.getObjectByName('Guarnicion_amarilla_A');
  const b=new THREE.Box3().setFromObject(guarnicion);
  assert(Math.abs(b.min.x-X(60))<.001&&Math.abs(b.max.x-X(181)-.12)<.001);
  assert(Math.abs(guarnicion.position.z-Z(333)+.9)<.001&&Math.abs(guarnicion.scale.z-.48)<.001);
  assert(Math.abs(b.max.y-.41)<.001&&!via.getObjectByName('Franja_enrasada_A'));
  for(const [inicio,fin] of [[243,330],[332,437]]){
   const asfalto=clearance.rectanglePolygon(X(172.5),Z((inicio+fin)/2),17*S(),(fin-inicio)*S());
   assert(!clearance.subtractObstacles(asfalto,masks.paved,.001).length,'Falta firme entre los paños de A desde '+inicio);
  }
 }
 const h=editables.get('parking_6').node,hp=editables.get('parking_2').node,piezasH=[];
 if(!transformed){
  // Las dos piezas transversales se unen al mismo separador vertical.
  // La de abajo intercepta el antiguo atajo entre W y el bordillo gris.
  const cierre=borde.filter(m=>m.position.x>X(1167)).map(projectedHull);
  assert.equal(cierre.length,3);
  const toca=pieza=>cierre.some(p=>intersectionArea(p,projectedHull(pieza))>.001);
  assert(toca(marcasW[0])&&hp.getObjectsByProperty('name','Guarnicion_estacionamiento').some(toca),
   'El cierre debe alcanzar la línea de W y el bordillo junto al acceso.');
  assert(cierre.some(p=>cierre.every(q=>intersectionArea(p,q)>.001)),'Queda una abertura en la separación de W.');
 }
 h.traverse(m=>{if(m.isMesh)piezasH.push(m);});
 if(!transformed){
  assert.equal(hp.userData.turnosDeAutos,94,'Las dos baterías nuevas no desplazan la secuencia anterior.');
  hp.traverse(m=>{
   if(!m.isMesh)return;
   const p=m.getWorldPosition(new THREE.Vector3());
   if(p.x<X(944)&&p.z<Z(215))piezasH.push(m);
  });
 }
 const enH=nombre=>piezasH.filter(m=>m.name===nombre);
 // Las tres islas entre la caseta y H pertenecen al paño de D.
 // Comprobar los autos de cada cara sin contar los del cordón exterior.
 const visibles=autosEn(world,.68);
 const entreEH=isletas.filter(m=>m.getWorldPosition(new THREE.Vector3()).x>X(594));
 assert.equal(entreEH.length,4);
 for(const [i,isla] of entreEH.entries()){
  const x=isla.getWorldPosition(new THREE.Vector3()).x;
  for(const lado of [-1,1]){
   const mismaCara=px=>Math.sign(px-x)===lado&&Math.abs(px-x)<6;
   const plazas=inclinados.filter(t=>mismaCara(t.getWorldPosition(new THREE.Vector3()).x));
   assert.equal(plazas.length,i===0?5:4);
   const autos=visibles.filter(m=>mismaCara(m[12])&&m[14]>Z(163)&&m[14]<Z(208));
   assert.equal(autos.length,plazas.length,'Cada cara entre E y H debe verse completa.');
  }
 }
 const isletasH=enH('Camellon_estacionamiento'),aletasH=enH('Aleta_amarilla_isleta_H'),topesH=enH('Tope_cajon');
 assert.equal(h.userData.turnosDeAutos,18,'Las altas de H conservan la secuencia de W.');
 const antesDeH=world.clone(),loteAnteriorH=antesDeH.getObjectByName(h.name);
 delete loteAnteriorH.userData.turnosDeAutos;
 loteAnteriorH.clear();
 for(let i=0;i<18;i++)box(loteAnteriorH,'Tope_cajon',0,0,0,.23,.1,1.4);
 const fueraDeH=m=>m[12]<X(740)||m[12]>X(901)||m[14]<Z(180.5)||m[14]>Z(215);
 assert.deepEqual(actuales.filter(fueraDeH),autosEn(antesDeH).filter(fueraDeH),'H no debe redistribuir los demás autos.');
 const cantidad=transformed?4:5;
 assert.equal(stallsByLot.parking_6,32);
 if(!transformed){
  // Las ocho plazas de la quinta isleta de H también pertenecen a
  // parking_2. El resto se reparte en dos bandas a ambos lados de la vía.
  const posicion=m=>m.getWorldPosition(new THREE.Vector3());
  const topes=hp.getObjectsByProperty('name','Tope_cajon').filter(m=>posicion(m).x>X(945));
  const cortas=topes.filter(t=>posicion(t).z<Z(240));
  const largas=topes.filter(t=>posicion(t).z>Z(245)&&posicion(t).z<Z(346));
  const cordonK=topes.filter(t=>posicion(t).z>Z(357));
  assert.equal(stallsByLot.parking_2,topesH.length-stallsByLot.parking_6+cortas.length+largas.length+cordonK.length);
  const islas=hp.getObjectsByProperty('name','Camellon_estacionamiento')
   .filter(m=>posicion(m).x>X(945)&&posicion(m).z<Z(240)).sort((a,b)=>posicion(a).x-posicion(b).x);
  assert.equal(islas.length,6,'Faltan isletas cortas entre HP y W.');
  const porLado=islas.map((m,i)=>{
   const x=posicion(m).x;
   assert(Math.abs(x-X(966+39*i))<.01,'Falta alinear las isletas cortas de K.');
   return [-1,1].map(lado=>cortas.filter(t=>{
    const dx=lado*(posicion(t).x-x);
    return dx>0&&dx<2;
   }).length);
  });
  assert.deepEqual(porLado,[[4,4],[4,4],[4,4],[4,4],[4,4],[2,0]],'Faltan plazas en K o el remate tiene coches contra la guarnición.');
  assert.equal(cortas.length,porLado.flat().reduce((a,b)=>a+b,0));
  const filas=new Map();
  for(const t of largas){
   const x=+posicion(t).x.toFixed(3);
   filas.set(x,(filas.get(x)||0)+1);
  }
  const reparto=[...filas.entries()].sort(([xa],[xb])=>xa-xb);
  assert.deepEqual(reparto.map(([,n])=>n),[15,15,14,14,14,14,13,13,12,11],
   'Deben quedar cuatro islas largas, con ocho hileras interiores y dos laterales.');
  const porX=i=>largas.filter(t=>+posicion(t).x.toFixed(3)===reparto[i][0]);
  const lateralHP=porX(0),frenteW=porX(8),muro=porX(9);
  for(const lateral of [lateralHP,muro]){
   lateral.sort((a,b)=>posicion(a).z-posicion(b).z);
   assert(lateral.every((t,i)=>!i||Math.abs(posicion(t).z-posicion(lateral[i-1]).z-2.62/Math.cos(22*Math.PI/180))<.001),
    'La fila junto al andador debe ser continua.');
  }
  assert(posicion(lateralHP[0]).x<X(965),'Los cajones se alejaron de la acera de HP.');
  const andador=projectedHull(hp.getObjectByName('Andador_lateral_W'));
  assert(!clearance.subtractObstacles(zonaH(1174,255.75,1177,372.1),[andador],.001).length);
  const accesos=hp.getObjectsByProperty('name','Encuentro_portico_W').map(projectedHull);
  assert.equal(accesos.length,2);
  for(const [z,fin] of [[276.24,1182.48],[309.68,1177.06]]){
   const paso=zonaH(1174,z-2.4,fin,z+2.4);
   assert(!clearance.subtractObstacles(paso,[...accesos,andador],.001).length,'Acceso interrumpido en W.');
  }
  assert.equal(cordonK.length,13);
  assert(cordonK.every(t=>t.scale.x<t.scale.z&&t.userData.ladoAuto===1&&t.rotation.y===0),'Fila en cordón junto a K.');
  const cruces=[-1,1].map(lado=>clearance.rectanglePolygon(X(1067.9)+lado*18.3,Z(357),5.4,13*S()));
  const enlacesK=hp.getObjectsByProperty('name','Enlace_cebra_andador_K').map(projectedHull);
  assert.equal(enlacesK.length,2);
  for(const lado of [-1,1]){
   const x=X(1067.9)+lado*18.3;
   const paso=clearance.rectanglePolygon(x,Z(368.55),2.2,7.1*S());
   assert(!clearance.subtractObstacles(paso,enlacesK,.001).length,'Falta la llegada al andador de K.');
   const salida=clearance.rectanglePolygon(x,Z(364.4),2.2,1.2*S());
   assert(!hp.getObjectsByProperty('name','Guarnicion_estacionamiento').some(m=>intersectionArea(projectedHull(m),salida)>.001),
    'Hay un bordillo a través de la salida de K.');
  }
  const angulo=22*Math.PI/180;
  for(const t of [...cortas,...largas]){
   // El lado largo del tope es perpendicular al eje de la carrocería.
   assert(t.scale.x>t.scale.z&&Math.abs(Math.abs(Math.cos(t.rotation.y))-Math.sin(angulo))<1e-6,
    'Tope sin la diagonal de 22° en K, X='+posicion(t).x);
  }
  // autosEn genera las matrices reales con ocupación total. Vincular cada
  // coche a un único tope por su alineación y la separación de 2 a 2,5 m.
  const autos=actuales.filter(m=>m[12]>X(945)&&m[12]<X(1182)&&(m[12]<X(1174)||m[14]>Z(265))&&m[14]>Z(185)&&m[14]<Z(365));
  assert.equal(autos.length,topes.length,'Faltan autos en las isletas o filas de K.');
  const pendientes=new Set(topes),sentidos=new Set();
  let orillaIsleta=-Infinity,orillaMuro=Infinity;
  const barreras=[...masks.roads,...masks.pedestrian,...borde.map(projectedHull),...accesos,andador,...cruces];
  for(const [x,inicio,fin] of trazadosHHP.parking_2.pasillosK){
   barreras.push(clearance.rectanglePolygon(X(x),Z((inicio+fin)/2),4.6,(fin-inicio)*S()));
  }
  hp.traverse(m=>{
   if(m.isMesh&&/^(Camellon_|Guarnicion_|Árbol_tronco|Aleta_|Cajón|Franja_paso_|Flecha_)/.test(m.name))barreras.push(projectedHull(m));
  });
  for(const m of autos){
   const largo=Math.hypot(m[8],m[10]),ux=m[8]/largo,uz=m[10]/largo;
   const tope=[...pendientes].find(t=>{
    const p=posicion(t),dx=m[12]-p.x,dz=m[14]-p.z,dist=dx*ux+dz*uz;
    return dist>1.999&&dist<2.501&&Math.abs(dx*uz-dz*ux)<.001;
   });
   assert(tope&&(cordonK.includes(tope)?ux>.9999:Math.abs(ux*Math.cos(tope.rotation.y)-uz*Math.sin(tope.rotation.y))<1e-5),
    'Coche sin un tope perpendicular en K.');
   pendientes.delete(tope);
   if(frenteW.includes(tope))sentidos.add(Math.sign(ux)+','+Math.sign(uz));
   const p=clearance.rectanglePolygon(m[12],m[14],Math.hypot(m[0],m[2]),largo,Math.atan2(ux,uz));
   if(frenteW.includes(tope))orillaIsleta=Math.max(orillaIsleta,...p.map(q=>q.x));
   if(muro.includes(tope)){
    orillaMuro=Math.min(orillaMuro,...p.map(q=>q.x));
    assert(p.every(q=>q.z>=Z(269)&&q.z<=Z(346)),'El auto invade el cierre o el giro de W.');
   }
   assert(!clearance.subtractObstacles(p,masks.paved,.001).length,'Coche fuera del asfalto en K.');
   assert(!barreras.some(b=>intersectionArea(b,p)>.001),'Coche de K en conflicto en '+m[12]+', '+m[14]);
   barreras.push(p);
  }
  assert.equal(sentidos.size,1,'La fila junto a W debe tener un único sentido.');
  assert(orillaMuro-orillaIsleta>=4.6,'Menos de 4,60 m libres entre las filas de W.');
 }
 assert.equal(isletasH.length,cantidad);
 assert.equal(aletasH.length,2*cantidad);
 assert.equal(enH('Árbol_tronco').length,2*cantidad);
 assert.equal(enH('Flecha_pasillo_H').length,cantidad);
 assert.equal(enH('Cajón').length,cantidad*10);
 const anguloH=22*Math.PI/180;
 for(const [i,m] of isletasH.entries()){
  assert.equal(m.scale.x,isletas[0].scale.x);
  const centro=m.getWorldPosition(new THREE.Vector3());
  assert(Math.abs(centro.x-X([764,804.6,845.2,884.4,925][i]))<.001);
  assert(Math.abs(centro.z+m.scale.z/2-Z(i?214.8:211.82))<.001);
  const base=projectedHull(m);
  assert.equal(enH('Árbol_tronco').filter(a=>!clearance.subtractObstacles(projectedHull(a),[base],.001).length).length,2);
  for(const lado of [-1,1]){
   const fila=topesH.filter(t=>t.parent===m.parent&&Math.abs(t.position.x-m.position.x)<2&&Math.sign(t.position.x-m.position.x)===lado);
   assert.equal(fila.length,4,'Cada cara de las cinco isletas de H debe recibir cuatro autos.');
   assert(fila.every(t=>Math.abs(t.rotation.y-lado*Math.PI/2-(i%2?1:-1)*anguloH)<1e-6));
  }
 }
 const verde=zonaH(740,180.5,944,215);
 const limitesH=[...isletasH,...aletasH].map(projectedHull);
 for(const m of [...isletasH,...aletasH,...enH('Cajón'),...topesH,...enH('Árbol_tronco'),...enH('Flecha_pasillo_H'),...enH('Flecha_punta_H')]){
  const p=projectedHull(m);
  assert(!clearance.subtractObstacles(p,[verde],.001).length,m.name+' fuera de la zona verde de H');
  assert(!borde.some(a=>intersectionArea(projectedHull(a),p)>.001),m.name+' invade la guarnición amarilla');
  assert(!masks.roads.some(a=>intersectionArea(a,p)>.001),m.name+' invade un carril de H');
  if(m.name==='Cajón'||m.name==='Tope_cajon')assert(!limitesH.some(l=>intersectionArea(l,p)>.001));
 }
 // Incluso con el 100 % de las plazas ocupadas, el volumen real de cada
 // carrocería debe quedar en el paño de H sin subir al camellón ni a sus puntas.
 const enIsletasH=m=>m[12]>X(740)&&m[12]<X(944)&&m[14]>Z(180.5)&&m[14]<Z(215);
 const autosH=actuales.filter(enIsletasH);
 assert.equal(autosH.length,cantidad*8);
 const visiblesH=visibles.filter(enIsletasH);
 assert.deepEqual(visiblesH,autosH,'La vista inicial debe mostrar los cuatro autos de cada lado de H.');
 const huellasH=[];
 for(const m of autosH){
  const p=clearance.rectanglePolygon(m[12],m[14],Math.hypot(m[0],m[2]),Math.hypot(m[8],m[10]),Math.atan2(m[8],m[10]));
  assert(!clearance.subtractObstacles(p,[verde],.001).length);
  assert(![...limitesH,...masks.roads,...huellasH,...enH('Cajón').map(projectedHull)].some(l=>intersectionArea(l,p)>.001),'Auto en conflicto en H');
  huellasH.push(p);
 }
 const ejes=[[615,218.6],[636,221],[760,221],[783,222.4],[943,222.4],[949,228.5],[961.5,228.85],
  [966,232],[1006,236],[1047,239],[1087,242.5],[1121,246.5],[1136,248],[1153,251],[1159,252]];
 const calzadas=ejes.slice(1).map(([x,z],i)=>clearance.segmentPolygon({x:X(ejes[i][0]),z:Z(ejes[i][1])},{x:X(x),z:Z(z)},i<3?7:i===3?6.2:3.5));
 // Comprobar también el exterior de cada curva al girar el paño en el editor.
 const retorno=clearance.segmentPolygon({x:X(1141),z:Z(249)},{x:X(1159),z:Z(252)},8);
 for(const [x,z] of ejes.slice(3,-1)){
  const radio=x<=943?3.1:1.75;
  const giro=Array.from({length:24},(_,i)=>({x:X(x)+radio*Math.cos(i*Math.PI/12),z:Z(z)+radio*Math.sin(i*Math.PI/12)}));
  // El último tramo mide menos de un semiancho y termina con un borde recto.
  calzadas.push(x===1153?clearance.intersectConvex(giro,retorno):giro);
 }
 const autosCalzada=actuales.filter(m=>m[12]>=X(609)&&m[12]<=X(1166)&&m[14]<=Z(266)).map(m=>
  clearance.rectanglePolygon(m[12],m[14],Math.hypot(m[0],m[2]),Math.hypot(m[8],m[10]),Math.atan2(m[8],m[10])));
 for(const calzada of calzadas){
  assert(!clearance.subtractObstacles(calzada,masks.paved,.002).length,'La calzada de E al retorno de W debe tener firme continuo.');
  assert(!autosCalzada.some(p=>intersectionArea(p,calzada)>.001),'Auto en la calzada interior de H o K.');
 }
 const flechasVia=via.children.filter(m=>m.name==='Trazo_flecha_administrativos');
 const puntasVia=via.children.filter(m=>m.name==='Punta_flecha_administrativos');
 const rayasVia=via.children.filter(m=>m.name==='Eje_calzada_administrativos');
 assert.equal(flechasVia.length,6);
 assert.equal(puntasVia.length,12);
 assert(rayasVia.length>=15&&rayasVia.some(m=>m.position.x>X(900))&&rayasVia.every(m=>m.position.x<X(943)),
  'El eje de doble sentido debe terminar en H antes de las isletas cortas de K.');
 for(const m of [...flechasVia,...puntasVia,...rayasVia].filter(m=>m.position.x>X(945))){
  const p=projectedHull(m);
  assert(!clearance.subtractObstacles(p,calzadas,.001).length,'Pintura fuera de la calzada de K.');
  assert(!masks.pedestrian.some(q=>intersectionArea(p,q)>.001),'La pintura corta el cruce a nivel n30–n31.');
 }
 // El sentido de la calzada interior queda inequívoco a ambos lados del cruce.
 const deK=flechasVia.filter(m=>m.position.x>X(945));
 assert.equal(deK.length,2);
 for(const x of [978,1126]){
  const m=deK.find(m=>Math.abs(m.position.x-X(x))<.1);
  assert(m,'Falta una flecha en el tramo de K.');
  const puntas=puntasVia.filter(p=>p.position.distanceTo(m.position)<1.5);
  assert.equal(puntas.length,2);
  assert(puntas.every(p=>p.position.x<m.position.x-1),'K debe ir de W hacia H.');
 }
 const piezasHP=[];
 hp.traverse(m=>{if(m.isMesh)piezasHP.push(m);});
 for(const m of [...piezasH,...piezasHP,...via.children,...loteD.getObjectsByProperty('name','Guarnicion_estacionamiento')]){
  if(!m.isMesh||!/^(Guarnicion_|Camellon_|Tope_|Cajón|Linea_cabecera_bateria|Aleta_amarilla_|Árbol_|Poste_|Plinto_caseta)/.test(m.name))continue;
  const huella=projectedHull(m);
  assert(!calzadas.some(c=>intersectionArea(huella,c)>.001),m.name+' interrumpe la calzada interior.');
 }
 results.push({transformed,meshes:count,stalls,stallsByLot,pavementPieces:pavement.length,landscapeChecks,
  checkedPaint,motorcycleMarkings,busMarkings,vadosV2,roadsideLamps,collisions:failures.length});
}
console.log(JSON.stringify({checks:'actual parking functions; full emitted polygons; real canonical data + transformed fixtures',results},null,2));
