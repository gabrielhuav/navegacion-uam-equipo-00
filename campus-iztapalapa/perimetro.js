// Trazo visual, no grafo ni declaración de apertura. Coordenadas del croquis (px-895, pz-390).
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const mul=(p,d)=>[p[0]*d,p[1]*d];
const length=v=>Math.hypot(...v);
const unit=v=>mul(v,1/length(v));
const lerp=(a,b,t)=>add(a,mul(sub(b,a),t));
const normal=(a,b)=>{const [x,z]=unit(sub(b,a));return [-z,x];};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];

// Una misma familia de acabados y un mismo nivel para la explanada, el
// distribuidor y los primeros metros bajo pórtico; no es una cota medida.
export const sueloIzt={losa:'#b4b0a4',junta:'#a29d90',borde:'#8e8e7c',asfalto:'#777d76',acera:'#aaa79b',nivel:.19};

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
const pasos=(points,offset)=>points.map((p,i)=>{
  const d=offset(i);
  return i>0&&i<points.length-1
    ?corner(points[i-1],p,points[i+1],d)
    :add(p,mul(i?normal(points[i-1],p):normal(p,points[i+1]),d));
});
const banda=(points,width)=>[...pasos(points,i=>width(i)/2),...pasos(points,i=>-width(i)/2).reverse()];
function frenteDe(edge){return frentes.find(f=>f.from<=edge&&edge<f.to);}

// Anteplazas achaflanadas donde se encuentran sendas ya dibujadas. Se
// distinguen de las llegadas a edificios, que siguen siendo editables.
const atrios=[
  {id:'F',building:'F',points:[[830,381],[838,374.5],[852,375],[864,380.5],[877,381],[880,389],[865,393],[853,403],[840,403],[826,397]]},
  {id:'Cuicacalli',building:'G',points:[[872,403.5],[879.5,397],[886,399],[891.8,407],[890.8,414],[886.5,419],[881.3,418],[876,412.5],[867.5,411.5]]},
  {id:'noreste_de_L',points:[[870.9,454],[875,450],[879.8,454],[884,462],[891,466],[891,472],[883,472.5],[881.2,478],[875,478],[871.5,471],[870,465]]},
  {id:'explanada_de_L',building:'L',points:[[824.2,507.2],[831,501],[843,504],[850,503],[858,502],[866.5,505],[867,511],[853,518],[843,523],[831,519],[832.4,511.1],[829.1,509.4]]},
];
// Ensanchar sólo donde el espacio del croquis lo permite. Los centros,
// extremos, destinos y vanos de las ocho sendas permanecen iguales.
const anchosPorTramo={
  caseta_4_a_campus:[4.3,6.2,6.5,5.5,5.8,7.1,7.6,6.4],
  nao_a_explanada:[5.0,8.2,9.1,8.2,6.0,5.2],
  caseta_6_a_explanada:[5.0,7.1,7.1,6.4,6.2,6.1,6.0],
  eje_de_explanadas:[5.4,5.1,3.7,3.7,3.7,3.7,5.0,5.1,4.8,6.0,6.1],
  caseta_5_distribuidor_vehicular:[7.5,8.5,10.4,10.4,10.4],
};

