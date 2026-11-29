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

const copia=structuredClone(d);copia.site[7][0]+=2;
assert.equal(trazarPerimetro(copia),null,'No debe trasladar los accesos a otro lindero');
console.log(`${t.tramos.length} tramos cerrados = ${cierres.toFixed(2)} m, más ${vanos.reduce((sum,a)=>sum+a.width,0).toFixed(2)} m en ${vanos.length} vanos`);
console.log(`Separación mínima del eje de la reja al contorno: ${bandaMin.toFixed(3)} m`);
console.log(`${muestras} comprobaciones del ancho de los andadores sin cruzar huellas de edificios/canchas o lindero`);
console.log('Polígonos del visor: cuatro encuentros banqueta–umbral–pavimento, seis enlaces peatonales y El Gallito separado');
for(const s of t.sendas)console.log(`${s.id}: ${longitud(s.points).toFixed(2)} m`);
