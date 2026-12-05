import * as THREE from 'three';

// La ubicación y las proporciones interpretativas de cada conjunto se documentan en FUENTES.md.
export const vistasSegundaXoc = {
  Biblioteca_J: {titulo:'Biblioteca · cristalera, escalinata y rampa', altura:4.6, desplazamiento:[-21,11,24], fov:48},
  Patio_Cafeteria_C: {titulo:'Cafetería C · patio bajo arcos', altura:2.5, desplazamiento:[-27,16,-13], fov:46},
  Galerias_D: {titulo:'Edificio D · galerías hacia el Edén', altura:6.4, desplazamiento:[17,17,-27], fov:46},
  Ruta_de_la_Palabra_B: {titulo:'Edificio B · Ruta de la palabra', altura:1.7, desplazamiento:[13,15,-21], fov:43},
  Gimnasio_Z: {titulo:'Gimnasio Z · ingreso acristalado', altura:3.8, desplazamiento:[27,9,23], fov:46},
  Nave_Talleres_S: {titulo:'Edificio S · bóvedas de Diseño Industrial', altura:3, desplazamiento:[-29,25,17], fov:49},
  Espacio_Sonoro: {titulo:'Espacio Sonoro · estructura y plazoleta', altura:3.8, desplazamiento:[25,11,-14], fov:44},
  Jardin_Picnic: {titulo:'Jardín Picnic · Día de campo', altura:3, desplazamiento:[12,9,-20], fov:44},
};

const concrete='#bfbcb0', light='#dfdcd0', glass='#567984', blue='#2b6796';
function group(parent,name,x,z){
  const g=new THREE.Group();g.name=name;g.position.set(x,0,z);g.userData.approximate=true;parent.add(g);return g;
}
function bound(poly,{X,Z}){
  const a=poly.map(p=>X(p[0])),b=poly.map(p=>Z(p[1]));
  const x0=Math.min(...a),x1=Math.max(...a),z0=Math.min(...b),z1=Math.max(...b);
  return {x0,x1,z0,z1,x:(x0+x1)/2,z:(z0+z1)/2,w:x1-x0,d:z1-z0};
}
function beam(g,box,name,a,b,t,color){
  const u=new THREE.Vector3(...a),v=new THREE.Vector3(...b),dir=v.clone().sub(u);
  const m=box(g,name,0,0,0,t,t,dir.length(),color);
  m.position.copy(u).add(v).multiplyScalar(.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),dir.normalize());
  return m;
}
function plate(g,material,name,vertices,indices,color){
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  const m=new THREE.Mesh(geometry,material(color));m.name=name;m.receiveShadow=true;g.add(m);return m;
}
function translucent(){
  return new THREE.MeshStandardMaterial({color:'#e8e6d6',transparent:true,opacity:.42,roughness:.65,side:THREE.DoubleSide,depthWrite:false});
}
function barrel(parent,name,l,w,base,rise,{box,material},color,{open=false,bays=6}={}){
  const n=12,verts=[],ix=[],profile=i=>{const t=Math.PI*i/n;return [base+rise*Math.sin(t),w*-.5*Math.cos(t)];};
  for(let i=0;i<=n;i++){
    const [y,z]=profile(i);verts.push(-l/2,y,z,l/2,y,z);
    if(i<n){const k=i*2;ix.push(k,k+2,k+1,k+1,k+2,k+3);}
  }
  const surf=plate(parent,open?translucent:material,name,verts,ix,color);
  if(open)surf.userData.disposeMaterial=true;
  for(let j=0;j<=bays;j++)for(let i=0;i<n;i++){
    const x=l*(j/bays-.5),a=profile(i),b=profile(i+1);
    beam(parent,box,'Costilla_de_arco',[x,a[0]+.05,a[1]],[x,b[0]+.05,b[1]],open?.09:.10,open?'#bbbcb0':'#a8aaa2');
  }
  for(const i of [0,3,6,9,12]){
    const [y,z]=profile(i);
    beam(parent,box,'Correa_longitudinal',[-l/2,y+.05,z],[l/2,y+.05,z],.12,open?'#c3c2b4':'#c7c6b9');
  }
}

