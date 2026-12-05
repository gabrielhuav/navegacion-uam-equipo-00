import * as THREE from 'three';
import {vistasSegundaXoc} from 'xoc-segunda';

// El recorrido 360 identifica los espacios. Las medidas sirven para dibujar el
// croquis dentro de las huellas existentes. Ver FUENTES.md para cada decisión.
export const vistasXoc = {
  Velaria_Centro_Cultural: {titulo:'Velaria del Centro Cultural', altura:3.8, desplazamiento:[33,12,30], fov:45},
  Canchas_basquet_Z: {titulo:'Básquetbol junto al gimnasio Z', altura:1, desplazamiento:[33,31,35], fov:46},
  Campo_y_pista: {titulo:'Campo y pista', altura:1, desplazamiento:[45,71,-71], fov:46},
  Estancias_jardin_Eden: {titulo:'Sendero y bancas del Edén', altura:1, centro:[-9,-10], desplazamiento:[-1,20,-24], fov:47},
  Plazoleta_claustro_CyAD: {titulo:'Plazoleta del claustro de CyAD', altura:1.3, desplazamiento:[-11,26,21], fov:47},
  Arbol_de_peces_F: {titulo:'Árbol de peces · fachada oriente de F', altura:6.4, desplazamiento:[13,12,-22], fov:46},
  ...vistasSegundaXoc,
};

function grupo(parent,nombre,x,z) {
  const g=new THREE.Group();
  g.name=nombre;
  g.position.set(x,0,z);
  g.userData={approximate:true};
  parent.add(g);
  return g;
}

function superficie(parent,nombre,forma,y,color,material) {
  const mesh=new THREE.Mesh(new THREE.ShapeGeometry(forma,32),material(color));
  mesh.name=nombre;
  mesh.rotation.x=-Math.PI/2;
  mesh.position.y=y;
  mesh.receiveShadow=true;
  parent.add(mesh);
  return mesh;
}

function disco(parent,nombre,x,z,radio,y,color,material) {
  const forma=new THREE.Shape();
  forma.absarc(x,-z,radio,0,2*Math.PI,false);
  return superficie(parent,nombre,forma,y,color,material);
}

function arcoHorizontal(parent,nombre,x,z,radio,ancho,y,alto,inicio,fin,color,material) {
  const vertices=[],indices=[];
  const divisiones=Math.max(4,Math.ceil((fin-inicio)*8));
  for(let i=0;i<=divisiones;i++){
    const a=inicio+(fin-inicio)*i/divisiones;
    for(const [r,h] of [[radio-ancho/2,y],[radio-ancho/2,y+alto],[radio+ancho/2,y+alto],[radio+ancho/2,y]]){
      vertices.push(x+r*Math.cos(a),h,z+r*Math.sin(a));
    }
    if(i<divisiones){
      const k=i*4;
      for(let f=0;f<3;f++)indices.push(k+f,k+f+4,k+f+1,k+f+1,k+f+4,k+f+5);
    }
  }
  const ultimo=divisiones*4;
  indices.push(0,1,2,0,2,3,ultimo,ultimo+2,ultimo+1,ultimo,ultimo+3,ultimo+2);
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh=new THREE.Mesh(geo,material(color));mesh.name=nombre;parent.add(mesh);
  return mesh;
}

function tirante(parent,nombre,a,b,grosor,color,box) {
  const inicio=new THREE.Vector3(...a),fin=new THREE.Vector3(...b),eje=fin.clone().sub(inicio);
  const mesh=box(parent,nombre,0,0,0,grosor,grosor,eje.length(),color);
  mesh.position.copy(inicio).lerp(fin,.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),eje.normalize());
}

function marcoCuadrilatero(poly,X,Z) {
  const x=poly.map(p=>X(p[0])),z=poly.map(p=>Z(p[1]));
  const xmin=Math.min(...x),xmax=Math.max(...x),zmin=Math.min(...z),zmax=Math.max(...z);
  return {x:(xmin+xmax)/2,z:(zmin+zmax)/2,ancho:xmax-xmin,largo:zmax-zmin};
}

