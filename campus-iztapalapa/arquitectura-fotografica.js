import {sueloIzt} from 'perimetro';

// Coordenadas locales en metros. Cada detalle sigue el desplazamiento de su edificio.
const piedra = '#aaa99f', concreto = '#d2d1c9', vidrio = '#587276';
const naranja = '#e77d29', verde = '#21704d', oscuro = '#535a59', blanco = '#e4e4d9';

function marco(b, poly, parent, api) {
  const {THREE, X, Z} = api;
  const points = poly.map(([x,z]) => [X(x),Z(z)]);
  const edges = points.map(([x,z],i) => {
    const next = points[(i+1)%points.length];
    return [next[0]-x,next[1]-z];
  });
  const [dx,dz] = edges.filter(([x,z]) => Math.abs(x)>Math.abs(z))
    .sort((a,b) => Math.hypot(...b)-Math.hypot(...a))[0] || [1,0];
  const angle = Math.atan(dz/dx), c = Math.cos(angle), s = Math.sin(angle);
  const projected = points.map(([x,z]) => [x*c+z*s,-x*s+z*c]);
  const xs = projected.map(p=>p[0]), zs = projected.map(p=>p[1]);
  const w = Math.max(...xs)-Math.min(...xs), d = Math.max(...zs)-Math.min(...zs);
  const cx = Math.min(...xs)+w/2, cz = Math.min(...zs)+d/2;
  const g = new THREE.Group();
  g.name = b.id+'_arquitectura_documentada';
  g.userData = {approximate:true,source:'FUENTES.md',placement:'Interpretación visual a escala del croquis'};
  g.position.set(cx*c-cz*s,.25,cx*s+cz*c);
  g.rotation.y = -angle;
  parent.add(g);
  return {...api,g,w,d,poly:projected.map(([x,z])=>[x-cx,z-cz]),id:b.id,floors:b.floors};
}

function pieza(c,name,x,y,z,w,h,d,color) {
  return c.box(c.g,c.id+'_'+name,x,y,z,w,h,d,color);
}

function barra(c,name,a,b,width,depth,color) {
  const direction = new c.THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
  const o = pieza(c,name,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,width,direction.length(),depth,color);
  o.quaternion.setFromUnitVectors(new c.THREE.Vector3(0,1,0),direction.normalize());
  return o;
}

function losa(c,name,poly,base,thickness,color,patio) {
  const makePath = (points,path) => {
    points.forEach(([x,z],i)=>i?path.lineTo(x,-z):path.moveTo(x,-z));
    path.closePath();
    return path;
  };
  const shape = makePath(poly,new c.THREE.Shape());
  if(patio) shape.holes.push(makePath(patio,new c.THREE.Path()));
  const geometry = new c.THREE.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:false});
  const o = new c.THREE.Mesh(geometry,c.material(color));
  o.name = c.id+'_'+name;
  o.rotation.x = -Math.PI/2;
  o.position.y = base;
  o.castShadow = true;
  o.receiveShadow = true;
  c.g.add(o);
  return o;
}

function cilindro(c,name,x,y,z,radio,h,color,segmentos=16) {
  const o = new c.THREE.Mesh(new c.THREE.CylinderGeometry(radio,radio,h,segmentos),c.material(color));
  o.name = c.id+'_'+name;
  o.position.set(x,y,z);
  o.castShadow=o.receiveShadow=true;
  c.g.add(o);
  return o;
}

// Rótulos vectoriales propios. El texto sigue siendo legible sin cargar imágenes o fuentes.
const trazos = {
  A:['00 14 20','01 21'], B:['00 04 14 23 12 02','12 21 10 00'],
  C:['24 14 03 01 10 20'], D:['00 04 14 23 21 10 00'], E:['24 04 00 20','02 12'],
  F:['00 04 24','02 12'], G:['24 14 03 01 10 20 22 12'], I:['04 24','14 10','00 20'],
  L:['04 00 20'], M:['00 04 12 24 20'], O:['10 21 23 14 03 01 10'],
  N:['00 04 20 24'], R:['00 04 14 23 22 12 02','12 20'], S:['24 04 02 22 20 00'],
  T:['04 24','14 10'], U:['04 01 10 21 24'], V:['04 10 24'], Y:['04 12 24','12 10'],
};
function rotulo(c,text,pos,size,color,yaw=0) {
  const holder = new c.THREE.Group();
  holder.name = c.id+'_rotulo_'+text;
  holder.position.set(...pos);
  holder.rotation.y=yaw;
  c.g.add(holder);
  const f=size/4, start=-(text.length*3.25-1.25)*f/2;
  [...text].forEach((letter,index)=>{
    for(const stroke of trazos[letter]||[]){
      const points = stroke.split(' ').map(p=>[start+(index*3.25+Number(p[0]))*f,Number(p[1])*f,0]);
      for(let i=1;i<points.length;i++) barra({...c,g:holder},'trazo',points[i-1],points[i],f*.6,f*.44,color);
    }
  });
}

