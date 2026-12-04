import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dibujarPerimetro,trazarPerimetro,vistasPerimetro} from './perimetro.js';
import * as THREE from './vendor/three.module.js';

const d=JSON.parse(readFileSync(new URL('./campus_editado.json',import.meta.url))),t=trazarPerimetro(d);
assert(t,'El perímetro debe reconocer el predio canónico');
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const at=(a,b,u)=>a.map((x,i)=>x+(b[i]-x)*u);
const near=(a,b,e=1e-6)=>assert(dist(a,b)<e,`${a} no coincide con ${b}`);
const dentro=(p,poly)=>poly.reduce((v,a,i)=>{
  const b=poly.at(i-1);
  return ((a[1]>p[1])!==(b[1]>p[1]) && p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])?!v:v;
},false);
const distContorno=(p,poly)=>Math.min(...poly.map((b,i)=>{
  const a=poly.at(i-1),dx=b[0]-a[0],dz=b[1]-a[1];
  const u=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz)));
  return dist(p,at(a,b,u));
}));
const longitud=points=>points.slice(1).reduce((sum,b,i)=>sum+dist(points[i],b),0);
const aristas=poly=>poly.map((p,i)=>[p,poly[(i+1)%poly.length]]);
const giro=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
const ladosOpuestos=(a,b,c,e)=>{
  const u=giro(a,b,c),v=giro(a,b,e),eps=1e-8;
  return (u>eps&&v<-eps)||(v>eps&&u<-eps);
};
const cruceReal=([a,b],[c,e])=>ladosOpuestos(a,b,c,e)&&ladosOpuestos(c,e,a,b);
const cruza=(a,b)=>aristas(a).some(m=>aristas(b).some(n=>cruceReal(m,n)));
const interiorEstricto=(p,poly)=>dentro(p,poly)&&distContorno(p,poly)>1e-8;
const solapan=(a,b)=>cruza(a,b)||a.some(p=>interiorEstricto(p,b))||b.some(p=>interiorEstricto(p,a));
const vanos=Object.values(t.vanos),sendas=new Map(t.sendas.map(s=>[s.id,s]));
assert.deepEqual(vanos.map(v=>v.id),['caseta_4','nao','caseta_6','caseta_5']);
assert.equal(t.ejes.length,55);
assert.equal(t.tramos.length,t.ejes.length+vanos.length);
assert.equal(t.sendas.length,8);
assert.equal(vistasPerimetro.length,7);
let cierres=0,bandaMin=Infinity;
for(let i=0;i<t.ejes.length;i++){
  const puntos=t.tramos.filter(a=>a.edge===i);
  const [primero]=puntos,ultimo=puntos.at(-1),a=t.ejes[i],b=t.ejes[(i+1)%t.ejes.length];
  near(primero.a,a);
  near(ultimo.b,b);
  const v=vanos.find(x=>x.edge===i);
  assert.equal(puntos.length,v?2:1);
  if(v){
    const [a,b]=v.extremos;
    near(primero.b,a);
    near(ultimo.a,b);
    assert(Math.abs(dist(a,b)*d.metersPerPixel-v.width)<1e-6);
    near(v.p,at(a,b,.5));
  }
  for(const tramo of puntos){
    const n=Math.ceil(dist(tramo.a,tramo.b));
    cierres+=dist(tramo.a,tramo.b);
    for(let j=0;j<=n;j++){
      const p=at(tramo.a,tramo.b,j/n);
      assert(dentro(p,t.site),`Cierre fuera del predio, arista ${i}`);
      bandaMin=Math.min(bandaMin,distContorno(p,t.site));
    }
  }
}
assert(Math.abs(cierres+vanos.reduce((sum,a)=>sum+a.width/d.metersPerPixel,0)-longitud([...t.ejes,t.ejes[0]]))<1e-6);

