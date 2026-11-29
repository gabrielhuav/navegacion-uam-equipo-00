import * as THREE from 'three';

// Interpretación geométrica ligera. Fuentes y límites: INVESTIGACION.md.
export function createLermaArchitecture(ctx){
 const {data,world,X,Z,box,material,meshPoly,line,label,tree,registerEditable}=ctx;
 const H=data.storeyHeight;
 function volume(parent,poly,y,height,color,name){
  const shape=new THREE.Shape();poly.forEach((p,i)=>i?shape.lineTo(X(p[0]),-Z(p[1])):shape.moveTo(X(p[0]),-Z(p[1])));shape.closePath();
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
   box(face,'Zocalo_sombreado_del_portico',.31,.25+baseHeight/2,z,.18,baseHeight,bay-.78,'#777778');
   box(face,'Ventana_bajo_el_portico',.44,2.42,z,.11,.76,bay*.52,'#71838a');
  }
 }
 function facade(parent,poly,height,b,permanent){
  const winding=Math.sign(poly.reduce((s,p,i)=>{const q=poly[(i+1)%poly.length];return s+p[0]*q[1]-q[0]*p[1];},0));
  for(let i=0;i<poly.length;i++){
   const a=poly[i],q=poly[(i+1)%poly.length],dx=X(q[0])-X(a[0]),dz=Z(q[1])-Z(a[1]),length=Math.hypot(dx,dz);if(length<2)continue;
   const face=new THREE.Group();face.name=b.id+'_fachada_'+i;face.position.set((X(a[0])+X(q[0]))/2,0,(Z(a[1])+Z(q[1]))/2);face.rotation.y=Math.atan2(dx,dz)+(winding<0?Math.PI:0);parent.add(face);
   const n=Math.max(1,Math.round(length/(permanent?5:4))),bay=length/n,levels=Math.max(1,Math.round(height/H)),floorHeight=height/levels;
   for(let f=0;f<levels;f++){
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
   if(b.id==='G'&&Math.abs(dx)>65&&-dx*winding>0&&height>H*2){
    glazedPortico(face,b,height,length,n);
   }else if(permanent&&Math.abs(dx)>65&&height>H*2){
    // Núcleo vertical visible en las fotos; posición/reparto aproximados.
    const hh=height-.5;box(face,b.id+'_nucleo_acristalado',.82,.25+hh/2,0,.15,hh,5.8,'#4d7179');
    for(let z=-2.9;z<=2.91;z+=1.45)box(face,'Montante_nucleo',.96,.25+hh/2,z,.1,hh,.09,'#b7c8c3');
    for(let y=.25;y<height;y+=floorHeight/2)box(face,'Travesano_nucleo',.96,y,0,.1,.1,5.8,'#b7c8c3');
   }
  }
 }
 function lightRoof(parent,b,poly,height){
  volume(parent,poly,height+.25,.16,b.roof,'Cubierta_ligera_clara');
  const xs=poly.map(p=>X(p[0])),zs=poly.map(p=>Z(p[1])),xmin=Math.min(...xs),xmax=Math.max(...xs),zmin=Math.min(...zs),zmax=Math.max(...zs);
  if(poly.length===4){
   const alongX=(xmax-xmin)>(zmax-zmin),verts=alongX?[[xmin,height+.4,zmin],[xmax,height+.4,zmin],[xmin,height+.95,(zmin+zmax)/2],[xmax,height+.95,(zmin+zmax)/2],[xmin,height+.4,zmax],[xmax,height+.4,zmax]]:[[xmin,height+.4,zmin],[xmin,height+.4,zmax],[(xmin+xmax)/2,height+.95,zmin],[(xmin+xmax)/2,height+.95,zmax],[xmax,height+.4,zmin],[xmax,height+.4,zmax]];
   const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(verts.flat(),3));geometry.setIndex([0,1,2,1,3,2,2,3,4,3,5,4]);geometry.computeVertexNormals();const m=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:'#e4e7da',side:THREE.DoubleSide,roughness:.8}));m.name='Techo_suave_dos_aguas';m.userData.disposeMaterial=true;parent.add(m);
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
 }
 function beam(group,name,a,b,thickness,color){
  const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.sub(start);
  const mesh=box(group,name,start.x+delta.x/2,start.y+delta.y/2,start.z+delta.z/2,thickness,delta.length(),thickness,color);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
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
     box(world,'Tablero_canasta',xc,3.47,zz,1.80,1.04,.10,'#e6e5d8');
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
 function solarLamp(x,z){const g=new THREE.Group();g.name='Luminaria_solar';world.add(g);box(g,'Poste',x,3,z,.1,6,.1,'#657870');box(g,'Panel_solar',x,6.15,z,.9,.08,.55,'#3d5760');box(g,'Luminaria',x+.28,5.8,z,.7,.12,.23,'#dee5d4');}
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
  meshPoly(plaza,[[1063,170.6],[1193,172],[1193,180],[1062,178.5]],.275,'#c4bdae','Banda_al_pie_del_portico');
  meshPoly(plaza,[[1094,177.5],[1104,177.5],[1120,187],[1113,189]],.277,'#c4bdae','Enlace_oblicuo_de_la_explanada');
  meshPoly(plaza,[[1110,186.4],[1140,185.5],[1153,194.4],[1123,198.7],[1110,194.6]],.28,'#c4bdae','Plataforma_de_las_letras');
  meshPoly(plaza,[[1144,186],[1153,186.1],[1175,179],[1164,178.5]],.277,'#c4bdae','Retorno_del_jardin');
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
 }
 function marker(m){
  const g=new THREE.Group();g.position.set(X(m.point[0]),0,Z(m.point[1]));g.name='Hito_'+m.id;g.userData={approximate:true,source:m.source};world.add(g);registerEditable('landmark_'+m.id,m.name,'landmark',g);
  if(m.kind==='sign'){
   box(g,'Base_SOY_UAM',0,.51,0,19,.52,2,'#604572');
   signLetters(g);
  }else{const ring=new THREE.Mesh(new THREE.RingGeometry(1.4,1.8,16),material('#9763a2'));ring.rotation.x=-Math.PI/2;ring.position.y=.32;ring.name='Referencia_esquematica';g.add(ring);label(m.name,g.position.x,2,g.position.z,'place');}
 }
 function environment(){
  losCapulines();
  for(const p of data.lawns)meshPoly(world,p,.24,'#9fb187','Jardin_explanada');
  plazaG();
  for(const road of data.roads){const points=road.points.map(p=>[X(p[0]),Z(p[1])]);line(world,points,road.color,road.width,.25);}
  // Sendero interpretativo esquemático. No se exporta como ruta navegable.
  line(world,data.nature.trail.map(p=>[X(p[0]),Z(p[1])]),'#c7ba91',2.2,.28);
  label('Los Capulines · zona natural',210,1,70,'place');
  courtDetails();curvedSportsRoof();for(const m of data.landmarks)marker(m);
  for(const gate of data.gates){const x=X(gate.point[0]),z=Z(gate.point[1]);box(world,'Acceso_Las_Garzas',x,1.8,z,1.3,3.6,1.3,'#376f8e');label(gate.name,x,5,z,'pedestrian');}
  for(const road of data.roads.slice(0,1))for(let i=1;i<road.points.length;i++){const a=road.points[i-1],b=road.points[i],dx=b[0]-a[0],dz=b[1]-a[1],n=Math.max(1,Math.floor(Math.hypot(dx,dz)/28));for(let k=0;k<n;k++)solarLamp(X(a[0]+dx*k/n),Z(a[1]+dz*k/n)+6);}
 }
 return {renderBuilding,environment,isCapulinStand};
}