function galeriaAulas(c) {
  const {w,d,h,floors,storey}=c;
  const sign=c.id==='B'?-1:1, depth=Math.min(2.7,d*.16), front=sign*d/2;
  // La cara de las aulas queda detrás del canto de los forjados, con aire en la galería.
  const inner=sign*(d/2-depth), columns=Math.max(3,Math.round(w/7));
  pieza(c,'aulas_retranqueadas',0,h/2,-sign*depth/2,w-.5,h,d-depth,'#999e96');
  for(let f=0;f<floors;f++){
    const level=f*storey;
    losa(c,'entrepiso',c.poly,level,.24,concreto);
    pieza(c,'ventanas_aulas',0,level+.53*storey,inner+sign*.1,w-.7,storey*.59,.15,vidrio);
    pieza(c,'ventanas_opuestas',0,level+.53*storey,-front-sign*.1,w-.7,storey*.52,.15,vidrio);
    if(f>0) pieza(c,'antepecho_galeria',0,level+.52,front-sign*.15,w,.99,.30,concreto);
    for(let col=0;col<=columns;col++){
      const x=-w/2+.38+col*(w-.76)/columns;
      pieza(c,'pilar_galeria',x,level+storey/2,front-sign*.32,.40,storey,.50,piedra);
      pieza(c,'machon_aula',x,level+storey/2,inner+sign*.20,.38,storey,.22,concreto);
    }
    for(const end of [-1,1]){
      const x=end*(w/2+.01);
      pieza(c,'ventanal_testero',x,level+.55*storey,-sign*depth*.45,.21,storey*.51,d-depth-.8,vidrio);
    }
  }
  losa(c,'azotea',c.poly,h,.37,'#c1c4b9');
  pieza(c,'esquina_naranja',-w/2+.74,(h+.38)/2,front,1.48,h+.38,.56,naranja);
  for(let f=1;f<=floors;f++)
    pieza(c,'vuelta_naranja_testero',-w/2-.07,f*storey-.30,front-sign*2.12,.34,.78,4.25,naranja);
  rotulo(c,c.id,[-w/2+.73,Math.min(3.2,h*.48),front+sign*.34],1.5,blanco,sign<0?Math.PI:0);
  pieza(c,'banqueta_galeria',0,.05,front+sign*1.5,w+.3,.18,3.1,'#aaa69b');
  if(c.id==='B') escaleraExterior(c,-w/2-1.8,0,false);
}

function escaleraExterior(c,x,z,maciza) {
  const n=8, run=Math.min(4.4,c.d*.23), width=1.48;
  for(let floor=0;floor<c.floors-1;floor++) for(let flight=0;flight<2;flight++){
    const sx=x+(flight?-.78:.78), y=(floor+flight/2)*c.storey, dir=flight?-1:1;
    const z0=z-dir*run/2, z1=z+dir*run/2, rise=c.storey/2;
    for(let i=0;i<n;i++)
      pieza(c,'peldano_exterior',sx,y+(i+.5)*rise/n,z0+dir*(i+.5)*run/n,width,.12,run/n+.02,maciza?'#d38b49':'#858b89');
    pieza(c,'descanso',x,y+rise,z1+dir*.67,3.18,.19,1.38,maciza?naranja:oscuro);
    const ex=sx+(flight?-1:1)*width/2;
    if(maciza){
      // Dos largueros continuos enmarcan el paño naranja por su canto.
      for(const dy of [.13,.48,.80]) barra(c,'pretil_naranja',[ex,y+dy,z0],[ex,y+rise+dy,z1],.25,.41,naranja);
      pieza(c,'frente_descanso_naranja',x,y+rise+.37,z1+dir*1.32,3.18,.80,.15,naranja);
    }
    barra(c,'pasamanos',[ex,y+1,z0],[ex,y+rise+1,z1],.095,.095,maciza?naranja:oscuro);
    for(let j=0;j<=2;j++) pieza(c,'montante_escalera',ex,y+j*rise/2+.48,z0+dir*j*run/2,.08,.96,.08,oscuro);
  }
}

function cuicacalli(c) {
  const {w,d,h}=c, face=-d/2, flank=w/2, portico=Math.min(2.8,d*.2);
  pieza(c,'cuerpo_sala',0,h/2,portico/2,w-.4,h,d-portico,piedra);
  losa(c,'azotea_concreto',c.poly,h,.36,concreto);
  pieza(c,'cristal_portico',0,h*.47,face+portico-.12,w-1,h*.88,.14,vidrio);
  for(let i=0;i<=6;i++){
    const x=(i/6-.5)*(w-2);
    pieza(c,'parteluz_portico',x,h*.5,face+portico-.24,.13,h,.14,blanco);
  }
  // El costado largo con parasoles y el testero de grandes paños de vidrio son distintos.
  pieza(c,'acristalamiento_lateral',flank+.04,h*.52,0,.19,h*.85,d-.9,vidrio);
  for(const y of [.10,.48,.96]) pieza(c,'trabe_lateral',flank+.42,h*y,0,.84,.52,d,concreto);
  for(let i=0;i<9;i++) {
    const z=-d/2+.7+i*(d-1.4)/8;
    pieza(c,'quiebrasol',flank+.48,h*.72,z,.96,h*.41,.46,blanco);
    if(i%2===0) pieza(c,'columna_portico',flank+.30,h*.25,z,.75,h*.5,.56,concreto);
  }
  for(const x of [-flank+.4,flank-.4]) pieza(c,'pilar_testero',x,h*.50,face,.78,h,.77,concreto);
  for(const y of [.46,.93]) pieza(c,'dintel_testero',0,y*h,face,w,.59,.75,concreto);
  pieza(c,'pretil_rotulo',0,h+.12,face,w,1,.75,concreto);
  rotulo(c,'CUICACALLI',[0,h-.20,face-.45],.8,verde,Math.PI);
  rotulo(c,'G',[flank-.5,h*.33,face-.48],1.48,verde,Math.PI);
  rotulo(c,'CUICACALLI',[flank+.87,h*.91,.4],.79,verde,Math.PI/2);
  pieza(c,'plaza_acceso',flank+3,-.103,-1,6.4,.10,d+3,sueloIzt.losa);
  for(let z=-d/2;z<d/2;z+=4) pieza(c,'junta_plaza',flank+3,-.052,z,6.35,.012,.075,sueloIzt.junta);
}