export function trazarPerimetro(data){
  if(data.site?.length!==56 || !coincidencias.every(([i,x,z])=>length(sub(data.site[i],[x,z]))<.03))return null;
  const site=data.site.slice(0,-1);
  // Dejar el grosor de postes y zócalo dentro de la máscara del predio.
  const ejes=cierre(site,.72/data.metersPerPixel);
  const accesosPorArista=new Map(accesos.map(a=>[a.edge,a])), vanos={}, tramos=[];
  for(let i=0;i<ejes.length;i++){
    const a=ejes[i],b=ejes[(i+1)%ejes.length],s=length(sub(b,a))*data.metersPerPixel;
    const acceso=accesosPorArista.get(i);
    const tramo=(start,end)=>tramos.push({edge:i,frente:frenteDe(i),a:start===0?a:lerp(a,b,start),b:end===1?b:lerp(a,b,end)});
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
  const remates=atrios.filter(a=>{
    if(!a.building)return true;
    const b=data.buildings.find(b=>b.id===a.building);
    return b&&Math.hypot(b.offsetX||0,b.offsetZ||0)<=4;
  });
  return {site,ejes,tramos,vanos,sendas:sendas.filter(s=>s.points.length),nodo,atrios:remates,scale:data.metersPerPixel};
}

function faldon(parent,poly,y0,y1,color,name,api) {
  const {THREE,X,Z,material}=api,pos=[];
  const sides=material(color);
  if(!sides)return;
  const reverse=poly.reduce((area,[x,z],i)=>{const [a,b]=poly[(i+1)%poly.length];return area+x*b-z*a;},0)>0;
  for(let i=0;i<poly.length;i++){
    const [ax,az]=poly[i],[bx,bz]=poly[(i+1)%poly.length];
    const a=X(ax),b=X(bx),c=Z(az),d=Z(bz);
    const topA=typeof y1==='function'?y1(a,c):y1,topB=typeof y1==='function'?y1(b,d):y1;
    if(reverse)pos.push(a,y0,c,b,topB,d,b,y0,d,a,y0,c,a,topA,c,b,topB,d);
    else pos.push(a,y0,c,b,y0,d,b,topB,d,a,y0,c,b,topB,d,a,topA,c);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,sides);m.name=name;m.receiveShadow=true;parent.add(m);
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
  const scale=trazo.scale;
  const baseFina=cierre(trazo.ejes,.24/scale),contraBase=cierre(trazo.ejes,-.24/scale);
  const tapaFina=cierre(trazo.ejes,.265/scale),contraTapa=cierre(trazo.ejes,-.265/scale);
  const {meshPoly}=api;
  for(const f of frentes){
    const g=new THREE.Group();g.name='Lindero_'+f.id;g.userData={approximate:true,source:'Plan Rector B.7, Acta 505 y predio del croquis'};parent.add(g);
    const postes=[],rieles=[],barrotes=[];
    const seen=new Set();
    for(const {a,b,edge} of trazo.tramos.filter(t=>t.frente===f)){
      const width=Math.hypot(X(b[0])-X(a[0]),Z(b[1])-Z(a[1])),yaw=Math.atan2(X(b[0])-X(a[0]),Z(b[1])-Z(a[1]));
      const at=(t,y,w,h,d)=>{const p=lerp(a,b,t);return [X(p[0]),y,Z(p[1]),w,h,d,yaw];};
      const i=edge,j=(i+1)%trazo.ejes.length;
      const v=normal(trazo.ejes[i],trazo.ejes[j]),lado=(p,i,serie,d)=>p===trazo.ejes[i]?serie[i]:add(p,mul(v,d/scale));
      const perfil=(interior,exterior,d)=>[lado(a,i,interior,d),lado(b,j,interior,d),lado(b,j,exterior,-d),lado(a,i,exterior,-d)];
      const pie=perfil(baseFina,contraBase,.24),tapa=perfil(tapaFina,contraTapa,.265);
      faldon(g,pie,.10,.415,f.base,'Zocalo_bajo_continuo',api);
      faldon(g,tapa,.415,.49,'#b2ad9b','Canto_remate_premoldeado',api);
      meshPoly(g,tapa,.49,'#b2ad9b','Remate_premoldeado');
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
  for(const side of [-1,1]){
    const z=side*(width/2+.07);
    b('Jamba_con_zocalo',-.51,.67,z,1.33,1.18,.43,'#a29f8a');
    b('Pilar_de_entrada',-1.02,1.54,z,.44,2.86,.37,'#44524b');
    b('Remate_de_jamba',-.52,1.29,z,1.39,.14,.52,'#b5b29f');
  }
  b('Umbral_junta_cambio_pavimento',-.2,sueloIzt.nivel+.005,0,.075,.014,width-.15,sueloIzt.junta);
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
  const {THREE,meshPoly,X,Z}=api;
  const g=new THREE.Group();g.name='Vialidades_exteriores_referencia';
  g.userData={approximate:true,displayOnly:true,source:'Plano CSE y relación con linderos OSM. No representa anchos medidos.'};parent.add(g);
  const xOffsets=[.01,2.65,2.89,11.7].map(m=>cierre(trazo.site,-m/scale));
  const sector=(id,start,end,color,y,from,to)=>{
    const draw=(a,b,name)=>{
      const poly=[...a,...b.slice().reverse()];
      meshPoly(g,poly,y,color,name);
      if(from<2)faldon(g,poly,.03,y-.002,color,'Canto_'+name,api);
    };
    const a=xOffsets[from],b=xOffsets[to],v=trazo.vanos.caseta_5;
    if(from!==1 || v.edge<start || v.edge>=end){
      draw(a.slice(start,end+1),b.slice(start,end+1),id);
      return;
    }
    // Interrumpir la guarnición exactamente en las dos alas rectas del vado.
    const corte=(serie,lado)=>{
      const profundidad=dot(sub(serie[v.edge],v.p),v.n)*scale;
      const t=(profundidad+4.62)/1.77;
      const ancho=v.width/2+.94+.44*t;
      return add(add(v.p,mul(v.n,profundidad/scale)),mul(v.u,lado*ancho/scale));
    };
    draw([...a.slice(start,v.edge+1),corte(a,-1)],[...b.slice(start,v.edge+1),corte(b,-1)],id);
    draw([corte(a,1),...a.slice(v.edge+1,end+1)],[corte(b,1),...b.slice(v.edge+1,end+1)],id+'_continuacion');
  };
  for(const [id,start,end] of [['Michoacan',7,10],['La_Purisima',10,22],['San_Rafael_Atlixco',35,54]]){
    sector('Banqueta_'+id,start,end,sueloIzt.acera,.131,0,1);
    sector('Guarnicion_'+id,start,end,'#b9b5a7',.145,1,2);
    sector('Calzada_'+id,start,end,sueloIzt.asfalto,.055,2,3);
  }
  for(const a of Object.values(trazo.vanos)){
    const vehicle=a.kind==='vehicular_controlado';
    const transversal=(dx,half)=>[-1,1].map(s=>add(add(a.p,mul(a.n,dx/scale)),mul(a.u,s*half/scale)));
    const [b0,b1]=transversal(-2.85,a.width/2+1.38),[c0,c1]=transversal(-.70,a.width/2);
    const [d0,d1]=transversal(2.32,a.width/2);
    // El encuentro se ensancha en la acera, no se prolonga hasta formar
    // un cruce en la calle. Sobrepone el canto de la guarnición sólo en
    // el vano existente.
    let encontro=[b0,b1,c1,d1,d0,c0],filas;
    if(vehicle){
      const [e0,e1]=transversal(-4.62,a.width/2+.94);
      encontro=[e0,e1,b1,c1,d1,d0,c0,b0];
      filas=[e0,e1,b0,b1,c0,c1,d0,d1];
    }
    const color=vehicle?sueloIzt.asfalto:sueloIzt.losa;
    const cota=(x,z)=>{
      const prof=(x-X(a.p[0]))*a.n[0]+(z-Z(a.p[1]))*a.n[1];
      const arranque=vehicle?.166:.147;
      if(vehicle&&prof<-2.85)return arranque+(arranque-.057)*Math.max(-1,(prof+2.85)/1.77);
      return arranque+(sueloIzt.nivel+.004-arranque)*Math.max(0,Math.min(1,(prof+2.85)/2.15));
    };
    const m=meshPoly(g,encontro,0,color,'Encuentro_con_banqueta_'+a.id);
    const v=m.geometry?.attributes.position;
    // La geometría de meshPoly está en XY antes de rotar al plano X/Z.
    if(v){
      if(filas){
        // Cada pareja transversal delimita un cambio de pendiente. Un abanico
        // sobre el octágono puede hundir una diagonal bajo el borde de la acera.
        filas.forEach(([px,pz],i)=>{
          const x=X(px),z=Z(pz);
          v.setXYZ(i,x,-z,cota(x,z));
          m.geometry.attributes.uv.setXY(i,x,-z);
        });
        m.geometry.setIndex([0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5]);
      }else{
        for(let i=0;i<v.count;i++)v.setZ(i,cota(v.getX(i),-v.getY(i)));
      }
      m.geometry.computeVertexNormals();
    }
    faldon(g,encontro,.055,(x,z)=>cota(x,z)-.001,color,'Zanca_del_encuentro_'+a.id,api);
  }
}

export function dibujarPerimetro(parent,data,api){
  const trazo=trazarPerimetro(data);if(!trazo)return;
  const {THREE,meshPoly,X,Z,box}=api,scale=data.metersPerPixel,pavimentos=[];
  dibujarVialidades(parent,trazo,api,scale);
  const g=new THREE.Group();g.name='Perimetro_y_umbrales_Iztapalapa';
  g.userData={approximate:true,source:'FUENTES.md',displayOnly:true};parent.add(g);
  dibujarReja(g,trazo,api);
  const s=new THREE.Group();s.name='Andadores_exteriores_de_referencia';g.add(s);
  for(const {id,points,width,kind} of trazo.sendas){
    const vehicle=kind==='vehicle';
    const ancho=i=>anchosPorTramo[id]?.[i]||width;
    const orilla=banda(points,i=>(ancho(i)+.38)/scale),pav=banda(points,i=>ancho(i)/scale);
    meshPoly(s,orilla,.135,sueloIzt.borde,'Orilla_'+id);
    const m=meshPoly(s,pav,sueloIzt.nivel,vehicle?sueloIzt.asfalto:sueloIzt.losa,'Pavimento_'+id);
    faldon(s,pav,.105,sueloIzt.nivel-.002,sueloIzt.borde,'Canto_'+id,api);
    pavimentos.push(orilla);
    m.userData={approximate:true,displayOnly:true};
    if(!vehicle)for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],l=length(sub(b,a))*scale;
      const count=Math.floor(l/3.65),yaw=Math.atan2(X(b[0])-X(a[0]),Z(b[1])-Z(a[1]));
      for(let j=1;j<=count;j++){
        const t=j/(count+1),p=lerp(a,b,t),w=ancho(i-1)+(ancho(i)-ancho(i-1))*t;
        box(s,'Junta_de_losa',X(p[0]),sueloIzt.nivel+.004,Z(p[1]),w-.38,.012,.055,sueloIzt.junta).rotation.y=yaw;
      }
    }
  }
  for(const {id,points} of trazo.atrios){
    const y=sueloIzt.nivel+.013;
    const m=meshPoly(s,points,y,sueloIzt.losa,'Atrio_'+id);
    m.userData={approximate:true,displayOnly:true,source:'Encuentros de los andadores y explanadas documentados en FUENTES.md'};
    faldon(s,points,.103,y-.002,sueloIzt.borde,'Canto_atrio_'+id,api);
    pavimentos.push(points);
  }
  for(const acceso of Object.values(trazo.vanos)){
    // La banda de la acera queda en el grupo externo y se omite del 2D,
    // pero no la solera de cada vano, que pertenece al interior.
    const {p,n,u,width,id}=acceso,vehicle=acceso.kind==='vehicular_controlado';
    const extremos=(prof,ancho)=>[-1,1].map(sign=>add(add(p,mul(n,prof/scale)),mul(u,sign*ancho/2/scale)));
    const [a,b]=extremos(-.69,width),[d,c]=extremos(3.7,width);
    const poly=[a,b,c,d];
    meshPoly(g,poly,sueloIzt.nivel+.002,vehicle?sueloIzt.asfalto:sueloIzt.losa,'Solera_del_vano_'+id);
    pavimentos.push(poly);
    dibujarAcceso(g,acceso,api);
  }
  return pavimentos;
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