function library(g,length,height,{box}){
  const w=length*.93,c='#e1ddd0',stepWidth=w*.69;
  box(g,'Caja_oscura_de_vidrio',.32,(height-1.25)/2+.76,0,.63,height-1.45,w,'#384b50');
  const n=15,pitch=w/n;
  for(let j=0;j<n;j++)for(let f=0;f<4;f++){
    const z=(j+.5-n/2)*pitch,y=1.3+(f+.5)*(height-2.1)/4;
    const tone=['#6e8fa1','#4d677b','#547587','#456169'][(j*3+f)%4];
    box(g,'Paño_acristalado_biblioteca',.68,y,z,.12,(height-2.1)/4-.055,pitch-.047,tone);
  }
  for(let j=0;j<=n;j++)box(g,'Montante_biblioteca',.76,height*.52,(j-n/2)*pitch,.10,height-1.05,.075,'#afbbc0');
  for(let f=0;f<=4;f++)box(g,'Travesaño_biblioteca',.74,1.3+f*(height-2.1)/4,0,.12,.09,w,'#9aaeb4');
  box(g,'Losa_volada_concreto',1.01,height+.14,0,2.45,1.27,length+.15,c);
  for(const z of [-stepWidth*.19,stepWidth*.19]){
    box(g,'Umbral_de_vidrio',.83,1.98,z,.12,2.50,3.2,'#365363');
    box(g,'Jamba_de_acceso',.92,1.98,z,.07,2.51,.07,'#b7c2be');
  }
  box(g,'Explanada_adoquin',5.1,.24,0,9.5,.20,w+3,'#9d8b7d');
  for(let i=0;i<7;i++){
    const h=.15*(i+1),run=4.9-i*.66;
    box(g,'Escalinata_multitramo',.84+run/2,.34+h/2,0,run,h,stepWidth,'#b5b3b3');
    box(g,'Huella_marcada_azul_gris',.84+run-.09,.35+h,0,.16,.022,stepWidth,'#697d8d');
  }
  for(const z of [-stepWidth*.31,stepWidth*.33]){
    box(g,'Jardinera_de_cabeza_escalera',2.45,1.23,z,1.65,1.05,2.4,c);
    box(g,'Sustrato_jardinera',2.45,1.76,z,1.35,.09,2.05,'#7f9163');
  }
  const x=1.25,z=w*.418,d=Math.min(9,w*.22);
  const ramp=box(g,'Rampa_lateral_concreto',x,.78,z,2.0,.19,d,'#c1bfb4');
  ramp.rotation.x=.105;
  for(const t of [x-1.04,x+1.04]){
    for(let i=0;i<=4;i++){
      const along=d*(i/4-.5);box(g,'Poste_rampa_azul',t,1.31-along*.105,z+along,.075,1.10,.075,blue);
    }
    for(const y of [1.43,1.84])beam(g,box,'Pasamanos_azul',[t,y+.105*d/2,z-d/2],[t,y-.105*d/2,z+d/2],.085,blue);
  }
}

function galleriesD(g,length,storey,floors,{box}){
  const pitch=4.12,n=Math.max(1,Math.floor(length/pitch)),w=n*pitch;
  for(let f=0;f<floors;f++){
    const y=f*storey+.43;
    box(g,'Sombra_continua_tras_antepecho',.24,y+1.68,0,.34,2.41,w,'#3c4849');
    box(g,'Losa_lineal_galería',.84,y,0,1.66,.34,w+.8,light);
    if(f>0)box(g,'Antepecho_macizo_de_concreto',1.45,y+.73,0,.23,1.12,w+.8,'#bebbb0');
    for(let j=0;j<=n;j++){
      const z=(j-n/2)*pitch;
      box(g,'Montante_rehundido',.53,y+1.46,z,.40,2.75,.31,'#aaa9a1');
      if(j===n)continue;
      box(g,'Fondo_de_corredor',.44,y+1.48,z+pitch*.52,.14,2.12,1.85,'#566065');
      if(j%3===1)box(g,'Umbral_al_fondo',.61,y+.94,z+pitch*.51,.08,1.69,.84,'#6e8290');
    }
  }
  box(g,'Cornisa_horizontal_D',.80,floors*storey+.37,0,1.7,.85,w+.9,concrete);
}