function cafeteria(c) {
  const {w,d,h}=c, edge=d/2;
  losa(c,'piso_comedor',c.poly,0,.23,'#aca99c');
  const body=c.poly.map(([x,z])=>[x*.86,z*.70-1.2]);
  losa(c,'comedor_acristalado',body,.23,h*.68,vidrio);
  losa(c,'cubierta_superior',c.poly,h*.75,.42,blanco);
  for(let i=0;i<c.poly.length;i++) {
    const a=c.poly[i], b=c.poly[(i+1)%c.poly.length];
    barra(c,'fascia_verde',[a[0],h*.75+.12,a[1]],[b[0],h*.75+.12,b[1]],.27,.60,verde);
  }
  const tip=[w/2+.8,h+.65,edge+.85], left=[-w/2,h*.75+.47,edge-2.6], rear=[w/2-2.6,h*.75+.47,-d/2+.6];
  // Un alero triangular elevado permite ver el haz de vigas blancas desde debajo.
  const corners=[tip,left,rear], lower=corners.map(([x,y,z])=>[x,y-.16,z]);
  const positions=[...corners,...lower].flat();
  const geometry=new c.THREE.BufferGeometry();
  geometry.setAttribute('position',new c.THREE.Float32BufferAttribute(positions,3));
  geometry.setIndex([2,1,0,3,4,5,0,1,4,0,4,3,1,2,5,1,5,4,2,0,3,2,3,5]);
  geometry.computeVertexNormals();
  const panel=new c.THREE.Mesh(geometry,c.material('#d7e0d4'));
  panel.name='M_CAF_plano_alero_elevado'; panel.castShadow=panel.receiveShadow=true;c.g.add(panel);
  for(const a of [left,rear]) barra(c,'borde_verde_alero',tip,a,.36,.51,verde);
  for(let i=0;i<=7;i++){
    const t=i/7, a=left.map((v,k)=>v+(tip[k]-v)*t), b=left.map((v,k)=>v+(rear[k]-v)*t);
    if(i) barra(c,'viga_blanca_alero',[a[0],a[1]-.17,a[2]],[b[0],b[1]-.17,b[2]],.30,.30,blanco);
  }
  for(let i=0;i<=9;i++) {
    const x=-w*.41+i*w*.82/9;
    pieza(c,'montante_vidrio',x,h*.35,edge*.7-1.10,.14,h*.68,.20,blanco);
  }
  for(const x of [-w*.36,0,w*.36]){
    pieza(c,'columna_alero',x,h*.36,edge-1.3,.41,h*.72,.41,blanco);
    cilindro(c,'mesa_exterior',x,.98,edge-.32,.85,.12,'#92918a');
    cilindro(c,'pie_mesa',x,.52,edge-.32,.14,.83,oscuro);
    for(const offset of [-1.28,1.28]) cilindro(c,'asiento_exterior',x+offset,.43,edge-.32,.31,.84,'#777c75');
  }
  for(const x of [-w*.27,w*.22]){
    pieza(c,'tierra_jardinera',x,.03,edge+5.4,9.4,.21,2.3,'#9a8969');
    for(let j=0;j<5;j++) pieza(c,'seto_cafeteria',x-3.65+j*1.8,.54+(j%2)*.055,edge+5.4,1.87,.89+(j%2)*.11,1.84,'#6e8350');
  }
  rotulo(c,'M',[w/2-.8,h*.75-.12,edge+.21],.94,verde);
}

