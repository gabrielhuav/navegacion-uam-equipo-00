// Trazo visual, no grafo ni declaración de apertura. Coordenadas del croquis (px-895, pz-390).
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const mul=(p,d)=>[p[0]*d,p[1]*d];
const length=v=>Math.hypot(...v);
const unit=v=>mul(v,1/length(v));
const lerp=(a,b,t)=>add(a,mul(sub(b,a),t));
const normal=(a,b)=>{const [x,z]=unit(sub(b,a));return [-z,x];};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];

const accesos=[
  {id:'caseta_4',edge:8,t:.195,width:6.4,kind:'peatonal_controlado',title:'Michoacán · caseta 4',depth:4.5},
  {id:'nao',edge:16,t:.825,width:8.5,kind:'peatonal_controlado',title:'La Purísima · NAO',depth:6.4},
  {id:'caseta_6',edge:40,t:.17,width:5.8,kind:'peatonal_controlado',title:'San Rafael Atlixco · caseta 6',depth:4.0},
  {id:'caseta_5',edge:46,t:.84,width:9.0,kind:'vehicular_controlado',title:'El Gallito · caseta 5',depth:5.3},
];

const frentes=[
  {id:'cabecera_norte',from:0,to:7,metal:'#47534d',base:'#a49f8d',height:2.45},
  {id:'michoacan',from:7,to:10,metal:'#40544c',base:'#a4a593',height:2.72},
  {id:'purisima',from:10,to:22,metal:'#40544c',base:'#aaa490',height:2.72},
  {id:'lindero_sur',from:22,to:35,metal:'#49544f',base:'#a49e8b',height:2.4},
  {id:'san_rafael_atlixco',from:35,to:55,metal:'#3d4b46',base:'#aaa490',height:2.72},
];

const coincidencias=[
  [0,829.56,-48.823],[7,1094.419,-17.942],[8,1018.119,219.528],[9,977.906,344.919],
  [16,1045.552,437.459],[17,1030.481,484.558],[22,981.319,648.452],
  [35,725.124,661.688],[40,707.008,489.846],[41,707.512,428.297],
  [46,704.697,236.182],[47,700.633,131.618],[55,829.56,-48.823],
];

function corner(a,b,c,d) {
  const n=normal(a,b),next=normal(b,c),v=add(n,next),m=dot(v,n);
  return add(b,mul(Math.abs(m)>.28?v:n,Math.abs(m)>.28?d/m:d));
}

const cierre=(site,offset)=>site.map((p,i)=>corner(site.at(i-1),p,site[(i+1)%site.length],offset));
const pasos=(points,offset)=>points.map((p,i)=>i>0&&i<points.length-1
  ?corner(points[i-1],p,points[i+1],offset)
  :add(p,mul(i?normal(points[i-1],p):normal(p,points[i+1]),offset)));
const banda=(points,width)=>[...pasos(points,width/2),...pasos(points,-width/2).reverse()];
function frenteDe(edge){return frentes.find(f=>f.from<=edge&&edge<f.to);}

