import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as THREE from './campus/vendor/three.module.js';

// Comprueba la entrega portátil y las dos exportaciones de cada unidad. Se reconstruye
// la jerarquía publicada con los límites de sus mallas para probar la proyección en metros.
const slugs=['azcapotzalco','cuajimalpa','iztapalapa','lerma','xochimilco'];
const fuente=new URL('./campus/iluminacion-nocturna.js',import.meta.url);
const codigo=await fs.readFile(fuente,'utf8');
const tres=new URL('./campus/vendor/three.module.js',import.meta.url);
const cargar=src=>import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'));
const {crearAlumbrado}=await cargar(codigo.replace("from 'three'","from "+JSON.stringify(tres.href)));
const normalizar=s=>s.replaceAll('\r\n','\n');
const variantes=['','_sin_marca'];
const planoAzc={xMin:-390,xMax:390,zMin:-150,zMax:170};

function escenaPublicada(gltf) {
  const grupos=gltf.nodes.map(n=>{
    const objeto=new THREE.Group();
    objeto.name=n.name||'';
    if(n.matrix) { objeto.matrixAutoUpdate=false; objeto.matrix.fromArray(n.matrix); }
    else {
      objeto.position.fromArray(n.translation||[0,0,0]);
      objeto.quaternion.fromArray(n.rotation||[0,0,0,1]);
      objeto.scale.fromArray(n.scale||[1,1,1]);
    }
    return objeto;
  });
  const caja=new THREE.BoxGeometry(1,1,1);
  const gris=new THREE.MeshStandardMaterial({color:'#777777'});
  gltf.nodes.forEach((n,i)=>{
    const grupo=grupos[i];
    for(const k of n.children||[]) grupo.add(grupos[k]);
    if(n.mesh===undefined) return;
    const limites=new THREE.Box3();
    for(const prim of gltf.meshes[n.mesh].primitives) {
      const a=gltf.accessors[prim.attributes.POSITION];
      limites.expandByPoint(new THREE.Vector3(...a.min));
      limites.expandByPoint(new THREE.Vector3(...a.max));
    }
    const mesh=new THREE.Mesh(caja,gris);
    mesh.name=n.name||'';
    limites.getCenter(mesh.position);limites.getSize(mesh.scale);
    grupo.add(mesh);
  });
  const world=new THREE.Group();
  for(const raiz of gltf.scenes[gltf.scene||0].nodes)world.add(grupos[raiz]);
  return world;
}