function patioF(c) {
  const {w,d,h,storey,floors}=c, a=w*.267, b=d*.288, gal=1.35;
  const hueco=(x,z)=>[[-x,-z],[-x,z],[x,z],[x,-z]];
  const retiro=w/2-1.8;
  const pared=c.poly.map(([x,z])=>[Math.min(x,retiro),z]);
  pieza(c,'pavimento_patio',0,.08,0,2*a,.22,2*b,'#555351');
  for(const x of [-a*.86,0,a*.86]) pieza(c,'banda_pavimento',x,.20,0,.42,.04,2*b,'#c8bdb0');
  for(const z of [-b*.83,0,b*.83]) pieza(c,'banda_pavimento',0,.20,z,2*a,.04,.42,'#c8bdb0');
  for(let f=0;f<floors;f++){
    const y=f*storey;
    losa(c,'forjado_galeria',c.poly,y,.27,concreto,hueco(a,b));
    losa(c,'cuerpo_en_torno_al_patio',pared,y+.27,storey-.27,'#a09f95',hueco(a+gal,b+gal));
    for(const side of [-1,1]){
      const x=side*a,z=side*b;
      pieza(c,'ventanas_al_patio',0,y+.55*storey,side*(b+gal-.10),2*a,storey*.58,.18,'#825a56');
      pieza(c,'ventanas_al_patio',side*(a+gal-.10),y+.55*storey,0,.18,storey*.58,2*b,'#825a56');
      if(f>0){
        pieza(c,'antepecho_patio',0,y+.55,z,2*a,.94,.26,concreto);
        pieza(c,'antepecho_patio',x,y+.55,0,.26,.94,2*b,concreto);
      }
      for(let n=-1;n<=1;n++){
        pieza(c,'columna_galeria',n*a*.91,y+storey/2,z,.36,storey,.36,concreto);
        pieza(c,'columna_galeria',x,y+storey/2,n*b*.88,.36,storey,.36,concreto);
      }
      pieza(c,'ventanal_fachada',side>0?retiro+.13:-w/2-.03,y+storey*.52,0,.19,storey*.54,d-.8,vidrio);
    }
  }
  losa(c,'azotea_alrededor_del_patio',c.poly,h,.30,'#c4c6ba',hueco(a,b));
  // Dos paños del lucernario sobre cerchas; los cantos se ven desde el patio.
  const zSpan=2*b, edgeY=h+.74, ridge=h+1.83, pitch=Math.atan2(ridge-edgeY,a);
  for(const sign of [-1,1]){
    const roof=pieza(c,'panel_traslucido',sign*a/2,(edgeY+ridge)/2,0,Math.hypot(a,ridge-edgeY),.08,zSpan,blanco);
    roof.material=c.translucentRoof;
    roof.rotation.z=-sign*pitch;
  }
  for(let j=0;j<=6;j++){
    const z=-b+j*zSpan/6;
    barra(c,'tirante_de_cercha',[-a,edgeY-.13,z],[a,edgeY-.13,z],.15,.15,blanco);
    for(const sign of [-1,1]){
      barra(c,'par_de_cercha',[sign*a,edgeY,z],[0,ridge,z],.19,.16,blanco);
      barra(c,'diagonal_de_cercha',[sign*a*.76,edgeY-.13,z],[sign*a*.37,ridge-.45,z],.09,.10,oscuro);
    }
  }
  for(let i=-2;i<=2;i++){
    const x=a*i/3, y=ridge-Math.abs(x)*Math.tan(pitch);
    barra(c,'correa_lucernario',[x,y+.06,-b],[x,y+.06,b],.13,.13,blanco);
  }
  const end=w/2+.18;
  pieza(c,'franja_verde_portada',end,h*.51,d*.20,.50,h*1.02,2.5,verde);
  pieza(c,'franja_roja_F',end,h*.51,-d*.30,.52,h*1.02,1.7,'#a53950');
  pieza(c,'dintel_verde_F',end,h-.27,-d*.057,.52,1.12,d*.53,verde);
  rotulo(c,'F',[end+.35,h-1.34,-d*.30],1.15,blanco,Math.PI/2);
  const puertaZ=d*.083;
  pieza(c,'cancel_portada',retiro+.28,storey*.51,puertaZ,.21,storey,d*.16,'#445c5f');
  for(const off of [-1,0,1]) pieza(c,'marco_portada',retiro+.49,storey*.5,puertaZ+off*d*.076,.15,storey,.16,concreto);
  pieza(c,'dintel_portada',end-.33,storey+.48,puertaZ,1.33,1.06,d*.16,concreto);
  rotulo(c,'EDIFICIO F',[end+.38,storey+.19,puertaZ],.50,oscuro,Math.PI/2);
  for(let i=-3;i<=3;i++) pieza(c,'parteluz_portada',retiro+.28,h*.63,i*d*.124,.21,h*.57,.18,concreto);
  pieza(c,'plaza_escultura',end+4,-.105,4,9.4,.10,16.0,sueloIzt.losa);
  for(const z of [-3,2,7,11])pieza(c,'junta_plaza_F',end+4,-.052,z,9.36,.012,.065,sueloIzt.junta);
  const sx=end+5.3,sz=4;
  cilindro(c,'basamento_circular',sx,.51,sz,1.94,.96,'#857f75',24);
  // Abstracción de las láminas rojas inclinadas. Sin atribuir título, medidas o autoría.
  for(let i=0;i<10;i++){
    const t=i/9, ang=-2.58+t*2.94;
    barra(c,'lamina_roja',[sx+1.65*Math.cos(ang),1,sz+1.65*Math.sin(ang)],
      [sx+.35*Math.cos(ang+.96),1.65+t*2.09,sz+.35*Math.sin(ang+.96)],.22,.27,'#aa422c');
  }
}

