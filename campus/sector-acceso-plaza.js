import {convexHull, intersectConvex, polygonsOverlap, rectanglePolygon, segmentPolygon, subtractObstacles} from 'site-clearance';

// El registro aéreo y las fotos a pie sitúan el jardín junto a la fachada E.
// Coordenadas en el croquis del campus, con el claro al este de la banda.
const jardinE = [[486,416],[594,416],[601,422],[599,433],[592,437],
  [567,436],[552,432],[528,433],[510,439],[486,438]];
const setosE = [
  [487,418,526,421], [531,418,554,421], [569,418,591,421],
];
// La planta de la UAM (SMEQ 2025, p. V) distingue dos islas centrales
// y jardines discontinuos al pie de C, F y G. Los límites siguen el croquis.
const jardinesPlaza = [
  [[486,459],[493,459],[498,464],[497,471],[486,474]],
  [[486,499],[492,499],[498,506],[499,534],[493,542],[486,540]],
  [[502,548],[541,547],[547,551],[547,559],[503,559],[499,555]],
  [[568,548],[615,544],[625,549],[624,559],[563,559],[563,552]],
  [[638,422],[647,422],[647,483],[641,490],[635,488],[634,429]],
  [[637,503],[647,503],[647,552],[640,554],[635,548]],
  [[573,449],[603,448],[607,454],[606,479],[600,483],[574,482],[570,474]],
  [[559,508],[569,503],[604,503],[609,509],[607,522],[601,528],[559,527],[555,521]],
];

function recorteRect([x0,z0,x1,z1], X, Z) {
  return [[x0,z0],[x1,z0],[x1,z1],[x0,z1]].map(([x,z]) => ({x:X(x),z:Z(z)}));
}

function triangulos(THREE, puntos) {
  const contorno = puntos.map(p => new THREE.Vector2(p.x,p.z));
  return THREE.ShapeUtils.triangulateShape(contorno,[]).map(t => t.map(i => puntos[i]));
}

function reservaDePasos(net) {
  const nodos = new Map((net?.nodos || []).map(n => [n.id,n]));
  const pasos = [];
  for (const tramo of net?.aristas || []) {
    const a = nodos.get(tramo.de), b = nodos.get(tramo.a);
    if (!a || !b || (a.nivel ?? 0) !== 0 || (b.nivel ?? 0) !== 0) continue;
    if (Math.hypot(a.x-b.x,a.z-b.z) < .001) continue;
    pasos.push(segmentPolygon(a,b,3.2),rectanglePolygon(a.x,a.z,3.2,3.2),
      rectanglePolygon(b.x,b.z,3.2,3.2));
  }
  return pasos;
}

function piso(THREE, grupo, nombre, contornos, y, material, periodo = 4) {
  const posiciones = [], uv = [];
  for (const contorno of contornos) {
    for (const [a,b,c] of triangulos(THREE,contorno)) {
      const normalY = (b.z-a.z)*(c.x-a.x) - (b.x-a.x)*(c.z-a.z);
      for (const p of normalY > 0 ? [a,b,c] : [a,c,b]) {
        posiciones.push(p.x,y,p.z);
        uv.push(p.x/periodo,p.z/periodo);
      }
    }
  }
  if (!posiciones.length) return;
  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position',new THREE.Float32BufferAttribute(posiciones,3));
  geometria.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometria.computeVertexNormals();
  const mesh = new THREE.Mesh(geometria,material);
  mesh.name = nombre;
  mesh.receiveShadow = true;
  grupo.add(mesh);
  return mesh;
}

// Acabado artesanal dibujado por código. El despiece se repite en metros del modelo.
function losetaRoja(THREE) {
  const lado = 256, filas = 20, columnas = 12;
  const datos = new Uint8Array(lado*lado*4);
  for (let j=0; j<lado; j++) {
    const fila = j*filas/lado, filaBase = Math.floor(fila);
    for (let i=0; i<lado; i++) {
      const col = i*columnas/lado + filaBase%2*.5, colBase = Math.floor(col)%columnas;
      const junta = fila%1 < .067 || col%1 < .052;
      const tono = ((filaBase*31 + colBase*17 + filaBase*colBase*3)%23)-11;
      const grano = (i*37 + j*11 + i*j*3)%9-4;
      // La junta clara es más fina que el ladrillo que separa.
      const color = junta ? [181,132,117] : [156+tono,85+tono,72+tono];
      const pos = (j*lado+i)*4;
      datos.set([color[0]+grano,color[1]+grano,color[2]+grano,255],pos);
    }
  }
  return acabadoConMapa(THREE,datos,lado);
}

function acabadoConMapa(THREE, datos, lado) {
  const mapa = new THREE.DataTexture(datos,lado,lado);
  mapa.colorSpace = THREE.SRGBColorSpace;
  mapa.wrapS = mapa.wrapT = THREE.RepeatWrapping;
  mapa.magFilter = THREE.LinearFilter;
  mapa.minFilter = THREE.LinearMipmapLinearFilter;
  mapa.generateMipmaps = true;
  mapa.needsUpdate = true;
  return new THREE.MeshStandardMaterial({map:mapa,roughness:.95});
}