function probarVista(gltf,marco) {
  const botones=Object.fromEntries(['modoDia','modoNoche'].map(clave=>[clave,{setAttribute(k,v){this[k]=v;}}]));
  globalThis.document={getElementById:id=>botones[id]};
  const scene=new THREE.Scene(), hemi=new THREE.HemisphereLight('#fff6e6','#4b6750',2.3);
  const sun=new THREE.DirectionalLight('#fff3de',3), world=escenaPublicada(gltf);
  scene.add(hemi,sun,world);
  world.updateMatrixWorld(true);
  const modelo=world.toJSON();
  const alumbrado=crearAlumbrado({scene,hemi,sun});
  alumbrado.generar(world,marco);
  const capa=scene.getObjectByName('Iluminacion_nocturna_del_visor');
  assert(!capa.visible);
  botones.modoNoche.onclick();
  assert.equal(botones.modoNoche['aria-pressed'],'true');
  assert(capa.visible);
  assert(hemi.intensity<1&&sun.intensity<1);
  assert(!world.getObjectByName(capa.name));
  const proyector=capa.getObjectByName('Luz_sobre_los_andadores');
  const aureolas=capa.getObjectByName('Aureolas_de_las_lamparas');
  const posiciones=aureolas.geometry.getAttribute('position');
  assert(posiciones.count>=12);
  assert.equal(capa.children.filter(n=>n.isLight).length,3);
  const imagen=proyector.map.image;
  let encendidos=0;
  for(let i=0;i<posiciones.count;i++){
    const origen=new THREE.Vector3().fromBufferAttribute(posiciones,i);
    const uv=origen.clone();uv.y=0;uv.applyMatrix4(proyector.shadow.matrix);
    assert(uv.z>0&&uv.z<1,'El suelo debe quedar dentro de la proyección');
    const x=Math.floor(uv.x*imagen.width), y=Math.floor(uv.y*imagen.height);
    if(imagen.data[4*(y*imagen.width+x)]>35)encendidos++;
  }
  assert(encendidos>=posiciones.count*.95,'Las aureolas deben coincidir con sus manchas de luz en planta');
  alumbrado.enfocar(new THREE.Vector3().fromBufferAttribute(posiciones,0));
  assert(capa.children.filter(n=>n.isPointLight).every(n=>n.intensity>0&&n.position.y>0));
  const pruebaPlano=()=>{
    assert(!capa.visible);assert.equal(scene.background,null);
    assert.equal(sun.intensity,3);assert.equal(hemi.intensity,2.3);
  };
  alumbrado.renderPlano(pruebaPlano);
  assert.throws(()=>alumbrado.renderPlano(()=>{pruebaPlano();throw Error('fallo de render de prueba');}),/fallo de render/);
  assert(capa.visible);assert(hemi.intensity<1);
  assert.deepEqual(world.toJSON(),modelo,'El GLB debe conservar sus materiales, nodos y transformaciones');
  botones.modoDia.onclick();
  assert.equal(botones.modoDia['aria-pressed'],'true');
  assert(!capa.visible);assert.equal(hemi.intensity,2.3);assert.equal(sun.intensity,3);
  // El editor puede retirar un conjunto entero de luminarias. Una escena
  // reducida conserva la noche y únicamente asigna luces a los focos presentes.
  const reducido=new THREE.Group(), unico=new THREE.Mesh(new THREE.BoxGeometry(1,.12,.3),new THREE.MeshBasicMaterial());
  unico.name='Luminaria';unico.position.set(1,5,3);reducido.add(unico);
  alumbrado.generar(reducido,marco);botones.modoNoche.onclick();alumbrado.enfocar(new THREE.Vector3());
  const luzUnica=capa.children.filter(n=>n.isPointLight);
  assert.equal(luzUnica.length,1);assert.equal(luzUnica[0].position.x,1);
  reducido.remove(unico);alumbrado.generar(reducido,marco);alumbrado.enfocar(new THREE.Vector3());
  assert(!capa.children.some(n=>n.isLight||n.isPoints));
  botones.modoDia.onclick();assert.equal(scene.background,null);
  return posiciones.count;
}

for(const sede of slugs) {
  const dir=new URL('./'+(sede==='azcapotzalco'?'campus':'campus-'+sede)+'/',import.meta.url);
  const leer=(f,enc)=>fs.readFile(new URL(f,dir),enc);
  const html=await leer('Visor_UAM_autonomo.html','utf8'), index=await leer('index.html','utf8');
  const mapa=h=>JSON.parse(h.match(/<script type="importmap">([\s\S]+?)<\/script>/)[1]).imports;
  const modulo=Buffer.from(mapa(html).alumbrado.split(',')[1],'base64').toString();
  assert.equal(normalizar(modulo),normalizar(codigo),'Versión portátil de '+sede);
  assert.equal(new URL(mapa(index).alumbrado,dir).href,fuente.href);
  assert.equal(normalizar(html.match(/<script type="module">([\s\S]+?)<\/script>/)[1]),normalizar(await leer('app.js','utf8')));
  for(const h of [html,index])for(const id of ['modoDia','modoNoche'])assert(h.includes('id="'+id+'"'));
  const modelo=JSON.parse(await leer('campus_editado.json','utf8'));
  let puntos=0, cantidadFaroles=0;
  for(const variante of variantes) {
    const glb='UAM_'+sede[0].toUpperCase()+sede.slice(1)+variante+'.glb';
    const bin=await leer(glb);
    const g=JSON.parse(bin.subarray(20,20+bin.readUInt32LE(12)));
    const faroles=g.nodes.filter(n=>n.name==='Farol_de_andador').length;
    if(variante)assert.equal(faroles,cantidadFaroles);
    cantidadFaroles=faroles;
    assert.equal(faroles,{iztapalapa:14,xochimilco:17}[sede]||0);
    assert(!g.extensionsUsed?.includes('KHR_lights_punctual'));
    assert(!g.nodes.some(n=>/Iluminacion_nocturna_del_visor|Aureolas_de_las_lamparas|Ventanas_encendidas/.test(n.name)));
    if(!variante)puntos=probarVista(g,modelo.unit?.plan||planoAzc);
  }
  console.log(sede+': '+puntos+' posiciones de luz, '+cantidadFaroles+' faroles nuevos; plano diurno y dos GLB comprobados.');
}