function edificioE(c) {
  const {h,storey,floors,poly}=c;
  losa(c,'envolvente_aulas',poly,0,h,'#aaa99e');
  losa(c,'azotea',poly,h,.35,'#c7c9bd');
  // Los dos soportes del mural ocupan planos distintos en el retranqueo de la L.
  const [pi,pj]=[poly[2],poly[3]];
  const endX=(pi[0]+pj[0])/2, endZ=(pi[1]+pj[1])/2;
  for(let f=0;f<floors;f++){
    const y=f*storey;
    pieza(c,'banda_ventanas',endX,y+storey*.48,endZ+.18,pi[0]-pj[0]-.3,storey*.50,.34,vidrio);
    pieza(c,'canto_galeria',endX,y+storey-.37,endZ+.49,pi[0]-pj[0],.75,.95,concreto);
  }
  const colors=['#7f99a1','#c18d63','#637aa0','#bdac79','#948094','#7d9b89'];
  function pano(name,x,z,width,base,height,yaw) {
    const g=new c.THREE.Group();
    g.name=c.id+'_'+name;
    g.userData={notOriginalArtwork:true,interpretation:'Composición abstracta propia'};
    g.position.set(x,base,z);g.rotation.y=yaw;c.g.add(g);
    const local={...c,g};
    pieza(local,'soporte',0,height/2,0,width,height,.36,'#d4bb94');
    for(let i=0;i<6;i++){
      const o=pieza(local,'banda_abstracta',-width*.41+i*width*.164,height*.49,.22,width*.13,height*(.43+(i%3)*.12),.075,colors[i]);
      o.rotation.z=(i%2?-.14:.12);
    }
  }
  pano('pano_mural_alto',endX-1.6,endZ+1.05,8.3,h*.32,h*.63,0);
  pano('pano_mural_vertical',pj[0]+1.32,12,6.5,.2,h*.64,Math.PI/2);
  const left=poly[5][0], zFront=poly[5][1];
  for(let i=0;i<floors;i++){
    const z=zFront+1;
    pieza(c,'banda_testero',left+8.4,i*storey+storey*.55,z,13.9,storey*.47,.50,vidrio);
    pieza(c,'forjado_testero',left+8.4,i*storey+storey-.24,z+.18,14.4,.61,.62,concreto);
  }
  pieza(c,'fascia_verde',left+6.6,storey-.3,zFront+.57,12.1,.87,.72,verde);
  pieza(c,'esquina_naranja',left+1.7,h*.53,zFront+.43,.74,h*.94,.66,naranja);
  rotulo(c,'E',[left+2.6,storey-.51,zFront+.99],.86,blanco);
  escaleraExterior(c,c.w/2+1.8,-5.1,true);
}

function biblioteca2026(c) {
  const {h,poly}=c;
  // Fig. 6(a), Informe PRUI 2026, identifica los costados oriente y norte.
  // En las caras del retranqueo se limita el paño al tramo recto observado en planta.
  function refuerzo(a,b,out,porNivel=false) {
    const dx=b[0]-a[0], dz=b[1]-a[1], len=Math.hypot(dx,dz);
    const g=new c.THREE.Group();g.name='L_costado_reforzado';
    g.position.set((a[0]+b[0])/2+out[0]*.38,0,(a[1]+b[1])/2+out[1]*.38);
    g.rotation.y=-Math.atan2(dz,dx);c.g.add(g);
    const local={...c,g}, width=len-.55, lower=h*.30, upper=h-.35;
    pieza(local,'vidrio_verde_remodelacion',0,(lower+upper)/2,0,width,upper-lower,.28,'#4d8986');
    const bays=Math.max(2,Math.round(width/6.0));
    for(let i=0;i<=bays;i++){
      const x=(i/bays-.5)*width;
      pieza(local,'montante_cancel',x,(lower+upper)/2,0,.18,upper-lower,.45,oscuro);
    }
    for(const y of [lower,(upper+lower)*.5,upper]) pieza(local,'larguero_cancel',0,y,0,width,.18,.45,oscuro);
    const p=(i,y)=>[(i/bays-.5)*width,y,out[0]*Math.sin(g.rotation.y)*.39+out[1]*Math.cos(g.rotation.y)*.39];
    if(porNivel){
      // Informe fotográfico de L, 21-10-2026, pp. 1–2: pares unidos en la trabe de un mismo piso.
      const niveles=Math.max(1,Math.round((upper-lower)/c.storey));
      for(let f=0;f<niveles;f++){
        const base=lower+(upper-lower)*f/niveles,remate=lower+(upper-lower)*(f+1)/niveles;
        for(let i=0;i<bays;i++){
          const vertice=p(i+.5,remate);
          barra(local,'diagonal_norte_por_nivel',p(i,base),vertice,.28,.26,'#858d88');
          barra(local,'diagonal_norte_por_nivel',p(i+1,base),vertice,.28,.26,'#858d88');
        }
      }
    }else{
      for(let i=0;i<bays;i++) barra(local,'diagonal_exterior',p(i,i%2?upper:lower),p(i+1,i%2?lower:upper),.40,.38,'#858d88');
    }
  }
  refuerzo(poly[1],poly[0],[0,-1],true);
  refuerzo(poly[14],poly[13],[1,0]);
}

function serviciosM(c) {
  const z=Math.min(...c.poly.map(p=>p[1])), w=Math.abs(c.poly[14][0]-c.poly[15][0]), h=c.h;
  pieza(c,'costado_norte_verde',0,h*.53,z-.20,w,h*.97,.43,'#739373');
  pieza(c,'machon_oscuro',-w*.34,h*.50,z-.47,w*.19,h*.99,.36,'#405f4e');
  rotulo(c,'M',[w*.25,h*.56,z-.46],1.25,'#223d30',Math.PI);
  pieza(c,'banqueta_norte',0,.04,z-1.7,w,.18,3.2,'#b9a995');
}