function panes(g,length,height,{box},color=glass){
  const n=Math.max(1,Math.ceil(length/1.88)),pitch=length/n;
  box(g,'Cristal_corrido',.26,height*.53,0,.46,height*.73,length,color);
  box(g,'Zocalo_bajo_concreto',.30,height*.14,0,.57,height*.19,length,concrete);
  box(g,'Franja_superior_de_concreto',.34,height*.94,0,.60,height*.16,length,concrete);
  for(let i=0;i<=n;i++)box(g,'Montante_vertical',.52,height*.52,(i-n/2)*pitch,.09,height*.76,.055,'#c2c8c3');
  for(const v of [.18,.40,.66,.89])box(g,'Travesaño_de_vidrio',.54,height*v,0,.09,.07,length,'#c4cac5');
}

// Sustituye sólo los paños que tienen un rasgo reconocible en las referencias.
export function fachadaSegundaXoc(edge,b,poly,i,length,height,h) {
  if(b.id==='J'&&i===10){library(group(edge,'Biblioteca_J',0,0),length,height,h);return true;}
  if(b.id==='D'&&(i===0||i===1||i===2||i>=10)){
    const a=poly[i],q=poly[(i+1)%poly.length],dx=q[0]-a[0],dz=q[1]-a[1];
    if(dx<0&&Math.abs(dx)>5*Math.abs(dz)){
      const cl=group(edge,i===14?'Galerias_D':'Tramo_norte_D',0,0);
      galleriesD(cl,length,h.storey,b.floors,h);return true;
    }
  }
  if(b.id==='Z'&&i>=2&&i<=14){panes(edge,length,height,h,'#668e93');return true;}
  if(b.id==='C'&&(i===0||i===4||i===5)){panes(edge,length,height,h,'#556461');return true;}
  if(b.id==='S'){
    h.box(edge,'Panel_liso_taller',.13,height*.49,0,.25,height*.78,length,'#c9c9be');
    h.box(edge,'Ventana_alta_continua',.27,height*.72,0,.08,height*.33,length*.96,'#788e95');
    const n=Math.max(1,Math.ceil(length/2.45));
    for(let j=0;j<=n;j++)h.box(edge,'Bastidor_de_nave',.32,height*.72,length*(j/n-.5),.09,height*.36,.08,'#deded4');
    return true;
  }
  return false;
}