export function construirPlazaRoja({THREE,world,rect,box,material,X,Z,S,data,net}) {
  const plaza = new THREE.Group();
  plaza.name = 'Plaza_Roja_restaurada';
  plaza.userData = {approximate:true,reference:'Corpus 0025, 0040 y 0049, UAMFoto 2022, plano UAM de SMEQ 2025 e imagen aérea Esri'};
  world.add(plaza);

  const contorno = recorteRect(rect,X,Z);
  const pasos = reservaDePasos(net).filter(p => polygonsOverlap(p,contorno));
  const cortarJardin = (puntos, claros) => triangulos(THREE,puntos.map(([x,z]) => ({x:X(x),z:Z(z)})))
    .flatMap(p => subtractObstacles(intersectConvex(p,contorno),claros));
  const claroE = recorteRect([555,416,567,438],X,Z);
  const franjaE = cortarJardin(jardinE,[claroE,...pasos]);
  const otrosJardines = jardinesPlaza.flatMap(p => cortarJardin(p,pasos));
  const verde = [...franjaE,...otrosJardines];
  const alcorques = [];
  for (const [i,[px,pz]] of (data.jacarandas || []).entries()) {
    if (data.removedElements?.includes('jacaranda_'+i)) continue;
    const edit = data.elementEdits?.['jacaranda_'+i];
    const x = X(px)+(edit?.offsetX || 0), z = Z(pz)+(edit?.offsetZ || 0);
    const radio = 1.45+(i%3)*.35;
    const circulo = Array.from({length:10},(_,j) => {
      const angulo = j*Math.PI/5, r = radio*(1+.13*Math.sin(j*3+i));
      return {x:x+r*Math.cos(angulo),z:z+r*Math.sin(angulo)};
    });
    const libre = subtractObstacles(intersectConvex(convexHull(circulo),contorno),[...verde,...pasos]);
    alcorques.push(...libre);
  }
  const reservas = [...verde,...alcorques];
  const [x0,z0,x1,z1] = rect;
  // Se registra una junta larga clara y su línea oscura desde el tramo visible en la foto aérea.
  const ejeJunta = 541.5, anchoJunta = .94/S(), mediaLinea = .063/S()/2;
  const banda = recorteRect([ejeJunta-anchoJunta/2,z0,ejeJunta+anchoJunta/2,z1],X,Z);
  const linea = recorteRect([ejeJunta-mediaLinea,z0,ejeJunta+mediaLinea,z1],X,Z);
  const ladrillo = subtractObstacles(contorno,[...reservas,banda]);
  const concreto = subtractObstacles(intersectConvex(banda,contorno),reservas);
  const juntas = subtractObstacles(intersectConvex(linea,contorno),reservas,.001);
  const paños = piso(THREE,plaza,'Panos_loseta_artesanal_Plaza_Roja',ladrillo,.362,losetaRoja(THREE));
  if (paños) paños.userData.disposeMaterial = true;
  piso(THREE,plaza,'Banda_concreto_Plaza_Roja',concreto,.362,material('#bbb6aa'));
  piso(THREE,plaza,'Junta_central_Plaza_Roja',juntas,.366,material('#6d625b'));
  piso(THREE,plaza,'Franja_cesped_E_Plaza_Roja',franjaE,.335,material('#688453'));
  piso(THREE,plaza,'Jardines_discontinuos_Plaza_Roja',otrosJardines,.335,material('#6e8955'));
  piso(THREE,plaza,'Alcorques_Plaza_Roja',alcorques,.332,material('#786852'));
  // La línea de césped se interrumpe en los claros. Los setos se quedan en sus paños
  // y fuera de la reserva de los pasos, incluso al editar el trazado.
  for (const [sx0,sz0,sx1,sz1] of setosE) {
    for (let x=sx0; x<sx1; x+=2.8) {
      const d = Math.min(2.92,sx1-x);
      const base = recorteRect([x,sz0,x+d,sz1],X,Z);
      if (pasos.some(p => polygonsOverlap(base,p))) continue;
      const xc = X(x+d/2), zc = Z((sz0+sz1)/2);
      box(plaza,'Seto_bajo_Plaza_Roja',xc,.56,zc,d*S(),.44,(sz1-sz0)*S(),'#4d693e');
    }
  }
  return plaza;
}

// Ejes del dibujo de Gabriel en píxeles del croquis. Se suaviza el quiebre
// del jardín y se remata a escuadra contra las fachadas, sin invadirlas.
const senderoCD = [[351,326],[351,329],[362.9,367.7],[364.6,371.5],[367.5,374.4],
  [423.5,423.2],[426,424.9],[428.5,425.4],[433,425.4]];
const tabiqueCD = [[280,316,491,326],[477,326,491,350.6],[480.4,350.6,491,378]];
const videoCD = 'https://www.youtube.com/watch?v=rU-4eFuBX2g&t=36s';

