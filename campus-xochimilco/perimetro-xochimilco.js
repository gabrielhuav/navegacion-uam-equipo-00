import * as THREE from 'three';

const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const add=(a,v,k=1)=>[a[0]+v[0]*k,a[1]+v[1]*k];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const sub=(a,b)=>add(a,b,-1);
const length=a=>Math.hypot(...a);
const dist=(a,b)=>length(sub(a,b));
const dir=(a,b)=>sub(b,a).map(v=>v/dist(a,b));
const normal=v=>[-v[1],v[0]];
const clamp=(v,a,b)=>Math.min(b,Math.max(v,a));
const FLOOR=.341;
export const sueloXoc={
  asfalto:'#687277',pasillo:'#d1c6b0',plaza:'#bca58e',junta:'#b1a18d',
  banqueta:'#bcb7a8',guarnicion:'#9c988a',calzada:'#71787a',goteron:'#8e928b'
};

// Referencias de croquis, no coordenadas de levantamiento. La abertura se
// proyecta sobre el anillo del predio; no se duplica su línea de deslinde.
const ACCESOS=[
  {id:'Hueso_peatonal',p:[939,856],w:14.2,kind:'peaton',to:[[943,846],[951,844],[952,817],[952,798],[958,787],[960,736]],look:[-12,23,31],title:'Calzada del Hueso · acceso peatonal'},
  {id:'Hueso_vehicular',p:[965,855],w:7,kind:'auto',to:[[965,840],[971,829],[972,817]],look:[19,25,36],title:'Calzada del Hueso · ingreso vehicular'},
  {id:'Hueso_salida',p:[975,854],w:7,kind:'auto',to:[[975,839],[972,817]],look:[19,26,37],title:'Calzada del Hueso · salida vehicular'},
  {id:'Bombas_peatonal',p:[1019,61],w:10.6,kind:'peaton',to:[[1021,82],[1020,121],[1010,135],[984,136],[977,148],[973,179],[973,188],[928,193]],look:[21,25,-29],title:'Calzada de las Bombas · acceso peatonal'},
  {id:'Bombas_vehicular',p:[1035,68],w:8.8,kind:'auto',to:[[1038,100],[1030,204],[1021,302]],look:[30,26,-31],title:'Calzada de las Bombas · acceso vehicular'},
  {id:'Hacienda_servicio',p:[783,540],w:7.8,kind:'servicio',inicioFirme:4.8,to:[[788.1,544],[788.3,553],[790,566],[794,578]],look:[-29,22,17],title:'Hacienda de los Morales · acceso de servicio'}
];

export const vistasPerimetroXoc=Object.fromEntries(ACCESOS.map(a=>[
  'Acceso_'+a.id,{titulo:a.title,centro:[0,0],altura:1.35,desplazamiento:a.look,fov:47}
]));

function ring(site,scale){
  const orientation=Math.sign(site.reduce((s,a,i)=>{const b=site[(i+1)%site.length];return s+a[0]*b[1]-b[0]*a[1];},0));
  const edges=site.map((a,i)=>{
    const b=site[(i+1)%site.length],u=dir(a,b),v=normal(u).map(x=>x*orientation);
    return {a,b,u,v,len:dist(a,b)};
  });
  const inset=.56/scale;
  const corners=edges.map((e,i)=>{
    const prior=edges[(i+edges.length-1)%edges.length].v;
    return add(e.a,add(e.v,prior),inset/(1+dot(e.v,prior)));
  });
  let total=0;
  const segments=edges.map((e,i)=>{
    const a=corners[i],b=corners[(i+1)%corners.length],u=dir(a,b);
    const len=dist(a,b), start=total;
    total+=len;
    return {a,b,u,v:e.v,len,start,end:total,i};
  });
  const gaps=ACCESOS.map(g=>{
    const candidates=segments.map(s=>{
      const t=clamp(dot(sub(g.p,s.a),s.u),0,s.len),p=add(s.a,s.u,t);
      return {s,t,p,d:dist(p,g.p)};
    }).sort((a,b)=>a.d-b.d);
    const {s,t,p}=candidates[0],station=s.start+t,delta=g.w/(2*scale);
    return {...g,p,s,station,lo:station-delta,hi:station+delta};
  }).sort((a,b)=>a.lo-b.lo);
  const walls=segments.flatMap(s=>{
    let a=s.start;
    const ranges=[];
    for(const g of gaps){
      if(g.hi<=a||g.lo>=s.end)continue;
      if(g.lo>a)ranges.push([a,g.lo]);
      a=Math.max(a,g.hi);
    }
    if(a<s.end)ranges.push([a,s.end]);
    return ranges.map(([lo,hi])=>({s,lo,hi,a:add(s.a,s.u,lo-s.start),b:add(s.a,s.u,hi-s.start)}));
  });
  return {total,gaps,walls,segments};
}