function cafeteria(parent,poly,h){
  const {box}=h,r=bound(poly,h),g=group(parent,'Patio_Cafeteria_C',r.x-3,r.z0-9.5);
  g.rotation.y=-.072;
  const l=Math.min(r.w*.82,35),d=15,shade=5.25;
  box(g,'Patio_loseta_terracota',0,.24,0,l+1.3,.18,d+2,'#985e49');
  for(let i=1;i<=8;i++)box(g,'Junta_transversal_de_adoquin',(i/9-.5)*l,.337,0,.055,.021,d,'#b37c62');
  for(let i=1;i<=6;i++)box(g,'Junta_longitudinal_de_adoquin',0,.338,(i/7-.5)*d,l,.021,.055,'#b37c62');
  for(const s of [-1,1]){
    const z=s*d/4,a=group(g,'Crujia_del_patio',0,z);
    barrel(a,'Cubierta_curva_translúcida',l,d/2,shade,2.5,h,'#ece5cf',{open:true,bays:6});
    for(let j=0;j<=4;j++)box(a,'Pilar_del_comedor',l*(j/4-.5),shade/2,.48*d/2,.22,shade,.22,'#a9aaa2');
    for(let j=0;j<5;j++){
      const x=l*((j+.5)/5-.5),zz=j%2===0?.87:-.52;
      box(a,'Mesa_blanca_del_patio',x,1.08,zz,1.78,.10,1.28,'#e9e5d6');
      box(a,'Pie_oscuro_de_mesa',x,.68,zz,.25,.72,.38,'#515250');
      for(const dir of [-1,1]){
        box(a,'Banqueta_rojo_oscuro',x,.74,zz+dir*1.04,1.72,.11,.35,'#8a4844');
        for(const x2 of [x-.57,x+.57])box(a,'Soporte_de_banquetas',x2,.55,zz+dir*1.04,.10,.36,.15,'#39423b');
      }
    }
  }
}

function gimnasio(parent,poly,height,h){
  const {box}=h;
  // El acceso se muestra hacia el espacio abierto del sector de las canchas.
  const edge=[poly[2],poly[3]].map(([x,z])=>[h.X(x),h.Z(z)]);
  const x=(edge[0][0]+edge[1][0])/2,z=(edge[0][1]+edge[1][1])/2;
  const g=group(parent,'Gimnasio_Z',x,z);
  g.rotation.y=-Math.atan2(-(edge[1][0]-edge[0][0]),edge[1][1]-edge[0][1]);
  const y=height+1.05,end=8.7,w=8;
  box(g,'Ingreso_glaseado_deportivo',.35,1.85,0,.80,2.58,w,'#4a646b');
  for(const k of [-4,-2,0,2,4])box(g,'Montante_de_ingreso',.79,1.90,k,.10,2.78,.10,light);
  const roof=box(g,'Tragaluz_claro_de_marquesina',end/2,y+.21,0,end,.10,w+1.4,light);
  roof.material=translucent();roof.userData.disposeMaterial=true;
  for(const k of [-w/2,0,w/2]){
    for(const level of [y,y-.59])beam(g,box,'Cordón_blanco_marquesina',[.16,level,k],[end,level,k],.13,'#f1eee4');
    for(let i=0;i<8;i++){
      const a=.16+(end-.16)*i/8,b=.16+(end-.16)*(i+1)/8;
      beam(g,box,'Diagonal_de_armadura',[a,y-.59*(i%2),k],[b,y-.59*((i+1)%2),k],.11,'#f1eee4');
    }
  }
  const slope=box(g,'Rampa_hacia_marquesina',4.15,.52,-1.3,7.9,.16,2.56,'#a5a5a0');
  slope.rotation.z=-.060;
  for(const t of [-2.62,.02]){
    for(let i=0;i<=4;i++)box(g,'Poste_blanco_de_rampa',.57+i*1.67,1.21-i*.1,t,.09,.98,.09,light);
    beam(g,box,'Pasamanos_claro',[.57,1.70,t],[7.27,1.3,t],.09,light);
  }
  box(g,'Firme_ingreso',5.46,.215,0,10.6,.18,10.6,'#aaa99b');
  for(const z of [-3.1,3.1])box(g,'Borde_amarillo_de_ingreso',4.1,.334,z,6,.035,.15,'#d3b554');
}