function cercaDelEje(x,z,puntos,margen) {
  for (let i=1;i<puntos.length;i++) {
    const [u,v]=puntos[i-1], dx=puntos[i][0]-u, dz=puntos[i][1]-v;
    const t=Math.min(1,Math.max(0,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)));
    if (Math.hypot(x-u-t*dx,z-v-t*dz)<margen) return true;
  }
  return false;
}

// Dejar las raíces fuera de los pasos y las franjas de seto, también con
// árboles de la vista en vivo. Las copas altas sí pueden dar sombra.
export function reservarAndadoresCDE(x,z) {
  // Enlaces con el vestíbulo de D y la fachada de E en n35 y n36.
  if (x>=396&&x<=564&&Math.abs(z-321)<4.6) return true;
  if (x>=555&&x<=684&&Math.abs(z-365)<4.6) return true;
  if (x<278||x>569||z<232||z>434) return false;
  if (x>550&&x<568&&z<416) return true;
  if (tabiqueCD.some(([a,b,c,d])=>x>=a-1&&x<=c+1&&z>b-1&&z<d+1)) return true;
  return x>342&&x<441&&z>319&&cercaDelEje(x,z,senderoCD,7.7);
}

// Pares de adoquines a 90° en cuadros de 30 cm. El ancho completo del
// andador ocupa una repetición, con el paño estrecho a la derecha hacia los autos.
function adoquinE(THREE) {
  const lado=512, datos=new Uint8Array(lado*lado*4);
  for(let j=0;j<lado;j++) for(let i=0;i<lado;i++){
    const u=(i+.5)/lado, v=(j+.5)/lado, x=u*10, z=v*10;
    const a=Math.floor(x), b=Math.floor(z), par=(a+b)%2 ? x%1 : z%1;
    const borde=Math.min(x%1,1-x%1,z%1,1-z%1,Math.abs(par-.5));
    const grano=(i*31+j*71+i*j*5)%13-6;
    const tono=(a*17+b*31+a*b*13+Math.floor(par*2)*11)%23-11;
    const linea=Math.abs(u-2/3)<.012;
    const base=linea ? [230,181,56] : u<.018||u>.982 ? [196,183,165] :
      u<2/3 ? [181,135,115] : [159,99,82];
    const luz=grano+tono+(borde<.013 ? -50 : borde<.027 ? 11 : 0);
    const p=4*(j*lado+i);
    for(let c=0;c<3;c++) datos[p+c]=Math.max(0,Math.min(255,base[c]+luz));
    datos[p+3]=255;
  }
  return acabadoConMapa(THREE,datos,lado);
}

// Perfil podado ligeramente irregular. Los paños se cortan en los cruces
// laterales de n35 y n36, con tres metros libres en todo el itinerario.
function setoAndadorE(THREE,grupo,lado,desde,hasta,centro,distancia) {
  const xyz=[], colores=[], indices=[], n=Math.ceil((hasta-desde)/.25);
  for(let i=0;i<=n;i++){
    const z=desde+(hasta-desde)*i/n, x=centro(z)+lado*distancia;
    const altura=1.11+.035*Math.sin(i*7+lado)+.035*Math.cos(i*1.77);
    const ancho=.31+.02*Math.cos(i*13+lado);
    const perfil=[[-.26,.10],[.26,.10],[ancho,altura-.16],[.23,altura],[-.23,altura],[-ancho,altura-.16]];
    for(const [k,[dx,y]] of perfil.entries()){
      const f=.83+.16*Math.cos(i*1.32+k*5+lado);
      xyz.push(x+dx,y,z);
      colores.push(...new THREE.Color(y===.10?'#304d2a':y===altura?'#749040':'#537033').multiplyScalar(f).toArray());
      const a=i*6+k, b=i*6+(k+1)%6;
      if(i<n) indices.push(a,b,b+6,a,b+6,a+6);
    }
  }
  for(let j=1;j<5;j++) indices.push(0,j+1,j,6*n,6*n+j,6*n+j+1);
  const forma=new THREE.BufferGeometry();
  forma.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  forma.setAttribute('color',new THREE.Float32BufferAttribute(colores,3));
  forma.setIndex(indices);
  forma.computeVertexNormals();
  const seto=new THREE.Mesh(forma,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.98}));
  seto.name='Seto_andador_E';
  seto.userData.disposeMaterial=true;
  seto.castShadow=seto.receiveShadow=true;
  grupo.add(seto);
}