export function medirPerimetroXoc(site,scale=1){
  const {total,gaps,walls,segments}=ring(site,scale);
  const closed=walls.reduce((r,s)=>r+(s.hi-s.lo)*scale,0);
  const joins=segments.flatMap((s,i)=>{
    const station=s.end===total?0:s.end;
    if(gaps.some(g=>g.lo<station&&g.hi>station))return [];
    const u=walls.find(w=>w.s===s&&w.hi===s.end);
    const v=walls.find(w=>w.s===segments[(i+1)%segments.length]&&w.lo===station);
    return u&&v?[dist(u.b,v.a)*scale]:[];
  });
  const gapWidth=gaps.reduce((r,g)=>r+g.w,0);
  return {
    longitud:total*scale,cerramiento:closed,totalAberturas:gapWidth,residuo:total*scale-closed-gapWidth,
    modulosGeometricos:walls.length,verticesContinuos:joins.length,saltoMaximo:Math.max(0,...joins),
    accesos:gaps.map(g=>({id:g.id,ancho:g.w,centro:g.p,entreVertices:g.s.i}))
  };
}

function style(i){
  if(i>=8&&i<=13)return {name:'Frente_Calzada_del_Hueso',base:'#898780',cap:'#a29f95',steel:'#315670',wall:.57,pitch:3.5};
  if(i<=7)return {name:i===7?'Colindancia_oriente':i<4?'Frente_Bombas_deportivo':'Frente_Bombas_Canal',base:'#868a82',cap:'#a8a99e',steel:'#536469',wall:.48,pitch:3.6};
  if(i>=17)return {name:'Borde_poniente_deportivo',base:'#916954',cap:'#a18572',steel:'#5e6868',wall:.72,pitch:4.05};
  return {name:'Colindancia_Villa_Quietud',base:'#787a71',cap:'#9c9d90',steel:'#576565',wall:1.38,pitch:4.7};
}
function group(parent,name,x=0,z=0){
  const g=new THREE.Group();g.name=name;g.position.set(x,0,z);parent.add(g);return g;
}

// Lote de cuboides con normales por cara, exportable a GLB sin texturas ni
// miles de nodos. Los vanos, jambas y variedad por paño no son un plano pintado.
function masonry(parent,material){
  const batches=new Map(),geometry=new THREE.BoxGeometry();
  const pos=geometry.getAttribute('position'),norm=geometry.getAttribute('normal'),index=geometry.index.array;
  function addBox(name,color,x,y,z,w,h,d,ang=0){
    if(Math.min(w,h,d)<.000001)return;
    const key=name+'|'+color;
    if(!batches.has(key))batches.set(key,{name,color,p:[],n:[],i:[]});
    const b=batches.get(key),n=b.p.length/3,c=Math.cos(ang),s=Math.sin(ang);
    for(let j=0;j<pos.count;j++){
      const q=pos.getX(j)*w,r=pos.getZ(j)*d;
      b.p.push(x+q*c+r*s,y+pos.getY(j)*h,z-q*s+r*c);
      const u=norm.getX(j),v=norm.getZ(j);
      b.n.push(u*c+v*s,norm.getY(j),-u*s+v*c);
    }
    for(const j of index)b.i.push(n+j);
  }
  return {box:addBox,finish(){
    for(const {name,color,p,n,i} of batches.values()){
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      geo.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));
      geo.setIndex(i);
      const m=new THREE.Mesh(geo,material(color));m.name=name;m.receiveShadow=true;parent.add(m);
    }
    geometry.dispose();
  }};
}