const destinos={caseta_4:'caseta_4_a_campus',nao:'nao_a_explanada',caseta_6:'caseta_6_a_explanada',caseta_5:'caseta_5_distribuidor_vehicular'};
for(const v of vanos){
  const s=sendas.get(destinos[v.id]);
  near(s.points[0],v.contacto);
  assert(s.width<v.width);
  if(v.id!=='caseta_5')assert(sendas.get('eje_de_explanadas').points.some(p=>p===s.points.at(-1)));
  else assert.equal(s.kind,'vehicle');
}
const limites=d.buildings.flatMap(b=>b.polygons.map(p=>[b.id,p]));
limites.push(...d.courts.map((p,i)=>[`cancha_${i}`,p]));
let muestras=0;
for(const senda of t.sendas){
  if(senda.building)assert(sendas.get('eje_de_explanadas').points.some(p=>p===senda.points[0]));
  for(let i=1;i<senda.points.length;i++){
    const a=senda.points[i-1],b=senda.points[i],l=dist(a,b),n=Math.ceil(l*2),ux=-(b[1]-a[1])/l,uz=(b[0]-a[0])/l;
    for(let j=0;j<=n;j++){
      const [x,z]=at(a,b,j/n);
      for(let f of [-.5,-.25,0,.25,.5]){
        const r=f*senda.width/d.metersPerPixel,p=[x+ux*r,z+uz*r];
        assert(dentro(p,t.site),`Andador ${senda.id} fuera del predio en ${p}`);
        assert(!limites.some(([id,poly])=>dentro(p,poly)),`Andador ${senda.id} sobre huella en ${p}`);
        muestras++;
      }
    }
  }
}

// La coincidencia de dos puntos del eje no descarta una junta abierta ni giros
// que saquen las orillas del predio. Revisar los polígonos entregados al visor.
const superficies=new Map();
const modelo=new THREE.Group();
dibujarPerimetro(modelo,d,{
  THREE,X:x=>x,Z:z=>z,material:()=>null,box:()=>new THREE.Object3D(),
  meshPoly:(grupo,poly,y,color,id)=>{superficies.set(id,poly);return {userData:{}};},
});
const superficie=id=>{
  const poly=superficies.get(id);
  assert(poly,`Falta la superficie ${id}`);
  return poly;
};
const pavimento=id=>superficie(`Pavimento_${id}`);
const eje=pavimento('eje_de_explanadas');
for(const v of vanos){
  const name=destinos[v.id],umbral=superficie(`Encuentro_con_banqueta_${v.id}`);
  const frente={caseta_4:'Michoacan',nao:'La_Purisima',caseta_6:'San_Rafael_Atlixco',caseta_5:'San_Rafael_Atlixco'}[v.id];
  assert(solapan(umbral,superficie(`Banqueta_${frente}`)),`El umbral ${v.id} no toca su banqueta`);
  assert(solapan(umbral,pavimento(name)),`Junta abierta entre el umbral ${v.id} y su pavimento`);
  if(v.kind==='peatonal_controlado')assert(solapan(eje,pavimento(name)),`Junta abierta entre ${name} y el eje de explanadas`);
}
const gallito=superficie('Orilla_caseta_5_distribuidor_vehicular');
for(const s of t.sendas){
  if(s.kind!=='vehicle')assert(!solapan(gallito,superficie(`Orilla_${s.id}`)),`El Gallito invade el andador ${s.id}`);
  if(s.building)assert(solapan(eje,pavimento(s.id)),`Junta abierta entre el eje de explanadas y ${s.id}`);
  for(const id of [`Pavimento_${s.id}`,`Orilla_${s.id}`]){
    const poly=superficie(id),edges=aristas(poly);
    assert(!edges.some((a,i)=>edges.slice(i+1).some(b=>cruceReal(a,b))),`${id} se cruza consigo mismo`);
    assert(poly.every(p=>dentro(p,t.site))&&!cruza(poly,t.site),`${id} fuera del predio`);
    for(const [lindero,huella] of limites)assert(!solapan(poly,huella),`${id} invade ${lindero}`);
  }
}
modelo.traverse(o=>o.geometry?.dispose());

const destinosAtrios={
  F:['eje_de_explanadas','caseta_4_a_campus','umbral_F'],
  Cuicacalli:['eje_de_explanadas','portico_Cuicacalli'],
  noreste_de_L:['eje_de_explanadas','nao_a_explanada'],
  explanada_de_L:['eje_de_explanadas','caseta_6_a_explanada','portico_Biblioteca'],
};
assert.equal(t.atrios.length,4);
for(const {id,points} of t.atrios){
  assert.deepEqual(superficie('Atrio_'+id),points);
  const edges=aristas(points);
  assert(dentro(points[0],t.site)&&!cruza(points,t.site),`Atrio ${id} fuera del predio`);
  assert(!edges.some((a,i)=>edges.slice(i+1).some(b=>cruceReal(a,b))),`Atrio ${id} no es un polígono simple`);
  for(const [lindero,huella] of limites)assert(!solapan(points,huella),`Atrio ${id} invade ${lindero}`);
  for(const destino of destinosAtrios[id])assert(solapan(points,pavimento(destino)),`Atrio ${id} no integra ${destino}`);
  assert(!solapan(points,gallito),`Atrio ${id} interfiere con El Gallito`);
}
for(const v of vanos){
  const piso=superficie('Solera_del_vano_'+v.id);
  assert(piso.every(p=>dentro(p,t.site)),`Solera ${v.id} fuera del predio`);
  assert(solapan(piso,pavimento(destinos[v.id])));
  assert(interiorEstricto(at(piso[0],piso[2],.5),superficie('Encuentro_con_banqueta_'+v.id)));
}