function talleres(parent,poly,height,h){
  const {box}=h;
  const a=poly.map(p=>[h.X(p[0]),h.Z(p[1])]);
  const x=a.reduce((s,p)=>s+p[0],0)/a.length,z=a.reduce((s,p)=>s+p[1],0)/a.length;
  const dx=a[1][0]-a[0][0],dz=a[1][1]-a[0][1],l=Math.hypot(dx,dz),depth=Math.hypot(a[3][0]-a[0][0],a[3][1]-a[0][1]);
  const g=group(parent,'Nave_Talleres_S',x,z);g.rotation.y=-Math.atan2(dz,dx);
  const bays=4,bw=depth/bays-.62;
  for(let j=0;j<bays;j++){
    const z=(j+.5-bays/2)*depth/bays,bay=group(g,'Bóveda_nave_'+(j+1),0,z);
    barrel(bay,'Lámina_mate_abovedada',l-.90,bw,height+.67,2.5,h,j%2?'#c1c0b5':'#b2b5b0',{bays:7});
    box(bay,'Línea_de_iluminación_cenital',0,height+3.19,0,l*.89,.08,1.15,'#d9dbcd');
    for(const s of [-1,1])box(bay,'Canalón_mate',0,height+.68,s*bw/2,l-.6,.17,.26,'#848b8a');
  }
}

function rutaPalabra(parent,poly,h){
  const {box}=h;
  const a=poly[1],b=poly[2],x=h.X((a[0]+b[0])/2)+3.2,z=h.Z((a[1]+b[1])/2);
  const g=group(parent,'Ruta_de_la_Palabra_B',x,z);
  g.rotation.y=Math.atan2(h.X(b[0])-h.X(a[0]),h.Z(b[1])-h.Z(a[1]));
  const l=56,w=2.5;
  box(g,'Suelo_permeable_del_andador',0,.333,0,w,.13,l,'#b9a58b');
  for(const x of [-w*.49,w*.49])box(g,'Ribete_lateral',x,.40,0,.15,.055,l,'#c7bba6');
  const tones=['#aa9178','#a8957d','#c9b7a3','#bca990','#ad9c84'];
  for(let i=0;i<22;i++){
    const z=l*((i+.5)/22-.5);
    for(let k=0;k<4;k++)box(g,'Módulo_de_pavimento',w*((k+.5)/4-.5),.411,z,w*.235,.03,l/22-.09,tones[(k*2+i)%tones.length]);
    if(i%4===1)for(let j=0;j<5;j++)box(g,'Marca_tipográfica_esquemática',-.7+j*.32,.437,z-.35,.20,.025,.065,'#786c5d');
  }
}

export function edificioSegundaXoc(g,b,poly,height,h){
  if(b.id==='C')cafeteria(g,poly,h);
  if(b.id==='Z')gimnasio(g,poly,height,h);
  if(b.id==='S')talleres(g,poly,height,h);
  if(b.id==='B')rutaPalabra(g,poly,h);
}

function sonido(world,x,z,{box}){
  const g=group(world,'Espacio_Sonoro',x,z),dark='#384443';
  box(g,'Plazoleta_de_piedra',0,.253,0,10,.18,9,'#a49d92');
  for(let i=-4;i<=4;i++)box(g,'Junta_de_plazoleta',i,.355,0,.05,.028,8.8,'#88867d');
  const levels=[.44,1.48,2.80,4.05,5.30,6.60,7.92],radii=[2.52,2.49,2.15,1.85,1.96,1.75,1.38],n=8;
  const p=(l,i)=>{const a=i/n*2*Math.PI+Math.PI/8,r=radii[l];return [r*Math.cos(a),levels[l],r*Math.sin(a)];};
  for(let l=0;l<levels.length;l++)for(let i=0;i<n;i++){
    beam(g,box,'Anillo_metálico',p(l,i),p(l,i+1),.10,dark);
    if(l===0)continue;
    beam(g,box,'Montante_de_celosía',p(l-1,i),p(l,i),.12,dark);
    beam(g,box,'Diagonal_de_celosía',p(l-1,i),p(l,i+1),.077,dark);
  }
  for(let i=0;i<n;i++){
    const a=i/n*2*Math.PI;
    for(const t of [-.24,0,.24])beam(g,box,'Varilla_abierta',p(5,i),[3.28*Math.cos(a)+t,7.7+(i%2)*.63,3.28*Math.sin(a)-t],.075,dark);
    const l=i%2===0?2:3,point=p(l,i);
    box(g,'Módulo_blanco_inferior',point[0],point[1],point[2],.47,.44,.47,'#e4e2d7');
  }
  for(const [x,z] of [[-.9,-.69],[1,.77],[.55,-1.12]]){
    beam(g,box,'Soporte_de_módulo_elevado',[x,7.52,z],[x,8.51,z],.10,dark);
    box(g,'Módulo_claro_superior',x,8.91,z,.86,.86,.86,'#e6e3d7');
  }
}