function celosiasVelaria(parent, punto, tramos, material) {
  // Cauce 2021, fotos de la inauguración. En el intradós se distinguen el
  // segundo cordón de los arcos, los enlaces diagonales y las barras entre arcos.
  const vertices = [], indices = [];
  const tubo = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true);
  const perfil = tubo.getAttribute('position'), vertical = new THREE.Vector3(0, 1, 0);
  const vertice = new THREE.Vector3();
  function barra(inicio, fin, radio) {
    const a = new THREE.Vector3(...inicio), b = new THREE.Vector3(...fin);
    const eje = b.clone().sub(a), largo = eje.length(), centro = a.lerp(b, .5);
    const giro = new THREE.Quaternion().setFromUnitVectors(vertical, eje.normalize());
    const base = vertices.length / 3;
    for (let i = 0; i < perfil.count; i++) {
      vertice.set(perfil.getX(i) * radio, perfil.getY(i) * largo, perfil.getZ(i) * radio);
      vertice.applyQuaternion(giro).add(centro);
      vertices.push(vertice.x, vertice.y, vertice.z);
    }
    for (const indice of tubo.index.array) indices.push(base + indice);
  }
  function inferior(s, t) {
    const [x, y, z] = punto(s, t);
    return [x * .977, y - .50, z];
  }
  for (let j = 0; j <= tramos; j++) {
    const t = j / tramos;
    for (let i = 0; i < 12; i++) {
      const s = i / 12, sig = (i + 1) / 12;
      barra(inferior(s, t), inferior(sig, t), .072);
      barra(inferior((s + sig) / 2, t), punto(s, t), .043);
      barra(inferior((s + sig) / 2, t), punto(sig, t), .043);
    }
    if (j < tramos) {
      for (const s of [.20, .50, .80]) barra(inferior(s, t), inferior(s, (j + 1) / tramos), .064);
    }
  }
  tubo.dispose();
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const celosias = new THREE.Mesh(geo, material('#b4bcbd'));
  celosias.name = 'Celosias_interiores_de_la_velaria';
  celosias.userData.approximate = true;
  parent.add(celosias);
}

export function velaria(parent,poly,altura,{X,Z,box,meshPoly,material}) {
  const m=marcoCuadrilatero(poly,X,Z);
  const g=grupo(parent,'Velaria_Centro_Cultural',m.x,m.z);
  meshPoly(parent,poly,.32,'#afc0c5','Explanada_cultural');
  const r=m.ancho*.43,l=m.largo*.46,alero=altura*1.25,cumbrera=altura*1.85;
  box(g,'Pavimento_bajo_membrana',0,.37,0,r*2,.08,l*2,'#83959a');
  const vertices=[],indices=[],tramos=5,divAncho=24,divLargo=tramos*6;
  function punto(s,t){
    const arco=(s-.5)*Math.PI,onda=Math.sin(Math.PI*((t*tramos)%1));
    return [Math.sin(arco)*(r-.45*onda),alero+Math.cos(arco)*cumbrera+1.15*onda*Math.abs(Math.sin(arco)),(t*2-1)*l];
  }
  for(let j=0;j<=divLargo;j++)for(let i=0;i<=divAncho;i++){
    vertices.push(...punto(i/divAncho,j/divLargo));
    if(i<divAncho&&j<divLargo){
      const k=j*(divAncho+1)+i,n=k+divAncho+1;
      indices.push(k,n,k+1,k+1,n,n+1);
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  const lona=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:'#faf7e8',side:THREE.DoubleSide,roughness:.86}));
  lona.userData.disposeMaterial=true;lona.name='Membrana_blanca_festoneada';lona.castShadow=true;g.add(lona);
  for(let j=0;j<=tramos;j++){
    const t=j/tramos,z=(2*t-1)*l;
    for(const lado of [-1,1]){
      tirante(g,'Apoyo_inclinado',[lado*(r-.55),.4,z],[lado*r,alero,z],.22,'#c2c7c3',box);
      box(g,'Zapata_visible',lado*(r-.55),.52,z,.65,.3,.65,'#a9a9a0');
    }
    for(let i=0;i<12;i++)tirante(g,'Arco_portante',punto(i/12,t),punto((i+1)/12,t),.17,'#aeb5b4',box);
  }
  celosiasVelaria(g, punto, tramos, material);
}