function wallSection(w,parent,h,S){
  const {a,b,s,lo,hi}=w,{X,Z}=h,c=style(s.i),len=(hi-lo)*S;
  const y0=.12;
  const point=t=>mix(a,b,t/len);
  const mesh=(name,color,t,w,y,thick,d)=>{
    const [x,z]=point(t);parent.box(name,color,X(x),y,Z(z),w,thick,d,-Math.atan2(s.u[1],s.u[0]));
  };
  mesh('Zocalo_continuo',c.base,len/2,len+.025,y0+c.wall/2,c.wall,.34);
  mesh('Albardeado',c.cap,len/2,len+.025,y0+c.wall+.046,.092,.43);
  const count=Math.max(1,Math.ceil(len/c.pitch)),pitch=len/count;
  const top=c.wall>1?2.15:2.36, low=y0+c.wall+.10;
  for(let i=0;i<count;i++){
    const l=pitch*i, r=l+pitch;
    if(pitch>.55){
      const step=c.wall>1?.21:.175;
      for(let j=1,n=Math.max(2,Math.round(pitch/step));j<n;j++){
        const p=l+pitch*j/n;
        mesh('Barrotes_verticales',c.steel,p,.046,(low+top)/2,top-low,.055);
      }
      mesh('Travesano_inferior',c.steel,(l+r)/2,pitch,low+.035,.065,.065);
      mesh('Travesano_superior',c.steel,(l+r)/2,pitch,top-.065,.075,.07);
      if(c.wall>1&&i%2===0)mesh('Junta_vertical_del_muro',c.cap,l+.42,.026,y0+c.wall*.53,c.wall-.14,.348);
    }
    if(i>0){
      const post=i%4===0?.32:.12;
      mesh('Machones_periodicos',i%4===0?c.cap:c.steel,l,post,y0+1.17,2.34,post);
    }
  }
  for(const t of [0,len]){
    const jamb=Math.abs((t===0?lo:hi)-(t===0?s.start:s.end))>.001;
    mesh(jamb?'Jamba_de_vano':'Union_de_reja',jamb?c.cap:c.steel,t,jamb?.34:.18,y0+1.18,2.36,jamb?.45:.22);
  }
}

function offsetLine(points,meters,S){
  const ns=points.slice(1).map((p,i)=>normal(dir(points[i],p)));
  return points.map((p,i)=>{
      const factor=meters/S;
      if(i===0)return add(p,ns[0],factor);
      if(i===points.length-1)return add(p,ns[i-1],factor);
      return add(p,add(ns[i-1],ns[i]),factor/Math.max(.45,1+dot(ns[i-1],ns[i])));
  });
}
function ribbon(g,points,width,y,color,name,{meshPoly},S){
  return meshPoly(g,[...offsetLine(points,width/2,S),...offsetLine(points,-width/2,S).reverse()],y,color,name);
}

function paving(g,points,width,kind,h,S,id=''){
  const walk=kind==='peaton',service=kind==='servicio';
  const y=service?.354:walk?.373:FLOOR;
  ribbon(g,points,width+.26,y-(service?.011:.012),walk?sueloXoc.guarnicion:service?'#a5a6a0':sueloXoc.goteron,'Bordillo_'+id,h,S);
  ribbon(g,points,width,y,walk?sueloXoc.pasillo:service?'#777e7e':sueloXoc.asfalto,'Firme_'+id,h,S);
}