function exteriorE({THREE,grupo,box,material,farolGlobo,Z,contornoDeAndador},paso,ancho) {
  const [inicio,zInicio]=paso[0], medio=ancho/2;
  const centro=z=>{
    const i=paso.findIndex((p,j)=>j>0&&p[1]>=z);
    const [x0,z0]=paso[i-1], [x1,z1]=paso[i];
    return x0+(x1-x0)*(z-z0)/(z1-z0);
  };
  // El remate pintado comparte cota y cantos con los dos pisos adyacentes.
  const franja=(z0,z1)=>[[inicio-medio,z0],[inicio+medio,z0],[inicio+medio,z1],[inicio-medio,z1]]
    .map(([x,z])=>({x,z}));
  const a=Z(238.35), b=Z(242.75);
  piso(THREE,grupo,'Llegada_andador_E',[franja(zInicio,a)],.362,material('#c8c5b5'));
  for(let k=0;k<2;k++){
    const tramos=Array.from({length:6},(_,i)=>franja(a+(2*i+k)*(b-a)/12,a+(2*i+k+1)*(b-a)/12));
    piso(THREE,grupo,k?'Franja_clara_andador_E':'Franja_amarilla_andador_E',tramos,.362,material(k?'#e2d9bc':'#e1b33b'));
  }
  const eje=[[inicio,b],...paso.slice(1,-1),[paso.at(-1)[0],Z(378)]];
  const p=contornoDeAndador(eje,ancho).map(([x,z])=>({x,z}));
  const tramos=eje.slice(1).map((_,i)=>[p[i],p[i+1],p.at(-i-2),p.at(-i-1)]);
  const adoquin=piso(THREE,grupo,'Adoquin_andador_E',tramos,.362,adoquinE(THREE));
  adoquin.userData.disposeMaterial=true;
  // Las UV siguen los pequeños cambios de eje para no quebrar la línea amarilla.
  const {position,uv}=adoquin.geometry.attributes;
  for(let i=0;i<position.count;i++) uv.setXY(i,position.getX(i)>inicio?1:0,(position.getZ(i)-b)/ancho);
  for(const lado of [-1,1]) for(const [z0,z1] of [[248,316.4],[325.6,360.4],[369.6,375.5]])
    setoAndadorE(THREE,grupo,lado,Z(z0),Z(z1),centro,medio+.45);
  for(const [i,pz] of [249,263,279,296,310,330,343,355,371].entries()){
    const z=Z(pz);
    farolGlobo(grupo,'andador_E',centro(z)+(i%2?1:-1)*(medio+1.35),.10,z,0,'Andador exterior de E');
  }
  const x=inicio-medio-.43, z=Z(245.35);
  box(grupo,'Base_bote_andador_E',x,.22,z,.70,.24,.57,'#a29d93');
  for(const [lado,color] of [[-1,'#e5e1d4'],[1,'#bb3033']]){
    const xc=x+lado*.16;
    box(grupo,'Bote_andador_E',xc,.70,z,.315,.72,.42,color);
    const tapa=new THREE.Mesh(new THREE.CylinderGeometry(.21,.21,.315,16,1,false,0,Math.PI),material(color));
    tapa.name='Tapa_bote_andador_E';
    tapa.rotation.z=Math.PI/2;
    tapa.position.set(xc,1.06,z);
    grupo.add(tapa);
    box(grupo,'Boca_bote_andador_E',xc,.98,z+.215,.25,.105,.01,'#302f2b');
  }
}

