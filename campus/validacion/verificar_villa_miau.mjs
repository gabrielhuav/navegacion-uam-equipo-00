// Ejecutar con node campus/validacion/verificar_villa_miau.mjs desde la raíz.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from '../vendor/three.module.js';
import {crearVillaMiau} from '../villa-miau.js';
import {mejorasPorSector,encuadreCercano} from '../mejoras-por-sector.js';

const data=JSON.parse(readFileSync(new URL('../campus_editado.json',import.meta.url),'utf8'));
const escala=data.metersPerPixel, X=x=>(x-895)*escala, Z=z=>(z-390)*escala;
const colores=new Map();
function material(color){
  if(!colores.has(color))colores.set(color,new THREE.MeshStandardMaterial({color}));
  return colores.get(color);
}
const villaMiau=crearVillaMiau({THREE,material,data,X,Z});
villaMiau.updateMatrixWorld(true);
assert.equal(villaMiau.name,'Villa_Miau');
assert.deepEqual(villaMiau.position.toArray(),[X(795),.1,Z(156)]);
const gatos=villaMiau.children.filter(o=>o.name.startsWith('Villa_Miau_gato_'));
assert.equal(gatos.length,4);
for(const gato of gatos){
  assert.equal(gato.getObjectByName('Cabeza').children.filter(o=>o.name==='Oreja').length,2);
  assert.ok(gato.children.some(o=>o.name.startsWith('Cola_')));
}
assert.equal(villaMiau.children.filter(o=>o.name==='Villa_Miau_refugio').length,2);
assert.equal(villaMiau.children.filter(o=>o.name==='Villa_Miau_cuenco').length,3);
const letrero=villaMiau.getObjectByName('Villa_Miau_letrero');
assert.ok(letrero.getObjectByName('Villa_Miau_texto').isMesh);

// Comprobar los vértices reales. La barda y el borde del carril de Puerta 7
// tienen pendientes próximas, pero diferentes en el tramo de H.
const [a,b]=data.site;
const p=new THREE.Vector3();
villaMiau.traverse(o=>{
  if(!o.isMesh)return;
  const puntos=o.geometry.attributes.position;
  for(let j=0;j<puntos.count;j++){
    p.fromBufferAttribute(puntos,j).applyMatrix4(o.matrixWorld);
    const x=p.x/escala+895;
    const barda=Z(a[1]+(x-a[0])*(b[1]-a[1])/(b[0]-a[0]));
    const calzada=Z(159+(x-740)*40.75/(1168-740));
    assert.ok(p.z>barda+.165 && p.z<calzada-2,'Fuera del jardín de H en '+o.name);
  }
});

// El rostro del gato gris no debe quedar detrás de la cola de otro.
const vista=mejorasPorSector.flatMap(s=>s.vistas).find(t=>t.id==='villa-miau');
for(const aspecto of [16/9,4/3,1,9/16,390/844,360/800]){
  const {target:[x,y,z],offset,fov}=encuadreCercano(vista,aspecto);
  const mira=[X(x),y,Z(z)],origen=mira.map((v,i)=>v+offset[i]);
  const camara=new THREE.PerspectiveCamera(fov,aspecto,.02,100);
  camara.position.fromArray(origen);
  camara.lookAt(...mira);
  camara.updateMatrixWorld();
  const rayo=new THREE.Raycaster();
  for(const objetivo of [letrero,...gatos.map(g=>g.getObjectByName('Nariz'))]){
    const punto=objetivo.getWorldPosition(new THREE.Vector3()).project(camara);
    assert.ok(Math.abs(punto.x)<.9 && Math.abs(punto.y)<.9,'Fuera del encuadre '+objetivo.name);
    rayo.setFromCamera(punto,camara);
    const primero=rayo.intersectObject(villaMiau,true)[0]?.object;
    assert.ok(primero===objetivo || primero?.parent===objetivo,'Oclusión de '+objetivo.name);
  }
}
// Ejecuta el registro DOM real sin abrir el visor. No debe habilitar interiores.
const visor=readFileSync(new URL('../app.js',import.meta.url),'utf8');
const registro=visor.match(/label\('Villa Miau'.+/g);
assert.equal(registro?.length,1);
const etiquetas=[],contenedor=[];
const generar=new Function('THREE','villaMiau','labels','document','labelLayer',
  visor.slice(visor.indexOf('function label('),visor.indexOf('function activarEtiqueta('))+registro[0]);
generar(THREE,villaMiau,etiquetas,{createElement:()=>({})},{append:n=>contenedor.push(n)});
const [etiqueta]=etiquetas;
assert.equal(etiqueta.el,contenedor[0]);
assert.equal(etiqueta.el.textContent,'Villa Miau');
assert.equal(etiqueta.el.className,'label place');
assert.equal(etiqueta.edificio,undefined);
assert.equal(etiqueta.p.x,villaMiau.position.x);
assert.equal(etiqueta.p.z,villaMiau.position.z);
assert.ok(etiqueta.p.y>new THREE.Box3().setFromObject(villaMiau).max.y);

// La etiqueta de lugar más cercana en la vista general es Serpentina II.
const serpentina=new THREE.Vector3(X(data.serpentina.position[0]),7,Z(data.serpentina.position[1]));
for(const [ancho,alto] of [[1397,906],[1280,720],[390,844]]){
  const camara=new THREE.PerspectiveCamera(42,ancho/alto,1,3000);
  camara.position.set(0,580,630);
  camara.lookAt(0,0,0);
  camara.updateMatrixWorld();
  const punto=etiqueta.p.clone().project(camara);
  assert.ok(Math.abs(punto.x)<.95 && Math.abs(punto.y)<.95 && Math.abs(punto.z)<1);
  assert.ok(Math.abs(punto.y-serpentina.clone().project(camara).y)*alto/2>22);
}
console.log('Villa Miau · 4 gatos, 2 refugios, 3 cuencos y rótulo en el jardín frente a H. Etiqueta visible en la vista general.');