function frenteT(c) {
  const x=c.w/2, z=0, h=c.h;
  rotulo(c,'T',[x+.92,h*.27,-c.d*.36],1.28,verde,Math.PI/2);
  rotulo(c,'CBI',[x+.92,h*.25,-c.d*.23],.76,verde,Math.PI/2);
  // El extremo norte de la explanada de L alcanza este frente en la maqueta.
  // Retirar jardín y banqueta de esa esquina conserva su pavimento.
  pieza(c,'acera_frente_CBI',x+1.85,.03,z+c.d*.10,3.7,.20,c.d*.80,'#b9b5a9');
  pieza(c,'cesped_frente_CBI',x+9.8,.01,z+c.d*.11,12.1,.17,c.d*.76,'#71924a');
  for(const offset of [-.19,.03,.25]) cilindro(c,'loseta_circular_jardin',x+7.0,.123,c.d*offset,.92,.04,'#aaa79a');
}

// Ronda ampliada. Soportes interpretativos propios sin reproducir imágenes ni
// motivos de las obras. Las piezas siguen al edificio; no añaden destinos.
function planoMural(c,id,x,y,z,width,height,yaw,background,colors) {
  const g=new c.THREE.Group();
  g.name=c.id+'_'+id;
  g.position.set(x,y,z);g.rotation.y=yaw;
  g.userData={approximate:true,notOriginalArtwork:true,source:'FUENTES.md'};
  c.g.add(g);
  const local={...c,g};
  pieza(local,'soporte_mural',0,0,0,width,height,.22,background);
  const stripes=colors.length;
  for(let i=0;i<stripes;i++){
    const o=pieza(local,'color_abstracto',width*((i+.5)/stripes-.5),height*.07*(i%3-1),.135,width*.67/stripes,height*(i%2?.73:.52),.055,colors[i]);
    o.rotation.z=i%2?.10:-.10;
  }
}

function teatroFuegoNuevo(c) {
  const north=-c.d/2, west=-c.w/2;
  const hues=['#ae7a5a','#9f5147','#c38965','#a1997e','#8f7d99','#c78b6d','#8c546a','#bb8d64','#b87949','#9e5249','#7e8690'];
  planoMural(c,'Teatro_Imágenes_de_nuestros_días_norte',west+16.4,1.52,north-.12,27.8,2.75,Math.PI,'#967c6a',hues);
  planoMural(c,'Teatro_Imágenes_de_nuestros_días_poniente',west-.12,1.52,north+6.6,10.6,2.75,-Math.PI/2,'#967c6a',hues.slice(1,8));
  pieza(c,'Teatro_dintel_concreto',west+15.25,3.02,north-.10,30.5,.49,.75,concreto);
  pieza(c,'Teatro_hoja_amarilla',west+32.13,1.30,north-.16,2.12,2.25,.22,'#c99c33');
  // La foto de la ficha SIC 315 muestra una marquesina plana sobre la puerta lateral.
  pieza(c,'Teatro_marquesina_acceso',west+32.13,2.67,north-.98,3.95,.30,2.04,concreto);
  rotulo(c,'TEATRO FUEGO NUEVO',[west+15.1,2.88,north-.50],.30,'#39716d',Math.PI);
}

function marcoPoniente(c) {
  const ext=c.poly.filter(p=>p[0]<-c.w*.4).sort((a,b)=>a[1]-b[1]);
  if(ext.length<2)return null;
  const a=ext[0],b=ext.at(-1),dx=b[0]-a[0],dz=b[1]-a[1];
  const g=new c.THREE.Group();
  g.name=c.id+'_marco_poniente';
  g.position.set((a[0]+b[0])/2,0,(a[1]+b[1])/2);
  g.rotation.y=Math.atan2(dx,dz);c.g.add(g);
  return {...c,g,w:0,d:Math.hypot(dx,dz)};
}

function muralPonienteE(c) {
  // El paño de Jazzamoart es otro muro, no parte del díptico de Belkin.
  const face=marcoPoniente(c);
  if(!face||face.d<6)return;
  planoMural(face,'Oda_Jazzamoart_poniente',-.16,c.h*.52,0,Math.min(23.69,face.d-.5),c.h*.92,-Math.PI/2,'#b4a368',
    ['#a59851','#557790','#875f4b','#986548','#627480','#805a66','#967a4e','#9e8763','#586f7a']);
}

function hitoNaranjaCuicacalli(c) {
  const x=c.w/2+8.7,z=-.4;
  pieza(c,'escultura_naranja_base_granular',x,.43,z,1.15,.86,.91,'#9a907c');
  const contours=[
    {color:'#d37e25',z:.19,outline:[[-.16,.8],[.22,.8],[.25,1.6],[.48,2.83],[.42,3.19],[.26,3.31],[-.04,3.29],[-.18,3.09],[-.14,2.77],[-.26,2.28],[-.15,1.67]]},
    {color:'#b84c32',z:.30,outline:[[-.04,.83],[.17,.83],[.21,1.56],[.32,2.58],[.22,2.84],[.07,2.79],[-.10,2.36],[-.21,1.61],[-.13,1.37]]},
  ];
  for(const plate of contours) {
    const s=new c.THREE.Shape();
    plate.outline.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));s.closePath();
    const o=new c.THREE.Mesh(new c.THREE.ExtrudeGeometry(s,{depth:.12,bevelEnabled:false}),c.material(plate.color));
    o.name='G_escultura_naranja_perfil_interpretado';o.position.set(x,0,z+plate.z);o.castShadow=true;
    o.userData={approximate:true,notOriginalArtwork:true,source:'internet_000286'};c.g.add(o);
  }
  const circle=cilindro(c,'escultura_naranja_disco_claro',x+.17,2.70,z+.50,.17,.11,'#e2d3b7');
  circle.rotation.x=Math.PI/2;
}