// El eje del vado debe atravesar la guarnición sin un bordillo continuo.
const vado=t.vanos.caseta_5;
const paso=[0,1].map(i=>vado.p[i]-3.49*vado.n[i]/t.scale);
assert(interiorEstricto(paso,superficie('Encuentro_con_banqueta_caseta_5')));
for(const sufijo of ['','_continuacion']){
  assert(!dentro(paso,superficie('Guarnicion_San_Rafael_Atlixco'+sufijo)));
}

const copia=structuredClone(d);copia.site[7][0]+=2;
assert.equal(trazarPerimetro(copia),null,'No debe trasladar los accesos a otro lindero');
console.log(`${t.tramos.length} tramos cerrados = ${cierres.toFixed(2)} m, más ${vanos.reduce((sum,a)=>sum+a.width,0).toFixed(2)} m en ${vanos.length} vanos`);
console.log(`Separación mínima del eje de la reja al contorno: ${bandaMin.toFixed(3)} m`);
console.log(`${muestras} comprobaciones del ancho de los andadores sin cruzar huellas de edificios/canchas o lindero`);
console.log('Polígonos del visor: cuatro encuentros banqueta–umbral–pavimento, seis enlaces peatonales y El Gallito separado');
for(const s of t.sendas)console.log(`${s.id}: ${longitud(s.points).toFixed(2)} m`);

// Consultar los triángulos de la escena publicada. Las plazas de F/G/L llevan
// las transformaciones de sus edificios y no se dibujan en dibujarPerimetro.
function geometriaExportada(archivo, nombres) {
  const bytes=readFileSync(new URL(archivo, import.meta.url));
  assert.equal(bytes.toString('ascii',0,4),'glTF');
  assert.equal(bytes.readUInt32LE(4),2);
  assert.equal(bytes.readUInt32LE(8),bytes.length);
  const finJSON=20+bytes.readUInt32LE(12);
  const gltf=JSON.parse(bytes.subarray(20,finJSON));
  const grupos=new Map(), material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
  function atributo(id) {
    const a=gltf.accessors[id], v=gltf.bufferViews[a.bufferView];
    const n={VEC3:3,SCALAR:1}[a.type];
    const tam={5121:1,5123:2,5125:4,5126:4}[a.componentType];
    assert(n && tam,'Formato de geometría desconocido');
    const inicio=finJSON+8+(v.byteOffset??0)+(a.byteOffset??0);
    return Array.from({length:a.count*n},(_,i)=>{
      const p=inicio+Math.floor(i/n)*(v.byteStride??tam*n)+(i%n)*tam;
      return a.componentType===5126?bytes.readFloatLE(p):bytes.readUIntLE(p,tam);
    });
  }
  function visitar(indice,padre) {
    const nodo=gltf.nodes[indice];
    const mundo=nodo.matrix?new THREE.Matrix4().fromArray(nodo.matrix):new THREE.Matrix4().compose(
      new THREE.Vector3(...(nodo.translation??[0,0,0])),new THREE.Quaternion(...(nodo.rotation??[0,0,0,1])),
      new THREE.Vector3(...(nodo.scale??[1,1,1])));
    mundo.premultiply(padre);
    if(nombres.has(nodo.name) && nodo.mesh!==undefined) {
      const piezas=grupos.get(nodo.name)??[];
      for(const primitiva of gltf.meshes[nodo.mesh].primitives) {
        assert.equal(primitiva.mode??4,4);
        const geo=new THREE.BufferGeometry();
        geo.setAttribute('position',new THREE.Float32BufferAttribute(atributo(primitiva.attributes.POSITION),3));
        if(primitiva.indices!==undefined)geo.setIndex(atributo(primitiva.indices));
        const pieza=new THREE.Mesh(geo,material);
        pieza.matrixWorld.copy(mundo);
        piezas.push(pieza);
      }
      grupos.set(nodo.name,piezas);
    }
    for(const hijo of nodo.children??[])visitar(hijo,mundo);
  }
  for(const raiz of gltf.scenes[gltf.scene??0].nodes)visitar(raiz,new THREE.Matrix4());
  for(const nombre of nombres)assert(grupos.has(nombre),`${archivo}: falta ${nombre}`);
  return grupos;
}