// Foto desde el estacionamiento mirando hacia la plaza (+Z). La cartelera
// está a mano izquierda (+X). Las medidas y el despiece son aproximaciones.
export function vestibuloPlazaE({THREE,part,box,pasoE,d,dintel,galleryWidth}) {
  const sala=new THREE.Group();
  sala.name='E_vestibulo_hacia_Plaza_Roja';
  sala.userData={approximate:true,reference:'Foto del paso cubierto hacia Plaza Roja'};
  sala.position.set((pasoE.x0+pasoE.x1)/2,0,-d/2);
  part.add(sala);
  const a=(pasoE.x1-pasoE.x0)/2, fondo=d-galleryWidth, alto=dintel-.362;
  const pieza=(...args)=>box(sala,...args);
  // El terrazo se extiende al borde de la galería, donde vuelve a verse el exterior.
  const lado=128, texels=new Uint8Array(lado*lado*4);
  for(let j=0;j<lado;j++)for(let i=0;i<lado;i++){
    const grano=(i*73+j*59+i*j*31)%43-21;
    const c=i%64===0||j%64===0?153:193+grano;
    texels.set([c+5,c+1,c-6,255],4*(j*lado+i));
  }
  const suelo=piso(THREE,sala,'E_terrazo_pasaje',[[{x:-a,z:0},{x:a,z:0},{x:a,z:d},{x:-a,z:d}]],
    .362,acabadoConMapa(THREE,texels,lado),1.65);
  suelo.userData.disposeMaterial=true;
  pieza('E_plafon_pasaje',0,dintel-.022,fondo/2,2*a,.043,fondo,'#e1dcd2');
  for(const x of [-a*.66,0,a*.66])for(let i=0;i<5;i++){
    const z=(i+.5)*fondo/5;
    pieza('E_cerco_luminaria',x,dintel-.056,z,.48,.028,1.04,'#a7a093');
    pieza('E_panel_empotrado',x,dintel-.074,z,.434,.014,.996,'#fffae7');
  }
  for(const x of [-a+.12,a-.12])pieza('E_pilar_vestibulo',x,.362+alto/2,fondo-.16,.24,alto,.32,'#635b55');
  // Tabique rosado con juntas a matajunta y vitrina de avisos sin datos personales.
  const muro=pieza('E_tabique_vestibulo',a-.03,.362+alto/2,fondo/2,.06,alto,fondo,'#ceb8a9');
  const lienzo=document.createElement('canvas');
  lienzo.width=1024;lienzo.height=256;
  const ctx=lienzo.getContext('2d');
  ctx.fillStyle='#b8a598';ctx.fillRect(0,0,1024,256);
  for(let j=0;j<16;j++)for(let i=-1;i<32;i++){
    ctx.fillStyle=['#c9aa98','#cfb29d','#d3b5a5','#c9ac9a'][(i*i+j*7+i*j+32)%4];
    ctx.fillRect(i*32+(j%2)*16,j*16,31,15);
  }
  const textura=new THREE.CanvasTexture(lienzo);
  textura.colorSpace=THREE.SRGBColorSpace;
  muro.material=new THREE.MeshStandardMaterial({map:textura,roughness:.91});
  muro.userData.disposeMaterial=true;
  pieza('E_vitrina',a-.103,1.69,fondo*.43,.08,1.23,3.16,'#574939');
  pieza('E_corcho',a-.147,1.69,fondo*.43,.014,1.13,3.06,'#99816d');
  for(let i=0;i<7;i++){
    const z=fondo*.43+(i-3)*.40;
    pieza('E_aviso',a-.159,1.71-(i%3)*.043,z,.012,.65+(i%2)*.16,.348,'#e7e1d4');
    pieza('E_cabecera_aviso',a-.168,1.94-(i%3)*.043,z,.007,.022,.26,'#a79883');
  }
  // Perfil del lateral de la escalera. El hueco queda fuera de la ruta.
  const perfil=new THREE.Shape();
  perfil.moveTo(0,0);perfil.lineTo(0,alto);perfil.lineTo(1.8,alto);
  perfil.lineTo(4.3,1.08);perfil.lineTo(6.5,.58);perfil.lineTo(7.4,.58);perfil.lineTo(7.4,0);
  perfil.closePath();
  const lateral=new THREE.Mesh(new THREE.ExtrudeGeometry(perfil,{depth:.12,bevelEnabled:false}),
    new THREE.MeshStandardMaterial({color:'#65605a',roughness:.94}));
  lateral.name='E_costado_escalera';lateral.rotation.y=-Math.PI/2;
  lateral.position.set(-a+.75,.362,1.52);lateral.userData.disposeMaterial=true;sala.add(lateral);
  for(let i=0;i<11;i++)pieza('E_peldano_lateral',-a+.36,.362+.08*(i+1),8.78-i*.31,.69,.16*(i+1),.31,'#89837b');
  const z=fondo-1.28;
  pieza('E_perfil_senal',0,dintel-.14,z,2*a,.042,.05,'#443e39');
  pieza('E_senal_plaza',0,dintel-.183,z,2.50,.258,.062,'#822f32');
  const rotulo=document.createElement('canvas');
  rotulo.width=768;rotulo.height=84;
  const tinta=rotulo.getContext('2d');
  tinta.fillStyle='#822f32';tinta.fillRect(0,0,768,84);
  tinta.fillStyle='#fff8ec';tinta.font='bold 66px sans-serif';tinta.fillText('E',18,66);
  tinta.font='bold 45px sans-serif';tinta.fillText('Plaza Roja  ↑     Edificio F  ↗',100,58);
  const mapa=new THREE.CanvasTexture(rotulo);mapa.colorSpace=THREE.SRGBColorSpace;
  const senal=new THREE.Mesh(new THREE.PlaneGeometry(2.49,.253),new THREE.MeshBasicMaterial({map:mapa}));
  senal.position.set(0,dintel-.183,z-.034);senal.rotation.y=Math.PI;
  senal.name='E_indicador_Plaza_Roja';senal.userData.disposeMaterial=true;sala.add(senal);
}

