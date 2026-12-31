import * as THREE from 'three';

// Interpretación geométrica ligera. Fuentes y límites: INVESTIGACION.md.
export function createLermaArchitecture(ctx){
 const {data,world,X,Z,box,material,meshPoly,line,label,tree,registerEditable}=ctx;
 const H=data.storeyHeight;
 // Cemento cálido y áridos discretos, sin atribuir especificaciones de obra.
 const paving={concrete:'#c8c1ae',edge:'#ab9f89',base:'#aba58b',joint:'#b3aa96',apron:'#bcb6a3',fill:'#a9b491'};
 function volume(parent,poly,y,height,color,name,holes=[]){
  const shape=new THREE.Shape();poly.forEach((p,i)=>i?shape.lineTo(X(p[0]),-Z(p[1])):shape.moveTo(X(p[0]),-Z(p[1])));shape.closePath();
  for(const outline of holes){
   const hole=new THREE.Path();outline.forEach((p,i)=>i?hole.lineTo(X(p[0]),-Z(p[1])):hole.moveTo(X(p[0]),-Z(p[1])));hole.closePath();shape.holes.push(hole);
  }
  const mesh=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false}),material(color));mesh.rotation.x=-Math.PI/2;mesh.position.y=y;mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);
 }
 function clip(poly,cut,less){const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],da=(less?-1:1)*cut(a),db=(less?-1:1)*cut(b);if(da>=0)out.push(a);if((da>=0)!==(db>=0)){const t=da/(da-db);out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);}}return out;}
 // The long hall is slightly oblique. Split off its lower return parallel to the courtyard wall.
 function frontCut(poly,datum){
  const edges=poly.map((a,i)=>[a,poly[(i+1)%poly.length]]).filter(([a,b])=>Math.abs(b[0]-a[0])>65);
  if(!edges.length)return p=>p[1]-datum;
  const [a,b]=edges.sort((u,v)=>(v[0][1]+v[1][1])-(u[0][1]+u[1][1]))[0];
  return p=>p[1]-a[1]-(p[0]-a[0])*(b[1]-a[1])/(b[0]-a[0])-.03;
 }
 function glazedPortico(face,b,height,length,bays){
  const bay=length/bays,level=height/b.floors;
  const centers=[Math.floor(bays*.31),Math.floor(bays*.79)].map(i=>(i+.5)*bay-length/2);
  for(const center of centers){
   const width=bay*1.48,h=height-.55;
   box(face,'Atrio_acristalado_'+b.id,.55,.25+h/2,center,.18,h,width,'#496776');
   for(const side of [-1,1])box(face,'Jamba_profunda_del_atrio',.66,.25+h/2,center+side*width/2,1.1,h,.31,'#d6d1c0');
   for(let f=0;f<b.floors;f++){
    box(face,'Antepecho_del_atrio',.7,.36+(f+.94)*level,center,.12,.38,width,'#adc0bf');
   }
   for(const fraction of [-.25,0,.25])box(face,'Montante_del_atrio',.71,.25+h/2,center+fraction*width,.12,h,.10,'#c8d1ce');
   box(face,'Dintel_del_atrio',.79,height+.14,center,1.25,.45,width+.6,'#d6d1c0');
  }
  const baseHeight=Math.min(2.88,level-.25);
  for(let j=0;j<bays;j++){
   const z=-length/2+(j+.5)*bay;
   if(centers.some(c=>Math.abs(c-z)<bay))continue;
   box(face,'Zocalo_sombreado_del_portico',-.62,.25+baseHeight/2,z,.16,baseHeight,bay-.78,'#8b8885');
   box(face,'Ventana_bajo_el_portico',-.51,2.42,z,.11,.76,bay*.52,'#71838a');
  }
  // Columnas delante del cancel, no tabiques entre las columnas (000173/000250/000253).
  box(face,'Pavimento_dentro_del_portico_G',-.27,.271,0,1.72,.048,length-.8,paving.concrete);
  box(face,'Plafon_continuo_del_portico_G',-.32,level+.23,0,1.75,.09,length-.8,'#e0ddd0');
  for(let j=0;j<bays;j++){
   const z=-length/2+(j+.5)*bay;
   if(centers.some(c=>Math.abs(c-z)<bay))continue;
   box(face,'Luminaria_lineal_bajo_portico_G',-.06,level+.17,z,.14,.055,1.0,'#f1e7d4');
  }
 }
 function canopyF(face,length){
  // Lámina a un agua al pie del retorno, dentro de la franja anterior al andador.
  const center=length*.15,half=7.2,inner=.15,outer=2.45,h0=3.01,h1=2.63;
  const vertices=[inner,h0,center-half,outer,h1,center-half,inner,h0,center+half,outer,h1,center+half];
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geometry.setIndex([0,2,1,2,3,1]);geometry.computeVertexNormals();
  const sheet=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:'#66665d',side:THREE.DoubleSide,roughness:.85}));
  sheet.name='Marquesina_a_un_agua_del_retorno_F';sheet.castShadow=true;sheet.userData.disposeMaterial=true;face.add(sheet);
  box(face,'Fascia_de_la_marquesina_F',outer,h1-.04,center,.12,.19,2*half,'#4a4e49');
  for(const z of [center-half+.35,center,center+half-.35]){
   box(face,'Pie_de_la_marquesina_F',outer-.17,h1/2+.1,z,.12,h1-.20,.12,'#6a6d61');
   beam(face,'Perfil_inferior_de_la_marquesina_F',[inner,h0-.1,z],[outer,h1-.1,z],.085,'#595e58');
  }
  box(face,'Zoclo_bajo_del_retorno_F',.12,.41,center,.15,.29,half*2,'#aaa79b');
 }
 function casetaFront(face,length,height,index){
  const wall='#e1e2d7', trim='#788578';
  // IMG_1132/1134: caseta baja; no modelar la nueva portada con una foto anterior.
  if(index===1){
   box(face,'Puerta_de_la_caseta',.11,1.52,-1,.17,2.52,1.22,'#aeb6aa');
   box(face,'Vidrio_de_la_puerta_de_caseta',.22,1.99,-1,.06,1.22,.91,'#5c7172');
   box(face,'Ventana_de_vigilancia',.12,1.92,1.02,.17,1.27,1.84,'#607777');
   box(face,'Alfeizar_caseta',.22,1.27,1.02,.28,.09,2.0,trim);
   box(face,'Tejadillo_de_la_caseta',.57,height-.43,0,1.28,.14,length-.1,wall);
   box(face,'Pavimento_al_pie_de_la_caseta',.64,.18,0,1.18,.25,length-.1,paving.concrete);
  }else{
   box(face,'Ventana_lateral_de_vigilancia',.13,1.93,0,.19,1.09,Math.min(2.1,length-.7),'#677d7d');
   box(face,'Antepecho_de_la_caseta',.07,.46,0,.16,.42,length,'#9da798');
  }
  box(face,'Remate_de_caseta',.12,height+.30,0,.34,.18,length,trim);
 }
 function moduloCorrugadoA2(face,length,height,first){
  // El revestimiento se identifica en la panorámica exterior 000510. El vano no se localiza.
  const top=first?1.10:Math.min(1.60,height-.75),count=Math.floor((length-.2)/.43);
  box(face,'Zoclo_de_la_barra_ligera_A2',.15,.44,0,.19,.38,length-.12,'#8e9788');
  box(face,'Banda_clara_acanalada_A2',.062,.68+top/2,0,.124,top,length-.17,'#dbddd0');
  for(let j=0;j<count;j++){
   const z=(j+.5-count/2)*.43;
   box(face,'Relieve_de_chapa_A2',.122,.68+top/2,z,.032,top,.079,j%3?'#c9cdc0':'#bfc5b7');
  }
 }
 function facade(parent,poly,height,b,permanent){
  const winding=Math.sign(poly.reduce((s,p,i)=>{const q=poly[(i+1)%poly.length];return s+p[0]*q[1]-q[0]*p[1];},0));
  for(let i=0;i<poly.length;i++){
   const a=poly[i],q=poly[(i+1)%poly.length],dx=X(q[0])-X(a[0]),dz=Z(q[1])-Z(a[1]),length=Math.hypot(dx,dz);if(length<2)continue;
   const face=new THREE.Group();face.name=b.id+'_fachada_'+i;face.position.set((X(a[0])+X(q[0]))/2,0,(Z(a[1])+Z(q[1]))/2);face.rotation.y=Math.atan2(dx,dz)+(winding<0?Math.PI:0);parent.add(face);
   if(b.id==='CASETA'){casetaFront(face,length,height,i);continue;}
   const n=Math.max(1,Math.round(length/(permanent?5:4))),bay=length/n,levels=Math.max(1,Math.round(height/H)),floorHeight=height/levels;
   const galleryG=b.id==='G'&&Math.abs(dx)>65&&-dx*winding>0&&height>H*2;
   for(let f=0;f<levels;f++){
    if(galleryG&&f===0)continue;
    const y=.25+f*floorHeight+(permanent?2:1.9);
    for(let j=0;j<n;j++){
     const upper=permanent&&levels>=3&&f>=levels-2;
     const z=-length/2+(j+.5)*bay,ww=permanent?Math.min(upper?1.35:2.7,bay-.65):bay-.65;
     box(face,b.id+'_ventana_nivel_'+f,.13,y,z,.16,permanent?1.65:1.25,ww,permanent?'#6b8084':'#819a96');
     box(face,'Parteluz',.25,y,z,.08,permanent?1.65:1.25,.07,'#b5c3be');
     box(face,'Dintel',.25,y+.86,z,.2,.12,ww+.16,permanent?'#c9c9bb':'#e4e6dc');
    }
    if(permanent)box(face,'Trabe_de_concreto',.35,.25+(f+1)*floorHeight-.25,0,.8,.55,length,'#dddfd8');
   }
   const columnHeight=permanent&&levels>=3?height-2*floorHeight:height;
   for(let j=0;j<=n;j++)box(face,permanent?'Columna_de_concreto':'Poste_modulo',permanent?.38:.15,columnHeight/2+.25,-length/2+j*bay,permanent?.75:.18,columnHeight,permanent?.65:.18,permanent?'#dddfd8':'#648077');
   box(face,'Pretil',.1,height+.48,0,.34,.45,length,permanent?'#d7d9d2':'#b9c7bb');
   if(galleryG){
    glazedPortico(face,b,height,length,n);
   }else if(permanent&&Math.abs(dx)>65&&height>H*2){
    // Núcleo vertical visible en las fotos; posición/reparto aproximados.
    const hh=height-.5;box(face,b.id+'_nucleo_acristalado',.82,.25+hh/2,0,.15,hh,5.8,'#4d7179');
    for(let z=-2.9;z<=2.91;z+=1.45)box(face,'Montante_nucleo',.96,.25+hh/2,z,.1,hh,.09,'#b7c8c3');
    for(let y=.25;y<height;y+=floorHeight/2)box(face,'Travesano_nucleo',.96,y,0,.1,.1,5.8,'#b7c8c3');
   }
   if(b.id==='F'&&height<=H*1.1&&dx>23&&dz< -19)canopyF(face,length);
   if(b.id==='A2')moduloCorrugadoA2(face,length,height,length>18);
   // Lado de las canchas, donde las barras de servicios se leen como un borde bajo continuo.
   if((b.id==='B6'&&-dx*winding>8)||(b.id==='B7'&&-dx*winding< -8)){
    box(face,'Faldon_claro_hacia_las_canchas_'+b.id,.16,height+.19,0,.32,.30,length,'#dfe2d6');
    box(face,'Zoclo_hacia_las_canchas_'+b.id,.10,.48,0,.22,.45,length,'#a5ada1');
   }
  }
 }
 function lightRoof(parent,building,poly,height){
  volume(parent,poly,height+.25,.16,building.roof,'Cubierta_ligera_clara');
  if(poly.length===4&&building.id!=='CASETA'){
   // Los hastiales siguen los dos extremos cortos de la huella OSM.
   const lengths=poly.map(([x,z],i)=>Math.hypot(x-poly[(i+1)%4][0],z-poly[(i+1)%4][1]));
   const start=lengths[0]+lengths[2]<=lengths[1]+lengths[3]?0:1;
   const [a,b,c,d]=Array.from({length:4},(_,i)=>poly[(start+i)%4]);
   const corner=([x,z])=>[X(x),height+.4,Z(z)];
   const ridge=(p,q)=>[X((p[0]+q[0])/2),height+.95,Z((p[1]+q[1])/2)];
   const verts=[corner(a),corner(d),ridge(a,b),ridge(d,c),corner(b),corner(c)];
   const geometry=new THREE.BufferGeometry();
   geometry.setAttribute('position',new THREE.Float32BufferAttribute(verts.flat(),3));
   const upward=(d[1]-a[1])*(b[0]-a[0])-(d[0]-a[0])*(b[1]-a[1])>0;
   geometry.setIndex(upward?[0,1,2,1,3,2,2,3,4,3,5,4]:[0,2,1,1,2,3,2,4,3,3,4,5]);
   geometry.computeVertexNormals();const m=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:'#e4e7da',side:THREE.DoubleSide,roughness:.8}));m.name='Techo_suave_dos_aguas';m.userData.disposeMaterial=true;parent.add(m);
  }
 }
 function renderBuilding(b,parent){
  const height=b.floors*H,permanent=b.detail==='permanent',parts=[];
  for(const poly of b.polygons){
   if(permanent&&b.architecture.frontCutZ!==undefined){const cut=frontCut(poly,b.architecture.frontCutZ+390);parts.push({poly:clip(poly,cut,true),height},{poly:clip(poly,cut,false),height:height*b.architecture.frontRatio});}
   else parts.push({poly,height});
  }
  for(const part of parts){
   const {poly,height}=part;if(poly.length<3)continue;
   if(permanent&&height>H*1.1){
    const center=poly.reduce((s,p)=>[s[0]+p[0]/poly.length,s[1]+p[1]/poly.length],[0,0]);
    const inset=poly.map(p=>{const d=Math.hypot(p[0]-center[0],p[1]-center[1]);return [p[0]+(center[0]-p[0])/Math.max(d,1),p[1]+(center[1]-p[1])/Math.max(d,1)];});
    volume(parent,inset,.25,H,'#99959f','PB_retranqueada_lila');volume(parent,poly,H+.25,height-H,'#d7d9d2','Cuerpo_alto_de_concreto');
   }else volume(parent,poly,.25,height,permanent?'#cccbbd':b.detail==='cife'?'#bcc7c4':'#d5ddd2','Cuerpo_'+b.detail);
   facade(parent,poly,height,b,permanent);
   if(b.detail==='light')lightRoof(parent,b,poly,height);else volume(parent,poly,height+.25,.18,b.roof,'Azotea_terracota');
  }
  if(b.architecture?.roofAccents){
   const remates=new THREE.Group();remates.name='Remates_lila_'+b.id;remates.userData={approximate:true,reference:'Fotos de Gabriel, 18 octubre 2026; volumen y posición estimados'};parent.add(remates);
   for(const [i,a]of b.architecture.roofAccents.entries()){const r=a.rect;box(remates,'Remate_superior_lila_'+i,X((r[0]+r[2])/2),height+.25+a.height/2,Z((r[1]+r[3])/2),r[2]-r[0],a.height,r[3]-r[1],a.color);}
  }
  parent.userData.legacyId=b.legacyId;parent.userData.detail=b.detail;parent.userData.heightEvidence=b.heightEvidence;
 }
 function curvedSportsRoof(){
  const cfg=data.sportsRoof,r=cfg.rect,x=X((r[0]+r[2])/2),z=Z((r[1]+r[3])/2),w=r[2]-r[0],d=r[3]-r[1],g=new THREE.Group();g.name='Arco_techo_canchas_Lerma';g.position.set(x,0,z);g.userData={approximate:true,source:cfg.source};world.add(g);
  const vertices=[],indices=[],segments=24;
  for(let i=0;i<=segments;i++){const t=i/segments,xx=-w/2+w*t,yy=cfg.eaves+cfg.rise*Math.sin(Math.PI*t);vertices.push(xx,yy,-d/2,xx,yy,d/2);if(i<segments){const n=2*i;indices.push(n,n+2,n+1,n+1,n+2,n+3);}}
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);geometry.computeVertexNormals();const roof=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:'#d8dfd7',side:THREE.DoubleSide,roughness:.55,metalness:.1}));roof.name='Lamina_curva_blanca';roof.castShadow=true;roof.userData.disposeMaterial=true;g.add(roof);
  for(let zz=-d/2;zz<=d/2+.1;zz+=d/5){
   for(const xx of [-w/2,w/2]){
    box(g,'Columna_arco',xx,cfg.eaves/2,zz,.33,cfg.eaves,.36,'#e4e4db');
    box(g,'Pintura_oscura_del_fuste',xx,.9,zz,.36,1.8,.39,'#474b48');
   }
   const pts=Array.from({length:segments+1},(_,i)=>new THREE.Vector3(-w/2+w*i/segments,cfg.eaves+cfg.rise*Math.sin(Math.PI*i/segments)-.15,zz));const rib=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.075,5,false),material('#70857c'));rib.name='Costilla_arco';g.add(rib);
  }
  for(const xx of [-w/2,w/2]){
   for(const y of [cfg.eaves-1,cfg.eaves])box(g,'Cordon_de_celosia',xx,y,0,.18,.15,d,'#e3e3da');
   for(let j=0;j<20;j++){
    const za=-d/2+j*d/20,zb=za+d/20;
    beam(g,'Diagonal_de_celosia',[xx,cfg.eaves-(j%2),za],[xx,cfg.eaves-(1-j%2),zb],.10,'#dde0d9');
   }
  }
  // Correas bajo la lámina y empalme de las dos bahías deportivas. No añaden apoyos en el piso.
  for(let j=1;j<8;j++){
   const t=j/8, xx=-w/2+w*t,yy=cfg.eaves+cfg.rise*Math.sin(Math.PI*t)-.12;
   box(g,'Correa_longitudinal_del_arco',xx,yy,0,.12,.15,d,'#a6afa7');
  }
  for(const zz of [-d/2+.18,d/2-.18]){
   const curve=new THREE.CatmullRomCurve3(Array.from({length:segments+1},(_,i)=>new THREE.Vector3(-w/2+w*i/segments,cfg.eaves+cfg.rise*Math.sin(Math.PI*i/segments)-.03,zz)));
   const edge=new THREE.Mesh(new THREE.TubeGeometry(curve,24,.12,5,false),material('#828f87'));
   edge.name='Remate_curvo_de_testero';g.add(edge);
  }
 }
 function beam(group,name,a,b,thickness,color){
  const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.sub(start);
  const mesh=box(group,name,start.x+delta.x/2,start.y+delta.y/2,start.z+delta.z/2,thickness,delta.length(),thickness,color);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
 }
 function basketballBackboard(x,z,direction){
  // La fotografía de la cancha muestra un tablero transparente con cerco blanco.
  const board=box(world,'Tablero_canasta',x,3.47,z,1.80,1.04,.10,'#d4e1db');
  board.material=new THREE.MeshStandardMaterial({color:'#d4e1db',roughness:.3,transparent:true,opacity:.16,depthWrite:false});
  board.userData.disposeMaterial=true;
  board.castShadow=false;
  function outline(name,width,height,centerY,thickness){
   const front=z+direction*.057;
   for(const sign of [-1,1]){
    box(world,name,x,centerY+sign*(height-thickness)/2,front,width,thickness,.024,'#eeece2');
    box(world,name,x+sign*(width-thickness)/2,centerY,front,thickness,height-2*thickness,.024,'#eeece2');
   }
  }
  outline('Marco_del_tablero',1.80,1.04,3.47,.045);
  outline('Recuadro_de_tiro',.59,.45,3.40,.038);
 }
 function courtDetails(){
  for(const [i,p]of data.courts.entries()){
   const xs=p.map(q=>X(q[0])),zs=p.map(q=>Z(q[1])),xmin=Math.min(...xs),xmax=Math.max(...xs),zmin=Math.min(...zs),zmax=Math.max(...zs),xc=(xmin+xmax)/2,zc=(zmin+zmax)/2;
   meshPoly(world,p,.32,i===2?'#72884e':'#74977b',i===2?'Cancha_futbol':'Cancha_basquet_'+i);
   if(i<2){
    box(world,'Pista_ocre_bajo_el_arco',xc,.334,zc,xmax-xmin-3.3,.016,zmax-zmin-3.2,'#ba8954');
    for(const sign of [-1,1]){
     const y=zc+sign*9,attack=zc+sign*3;
     line(world,[[xc-4.5,zc],[xc-4.5,y],[xc+4.5,y],[xc+4.5,zc]],'#e9db89',.105,.368);
     line(world,[[xc-4.5,attack],[xc+4.5,attack]],'#e9db89',.105,.368);
    }
   }
   line(world,[[xmin+.4,zmin+.4],[xmax-.4,zmin+.4],[xmax-.4,zmax-.4],[xmin+.4,zmax-.4],[xmin+.4,zmin+.4]],'#f1e9ce',.13,.36);line(world,[[xmin,zc],[xmax,zc]],'#f1e9ce',.13,.36);
   const rad=i===2?4.8:1.8;line(world,Array.from({length:33},(_,j)=>[xc+rad*Math.cos(j*Math.PI/16),zc+rad*Math.sin(j*Math.PI/16)]),'#f1e9ce',.13,.36);
   for(const zz of [zmin+.9,zmax-.9]){
    if(i<2){
     const direction=Math.sign(zc-zz),r=data.sportsRoof,rel=(xc-X(r.rect[0]))/(r.rect[2]-r.rect[0]);
     const top=r.eaves+r.rise*Math.sin(Math.PI*rel)-.15;
     for(const side of [-1,1])beam(world,'Tirante_del_tablero',[xc+side*.8,top,zz+direction*2],[xc+side*.55,3.72,zz],.085,'#525953');
     basketballBackboard(xc,zz,direction);
     const ring=new THREE.Mesh(new THREE.TorusGeometry(.24,.037,6,20),material('#aa543b'));
     ring.name='Aro_suspendido';ring.rotation.x=Math.PI/2;ring.position.set(xc,3.18,zz+direction*.31);world.add(ring);
    }else{
     const towardCenter=Math.sign(zc-zz);
     for(const xx of [xc-3.5,xc+3.5])box(world,'Porteria_futbol',xx,1.15,zz,.12,2.3,.12,'#e2e6d5');
     box(world,'Travesano_porteria',xc,2.3,zz,7,.12,.12,'#e2e6d5');
     for(const [halfWidth,depth] of [[9,4],[15,10]])line(world,[[xc-halfWidth,zz],[xc-halfWidth,zz+towardCenter*depth],[xc+halfWidth,zz+towardCenter*depth],[xc+halfWidth,zz]],'#e8e4c7',.16,.36);
    }
   }
  }
 }
 function solarLamp(x,z){const g=new THREE.Group();g.name='Luminaria_solar';world.add(g);box(g,'Poste',x,3,z,.1,6,.1,'#657870');box(g,'Soporte_panel_solar',x,6.055,z,.08,.11,.08,'#657870');box(g,'Panel_solar',x,6.15,z,.9,.08,.55,'#3d5760');box(g,'Luminaria',x+.28,5.8,z,.7,.12,.23,'#dee5d4');}
 // Original outlines. The two sides of each letter belong to a single solid.
 function signLetters(group){
  const letters=new THREE.Group();letters.name='Rotulo_SOY_uam';group.add(letters);
  const origin=-8.8,scaleX=3.53,scaleY=2.96;
  function glyph(name,start,outline,counter){
   const shape=new THREE.Shape();outline(shape);
   if(counter){const hole=new THREE.Path();counter(hole);shape.holes.push(hole);}
   const mesh=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.48,bevelEnabled:false,curveSegments:8}),material('#f8f5ed'));
   mesh.name='Letra_'+name;mesh.castShadow=true;mesh.receiveShadow=true;
   mesh.geometry.computeBoundingBox();
   mesh.scale.set(scaleX,scaleY,1);mesh.position.set(origin+start*scaleX,.77-mesh.geometry.boundingBox.min.y*scaleY,-.24);letters.add(mesh);
  }
  glyph('S',0,s=>{
   s.moveTo(.69,.89);s.bezierCurveTo(.38,1.13,.01,1.0,.01,.72);s.bezierCurveTo(.01,.48,.23,.43,.43,.35);
   s.bezierCurveTo(.67,.25,.40,.10,.11,.30);s.lineTo(0,.12);s.bezierCurveTo(.28,-.09,.73,-.02,.75,.28);
   s.bezierCurveTo(.77,.52,.58,.59,.34,.68);s.bezierCurveTo(.09,.77,.37,.91,.58,.74);s.closePath();
  });
  glyph('O',.82,s=>s.absellipse(.41,.50,.40,.50,0,Math.PI*2,false),h=>h.absellipse(.41,.50,.196,.287,0,Math.PI*2,true));
  glyph('Y',1.71,s=>{s.moveTo(0,1);for(const p of [[.23,1],[.43,.59],[.63,1],[.86,1],[.54,.37],[.54,0],[.32,0],[.32,.37]])s.lineTo(...p);s.closePath();});
  glyph('u',2.76,s=>{s.moveTo(.02,.79);s.lineTo(.23,.79);s.lineTo(.23,.31);s.bezierCurveTo(.23,.10,.53,.11,.53,.34);s.lineTo(.53,.79);s.lineTo(.74,.79);s.lineTo(.74,0);s.lineTo(.55,0);s.lineTo(.55,.08);s.bezierCurveTo(.36,-.09,.02,-.01,.02,.27);s.closePath();});
  glyph('a',3.57,s=>{s.moveTo(.03,.64);s.bezierCurveTo(.22,.89,.71,.85,.71,.54);s.lineTo(.71,0);s.lineTo(.51,0);s.lineTo(.51,.08);s.bezierCurveTo(.28,-.10,.01,0,.01,.23);s.bezierCurveTo(.01,.45,.23,.52,.51,.52);s.bezierCurveTo(.50,.70,.27,.67,.15,.54);s.closePath();},h=>{h.moveTo(.51,.37);h.bezierCurveTo(.20,.38,.14,.17,.33,.17);h.bezierCurveTo(.47,.17,.51,.24,.51,.37);h.closePath();});
  glyph('m',4.36,s=>{s.moveTo(0,0);s.lineTo(0,.78);s.lineTo(.19,.78);s.lineTo(.19,.68);s.bezierCurveTo(.32,.86,.54,.84,.64,.67);s.bezierCurveTo(.81,.89,1.11,.82,1.11,.53);s.lineTo(1.11,0);s.lineTo(.9,0);s.lineTo(.9,.48);s.bezierCurveTo(.9,.68,.68,.65,.68,.46);s.lineTo(.68,0);s.lineTo(.47,0);s.lineTo(.47,.48);s.bezierCurveTo(.47,.68,.21,.66,.21,.44);s.lineTo(.21,0);s.closePath();});
  // Center the complete wordmark on its plinth, including the broad final m.
  letters.scale.x=.90;
  letters.position.x=-.76;
 }
 function plazaG(){
  const plaza=new THREE.Group();plaza.name='Explanada_G';world.add(plaza);
  // 000173/000251/000252/000254: un solado continuo al pie de la galería,
  // con los atrios, el jardín y el rótulo como partes de la misma explanada.
  // La banda llega al paramento real de G, sin crecer la huella del edificio.
  const facadeWest=[1058.667,169.831],facadeEast=[1195.194,171.356];
  const alongFront=x=>facadeWest[1]+(facadeEast[1]-facadeWest[1])*(x-facadeWest[0])/(facadeEast[0]-facadeWest[0]);
  const portico=[facadeWest,facadeEast,[1195.14,176.38],[1180.27,188.75],[1163.98,188.75],[1152.6,194.5],
   [1134.7,197.67],[1119.9,197.98],[1110,194.6],[1093,181.35],[1086.752,180.696],[1065.36,194.63],[1058.667,189.32]];
  const garden=[[1098.65,180.696],[1161.6,180.696],[1148.6,187.08],[1140,185.5],[1110,186.4],[1108.6,187.45]];
  surface(plaza,portico,.291,paving.concrete,'Pavimento_continuo_de_la_explanada_G',.1,[garden]);
  // Andador existente bajo el retorno de F y llegada al pórtico. Los dos
  // quiebros se apoyan en el mismo plano duro en vez de acabar en el césped.
  const returnF=[[954.942,218.267],[982.817,192.763],[983.02,186.04],[1058.667,185.44],[1065.36,194.63],
   [988.4,193.65],[955.9,222.1],[951.738,221.57]];
  surface(plaza,returnF,.282,paving.concrete,'Solado_del_retorno_F_y_entrega_a_G',.1);
  // La junta longitudinal sigue el pie de los pilares oblicuos.
  seam(plaza,[1060,alongFront(1060)+2.64],[1194.8,alongFront(1194.8)+2.64],.293);
  for(let x=1063;x<1194;x+=5.45)seam(plaza,[x,alongFront(x)+.15],[x,alongFront(x)+5.9],.293);
  for(const x of [995,1010,1025,1040,1055])seam(plaza,[x,186.04-(x-983.02)*.008],[x,193.65+(x-988.4)*.012],.283);
  // 000252/000254: losas y canto curvo junto a las letras conservadas.
  const edge=[[1110,194.6],[1114.0,196.14],[1118.5,197.63],[1123,198.7],[1128.8,198.34],[1134.7,197.67],[1141.5,196.63],[1148.2,195.46],[1153,194.4]];
  const dressed=[[1110,186.4],[1140,185.5],...edge.slice().reverse()];
  surface(plaza,dressed,.32,'#cdc5b4','Solado_con_borde_curvo_junto_a_SOY_uam',.239);
  for(const [a,b]of [
   [[1114.3,186.41],[1114.4,195.93]],
   [[1120.9,186.23],[1121.1,197.85]],
   [[1127.4,186.05],[1127.8,198.16]],
   [[1134.8,185.87],[1135.3,197.34]],
   [[1141.4,186.67],[1141.8,196.41]],
   [[1147.3,190.6],[1147.6,195.4]],
   [[1110.4,192.6],[1149.7,192.2]]
  ]) seam(plaza,a,b,.322);
  gradedBorder(plaza,garden.slice(0,3),.293,.241,.66,'Borde_bajo_del_jardin_entre_portico_y_letras');
  // Bordes al ras, sin rebasar el jardín preexistente ni dibujar pasajes nuevos.
  gradedBorder(plaza,[[1058.667,194.38],[1065.36,194.63],[1086.752,180.696],[1093,181.35],[1110,194.6]],.291,.24,.72,'Borde_de_concreto_y_cesped_al_poniente_de_G');
  gradedBorder(plaza,[[1152.6,194.5],[1163.98,188.75],[1180.27,188.75]],.291,.24,.72,'Borde_de_concreto_y_cesped_al_oriente_de_G');
  meshPoly(plaza,[[1137,201.1],[1154,198.6],[1163.6,195.3],[1163.6,196.2],[1154.24,199.37],[1137.13,201.85]],.255,'#8d9d79','Perfil_vegetal_bajo_del_jardin');
  meshPoly(plaza,[[1055,201.1],[1086.8,180.8],[1095,180.8],[1096.8,182.4],[1087.4,182.4],[1056.25,202.4]],.261,'#c6bfae','Banda_de_concreto_al_borde_poniente');
  meshPoly(plaza,[[1162.5,184.4],[1163.95,183.8],[1163.95,211.8],[1162.5,211.8]],.263,'#bcb6a6','Banda_de_concreto_al_borde_oriente');
 }
 // Relative outline of the southern capulín stand from Figure 2 (Zarza et al., 2025).
 // Keep individual trees editable; the figure does not locate individual stems.
 const capulinStand=[[1007,476],[1027,488],[1044,513],[1070,527],[1084,550],[1110,557],[1134,577],[1166,587],[1190,606],[1219,614],[1248,632],[1228,641],[1007,642]];
 function isCapulinStand(x,z){
  let found=false;
  for(let i=0,j=capulinStand.length-1;i<capulinStand.length;j=i++){
   const [ax,az]=capulinStand[i],[bx,bz]=capulinStand[j];
   if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)found=!found;
  }
  return found;
 }
 function losCapulines(){
  // The academic map marks vegetation up to the south property line.
  const [a,b]=[...data.site].sort((p,q)=>q[1]-p[1]).slice(0,2);
  const south=p=>p[1]-a[1]-(p[0]-a[0])*(b[1]-a[1])/(b[0]-a[0]);
  meshPoly(world,data.nature.polygon,.11,'#bac0af','Terreno_de_contexto_sur');
  meshPoly(world,clip(data.nature.polygon,south,true),.12,'#9a9d73','Zona_natural_Los_Capulines');
  meshPoly(world,capulinStand,.16,'#758460','Manchon_de_capulines');
  // El sendero interpretativo conserva su eje y sus 2,2 m incluso en los giros.
  const trail=data.nature.trail,width=2.2/data.metersPerPixel;
  if(trail.length<2)return;
  const first=trail[0],last=trail.at(-1),name='Sendero_interpretativo_Los_Capulines';
  if(trail.length>3&&first[0]===last[0]&&first[1]===last[1]){
   const ring=trail.slice(0,-1);
   surface(world,insetSite(ring,-width/2),.18,'#c7ba91',name,.09,[insetSite(ring,width/2)]);
  }else pavement(world,trail.map(p=>[...p,width]),.18,'#c7ba91',name,.09);
 }
 function marker(m){
  const g=new THREE.Group();g.position.set(X(m.point[0]),0,Z(m.point[1]));g.name='Hito_'+m.id;g.userData={approximate:true,source:m.source};world.add(g);registerEditable('landmark_'+m.id,m.name,'landmark',g);
  if(m.kind==='sign'){
   box(g,'Base_SOY_UAM',0,.51,0,19,.52,2,'#604572');
   signLetters(g);
  }else{const ring=new THREE.Mesh(new THREE.RingGeometry(1.4,1.8,16),material('#9763a2'));ring.rotation.x=-Math.PI/2;ring.position.y=.32;ring.name='Referencia_esquematica';g.add(ring);label(m.name,g.position.x,2,g.position.z,'place');}
 }
 // Geometría derivada del predio existente, no un nuevo deslinde. Las coordenadas
 // aquí conservan el origen del editor. Todo el trazo se retira hacia dentro.
 function insetSite(site,distance){
  const winding=Math.sign(site.reduce((area,a,i)=>{const b=site[(i+1)%site.length];return area+a[0]*b[1]-b[0]*a[1];},0));
  function normal(a,b){const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);return [-winding*dz/l,winding*dx/l];}
  return site.map((p,i)=>{
   const a=normal(site[(i+site.length-1)%site.length],p),b=normal(p,site[(i+1)%site.length]),scale=distance/(1+a[0]*b[0]+a[1]*b[1]);
   return [p[0]+(a[0]+b[0])*scale,p[1]+(a[1]+b[1])*scale];
  });
 }
 const interpolate=(a,b,t)=>a.map((u,i)=>u+(b[i]-u)*t);
 function stripSides(centerline){
  const sides=[];
  for(const side of [-1,1])sides.push(centerline.map((p,i)=>{
   const n=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],m=Math.hypot(dx,dz);return [-dz/m,dx/m];};
   const a=i?n(centerline[i-1],p):n(p,centerline[i+1]),b=i+1<centerline.length?n(p,centerline[i+1]):a;
   const k=side*p[2]/(2*(1+a[0]*b[0]+a[1]*b[1]));
   return [p[0]+(a[0]+b[0])*k,p[1]+(a[1]+b[1])*k];
  }));
  return sides;
 }
 // Tops and vertical faces share vertices. The underside stops below the
 // substrate so surfaces never look like isolated layers above the terrain.
 function surface(parent,polygon,y,color,name,bottom=.09,holes=[]){
  if(bottom>=y)return meshPoly(parent,polygon,y,color,name);
  volume(parent,polygon,bottom,y-bottom,color,name,holes);
 }
 function pavement(parent,centerline,y,color,name,bottom=y){
  const [left,right]=stripSides(centerline);
  surface(parent,[...left,...right.slice().reverse()],y,color,name,bottom);
 }
 function jointMesh(parent,name,segments,y,width,color){
  const p=[],indices=[];
  for(const [a,b] of segments){
   const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
   const dx=width*(b[1]-a[1])/(2*len),dz=-width*(b[0]-a[0])/(2*len),n=p.length/3;
   for(const [x,z] of [[a[0]+dx,a[1]+dz],[b[0]+dx,b[1]+dz],[b[0]-dx,b[1]-dz],[a[0]-dx,a[1]-dz]])p.push(X(x),y,Z(z));
   indices.push(n,n+2,n+1,n,n+3,n+2);
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setIndex(indices);geo.computeVertexNormals();
  const mesh=new THREE.Mesh(geo,material(color));mesh.name=name;mesh.receiveShadow=true;parent.add(mesh);
 }
 function seam(parent,a,b,y){
  jointMesh(parent,'Junta_de_losas',[[a,b]],y,.105,paving.joint);
 }
 function grade(parent,name,inner,outer,y,low,color){
  const vertices=[],faces=[];
  for(let i=0;i<inner.length;i++){
   vertices.push(X(inner[i][0]),y,Z(inner[i][1]),X(outer[i][0]),low,Z(outer[i][1]));
   const n=i*2;
   if(i)faces.push(n-2,n,n-1,n-1,n,n+1);
  }
  // Consistent upward winding independent of which side of the pavement.
  const ax=vertices[3]-vertices[0],az=vertices[5]-vertices[2],bx=vertices[6]-vertices[0],bz=vertices[8]-vertices[2];
  if(bz*ax-bx*az<0)for(let i=0;i<faces.length;i+=3)[faces[i+1],faces[i+2]]=[faces[i+2],faces[i+1]];
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setIndex(faces);geo.computeVertexNormals();
  const mesh=new THREE.Mesh(geo,material(color));mesh.name=name;mesh.receiveShadow=true;parent.add(mesh);
 }
 function gradedBorder(parent,points,top,low,width,name){
  // Narrow low kerb and slope, not a new pedestrian surface.
  const [left,right]=stripSides(points.map(p=>[...p,width]));
  grade(parent,name,right,left,top,low,paving.edge);
 }
 function academicPaving(){
  const group=new THREE.Group();group.name='Plataformas_academicas_existentes';world.add(group);
  const seams=[];
  for(const [i,r] of data.paths.entries()){
   const [a,b,c,d]=r;
   // Keep the three existing rectangular platforms; seat them in the same
   // concrete slab and finish the exposed faces as a campus-wide detail.
   surface(group,[[a,b],[c,b],[c,d],[a,d]],.305,paving.concrete,'Superficie',.09);
   const horizontal=c-a>d-b;
   const outer=horizontal?[[a,d+.43],[c,d+.43]]:[[c+.43,b],[c+.43,d]];
   const inner=horizontal?[[a,d-.26],[c,d-.26]]:[[c-.26,b],[c-.26,d]];
   // Leave the junction with the transverse platform flush across its full width.
   const crossing=data.paths[2];
   if(i===0&&crossing&&crossing[1]<=d&&crossing[3]>=d&&a<crossing[0]&&crossing[2]<c){
    for(const [start,end] of [[a,crossing[0]],[crossing[2],c]]){
     grade(group,'Canto_bajo_de_las_plataformas_A_B',[[start,d-.26],[end,d-.26]],[[start,d+.43],[end,d+.43]],.307,.105,paving.edge);
    }
   }else grade(group,'Canto_bajo_de_las_plataformas_A_B',inner,outer,.307,.105,paving.edge);
   if(horizontal)for(let x=a+5.3;x<c-.4;x+=5.3)seams.push([[x,b+.22],[x,d-.43]]);
   else for(let z=b+5.3;z<d-.4;z+=5.3)seams.push([[a+.22,z],[c-.43,z]]);
  }
  jointMesh(group,'Juntas_del_solado_A_B',seams,.307,.13,paving.joint);
  // Finish the ground directly at the known north elevations facing the
  // existing platform. This is an apron, not evidence of located doors.
  // Bridge the narrow strip between the surveyed A2 footprint and existing southern slab.
  const south=data.paths[1],a2=data.buildings.find(b=>b.id==='A2');
  if(south&&a2&&!a2.offsetX&&!a2.offsetZ){
   const wall=a2.polygons?.[0]?.slice(2,4);
   if(wall?.length===2&&wall.every(([x,z])=>x>=south[0]&&x<=south[2]&&z<=south[1]&&south[1]-z<2)){
    const [a,b]=wall;
    surface(group,[a,b,[b[0],south[1]],[a[0],south[1]]],.305,paving.apron,'Encuentro_del_solado_sur_con_A2',.09);
   }
  }
  const northPlatform=data.paths[0];
  for(const id of ['B1','B3','B4','B5','B6']){
   const b=data.buildings.find(b=>b.id===id);
   if(!b||!northPlatform||b.offsetX||b.offsetZ)continue;
   const a=b.polygons[0][0],q=b.polygons[0].at(-1);
   const c=Math.abs(a[1]-q[1])<.8?q:b.polygons[0][1];
   surface(group,[a,c,[c[0],northPlatform[3]-.43],[a[0],northPlatform[3]-.43]],.287,paving.apron,'Encuentro_del_solado_con_'+id,.09);
  }
 }
 function perimeterAndAccess(){
  const border=insetSite(data.site,1.65),g=new THREE.Group();
  g.name='Perimetro_Lerma_aproximado';
  g.userData={approximate:true,source:'Predio OSM 374595630 y acceso occidental del mapa UAML',habitat:'Linde a ras de suelo, sin material de cerramiento confirmado'};
  world.add(g);
  const gate=data.gates.find(gate=>gate.id==='acceso_garzas');
  const west=border[0],corner=border[1];
  const point=z=>interpolate(west,corner,(z-west[1])/(corner[1]-west[1]));
  // Mismo acceso existente, con dos pasos separados a una sola rasante.
  // Los anchos y acabados no representan el proyecto de portada 2025/2026.
  const z=gate?.point[1];
  const veh=gate?[z-12.45,z-4.85].map(point):null,ped=gate?[z-2.53,z+1.67].map(point):null;
  const east=interpolate(border[12],border[13],(256-border[12][1])/(border[13][1]-border[12][1]));
  // Un suelo contrastado cierra el tramo natural sin simular una barrera física.
  const linde=[border[6],...border.slice(7,13),east];
  pavement(g,linde.map(p=>[...p,.8]),.188,'#81886c','Linde_natural_aproximada_sin_barrera');
  label('Linde aproximada · Los Capulines',X(1017),.4,Z(577),'place');

  // Una malla geométrica ligera por material, sin texturas ni cientos de nodos GLB.
  const meshes=new Map(),unit=new THREE.BoxGeometry(1,1,1),unitPos=unit.getAttribute('position'),unitNormal=unit.getAttribute('normal');
  function strip(name,color,a,b,width,depth){
   const v=new THREE.Vector3().fromArray(b).sub(new THREE.Vector3().fromArray(a)),length=v.length();
   if(length<1e-6)return;
   const m=meshes.get(name)||{p:[],n:[],i:[],color};meshes.set(name,m);
   const mid=new THREE.Vector3().fromArray(a).addScaledVector(v,.5),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize()),offset=m.p.length/3;
   for(let j=0;j<unitPos.count;j++){
    const p=new THREE.Vector3(unitPos.getX(j)*width,unitPos.getY(j)*length,unitPos.getZ(j)*depth).applyQuaternion(q).add(mid);
    const n=new THREE.Vector3().fromBufferAttribute(unitNormal,j).applyQuaternion(q);
    m.p.push(...p);m.n.push(...n);
   }
   for(const k of unit.index.array)m.i.push(offset+k);
  }
  const w3=([px,pz],y)=>[X(px),y,Z(pz)];
  const posts=new Map();
  function post(p){posts.set(p.map(x=>x.toFixed(5)).join(','),p);}
  function fence(a,b){
   const dist=Math.hypot(b[0]-a[0],b[1]-a[1]);
   const bays=Math.max(1,Math.ceil(dist/3.6));
   for(let j=0;j<=bays;j++)post(interpolate(a,b,j/bays));
   strip('Zoclo_bajo_del_perimetro','#aaa89a',w3(a,.218),w3(b,.218),.33,.24);
   for(const y of [.37,1.13,2.08])strip('Largueros_de_la_malla','#626c60',w3(a,y),w3(b,y),.045,.045);
   const panels=Math.max(1,Math.ceil(dist/.34));
   for(let j=0;j<panels;j++){
    const p=interpolate(a,b,(j+.5)/panels);
    strip('Rejilla_permeable_academica','#7f8878',w3(p,.36),w3(p,2.08),.028,.028);
   }
  }
  if(veh&&ped){fence(west,veh[0]);fence(veh[1],ped[0]);fence(ped[1],corner);}else fence(west,corner);
  for(let i=1;i<6;i++)fence(border[i],border[i+1]);
  fence(east,border[13]);
  for(let i=13;i<border.length;i++)fence(border[i],border[(i+1)%border.length]);
  for(const p of posts.values())strip('Postes_galvanizados_del_perimetro','#737d70',w3(p,.13),w3(p,2.18),.105,.105);
  unit.dispose();
  for(const [name,m] of meshes){
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(m.p,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(m.n,3));geo.setIndex(m.i);
   const o=new THREE.Mesh(geo,material(m.color));o.name=name;o.receiveShadow=true;g.add(o);
  }

  const access=new THREE.Group();access.name='Acceso_Las_Garzas';access.userData={approximate:true,gateId:gate?.id};world.add(access);
  const road=data.roads.find(r=>r.id==='circuito_interior');
  const north=data.roads.find(r=>r.id==='vialidad_norte');
  const walk=data.roads.find(r=>r.id==='andador_F_G');
  if(road){
   const passage=veh&&interpolate(...veh,.5),entrance=passage?[[...passage,7.6],[512,231.93,8.1],[521,231.36,8.45],[528,229.45,8.7]]:[[...road.points[0],road.width]];
   const roadway=[...entrance,...road.points.slice(1).map(p=>[...p,road.width])];
   pavement(access,roadway,.242,'#8c8e86','Calzada_continua_de_Las_Garzas',.09);
   // The textured shoulders sit below the asphalt and use the same binder
   // as the transition to the forecourt. Do not extend through the gateway.
   const seats=roadway.slice(1);
   const sides=stripSides(seats),edge=stripSides(seats.map(p=>[p[0],p[1],p[2]+1.7]));
   for(const i of [0,1])grade(access,'Enlace_de_calzada_y_terreno',sides[i],edge[i],.238,.104,paving.base);
   // Keep the parking and the painted crosswalk clear of any upstand.
   gradedBorder(access,sides[0].slice(0,2),.283,.24,.5,'Guarnicion_baja_del_acceso');
   gradedBorder(access,sides[0].slice(3),.279,.24,.54,'Borde_continuo_del_circuito');
  }
  if(north){
   // Mantener la calzada de servicio dentro de la cerca, sin abrir otro portón.
   const service=north.points.map(([x,y],i)=>i===0?[Math.max(x,505),Math.max(y,141),north.width]:[x,Math.max(y,i===1?143:y),north.width]);
   pavement(access,service,.241,north.color,'Vialidad_norte_interior',.09);
   // Preservar el contorno alfa previo en la pequeña franja de contexto al norte.
   line(access,north.points.map(p=>[X(p[0]),Z(p[1])]),'#bbc3b5',north.width,.065);
  }
  if(ped&&veh){
   for(const p of [...veh,...ped]){
    box(access,'Machon_del_paso',X(p[0]),1.065,Z(p[1]),.44,1.86,.43,'#9b9d90');
    box(access,'Remate_del_machon',X(p[0]),2.024,Z(p[1]),.51,.09,.50,'#b6b4a4');
   }
   const passage=interpolate(...ped,.5);
   const pedestrian=[[...passage,4.2],[502,240.33,4.6],[507.6,240.95,5.25],[512,241.11,5.254]];
   pavement(access,pedestrian,.301,paving.concrete,'Andador_peatonal_de_Las_Garzas',.093);
   const pedEdges=stripSides(pedestrian.slice(1,3));
   gradedBorder(access,pedEdges[1],.302,.103,.44,'Canto_bajo_del_paso_peatonal');
   jointMesh(access,'Juntas_del_acceso_peatonal',[[[499.3,238.73],[499.18,241.68]],[[503.5,238.85],[503.1,242.48]]],.309,.11,paving.joint);
   const booth=data.buildings.find(b=>b.id==='CASETA'),wall=booth?.polygons[0];
   if(wall){
    const [a,b]=wall.slice(1,3);
    // A single paved shoulder fans out from the existing threshold, turns
    // clear of the booth and tapers into the same inside walk. Tie both
    // crossing ends back to this concrete, not to the asphalt.
    const apron=[a,b,[522.92,219.86],[530.28,215.86],[533.98,215.33],[533.8,218.25],
     [528.07,222.55],[527.42,225.78],[524.38,227.25],[521.55,226.99],[a[0],a[1]+1.95]];
    surface(access,apron,.294,paving.concrete,'Umbral_caseta_y_andador_norte',.09);
    gradedBorder(access,[[a[0],a[1]+1.95],[521.55,226.99],[523.95,227.21]],.295,.223,.64,'Canto_de_la_plataforma_de_la_caseta');
    surface(access,[[524.24,233.98],[527.18,233.61],[527.65,237.68],[529.24,240.08],
     [522.35,240.08],[523.99,237.34]],.293,paving.concrete,'Union_peatonal_con_aulas',.09);
    jointMesh(access,'Juntas_de_los_umbrales_de_la_caseta',[
     [[515.8,224.52],[515.75,226.4]],[[520.04,224.62],[520.02,226.79]],
     [[524.18,222.8],[526.86,224.49]],[[524.08,237.66],[527.56,237.66]]
    ],.296,.12,paving.joint);
    for(let k=0;k<9;k++)box(access,'Cruce_peatonal_a_ras',X(525.8),.244,Z(226.23+k*.97),2.32,.006,.43,'#dedbd0');
   }
   label(gate.name+' · aprox.',X(passage[0]+2),4,Z(passage[1]),'pedestrian');
  }
  if(walk){
   const end=walk.points.at(-1);
   const continuation=ped?[[531.8,216.9,3.2],[772,217.25,walk.width],[915,219.572,walk.width],...walk.points.slice(1,-1).map(p=>[...p,walk.width]),[...end,walk.width]]:walk.points.map(p=>[...p,walk.width]);
   pavement(access,continuation,.279,paving.concrete,'Andador_F_G',.09);
   const sides=stripSides(continuation);
   const shoulder=stripSides(continuation.map(p=>[p[0],p[1],p[2]+1.32]));
   grade(access,'Transicion_andador_F_G_al_terreno',sides[0],shoulder[0],.276,.102,paving.fill);
  }
 }
 function environment(){
  losCapulines();
  for(const p of data.lawns)meshPoly(world,p,.24,'#9fb187','Jardin_explanada');
  plazaG();
  academicPaving();
  perimeterAndAccess();
  label('Los Capulines · zona natural',210,1,70,'place');
  courtDetails();curvedSportsRoof();for(const m of data.landmarks)marker(m);
  for(const road of data.roads.slice(0,1))for(let i=1;i<road.points.length;i++){const a=road.points[i-1],b=road.points[i],dx=b[0]-a[0],dz=b[1]-a[1],n=Math.max(1,Math.floor(Math.hypot(dx,dz)/28));for(let k=i===1?1:0;k<n;k++)solarLamp(X(a[0]+dx*k/n),Z(a[1]+dz*k/n)+6);}
 }
 return {renderBuilding,environment,isCapulinStand};
}