function entrance(root,g,h,S){
  const {X,Z,box,meshPoly}=h;
  const u=g.s.u,v=g.s.v, {kind}=g, ped=kind==='peaton',main=g.id==='Hueso_peatonal';
  const o=g.p, branch=group(root,'Acceso_'+g.id,X(o[0]),Z(o[1]));
  branch.rotation.y=-Math.atan2(u[1],u[0]);
  branch.userData={aproximado:true,tipo:kind,anchoRepresentado:g.w};
  const p=(t,n)=>add(add(o,u,t/S),v,n/S);
  const y=kind==='servicio'?.354:ped?.373:FLOOR;
  const edgePoints=[p(-g.w*.51,-.50),p(g.w*.51,-.50),p(g.w*.51,6.0),p(-g.w*.51,6.0)];
  meshPoly(root,edgePoints,y+.003,ped?sueloXoc.pasillo:kind==='servicio'?'#848986':sueloXoc.asfalto,'Umbral_'+g.id);
  // Hacienda solapa su umbral antes de estrecharse, sin tocar la huella de U.
  const run=[p(0,g.inicioFirme??5.6),...g.to];
  paving(root,run,ped?4.15:kind==='servicio'?4.3:5.8,kind,h,S,g.id);
  const blue='#345975',pale='#dedbd1',glass='#687f87',stone='#a09b91';
  if(ped){
    const width=g.w+.9,front=1.24,hall=main?5.3:3.35,d=main?5.8:4.25;
    for(const side of [-1,1]){
      box(branch,'Pilar_del_portico',side*(g.w*.5+.26),hall*.50,front,.68,hall,1.5,pale);
      for(let n=0;n<8;n++)box(branch,'Liston_azul_del_acceso',side*(g.w*.5-1.53),1.48,front-.79+n*.29,.21,2.5,.11,blue);
      box(branch,'Postes_azules_de_control',side*(g.w*.5-1.53),2.51,front+.15,.29,.16,2.32,blue);
      box(branch,'Tope_lateral_de_pavimento',side*(g.w*.5+.07),.27,3.9,.24,.23,4.9,stone);
    }
    box(branch,'Cubierta_horizontal_del_portico',0,hall+.02,front+d/2-1.08,width,.34,d,pale);
    box(branch,'Fascia_azul_del_portico',0,hall-.25,.50,width,.38,.15,blue);
    const t=main?g.w*.50+1.6:-g.w*.5-1.7;
    const tower=main?11.5:4.10;
    box(branch,main?'Torre_blanca_de_acceso':'Pilastra_de_acceso_norte',t,.12+tower/2,1.58,1.26,tower,1.41,pale);
    if(main){
      box(branch,'Aleta_azul_vertical',t+.67,5.38,1.58,.15,9.9,1.28,blue);
      box(branch,'Placa_alta_sin_logotipo',t,9.1,.815,1.07,1.85,.15,blue);
      const panel=-g.w*.50-6.9;
      box(branch,'Muro_corto_de_identidad',panel,1.54,.68,8.9,2.94,.40,'#a19f96');
      for(let i=0;i<9;i++)box(branch,'Juntas_verticales_del_muro',panel-4+i,1.54,.468,.025,2.87,.040,'#8f8e86');
    }
    const booth=main?-g.w*.5+1.76:g.w*.5-1.5;
    box(branch,'Mampara_de_control',booth,1.42,3.12,2.15,2.62,2.45,'#b5b6ad');
    box(branch,'Vidrio_de_vigilancia',booth,1.84,1.885,1.73,.74,.08,glass);
    box(branch,'Remate_caseta',booth,2.83,3.12,2.42,.18,2.70,pale);
    for(let i=0;i<4;i++){
      box(branch,'Junta_del_umbral',0,y+.012,.20+i*.72,g.w-.58,.019,.034,'#a8a295');
    }
    // La guarnición exterior continúa por fuera del cierre sin abrir otro vano.
    box(branch,'Linea_de_banqueta',0,y+.016,.03,g.w-.35,.035,.12,stone);
  }else{
    for(const side of [-1,1]){
      box(branch,'Pilastra_lateral_vano',side*(g.w*.5+.13),1.22,1.15,.46,2.2,.55,pale);
      box(branch,'Pivote_senaletico',side*(g.w*.5-.25),.57,3.1,.11,1,.11,'#c7ab65');
      box(branch,'Junta_vial_borde',side*(g.w*.5-.42),y+.014,3.7,.083,.021,4.4,'#d0cdb2');
    }
  }
}