// Puntos interiores compartidos por los dos paños de cada llegada. La plaza
// lateral de G conecta por su atrio; en L la explanada precede al pórtico.
const enlaces=[
  ['Pavimento_umbral_F','F_plaza_escultura',[830,385]],
  ['Pavimento_portico_Cuicacalli','Atrio_Cuicacalli',[875.4,406.65]],
  ['Atrio_Cuicacalli','G_plaza_acceso',[880.5,416.1]],
  ['Pavimento_portico_Biblioteca','Biblioteca_plaza',[837,501.3]],
  ['Biblioteca_plaza','Biblioteca_piso_portico',[843.6,490]],
];
const aceras={caseta_4:'Banqueta_Michoacan',nao:'Banqueta_La_Purisima',caseta_6:'Banqueta_San_Rafael_Atlixco',caseta_5:'Banqueta_San_Rafael_Atlixco'};
const bordillos=['Guarnicion_San_Rafael_Atlixco','Guarnicion_San_Rafael_Atlixco_continuacion'];
const calzada='Calzada_San_Rafael_Atlixco';
const rampa='Encuentro_con_banqueta_caseta_5';
const nombres=new Set([calzada,...Object.values(aceras),...bordillos,...enlaces.flatMap(([a,b])=>[a,b]),
  ...t.sendas.map(s=>'Pavimento_'+s.id),...t.atrios.map(a=>'Atrio_'+a.id),
  ...vanos.flatMap(v=>['Encuentro_con_banqueta_'+v.id,'Solera_del_vano_'+v.id])]);
const rayo=new THREE.Raycaster(),abajo=new THREE.Vector3(0,-1,0);
for(const archivo of ['UAM_Iztapalapa.glb','UAM_Iztapalapa_sin_marca.glb']){
  const mallas=geometriaExportada(archivo,nombres);
  function altura(nombre,[x,z]){
    rayo.set(new THREE.Vector3((x-895)*t.scale,4,(z-390)*t.scale),abajo);
    return rayo.intersectObjects(mallas.get(nombre),false)[0]?.point.y??-Infinity;
  }
  function junta(a,b,p,tolerancia){
    const h=altura(a,p),k=altura(b,p);
    assert(Math.abs(h-k)<=tolerancia,`${archivo}: ${a} / ${b} en ${p}: ${h} / ${k} m`);
  }
  for(const s of t.sendas){
    const piso='Pavimento_'+s.id;
    for(let i=1;i<s.points.length;i++){
      const a=s.points[i-1],b=s.points[i],n=Math.ceil(dist(a,b)*t.scale/.5);
      for(let j=0;j<n;j++){
        const p=at(a,b,(j+.5)/n);
        assert(Number.isFinite(altura(piso,p)),`${archivo}: discontinuidad de ${piso} en ${p}`);
      }
    }
  }
  for(const [a,b,p] of enlaces)junta(a,b,p,.015);
  for(const v of vanos){
    const punto=(prof,lado=0)=>v.p.map((p,i)=>p+(prof*v.n[i]+lado*v.u[i])/t.scale);
    const encuentro='Encuentro_con_banqueta_'+v.id,solera='Solera_del_vano_'+v.id;
    junta(encuentro,solera,punto(1),.006);
    junta(solera,'Pavimento_'+destinos[v.id],punto(2.8),.006);
    if(v.id!=='caseta_5'){
      junta(aceras[v.id],encuentro,punto(-2.8),.025);
      continue;
    }
    for(const lado of [-4,-3,-2,-1,0,1,2,3,4]){
      junta(calzada,rampa,punto(-4.59,lado),.008);
      const p=punto(-3.49,lado);
      assert(bordillos.every(id=>altura(id,p)===-Infinity),`${archivo}: bordillo continuo en el vado`);
      // En el extremo del pavimento de la acera, el vado no queda enterrado.
      const bordeAcera=punto(-3.35,lado);
      const base=altura(aceras[v.id],bordeAcera),firme=altura(rampa,bordeAcera);
      assert(Number.isFinite(base) && firme>=base,`${archivo}: vado a ${firme} m y acera a ${base} m en ${bordeAcera}`);
    }
  }
  console.log(`${archivo}: ocho ejes, tres llegadas a edificios y cuatro umbrales sobre los triángulos exportados`);
}