export function trazarPerimetro(data){
  if(data.site?.length!==56 || !coincidencias.every(([i,x,z])=>length(sub(data.site[i],[x,z]))<.03))return null;
  const site=data.site.slice(0,-1);
  // Dejar el grosor de postes y zócalo dentro de la máscara del predio.
  const ejes=cierre(site,.72/data.metersPerPixel);
  const accesosPorArista=new Map(accesos.map(a=>[a.edge,a])), vanos={}, tramos=[];
  for(let i=0;i<ejes.length;i++){
    const a=ejes[i],b=ejes[(i+1)%ejes.length],s=length(sub(b,a))*data.metersPerPixel;
    const acceso=accesosPorArista.get(i);
    const tramo=(start,end)=>tramos.push({edge:i,frente:frenteDe(i),a:lerp(a,b,start),b:lerp(a,b,end)});
    if(!acceso){tramo(0,1);continue;}
    const half=acceso.width/(2*s),n=normal(a,b),p=lerp(a,b,acceso.t),fallback=mul(n,1.8/data.metersPerPixel);
    tramo(0,acceso.t-half);tramo(acceso.t+half,1);
    vanos[acceso.id]={...acceso,p,n,u:unit(sub(b,a)),contacto:add(p,fallback),
      extremos:[lerp(a,b,acceso.t-half),lerp(a,b,acceso.t+half)]};
  }
  const N=vanos.nao.contacto,C4=vanos.caseta_4.contacto,C6=vanos.caseta_6.contacto,C5=vanos.caseta_5.contacto;
  const accesoP=(p,interior)=>[p,interior];
  const nodo={
    plazaF:[876,386],pabellonG:[883,405],norteBiblioteca:[875,463],surBiblioteca:[861,510],
    pasoF:[845,395],cruceC4:[924,323],plazaBiblioteca:[836,513],
  };
  const sendas=[
    {id:'caseta_4_a_campus',width:4.3,points:[...accesoP(C4,[988,247]),[945,256],[931,271],nodo.cruceC4,[922,363],[905,382],nodo.plazaF]},
    {id:'nao_a_explanada',width:5.0,points:[...accesoP(N,[1009,475]),[979,473],[949,473],[916,469],nodo.norteBiblioteca]},
    {id:'caseta_6_a_explanada',width:5.0,points:[...accesoP(C6,[728,481]),[766,482],[795,485],[819,492],[831,499],[838,508],nodo.plazaBiblioteca]},
    {id:'caseta_5_distribuidor_vehicular',width:7.5,kind:'vehicle',points:[...accesoP(C5,[731,153]),[761,154],[781,163],[789,178]]},
    {id:'eje_de_explanadas',width:3.7,points:[nodo.plazaF,nodo.pabellonG,[887,418],[884,425],[882,438],[875,453],nodo.norteBiblioteca,[879,487],[875,498],nodo.surBiblioteca,nodo.plazaBiblioteca]},
    {id:'umbral_F',width:3.5,building:'F',points:[nodo.plazaF,[859,391],nodo.pasoF,[838,382],[833,383],[829.7,385]]},
    {id:'portico_Cuicacalli',width:3.2,building:'G',points:[nodo.pabellonG,[874,406],[866.15,411.83]]},
    {id:'portico_Biblioteca',width:4.1,building:'L',points:[nodo.plazaBiblioteca,[834.4,507.4],[838,497.2],[840.5,491.9]]},
  ];
  for(const senda of sendas){
    // La última llegada se ajusta sin cambiar el predio o los datos persistentes del editor.
    const b=data.buildings.find(b=>b.id===senda.building),scale=data.metersPerPixel;
    if(!b&&senda.building){senda.points=[];continue;}
    if(b&&(b.offsetX||b.offsetZ)){
      const delta=[(b.offsetX||0)/scale,(b.offsetZ||0)/scale];
      // El anclaje sólo se conserva para ajustes locales. Una nueva posición no verifica un itinerario nuevo.
      if(length(delta)>4/scale)senda.points=[];
      else senda.points.splice(-2,2,...senda.points.slice(-2).map(p=>add(p,delta)));
    }
  }
  return {site,ejes,tramos,vanos,sendas:sendas.filter(s=>s.points.length),nodo};
}

function mallaCajas(api,parent,name,color,specs,cast) {
  if(!specs.length)return;
  const {THREE,material}=api,box=new THREE.BoxGeometry(),template=box.toNonIndexed();
  box.dispose();
  const pp=template.attributes.position,nn=template.attributes.normal;
  const pos=new Float32Array(pp.count*3*specs.length),nor=new Float32Array(pos.length);
  specs.forEach(([x,y,z,w,h,d,angle],j)=>{
    const c=Math.cos(angle),s=Math.sin(angle);
    for(let i=0;i<pp.count;i++){
      const q=(j*pp.count+i)*3,xx=pp.getX(i)*w,zz=pp.getZ(i)*d;
      pos[q]=x+xx*c+zz*s;pos[q+1]=y+pp.getY(i)*h;pos[q+2]=z-xx*s+zz*c;
      nor[q]=nn.getX(i)*c+nn.getZ(i)*s;nor[q+1]=nn.getY(i);nor[q+2]=-nn.getX(i)*s+nn.getZ(i)*c;
    }
  });
  template.dispose();
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));
  const mesh=new THREE.Mesh(geo,material(color));mesh.name=name;mesh.castShadow=cast;mesh.receiveShadow=true;parent.add(mesh);
}