export function construirAndadoresCDE({THREE,world,box,slab,material,farolGlobo,X,Z,contornoDeAndador,ejePasoE,llegadaE}) {
  const grupo=new THREE.Group();
  grupo.name='Andadores_del_jardin_CD_y_Plaza_Roja_E';
  grupo.userData={approximate:true,reference:'Croquis de Gabriel y recorrido de 0:36 a 1:22',video:videoCD};
  world.add(grupo);
  // Compartir con Plaza Roja tanto el despiece como el origen de las juntas.
  const loseta=world.getObjectByName('Panos_loseta_artesanal_Plaza_Roja')?.material;
  const paños=tabiqueCD.map(r=>recorteRect(r,X,Z));
  const ladrillo=piso(THREE,grupo,'Tabique_rojo_frente_D_y_costado_C',paños,.362,loseta||losetaRoja(THREE));
  if (!loseta) ladrillo.userData.disposeMaterial=true;
  for (const r of tabiqueCD) slab(grupo,r,'#92574c',.226,.26,'Base_tabique_C_D');

  // Volumen continuo hasta el terreno, con los cantos cerrados en los giros.
  function andador(nombre,eje,ancho,color) {
    const huella=contornoDeAndador(eje,ancho);
    const forma=new THREE.Shape(huella.map(([x,z])=>new THREE.Vector2(x,-z)));
    const malla=new THREE.Mesh(new THREE.ExtrudeGeometry(forma,{depth:.27,bevelEnabled:false}),material(color));
    malla.rotation.x=-Math.PI/2;
    malla.position.y=.086;
    malla.name=nombre;
    malla.userData={ejeXZ:eje,ancho};
    malla.receiveShadow=true;
    grupo.add(malla);
  }
  const puntos=senderoCD.map(([x,z])=>[X(x),Z(z)]);
  andador('Sendero_jardin_C_D',puntos,2.35,'#bdb4a4');
  // Un solo andador desde el claro de los cajones hasta Plaza Roja.
  const paso=[[X(llegadaE.eje),Z(233)],[X(llegadaE.eje),Z(246)],[-149.04,Z(270)],[-149.04,Z(302)],
    [ejePasoE,Z(355)],[ejePasoE,Z(416)]];
  andador('Andador_Plaza_Roja_bajo_E_al_estacionamiento',paso,llegadaE.ancho,'#c8c5b5');
  exteriorE({THREE,grupo,box,material,farolGlobo,Z,contornoDeAndador},paso,llegadaE.ancho);
  const salida=contornoDeAndador([[ejePasoE,Z(408)],[ejePasoE,Z(416)]],llegadaE.ancho);
  piso(THREE,grupo,'E_salida_a_la_plaza',[salida.map(([x,z])=>({x,z}))],.362,ladrillo.material);

  // El video muestra setos recortados discontinuos y faroles rojos con
  // globo opalino. Sus distancias y cantidades son aproximadas.
  const curva=new THREE.CurvePath();
  for(let i=1;i<puntos.length;i++) curva.add(new THREE.LineCurve(
    new THREE.Vector2(...puntos[i-1]),new THREE.Vector2(...puntos[i])));
  const largo=curva.getLength();
  const paralelo=(metros,lado,distancia)=>{
    const t=metros/largo, p=curva.getPoint(t), v=curva.getTangent(t);
    return [p.x-lado*distancia*v.y,p.y+lado*distancia*v.x];
  };
  for (const [lado,inicio,fin] of [[1,1.3,9.8],[-1,11.4,17.5],[1,22.8,30.4],
    [-1,25.8,34.2],[1,34,39.6],[-1,42.1,50.4],[1,48.7,53.2]]) {
    const [x,z]=paralelo(inicio,lado,1.64), [u,v]=paralelo(fin,lado,1.64);
    for (const [nombre,y,w,h,color] of [['Seto_sendero_CD',.515,.64,.83,'#496735'],
      ['Copa_seto_sendero_CD',.967,.59,.08,'#769143']]) {
      const seto=box(grupo,nombre,(x+u)/2,y,(z+v)/2,w,h,Math.hypot(u-x,v-z),color);
      seto.rotation.y=Math.atan2(u-x,v-z);
    }
  }
  for (const m of [3.2,14,24.5,35.5,46.5,54.5]) for (const lado of [-1,1]) {
    const [x,z]=paralelo(m,lado,2.19);
    farolGlobo(grupo,'sendero_CD',x,.10,z,0,videoCD);
  }
}

// El grano y las juntas pertenecen al solado, sin geometría por encima del paso.
function pavimentoGaleriaF(THREE) {
  const lado = 128, piezas = 4;
  const datos = new Uint8Array(lado*lado*4);
  for (let j=0; j<lado; j++) {
    for (let i=0; i<lado; i++) {
      const col=i*piezas/lado, fila=j*piezas/lado;
      const junta=col%1<.032 || fila%1<.032;
      const particula=(i*23+j*31+(i*j)%37)%23;
      const base=junta?158:181+4*((Math.floor(col)+3*Math.floor(fila))%4);
      const tono=base+(particula<5?-23:particula-10);
      datos.set([tono,tono,tono-6,255],(j*lado+i)*4);
    }
  }
  return acabadoConMapa(THREE,datos,lado);
}