const interiores=[
  ['Eje_lateral_oriente','auto',6.4,[[1021,302],[1011,407],[1002,511],[993,606],[985,692],[975,765],[972,817]]],
  ['Acceso_estacionamiento_norte','auto',5.0,[[1017,345],[1005,372],[983,384]]],
  ['Acceso_estacionamiento_centro','auto',4.9,[[991,625],[971,633],[950,636]]],
  ['Acceso_estacionamiento_sur','auto',4.9,[[972,817],[961,822],[943,823]]],
  ['Enlace_Jardin_Picnic','peaton',2.65,[[958,787],[967.85,785.75]]],
  ['Andador_hacia_CyAD','peaton',4.15,[[960,736],[960,670],[931,671],[916.6,670.5]]],
  ['Enlace_CyAD','peaton',3.3,[[916.6,670.5],[918,697],[912,703.8],[890,703.7],[876,701.6]]],
  ['Conector_CyAD_sector_central','peaton',3.8,[[960,670],[959,610],[959,572],[947,556],[924,550]]],
  ['Enlace_Eden','peaton',3.1,[[925,418],[901.5,416],[900.4,434],[870,435],[853,436],[847,443]]],
  ['Acceso_Ruta_de_la_Palabra','peaton',2.4,[[915,482],[920.9,482],[925,482]]],
  ['Conector_exterior_B','peaton',3.15,[[925,276],[925,380],[925,418],[925,482],[925,497]]],
  ['Circuito_Centro_Cultural','peaton',3.2,[[973,179],[957,180],[954.5,171.5],[951,168]]],
  ['Corredor_entre_J_y_C','peaton',4.15,[[928,193],[927.7,230],[925,276],[936,281],[949,283],[958,289]]],
  ['Biblioteca_y_patio','peaton',3.85,[[949,283],[954,278],[960,272],[967,269]]],
  ['Andador_deportivo','peaton',3.7,[[928,193],[915,189],[909,180],[875,170],[845,154],[828,141],[825.6,134],[823.2,124]]],
  ['Borde_sur_y_Estacionamiento','peaton',4.25,[[942,846],[910,848],[879,849],[862,851]]]
];
const pasarelas=['Bombas_peatonal'];