function dibujarReja(parent,trazo,api){
  const {THREE,X,Z}=api;
  for(const f of frentes){
    const g=new THREE.Group();g.name='Lindero_'+f.id;g.userData={approximate:true,source:'Plan Rector B.7, Acta 505 y predio del croquis'};parent.add(g);
    const bases=[],gorras=[],postes=[],rieles=[],barrotes=[];
    const seen=new Set();
    for(const {a,b} of trazo.tramos.filter(t=>t.frente===f)){
      const width=Math.hypot(X(b[0])-X(a[0]),Z(b[1])-Z(a[1])),yaw=Math.atan2(X(b[0])-X(a[0]),Z(b[1])-Z(a[1]));
      const at=(t,y,w,h,d)=>{const p=lerp(a,b,t);return [X(p[0]),y,Z(p[1]),w,h,d,yaw];};
      bases.push(at(.5,.26,.48,.35,width+.09));
      gorras.push(at(.5,.45,.53,.08,width+.06));
      rieles.push(at(.5,.64,.104,.105,width+.07),at(.5,f.height-.16,.107,.105,width+.07));
      const bays=Math.max(1,Math.round(width/2.9));
      for(let i=0;i<=bays;i++){
        const t=i/bays,key=lerp(a,b,t).map(v=>v.toFixed(4)).join(',');
        if(!seen.has(key)){
          seen.add(key);postes.push(at(t,(f.height+.45)/2,.15,f.height-.45,.15),at(t,f.height,.20,.07,.20));
        }
        if(i===bays)continue;
        const div=Math.max(1,Math.round(width/bays/.32));
        for(let j=1;j<div;j++)barrotes.push(at((i+j/div)/bays,(f.height+.51)/2,.052,f.height-.51,.052));
      }
    }
    mallaCajas(api,g,'Zocalo_bajo_continuo',f.base,bases,false);
    mallaCajas(api,g,'Remate_premoldeado','#b2ad9b',gorras,false);
    mallaCajas(api,g,'Montantes_y_terminales',f.metal,postes,true);
    mallaCajas(api,g,'Pasamanos_y_travesanos',f.metal,rieles,true);
    mallaCajas(api,g,'Barrotes_verticales',f.metal,barrotes,true);
  }
}

function dibujarAcceso(parent,acceso,api){
  const {THREE,X,Z,box}=api,{p,u,id,width,depth}=acceso;
  const g=new THREE.Group();g.name='Umbral_'+id;
  g.userData={approximate:true,geometry:'esquemática',use:acceso.kind,displayOnly:true,notARoutingOrigin:true,address:acceso.title};
  g.position.set(X(p[0]),0,Z(p[1]));g.rotation.y=Math.atan2(u[0],u[1]);parent.add(g);
  // X local negativo mira hacia dentro (normal izquierda del eje de la reja).
  const b=(name,x,y,z,w,h,d,c)=>box(g,name,x,y,z,w,h,d,c);
  b('Piso_de_umbral',-1.9,.17,0,3.56,.12,width,'#aaa89a');
  for(const side of [-1,1]){
    const z=side*(width/2+.07);
    b('Jamba_con_zocalo',-.51,.67,z,1.33,1.18,.43,'#a29f8a');
    b('Pilar_de_entrada',-1.02,1.54,z,.44,2.86,.37,'#44524b');
    b('Remate_de_jamba',-.52,1.29,z,1.39,.14,.52,'#b5b29f');
  }
  b('Umbral_junta_cambio_pavimento',-.2,.239,0,.065,.024,width-.15,'#c8c3af');
  if(id==='caseta_5'){
    b('Isleta_de_control',-2.62,.25,0,4.5,.22,1.4,'#a59c84');
    b('Gabinete_vehicular_esquematico',-2.6,1.13,0,1.27,1.66,1.08,'#5b5f4f');
    b('Cubierta_liviana',-3.04,2.96,0,depth,.23,width+.36,'#73796c');
    // El acceso se distingue visualmente del peatonal, sin sugerir el estado de operación.
    for(const side of [-1,1])b('Bolardo_isleta',-.97,.63,side*.46,.15,1.0,.15,'#6c634e');
  }else{
    b('Cubierta_liviana_esquematica',-depth/2+.2,3.08,0,depth,.21,width+.47,'#737d70');
    b('Fascia_frontal',.23,2.96,0,.17,.22,width+.47,'#485c52');
    for(const side of [-1,1]){
      const z=side*(width/2-.09);
      b('Soporte_posterior',-depth+.56,1.54,z,.19,2.89,.19,'#4b5b51');
      b('Costado_bajo',-depth/2, .58,z,depth-1.3,.94,.21,'#9f9d8a');
    }
  }
}