export function construirCuerpoConGaleriaF({THREE,part,w,d,h,box,material,data}) {
  const piso1 = data.storeyHeight, piso2 = Math.min(h,piso1*2);
  const front = -d/2, fondo = Math.min(2.65,d*.24), pared = front+fondo;
  const claro = piso2-piso1;
  box(part,'Cuerpo_F_PB',0,piso1/2,0,w,piso1,d,'#d3d0bd');
  if (h>piso2) box(part,'Cuerpo_F_niveles_superiores',0,(h+piso2)/2,0,w,h-piso2,d,'#d3d0bd');
  box(part,'Cuerpo_F_P1_rehundido',0,(piso1+piso2)/2,fondo/2,w,claro,d-fondo,'#d3d0bd');

  const g = new THREE.Group();
  g.name = 'Galeria_abierta_F_piso_1';
  g.userData = {approximate:true,level:1,side:'Plaza Roja',reference:'Corpus imagen_0049'};
  part.add(g);
  const centro = front+fondo/2, paso = w-.24;
  const extremo = paso/2, zPasillo = front+.21, zMuro = pared-.102;
  const areaPiso = recorteRect([-extremo,zPasillo,extremo,zMuro],x=>x,z=>z);
  piso(THREE,g,'F_pavimento_granulado_galeria_piso_1',[areaPiso],piso1+.004,pavimentoGaleriaF(THREE),2.5)
    .userData.disposeMaterial = true;
  box(g,'Losa_galeria_F_P1',0,piso1-.14,centro,w,.28,fondo,'#aaa9a1');
  box(g,'Antepecho_concreto_F_P1',0,piso1+.53,front+.105,w,1.06,.21,'#b3b4ad');
  box(g,'Cara_interior_antepecho_F_P1',0,piso1+.53,front+.219,paso,1.045,.017,'#888a80');
  box(g,'Remate_antepecho_F_P1',0,piso1+1.075,front+.105,w,.055,.21,'#c7c8c0');
  box(g,'Dala_superior_galeria_F_P1',0,piso2-.265,front+.13,w,.53,.26,'#a8a9a2');
  box(g,'Cara_interior_dala_F_P1',0,piso2-.332,front+.267,paso,.395,.014,'#8a8d83');
  box(g,'Plafon_galeria_F_P1',0,piso2-.065,centro,w,.13,fondo,'#dfddd2');

  // La foto muestra accesos remetidos desde la galería. Se esquematizan los
  // dos que se distinguen en la toma, conservando el volumen detrás del muro.
  const puertas = [
    {x:extremo-15.1,ancho:1.03,color:'#823936'},
    {x:extremo-7.4,ancho:1.12,color:'#615c53'},
  ].filter(p=>p.x-p.ancho/2>-extremo);
  const panos = [];
  let inicio = -extremo;
  for (const {x,ancho,color} of puertas) {
    const izq = x-ancho/2, der = x+ancho/2, alto = Math.min(2.24,claro-.62);
    panos.push([inicio,izq]);
    box(g,'Hoja_rehundida_galeria_F',x,piso1+alto/2,pared-.026,ancho-.16,alto,.052,color);
    box(g,'Dintel_acceso_galeria_F',x,piso1+(alto+claro)/2,pared-.075,ancho,claro-alto,.15,'#d6d5c9');
    for (const borde of [izq,der]) box(g,'Jamba_concreto_galeria_F',borde,piso1+alto/2,pared-.082,.13,alto,.17,'#bbb9ad');
    box(g,'Tirador_acceso_galeria_F',x+ancho*.26,piso1+1.025,pared-.058,.047,.18,.029,'#b3ad9d');
    inicio = der;
  }
  panos.push([inicio,extremo]);

  const altoVentana = .46, yVentana = piso2-.71;
  box(g,'Ventana_corrida_alta_F_P1',0,yVentana,pared-.113,paso,altoVentana,.027,'#628589');
  box(g,'Marco_horizontal_ventana_F_P1',0,yVentana-altoVentana/2,pared-.137,paso,.057,.042,'#c2c6be');
  for (let x=-extremo+.45; x<extremo; x+=1.8) {
    box(g,'Marco_ventana_alta_F_P1',x,yVentana,pared-.132,.055,altoVentana+.05,.043,'#d0d3ca');
  }
  for (let x=-extremo+1.6; x<extremo-1; x+=4.2) {
    box(g,'Perfil_luminaria_recesada_F_P1',x,piso2-.145,centro,.36,.03,1.10,'#a4a69c');
    box(g,'Difusor_luminaria_transversal_F_P1',x,piso2-.165,centro,.29,.018,1.01,'#efeee1');
  }
  for (let x=extremo-1.15; x>-extremo; x-=8.4) {
    box(g,'Encuentro_transversal_plafon_F_P1',x,piso2-.138,centro,.032,.015,fondo-.04,'#a39f92');
  }

  // Las juntas siguen cada paño de tabique y terminan en las jambas.
  const juntas = [];
  for (const [izq,der] of panos) {
    const ancho = der-izq, cx = (izq+der)/2;
    box(g,'Tabique_blanco_galeria_F_P1',cx,(piso1+piso2)/2,pared-.05,ancho,claro,.10,'#d6d5c9');
    box(g,'Zoclo_tabique_galeria_F_P1',cx,piso1+.053,pared-.112,ancho,.10,.026,'#aaa89d');
    for (let y=piso1+.22; y<yVentana-.29; y+=.16) {
      juntas.push(izq,y,pared-.111,der,y,pared-.111);
      const desfase = Math.round((y-piso1)/.16)%2*.20;
      for (let x=izq+.40+desfase; x<der; x+=.40) juntas.push(x,y-.15,pared-.111,x,y,pared-.111);
    }
  }
  const lineas = new THREE.BufferGeometry();
  lineas.setAttribute('position',new THREE.Float32BufferAttribute(juntas,3));
  const line = new THREE.LineSegments(lineas,new THREE.LineBasicMaterial({color:'#b9b7aa'}));
  line.name = 'Juntas_tabique_galeria_F_P1';
  line.userData.disposeMaterial = true;
  g.add(line);
  // El patrón negro y amarillo marca la junta fotografiada de un extremo.
  const xJunta = w/2-1.05, zPiso = front+.24, zPared = pared-.11;
  const base = recorteRect([xJunta-.145,zPiso,xJunta+.145,zPared],x=>x,z=>z);
  piso(THREE,g,'Junta_amarilla_galeria_F_P1',[base],piso1+.009,material('#ceb558'));
  const rayas = [];
  for (let z=zPiso; z<zPared-.10; z+=.20) {
    const banda = [{x:xJunta-.145,z},{x:xJunta+.145,z:z+.14},
      {x:xJunta+.145,z:z+.23},{x:xJunta-.145,z:z+.09}];
    const tramo = intersectConvex(banda,base);
    if (tramo.length) rayas.push(tramo);
  }
  piso(THREE,g,'Rayas_negras_junta_F_P1',rayas,piso1+.012,material('#3c3c3a'));
  const xPlaca = w/2-2.35, yPlaca = piso2-.34, anchoPlaca = fondo-.46;
  box(g,'Placa_guinda_galeria_F_P1',xPlaca,yPlaca,centro,.08,.29,anchoPlaca,'#7b2b2b');
  for (const z of [centro-anchoPlaca*.33,centro+anchoPlaca*.33]) {
    box(g,'Sujecion_rotulo_F_P1',xPlaca,piso2-.161,z,.023,.072,.024,'#72665d');
  }
  if (typeof document !== 'undefined') {
    const lienzo = document.createElement('canvas');
    lienzo.width = 512;
    lienzo.height = 80;
    const ctx = lienzo.getContext('2d');
    ctx.fillStyle = '#7b2b2b';
    ctx.fillRect(0,0,512,80);
    ctx.fillStyle = '#f3ede5';
    ctx.font = 'bold 49px sans-serif';
    ctx.fillText('Edificio F',24,57);
    ctx.font = '30px sans-serif';
    ctx.fillText('1er Piso',295,56);
    const mapa = new THREE.CanvasTexture(lienzo);
    mapa.colorSpace = THREE.SRGBColorSpace;
    const frente = new THREE.Mesh(new THREE.PlaneGeometry(anchoPlaca,.29),
      new THREE.MeshBasicMaterial({map:mapa}));
    frente.name = 'Rotulo_edificio_F_piso_1';
    frente.position.set(xPlaca+.041,yPlaca,centro);
    frente.rotation.y = Math.PI/2;
    frente.userData.disposeMaterial = true;
    g.add(frente);
  }
  return g;
}