// Se sustituye la batería repetida de ventanas por el paño de concreto fotografiado.
// +X local de la arista es su normal exterior y +Z recorre el ancho del muro.
export function muralF(arista,largo,alto,{box,material}) {
  const g=grupo(arista,'Arbol_de_peces_F',0,0),h=alto+.3,w=largo*.98;
  box(g,'Pano_ciego_concreto',.18,.32+h/2,0,.5,h,w,'#c1beb3');
  for(let i=1;i<6;i++)box(g,'Junta_vertical',.44,.32+h/2,w*(i/6-.5),.025,h,.036,'#939389');
  for(let i=1;i<5;i++)box(g,'Junta_horizontal',.44,.32+h*i/5,0,.025,.035,w,'#939389');
  // Los cuerpos fusiformes y las colas se combinan en una malla ligera. La
  // silueta y el contraste permiten reconocer el lado del edificio a distancia.
  const vertices=[],indices=[];
  function pez(z,y,tamano,angulo){
    const puntos=[[-.5,0],[-.70,.16],[-.70,-.16],[-.41,0],[-.04,-.14],[.49,0],[-.04,.14]];
    const k=vertices.length/3,c=Math.cos(angulo),s=Math.sin(angulo);
    for(const [u,v] of puntos)vertices.push(.49,y+(s*u+c*v)*tamano,z+(c*u-s*v)*tamano);
    vertices.push(.61,y+s*.04*tamano,z+c*.04*tamano);
    const caras=[[0,1,2],[3,4,7],[4,5,7],[5,6,7],[6,3,7]];
    for(const [a,b,cara] of caras)indices.push(k+a,k+cara,k+b);
  }
  for(let i=0;i<17;i++)pez(Math.sin(i*.8)*.12,h*(.09+i*.048),w*.050,i%2?.12:Math.PI-.12);
  for(let nivel=0;nivel<5;nivel++)for(const lado of [-1,1]){
    const longitud=w*(.38-.051*nivel),inicio=h*(.36+.115*nivel);
    const n=7-nivel;
    for(let i=1;i<=n;i++){
      const t=i/(n+.3),z=lado*longitud*t,y=inicio+h*.12*Math.pow(t,1.36);
      const ang=lado===1?.13+.37*t:Math.PI-.13-.37*t;
      pez(z,y,w*.061,ang);
      if(i>1)pez(z-lado*.22,y+h*.054,w*.048,ang+lado*.26);
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();
  const relieve=new THREE.Mesh(geo,material('#87877b'));relieve.name='Relieve_esquematico_arbol_de_peces';g.add(relieve);
}

function jardinEden(parent,plaza,{X,Z,box,material}) {
  const [x0,z0,x1,z1]=plaza.rect,w=X(x1)-X(x0),d=Z(z1)-Z(z0);
  const g=grupo(parent,'Estancias_jardin_Eden',(X(x0)+X(x1))/2,(Z(z0)+Z(z1))/2);
  // El paseo discurre por el espacio entre dos hileras del arbolado editable.
  const eje=-w/2+15,claro=d*.16;
  box(g,'Paseo_adoquin_claro',eje,.355,0,2,.09,d-.8,'#c9c1ae');
  box(g,'Andador_transversal',eje*.25,.35,claro,w*.72,.085,1.8,'#c7bfae');
  for(const z of [-d*.30,-d*.13,d*.33]){
    for(const lado of [-1,1]){
      const x=eje+lado*3.6;
      box(g,'Pie_banca',x,.54,z,.65,.43,.8,'#a19d8c');
      box(g,'Asiento_banca',x,.82,z,.75,.18,1.7,'#d7cebb');
      box(g,'Respaldo_banca',x+lado*.3,1.16,z,.15,.56,1.7,'#c1b8a4');
    }
  }
  for(const [x,z] of [[-w/2+22,-d/2+22],[-w/2+36,-d/2+36]]){
    disco(g,'Estancia_circular',x,z,3.8,.345,'#c6bfac',material);
    for(const a of [0,Math.PI])arcoHorizontal(g,'Banca_curva_jardin',x,z,2.85,.63,.36,.54,a+.28,a+2.66,'#c9c6b7',material);
  }
}

function claustro(parent,edificios,{X,Z,material,box}) {
  const conjunto=['O','P','Q'].map(id=>edificios.find(b=>b.id===id));
  if(conjunto.some(b=>!b))return;
  // El centro se interpola entre los vértices escalonados que dan al claustro.
  const indices=[11,8,5];
  const puntos=conjunto.map((b,i)=>b.polygons?.[0]?.[indices[i]]);
  if(puntos.some(p=>!p))return;
  const x=puntos.reduce((v,p,i)=>v+X(p[0])+(conjunto[i].offsetX||0),0)/3;
  const z=puntos.reduce((v,p,i)=>v+Z(p[1])+(conjunto[i].offsetZ||0),0)/3;
  const g=grupo(parent,'Plazoleta_claustro_CyAD',x,z);
  disco(g,'Plazoleta_circular_adoquin',0,0,7.5,.335,'#b4a99b',material);
  for(const a of [.22,2.36,4.50])arcoHorizontal(g,'Pretil_claro_segmentado',0,0,7.36,.52,.35,.52,a,a+1.62,'#d7cbb6',material);
  disco(g,'Alcorque_central',0,0,1.14,.37,'#8b806b',material);
  tirante(g,'Tronco_central',[0,.38,0],[.12,4.7,.15],.24,'#716757',box);
  const copa=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),material('#7a9169'));
  copa.name='Arbol_joven_claustro';copa.position.set(.1,4.7,.1);copa.scale.set(1.6,2.1,1.4);g.add(copa);
}