function dibujarVialidades(parent,trazo,api,scale){
  const {THREE,meshPoly}=api;
  const g=new THREE.Group();g.name='Vialidades_exteriores_referencia';
  g.userData={approximate:true,displayOnly:true,source:'Plano CSE y relación con linderos OSM. No representa anchos medidos.'};parent.add(g);
  const xOffsets=[.10,2.65,2.83,11.7].map(m=>cierre(trazo.site,-m/scale));
  const sector=(id,start,end,color,y,from,to)=>{
    const a=xOffsets[from].slice(start,end+1),b=xOffsets[to].slice(start,end+1).reverse();
    meshPoly(g,[...a,...b],y,color,id);
  };
  for(const [id,start,end] of [['Michoacan',7,10],['La_Purisima',10,22],['San_Rafael_Atlixco',35,54]]){
    sector('Banqueta_'+id,start,end,'#a8a79a',.115,0,1);
    sector('Guarnicion_'+id,start,end,'#c3bead',.127,1,2);
    sector('Calzada_'+id,start,end,'#757a75',.055,2,3);
  }
  for(const a of Object.values(trazo.vanos)){
    const aExterior=add(a.p,mul(a.n,-4.05/scale));
    meshPoly(g,banda([aExterior,a.contacto],a.width/scale),.135,a.id==='caseta_5'?'#898c82':'#b3ad9d','Encuentro_con_banqueta_'+a.id);
  }
}

export function dibujarPerimetro(parent,data,api){
  const trazo=trazarPerimetro(data);if(!trazo)return;
  const {THREE,meshPoly,X,Z,box}=api,scale=data.metersPerPixel;
  dibujarVialidades(parent,trazo,api,scale);
  const g=new THREE.Group();g.name='Perimetro_y_umbrales_Iztapalapa';
  g.userData={approximate:true,source:'FUENTES.md',displayOnly:true};parent.add(g);
  dibujarReja(g,trazo,api);
  const s=new THREE.Group();s.name='Andadores_exteriores_de_referencia';g.add(s);
  for(const {id,points,width,kind} of trazo.sendas){
    const vehicle=kind==='vehicle';
    meshPoly(s,banda(points,(width+.38)/scale),.119,vehicle?'#a59c87':'#aaa48f','Orilla_'+id);
    const m=meshPoly(s,banda(points,width/scale),.131,vehicle?'#898c82':'#c4bca8','Pavimento_'+id);
    m.userData={approximate:true,displayOnly:true};
    if(!vehicle)for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],l=length(sub(b,a))*scale;
      const count=Math.floor(l/4.4),yaw=Math.atan2(X(b[0])-X(a[0]),Z(b[1])-Z(a[1]));
      for(let j=1;j<=count;j++){
        const p=lerp(a,b,j/(count+1));
        box(s,'Junta_de_losa',X(p[0]),.136,Z(p[1]),width-.13,.012,.064,'#b1aa96').rotation.y=yaw;
      }
    }
  }
  for(const acceso of Object.values(trazo.vanos))dibujarAcceso(g,acceso,api);
}

export const vistasPerimetro=[
  {id:'perimetro-izt-conjunto',title:'Perímetro · conjunto de Iztapalapa',target:[-12,0,-20],offset:[392,780,570],fov:49},
  {id:'perimetro-izt-michoacan',title:'Perímetro · Michoacán y caseta 4',target:[85,1,-143],offset:[105,71,64],fov:47},
  {id:'perimetro-izt-purisima',title:'Perímetro · La Purísima y NAO',target:[115,1,84],offset:[88,36,40],fov:48},
  {id:'perimetro-izt-san-rafael',title:'Perímetro · San Rafael Atlixco y caseta 6',target:[-166,1,92],offset:[-88,42,39],fov:48},
  {id:'perimetro-izt-gallito',title:'Perímetro · acceso vehicular El Gallito',target:[-173,1,-235],offset:[-102,48,45],fov:47},
  {id:'perimetro-izt-plazas',title:'Andadores · explanadas de F, G y L',target:[-29,2,50],offset:[93,105,119],fov:48},
  {id:'perimetro-izt-lindero-sur',title:'Perímetro · quiebres del lindero sur',target:[-1,1,306],offset:[132,98,100],fov:47},
];