function rectoria(c) {
  // Fachada larga poniente, que mira a la explanada. Medidas de la banda
  // tomadas del Semanario UAM. Orden y paneles son representaciones gráficas.
  c=marcoPoniente(c);
  if(!c||c.d<35)return;
  const x=-.20, width=34, base=c.h*.57, strip=1.70;
  const louver='#a8adab', shadow='#666d6c';
  for(const side of [-1,1]){
    const z=side*10.2;
    pieza(c,'Rectoria_subestructura_persiana',x,base*.58,z,.40,base,15.7,shadow);
    for(let i=0;i<15;i++) pieza(c,'Rectoria_lama_galvanizada',x-.29,.30+i*(base-.27)/15,z,.53,.12,15.7,i%2?louver:'#c1c3bc');
    pieza(c,'Rectoria_espejo_borde',x-4.0,.12,z,5.85,.24,12.2,'#c1beb0');
    pieza(c,'Rectoria_superficie_agua',x-4.0,.255,z,5.37,.036,11.72,'#5b8e8d');
    pieza(c,'Rectoria_basamento_Guardian',x-4.0,.38,z,2.85,.24,1.28,'#989e88');
    const guardian=new c.THREE.Group();guardian.name=side<0?'A_Guardian_bronce_norte':'A_Guardian_bronce_sur';
    guardian.position.set(x-4,0,z);guardian.rotation.y=side<0?.40:-.52;
    guardian.userData={approximate:true,notOriginalArtwork:true,source:'Semanario UAM 8 de octubre de 2007'};c.g.add(guardian);
    const bronze=side<0?'#4c6253':'#5b715f', local={...c,g:guardian};
    const torso=pieza(local,'torso_reclinado',-.25,.76,0,1.0,.45,.56,bronze);torso.rotation.z=-.26;
    pieza(local,'cabeza',-.68,1.08,.03,.43,.40,.43,bronze);
    for(const zz of [-.19,.19]){
      barra(local,'pierna_plegada',[.16,.54,zz],[.60,.89,zz],.25,.19,bronze);
      barra(local,'pierna_plegada',[.60,.89,zz],[.90,.52,zz],.23,.19,bronze);
    }
  }
  pieza(c,'Rectoria_pano_entrada',x-.05,1.44,0,.30,2.90,4.34,'#486668');
  for(const z of [-2.3,0,2.3]) pieza(c,'Rectoria_marco_entrada',x-.33,1.51,z,.40,2.92,.18,louver);
  pieza(c,'Archivo_de_la_memoria_soporte',x-.34,base+strip/2,0,.46,strip,width,'#c1c1b5');
  const tones=['#565a56','#80837c','#a8aaa0','#d4d4ca','#a2a39a','#676b67'];
  for(let j=0;j<5;j++)for(let i=0;i<56;i++){
    pieza(c,'Archivo_de_la_memoria_loseta_abstracta',x-.584,base+(j+.5)*strip/5,((i+.5)/56-.5)*width,.04,strip/5-.035,width/56-.045,tones[(i*3+j+Math.floor(i/5))%tones.length]);
  }
}

// La inscripción observada es volumétrica y está sobre un zócalo verde.
// Se añade al mismo marco y plano de la plaza histórica del edificio L.
export function letrasExplanadaBiblioteca(parent,api) {
  const letters=new api.THREE.Group();
  letters.name='L_explanada_letras_SOY_UAM';letters.position.set(-4,.15,34);
  letters.userData={approximate:true,source:'internet_000038 e internet_000290'};
  parent.add(letters);
  const c={...api,g:letters,id:'L'};
  pieza(c,'SOY_UAM_base_verde',0,.15,0,10.4,.30,.91,'#538c29');
  rotulo(c,'SOY UAM',[0,.27,.06],1.65,'#e6e7df');
}