// Los dos bordes de calzada se recortan como contexto, no son ejes viales
// levantados. Comparten línea con el deslinde y quedan fuera del PNG de Mapa,
// donde las calzadas reales ya pertenecen al mapa de fondo.
function frentes(world,layout,h,S){
  const context=group(world,'Contexto_Calzadas_Xochimilco');
  context.userData={aproximado:true,soloContexto:true,noEsGrafo:true};
  for(const {id,indices,depth,gateIds} of [
    {id:'Bombas',indices:[0,1,2,3,4,5,6],depth:16.2,gateIds:['Bombas_vehicular']},
    {id:'Hueso',indices:[8,9,10,11,12,13],depth:18.0,gateIds:['Hueso_vehicular','Hueso_salida']}
  ]){
    const g=group(context,'Frente_urbano_'+id),es=indices.map(i=>layout.segments[i]);
    const axis=[es[0].a,...es.map(e=>e.b)];
    const band=(name,a,b,y,color)=>h.meshPoly(g,[...offsetLine(axis,-a,S),...offsetLine(axis,-b,S).reverse()],y,color,name+'_'+id);
    band('Calzada_recorte_contextual',3.28,depth,.025,sueloXoc.calzada);
    band('Franja_entre_arroyo_y_guarnicion',3.39,4.30,.046,sueloXoc.goteron);
    band('Banqueta_continua',-.30,3.68,.172,sueloXoc.banqueta);
    band('Corona_de_guarnicion',3.38,3.66,.192,sueloXoc.guarnicion);
    band('Junta_longitudinal_de_banqueta',2.95,3.01,.183,sueloXoc.junta);
    const finish=masonry(g,h.material);
    for(const e of es){
      for(let at=1.2/S;at<e.len-1.0/S;at+=1.85/S){
        if(layout.gaps.some(g=>g.lo<e.start+at+.4/S&&g.hi>e.start+at-.4/S))continue;
        const p=add(add(e.a,e.u,at),e.v,-1.56/S);
        finish.box('Modulacion_de_la_banqueta',sueloXoc.junta,h.X(p[0]),.176,h.Z(p[1]),.031,.007,3.29,-Math.atan2(e.u[1],e.u[0]));
      }
    }
    finish.finish();
    for(const gateId of gateIds){
      const gate=layout.gaps.find(g=>g.id===gateId),{u,v}=gate.s;
      const p=(t,n)=>add(add(gate.p,u,t/S),v,n/S);
      h.meshPoly(g,[p(-gate.w*.55,-4.33),p(gate.w*.55,-4.33),p(gate.w*.49,.05),p(-gate.w*.49,.05)],
        .202,sueloXoc.asfalto,'Vado_sobre_banqueta_'+gateId);
    }
  }
}

const explanadas=[
  // Empalmes de tres ramales existentes, dentro del claro entre las huellas.
  ['Distribuidor_deportivo',[[922,190],[926,189],[932,190],[932,194],[930,198],[925,198],[925,195],[922,193]]],
  ['Desembarco_biblioteca',[[944,281],[947,280],[952,277],[954,280],[952,283],[954,285],[951,287],[948,285],[944,284]]],
  ['Hueso_Picnic',[[929.3,846.5],[940.9,843.8],[946.7,840.2],[952.2,832],[956.2,831.6],[957.6,844],[950,848.5],[944.5,853.2],[929.4,853.5]]],
  ['Borde_del_estacionamiento_sur',[[865,840.2],[925,840.2],[936.8,843.1],[940.5,847.1],[938.2,852.5],[865,854]]],
  ['Bombas_portico_y_cubierta',[[1011.3,63.1],[1020.4,62.9],[1026,66],[1028,72.1],[1026,89.8],[1023.7,94.8],[1017.6,94.8],[1015,82],[1014.1,72.2]]],
  ['Centro_Cultural',[[953.1,170],[960,171],[968,174],[979,176],[980,185],[973,191],[958,192],[949,193],[947,187],[953,180]]],
  ['CyAD',[[909,665],[914,664],[929,667],[931,674.8],[918.4,677],[909.7,675.8]]]
];
function plazasDeLlegada(walks,h,S){
  const g=group(walks,'Ensanches_de_llegada_Xochimilco');
  g.userData={aproximado:true,soloAcabado:true,noEsGrafo:true};
  const juntas=masonry(g,h.material);
  for(const [id,poly] of explanadas){
    h.meshPoly(g,poly,.357,sueloXoc.plaza,'Remanso_'+id);
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length],p=mix(a,b,.5),d=dir(a,b);
      juntas.box('Junta_perimetral_de_explanada',sueloXoc.junta,h.X(p[0]),.359,h.Z(p[1]),dist(a,b)*S,.008,.14,-Math.atan2(d[1],d[0]));
    }
    const zs=poly.map(p=>p[1]);
    for(let z=Math.min(...zs)+1.2/S;z<Math.max(...zs);z+=2.3/S){
      const xs=poly.flatMap((a,i)=>{
        const b=poly[(i+1)%poly.length];
        return (a[1]>z)===(b[1]>z)?[]:[mix(a,b,(z-a[1])/(b[1]-a[1]))[0]];
      }).sort((a,b)=>a-b);
      for(let i=0;i+1<xs.length;i+=2){
        const [a,b]=xs.slice(i,i+2);
        if(b-a<.4/S)continue;
        juntas.box('Despiece_de_explanada',sueloXoc.junta,h.X((a+b)/2),.359,h.Z(z),(b-a)*S-.12,.007,.038);
      }
    }
  }
  juntas.finish();
  // Conserva el árbol que ya estaba en el ensanche cultural. El aro pone
  // un límite visible entre el paño duro y el suelo vivo.
  const arbol=[968.18,179.72];
  for(const [r,y,c,n] of [[1.33,.377,sueloXoc.guarnicion,'Aro_de_alcorque'],[1.14,.383,'#839369','Tierra_del_alcorque']]){
    const poly=Array.from({length:16},(_,i)=>{
      const a=i*Math.PI/8;return [arbol[0]+Math.cos(a)*r/S,arbol[1]+Math.sin(a)*r/S];
    });
    h.meshPoly(g,poly,y,c,n);
  }
}