function basquet(parent,poly,{X,Z,box,material}) {
  const m=marcoCuadrilatero(poly,X,Z),g=grupo(parent,'Canchas_basquet_Z',m.x,m.z);
  const ancho=Math.hypot(X(poly[1][0])-X(poly[0][0]),Z(poly[1][1])-Z(poly[0][1]));
  const largo=Math.hypot(X(poly[3][0])-X(poly[0][0]),Z(poly[3][1])-Z(poly[0][1]));
  g.rotation.y=-Math.atan2(Z(poly[1][1])-Z(poly[0][1]),X(poly[1][0])-X(poly[0][0]));
  box(g,'Borde_rojo_deportivo',0,.36,0,ancho,.08,largo,'#bd575c');
  for(const lado of [-1,1]){
    const x=lado*ancho/4,w=ancho*.43,d=largo*.9;
    box(g,'Cancha_azul',x,.41,0,w,.04,d,'#487a9c');
    for(const lateral of [-1,1])box(g,'Linea_lateral',x+lateral*w*.48,.44,0,.12,.025,d*.97,'#eee6d9');
    box(g,'Linea_media',x,.44,0,w*.96,.025,.12,'#eee6d9');
    arcoHorizontal(g,'Circulo_central',x,0,w*.115,.14,.438,.024,0,2*Math.PI,'#eee6d9',material);
    for(const extremo of [-1,1]){
      const fondo=extremo*d*.48,tablero=fondo-extremo*1.22;
      box(g,'Linea_fondo',x,.44,fondo,w*.96,.025,.12,'#eee6d9');
      box(g,'Pintura_roja_zona',x,.439,fondo-extremo*2.2,w*.32,.021,4.3,'#b75860');
      const inicio=extremo===1?Math.PI:0;
      arcoHorizontal(g,'Arco_de_tiro',x,fondo,w*.40,.14,.454,.025,inicio,inicio+Math.PI,'#eee6d9',material);
      box(g,'Poste_canasta',x,1.97,fondo+extremo*.48,.14,3.1,.14,'#737d81');
      tirante(g,'Brazo_canasta',[x,3.35,fondo+extremo*.48],[x,3.65,tablero],.12,'#737d81',box);
      box(g,'Tablero',x,3.73,tablero,1.7,1.05,.12,'#d9ded9');
      arcoHorizontal(g,'Aro',x,tablero-extremo*.34,.28,.085,3.28,.09,0,2*Math.PI,'#a74c3d',material);
    }
  }
}