export function construirPorticoV1({THREE,world,gate,box,slab,material,X,Z,S}) {
  const grupo = new THREE.Group();
  grupo.name = 'Portico_San_Pablo_V1';
  grupo.userData = {approximate:true,existingGate:gate.id,reference:'Street View, enero 2025',operationVerified:false};
  world.add(grupo);
  const x = X(gate.x), z = Z(gate.y), margen = 3.7;
  const hormigon = '#a9aea8', cementoOscuro = '#858c87';
  const torre = new THREE.Mesh(new THREE.CylinderGeometry(1.15,1.15,6.4,24),material(cementoOscuro));
  torre.name = 'Torre_cilindrica_San_Pablo';
  torre.position.set(x,3.42,z-margen-1.0);
  torre.castShadow = torre.receiveShadow = true;
  grupo.add(torre);
  box(grupo,'Jamba_norte_San_Pablo',x,2.26,z+margen+.42,1.50,4.06,.84,hormigon);
  box(grupo,'Dintel_concreto_San_Pablo',x,4.96,z,2.15,1.17,2*margen+1.14,hormigon);
  // El andador a D y E cruza la reja por su propio claro junto a la jamba.
  const finPeatonal=Z(gate.y+24.2);
  box(grupo,'Poste_paso_peatonal_San_Pablo',x,1.48,finPeatonal,.18,2.42,.18,cementoOscuro);
  grupo.userData.encuentrosReja = [[x, z-margen-1.0], [x, finPeatonal]];
  const mitadPx = (margen-.09)/S();
  const bordePredio = 60;
  slab(grupo,[bordePredio,gate.y-mitadPx,gate.x+2,gate.y+mitadPx],'#b8b4a7',.128,.10,'Atrio_de_acceso_San_Pablo');
  slab(grupo,[48,gate.y-mitadPx,bordePredio,gate.y+mitadPx],'#b8b4a7',.128,.10,'Atrio_exterior_San_Pablo').userData.fueraDelPredio = true;
  // Las rayas van perpendicularmente al cruce, sobre el tramo existente de avenida.
  for (let cx=24; cx<47; cx+=.80/S()) {
    slab(grupo,[cx,gate.y-3.6,Math.min(cx+.38/S(),47.6),gate.y+3.6],
      '#ddd9ca',.076,.011,'Paso_cebra_San_Pablo').userData.fueraDelPredio = true;
  }
  return grupo;
}