export function agregarPerimetroXoc(world,data,h){
  const S=data.metersPerPixel,layout=ring(data.site,S);
  const perimeter=group(world,'Perimetro_Xochimilco'),walks=group(world,'Circulacion_visual_Xochimilco');
  perimeter.userData={aproximado:true,...medirPerimetroXoc(data.site,S)};
  walks.userData={orientacionVisual:true,noEsGrafo:true};
  frentes(world,layout,h,S);
  plazasDeLlegada(walks,h,S);
  const materials=new Map();
  for(const w of layout.walls){
    const region=style(w.s.i).name;
    if(!materials.has(region))materials.set(region,masonry(group(perimeter,region),h.material));
    wallSection(w,materials.get(region),h,S);
  }
  for(const s of layout.segments){
    if(layout.gaps.some(g=>g.lo<=s.start&&g.hi>=s.start))continue;
    const c=style(s.i),join=materials.get(c.name);
    const x=h.X(s.a[0]),z=h.Z(s.a[1]);
    // Cierre de los ingletes, también al cambiar de familia de material.
    join.box('Nudo_de_zocalo',c.base,x,.12+c.wall/2,z,.35,c.wall,.35);
    join.box('Nudo_de_albardeado',c.cap,x,.167+c.wall,z,.38,.09,.38);
  }
  for(const lot of materials.values())lot.finish();
  for(const g of layout.gaps)entrance(perimeter,g,h,S);
  for(const [id,kind,w,pts] of interiores)paving(walks,pts,w,kind,h,S,id);
  // La fuente de 2009 documenta la cubierta al norte. Sólo el primer tramo
  // despejado se bosqueja aquí; no se extrapola el número total de columnas.
  for(const id of pasarelas){
    const gate=layout.gaps.find(g=>g.id===id),a=gate.to[0],b=gate.to[1],d=dir(a,b),l=dist(a,b)*S;
    const g=group(walks,'Tramo_cubierto_Bombas',h.X(a[0]),h.Z(a[1]));
    g.rotation.y=Math.atan2(d[0],d[1]);
    h.box(g,'Cubierta_de_lamina_ligera',0,3.86,l/2,4.48,.15,l,'#c9c9bf');
    for(let i=0;i<=5;i++)for(const side of [-1,1]){
      h.box(g,'Montante_sobre_andador',side*2.04,2.09,(i+.2)*l/5.4,.155,3.44,.155,'#7e8990');
    }
  }
}