function picnic(world,x,z,{box,material}){
  const g=group(world,'Jardin_Picnic',x,z);
  const acero='#5e3b30',edge='#744c3e';
  const verde=new THREE.Mesh(new THREE.CircleGeometry(1,28),material('#86996e'));
  verde.name='Claro_ajardinado';verde.rotation.x=-Math.PI/2;verde.scale.set(9.2,12.4,1);
  verde.position.set(0,.128,0);verde.receiveShadow=true;g.add(verde);
  const recortes=[
    [-3.1,-1.2,.30,[[-1.2,0],[1.1,0],[.68,1.0],[.52,3.2],[1.12,4.31],[.82,5.4],[-.07,5.63],[-.73,4.91],[-.65,3.70],[-.34,2.70],[-.88,2.18]]],
    [.12,2.85,-.25,[[-1.22,0],[1.1,0],[.71,1.5],[.22,1.77],[.18,2.68],[-.31,3.34],[-.79,2.81],[-.60,1.30]]],
    [3.3,-1.0,.40,[[-.83,0],[.91,0],[.62,1.73],[.43,3.73],[.11,4.73],[-.51,4.53],[-.72,3.52],[-.48,1.85]]],
  ];
  for(const [x,z,rotation,pts] of recortes){
    const s=new THREE.Shape();
    pts.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));s.closePath();
    const mesh=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.20,bevelEnabled:false}),material(acero));
    mesh.name='Recorte_esquemático_en_acero';mesh.position.set(x,.32,z);mesh.rotation.y=rotation;mesh.castShadow=true;g.add(mesh);
    box(g,'Apoyo_bajo_oxidado',x,.27,z,2.4,.30,1.92,edge);
  }
  box(g,'Sendero_de_borde_del_jardín',-4.15,.28,-1.25,2.3,.18,20,'#b9ad9a');
  for(const [x,z,top] of [[-6.6,5.6,7.0],[5.8,5.4,6.55]]){
    const p=group(g,'Palmera_del_jardín',x,z),vs=[],ix=[];
    beam(p,box,'Fuste_de_palmera',[0,.15,0],[.28,top,0],.25,'#80634b');
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5,dx=Math.cos(a),dz=Math.sin(a),l=2.15+.25*(i%3),k=vs.length/3;
      vs.push(.28,top,0,.28+dx*l*.54+dz*.23,top+.70,dz*l*.54-dx*.23,.28+dx*l,top+.10,dz*l,.28+dx*l*.54-dz*.23,top+.70,dz*l*.54+dx*.23);
      ix.push(k,k+1,k+2,k,k+2,k+3);
    }
    plate(p,()=>new THREE.MeshStandardMaterial({color:'#527749',side:THREE.DoubleSide}),'Frondas_de_palmera',vs,ix,'#527749').userData.disposeMaterial=true;
  }
}

const plazasSegunda = [[912,672,6,5],[972,787,7,8]];
export function espacioSegundaXoc(world,h){
  sonido(world,h.X(plazasSegunda[0][0]),h.Z(plazasSegunda[0][1]),h);
  picnic(world,h.X(plazasSegunda[1][0]),h.Z(plazasSegunda[1][1]),h);
}

export function reservaArboladoSegundaXoc(x,z){
  return plazasSegunda.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d) ||
    (x>941&&x<982&&z>268&&z<299);
}