export function marcasCampoNorte(parent,poly,api,nivel=.31){
  // Sólo para el cuadrilátero norte registrado en el croquis. No presupone
  // la disciplina de los otros dos espacios ni dimensiones reglamentarias.
  if(poly?.length!==4 || Math.hypot(poly[0][0]-872.69,poly[0][1]-28.212)>1)return;
  const {THREE,X,Z}=api;
  const g=new THREE.Group();g.position.y=nivel-.31;g.name='Campo_norte_marcaje_esquematico';g.userData={approximate:true,source:'FUENTES.md'};parent.add(g);
  const c={...api,g,id:'campo_norte'}, corners=poly.map(([x,z])=>[X(x),Z(z)]);
  const at=(u,v)=>[corners[0][0]*(1-u)*(1-v)+corners[1][0]*u*(1-v)+corners[2][0]*u*v+corners[3][0]*(1-u)*v,
    .355,corners[0][1]*(1-u)*(1-v)+corners[1][1]*u*(1-v)+corners[2][1]*u*v+corners[3][1]*(1-u)*v];
  const trace=(name,pts)=>pts.slice(1).forEach(([u,v],i)=>{
    const a=at(...pts[i]), b=at(u,v), dx=b[0]-a[0], dz=b[2]-a[2];
    const o=pieza(c,name,(a[0]+b[0])/2,a[1],(a[2]+b[2])/2,.24,.028,Math.hypot(dx,dz)+.09,'#e5ead9');
    o.rotation.y=Math.atan2(dx,dz);
  });
  trace('límites',[[.07,.07],[.93,.07],[.93,.93],[.07,.93],[.07,.07]]);
  trace('media_cancha',[[.07,.50],[.93,.50]]);
  for(const v of [.07,.93]){
    const inside=v<.5?1:-1;
    trace('área',[[.28,v],[.28,v+.14*inside],[.72,v+.14*inside],[.72,v]]);
    trace('área_chica',[[.40,v],[.40,v+.06*inside],[.60,v+.06*inside],[.60,v]]);
  }
  trace('círculo_central',Array.from({length:33},(_,i)=>[.5+.128*Math.cos(i*Math.PI/16),.5+.106*Math.sin(i*Math.PI/16)]));
}

const sustituciones={B:galeriaAulas,D:galeriaAulas,E:edificioE,F:patioF,G:cuicacalli,M_CAF:cafeteria};
const suplementos={A:rectoria,B:teatroFuegoNuevo,E:muralPonienteE,G:hitoNaranjaCuicacalli,L:biblioteca2026,M:serviciosM,T:frenteT};

export function arquitecturaFotografica(parent,b,poly,api,suplemento=false) {
  const draw=(suplemento?suplementos:sustituciones)[b.id];
  if(!draw) return false;
  // Las interpretaciones con anclajes en esquinas concretas sólo se dibujan si
  // los datos importados conservan la planta que documentó la revisión.
  const vertices={E:6,L:17,M:17};
  if(vertices[b.id] && poly.length!==vertices[b.id]) return false;
  const c=marco(b,poly,parent,api);
  c.h=b.floors*c.storey;
  draw(c);
  return true;
}

export const vistasFotograficas = [
  {"id": "cuicacalli","title": "Cuicacalli G · pórtico y parasoles","target": [-31.55,3,33.73],"offset": [33.98,10,-25.03],"fov": 41,"building": "G"},
  {"id": "cafeteria","title": "Cafetería M · cubierta y terraza","target": [-17.41,2.8,-85.82],"offset": [16.98,12,42.16],"fov": 45,"building": "M_CAF"},
  {"id": "galeria-b","title": "Aulas B · galería y escalera exterior","target": [-0.4,5,47.85],"offset": [-11.52,13,-37.08],"fov": 42,"building": "B"},
  {"id": "galeria-d","title": "Aulas D · esquina y galería","target": [54.77,4,-10.06],"offset": [-36.31,12,19.06],"fov": 45,"building": "D"},
  {"id": "edificio-e","title": "Aulas E · paños murales y escalera","target": [-40.01,5,-41.55],"offset": [20.04,14,37.5],"fov": 42,"building": "E"},
  {"id": "patio-f","title": "Edificio F · cubierta del patio","target": [-83.5,6,-10.5],"offset": [13,54,31],"fov": 50,"building": "F"},
  {"id": "plaza-f","title": "Edificio F · portada y escultura","target": [-67.71,5,-3.53],"offset": [36.1,12.0,15.1],"fov": 42,"building": "F"},
  {"id": "costados-l","title": "Biblioteca L · costados reforzados","target": [-48.49,7,65.08],"offset": [41.28,15,-24.81],"fov": 47,"building": "L"},
  {"id": "servicios-m","title": "Servicios M · frente norte","target": [18.83,3,-179.08],"offset": [18.21,9,-18.48],"fov": 44,"building": "M"},
  {"id": "jardin-t","title": "Carlos Graef T · fachada y jardín","target": [-68.84,5,134.03],"offset": [29.16,12,18.41],"fov": 44,"building": "T"},
  {"id": "rectoria-archivo","title": "Rectoría A · Archivo de la memoria y Guardianes","target": [60.5,3.2,118.4],"offset": [-43,15,-9],"fov": 45,"building": "A"},
  {"id": "teatro-fuego-nuevo","title": "Aulas B · Teatro del Fuego Nuevo","target": [10.0,2.6,42.0],"offset": [-16,10,-30],"fov": 46,"building": "B"},
  {"id": "mural-poniente-e","title": "Aulas E · mural poniente de Jazzamoart","target": [-65.5,6.0,-52.0],"offset": [-26,11,-15],"fov": 42,"building": "E"},
  {"id": "escultura-plaza-g","title": "Plaza de Cuicacalli · escultura naranja","target": [-17,2.2,40.5],"offset": [0,9,22],"fov": 41,"building": "G"},
  {"id": "letras-explanada-l","title": "Biblioteca L · letras en la explanada","target": [-73,1.6,105.3],"offset": [9,5.8,12],"fov": 46,"building": "L"},
  {"id": "campo-deportivo-norte","title": "Zona deportiva norte · campo","target": [0,0,-319],"offset": [-18,103,59],"fov": 44},
];