function campo(parent,poly,{X,Z,box,material}) {
  const p=poly.map(([x,z])=>new THREE.Vector2(X(x),Z(z)));
  // El polígono 0 incluye también el gimnasio. Se usa su franja oriental,
  // donde el plano y la vista aérea colocan el campo longitudinal.
  const a=p[0].clone().lerp(p[1],.80),b=p[3].clone().lerp(p[2],.80),centro=a.lerp(b,.49);
  const g=grupo(parent,'Campo_y_pista',centro.x,centro.y);
  g.rotation.y=Math.atan2(p[2].x-p[1].x,p[2].y-p[1].y);
  const ancho=p[2].distanceTo(p[3])*.33,largo=p[1].distanceTo(p[2])*.62,r=ancho*.22;
  function firme(w,d,radio,y,color,nombre){
    const s=new THREE.Shape(),x=w/2,z=d/2;
    s.moveTo(-x+radio,-z);s.lineTo(x-radio,-z);s.quadraticCurveTo(x,-z,x,-z+radio);
    s.lineTo(x,z-radio);s.quadraticCurveTo(x,z,x-radio,z);s.lineTo(-x+radio,z);
    s.quadraticCurveTo(-x,z,-x,z-radio);s.lineTo(-x,-z+radio);s.quadraticCurveTo(-x,-z,-x+radio,-z);
    superficie(g,nombre,s,y,color,material);
  }
  firme(ancho,largo,r,.36,'#c5a873','Bordillo_de_pista');
  firme(ancho-.64,largo-.64,r-.32,.37,'#795f4b','Pista_de_trote');
  firme(ancho-4.1,largo-4.1,r-1.8,.38,'#679351','Campo_de_cesped');
  const w=ancho*.76,d=largo*.79,cal='#cdcfad';
  for(const e of [-1,1]){
    box(g,'Banda_de_campo',e*w/2,.4,0,.17,.025,d,cal);
    box(g,'Linea_de_meta',0,.4,e*d/2,w,.025,.17,cal);
    for(const s of [-1,1]){
      box(g,'Poste_porteria',s*3.15,1.57,e*d/2,.14,2.37,.14,'#ecece0');
      tirante(g,'Tirante_porteria',[s*3.15,2.73,e*d/2],[s*3.15,.42,e*(d/2+1.3)],.085,'#c9cebe',box);
    }
    box(g,'Travesano_porteria',0,2.73,e*d/2,6.43,.14,.14,'#ecece0');
  }
  box(g,'Medio_campo',0,.4,0,w,.025,.17,cal);
  arcoHorizontal(g,'Circulo_del_campo',0,0,w*.15,.16,.40,.024,0,2*Math.PI,cal,material);
}

export function espaciosXoc(world,data,herramientas) {
  const eden=data.plazas.find(p=>p.name==='Jardín Edén');
  if(eden)jardinEden(world,eden,herramientas);
  if(data.courts?.[0]?.length===4)campo(world,data.courts[0],herramientas);
  if(data.courts?.[1]?.length===4)basquet(world,data.courts[1],herramientas);
  claustro(world,data.buildings,herramientas);
}
