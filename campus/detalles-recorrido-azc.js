// Detalles a escala peatonal. El visor los reúne para poder omitirlos del
// plano y del muestreo de suelo sin quitarlos de las dos variantes del GLB.
import {polygonsOverlap, rectanglePolygon, segmentPolygon} from 'site-clearance';

function sector({THREE}, raiz, ancla, nombre, referencia) {
  const grupo = new THREE.Group();
  grupo.name = nombre;
  grupo.userData = {approximate:true, reference:referencia};
  // En particular, la cancha y las gradas tienen giros y escalas distintos.
  ancla.updateWorldMatrix(true, false);
  grupo.applyMatrix4(raiz.matrixWorld.clone().invert().multiply(ancla.matrixWorld));
  raiz.add(grupo);
  return grupo;
}

// Una sola malla por acabado repetitivo, con colores propios y sin texturas.
function superficie({THREE}, grupo, nombre, dibujar) {
  const posiciones = [], colores = [], indices = [];
  const tono = new THREE.Color();
  dibujar((a,b,c,d,color) => {
    const i = posiciones.length / 3;
    posiciones.push(...a,...b,...c,...d);
    indices.push(i,i+1,i+2,i+2,i+1,i+3);
    tono.set(color);
    for (let j=0; j<4; j++) colores.push(tono.r,tono.g,tono.b);
  });
  if (!posiciones.length) return;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(posiciones,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colores,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const malla = new THREE.Mesh(geo,new THREE.MeshStandardMaterial({
    vertexColors:true, roughness:.9, side:THREE.DoubleSide,
  }));
  malla.name = nombre;
  malla.userData.disposeMaterial = true;
  malla.receiveShadow = true;
  grupo.add(malla);
}

// Vista desde el andador hacia poniente. La letra está en el paño bajo la
// última ranura del lado de F. La modulación y la distancia a la esquina son
// estimaciones a partir de la altura de entrepiso, no medidas de fachada.
function frenteC(c, raiz) {
  const {THREE,world,data,box,material,S} = c;
  const volumen = world.getObjectByName('C_volumen_0');
  const cuerpo = volumen?.getObjectByName('Cuerpo de concreto');
  const rect = id => data.buildings.find(b=>b.id===id)?.rects[0];
  const r=rect('C'), e=rect('E'), f=rect('F');
  if (!cuerpo || !r || !e || !f || !volumen.getObjectByName('Sombra_galeria_nivel_3')) return;
  const grupo = sector(c,raiz,volumen,'C_galerias_hacia_Plaza_Roja',
    'Casa Abierta al Tiempo 6:41.60–6:42.80 · https://www.youtube.com/watch?v=eQDEis3RD5E&t=401s');
  const h = data.storeyHeight;
  const z0 = (r[1]+r[3])/2;
  const inicio = (Math.max(r[1],e[3])-z0)*S()+.07;
  const fin = (Math.min(r[3],f[1])-z0)*S()-.07;
  if (fin-inicio < 5*h) return;
  const x = cuerpo.scale.x/2+.29, z = (inicio+fin)/2;
  const n = Math.round((fin-inicio)/(2.4*h)), paso=(fin-inicio)/n;
  // Los paños salvan el canto de cada losa. El hueco oscuro, la planta
  // baja y el testero hacia D siguen siendo los del edificio original.
  for (let nivel=0; nivel<4; nivel++) {
    const abajo=nivel*h+2.50, arriba=nivel===3 ? cuerpo.scale.y+.76 : (nivel+1)*h+1.63;
    if (arriba<=abajo) continue;
    box(grupo,'C_intrados_en_sombra',x-.021,abajo-.031,z,.215,.062,fin-inicio,'#454644');
    for (let i=0; i<n; i++) {
      box(grupo,'C_pano_claro_sobre_galeria',x,(arriba+abajo)/2,inicio+(i+.5)*paso,
        .17,arriba-abajo,paso-.021,['#d1d1ca','#caccc7','#cdcec9'][(nivel+i)%3]);
    }
  }
  const letra = new THREE.Shape();
  letra.absellipse(0,0,.515,.628,.38,2*Math.PI-.38,false);
  letra.absellipse(0,0,.262,.35,-.38,.38,true);
  letra.closePath();
  const rotulo=letraRoja(THREE,material,letra,'C_rotulo_rojo_hacia_la_plaza',1);
  rotulo.position.set(x+.094,2*h+(2.50+h+1.63)/2,fin-4.05*h);
  grupo.add(rotulo);
}

function letraRoja(THREE,material,letra,nombre,lado) {
  const relieve=new THREE.ExtrudeGeometry(letra,{depth:.158,curveSegments:18,
    bevelEnabled:true,bevelSize:.013,bevelThickness:.013,bevelSegments:1});
  const rotulo=new THREE.Mesh(relieve,material('#b62b43'));
  rotulo.name=nombre;
  rotulo.rotation.y=lado*Math.PI/2;
  rotulo.castShadow=rotulo.receiveShadow=true;
  return rotulo;
}

function extremoG(c,raiz) {
  const {THREE,world,box,material}=c;
  const frente=world.getObjectByName('Fachada_reforzada_Plaza_Roja');
  const machon=frente?.children.filter(n=>n.name==='G_machon_grafito_G')
    .sort((a,b)=>a.position.z-b.position.z)[0];
  if (!machon) return;
  const grupo=sector(c,raiz,frente,'G_rotulo_y_bajante_en_esquina_con_E',
    'Recorrido 2026 4:47–4:56 · https://www.youtube.com/watch?v=TfcZUu2xgD8&t=294s · Proporciones aproximadas.');
  // En el giro desde la plaza se ve una sola g y, a su derecha, el tubo
  // claro. El paño gris termina antes de la primera diagonal roja.
  const x=machon.position.x-machon.scale.x/2-.05, z=machon.position.z;
  const alto=machon.position.y+machon.scale.y/2, base=.35;
  for (let i=0;i<4;i++) {
    const h=(alto-base)/4;
    box(grupo,'G_pano_gris_del_rotulo',x,base+(i+.5)*h,z+.237,.075,h-.017,1.88,'#a5a8a3');
  }
  const tubo=new THREE.Mesh(new THREE.CylinderGeometry(.081,.081,alto-base,12),material('#e1dfd1'));
  tubo.name='G_bajante_clara_junto_al_rotulo';
  tubo.position.set(x-.143,(base+alto)/2,z+.82);
  grupo.add(tubo);
  for (let i=0;i<4;i++) {
    box(grupo,'G_abrazadera_de_bajante',x-.128,base+.67+i*(alto-base)/4,z+.82,.22,.067,.19,'#b4b3a7');
  }
  const g=new THREE.Shape();
  g.moveTo(.435,.59);
  g.lineTo(.23,.59); g.lineTo(.23,.534);
  g.bezierCurveTo(-.18,.82,-.66,.36,-.36,-.09);
  g.bezierCurveTo(-.22,-.28,.045,-.30,.23,-.17);
  g.bezierCurveTo(.24,-.50,-.13,-.49,-.33,-.33);
  g.lineTo(-.41,-.526);
  g.bezierCurveTo(-.06,-.76,.435,-.66,.435,-.235);
  g.closePath();
  const ojo=new THREE.Path();
  ojo.absellipse(.006,.17,.226,.229,0,Math.PI*2);
  g.holes.push(ojo);
  const rotulo=letraRoja(THREE,material,g,'G_letra_minuscula_en_relieve',-1);
  rotulo.position.set(x-.048,alto-1.51,z+.048);
  grupo.add(rotulo);
}

function bancasPlazaRoja(c, raiz) {
  const {THREE,world,net,X,Z,box} = c;
  const plaza = world.getObjectByName('Plaza_Roja_restaurada');
  const piso = plaza?.getObjectByName('Panos_loseta_artesanal_Plaza_Roja');
  if (!piso || !net) return;
  const grupo = sector(c,raiz,plaza,'Bancas_rectas_Plaza_Roja',
    'Casa Abierta al Tiempo 6:23 · SV014 y SV708. Posiciones y cantidad ilustrativas.');
  const base = piso.geometry.attributes.position.getY(0);
  const nodos = new Map(net.nodos.map(n=>[n.id,n]));
  const reservas = net.nodos.map(n=>rectanglePolygon(n.x,n.z,3.2,3.2));
  for (const {de,a} of net.aristas) {
    const p = nodos.get(de), q = nodos.get(a);
    if (p && q) reservas.push(segmentPolygon(p,q,3.2));
  }
  // Dos orillas de loseta en el claro entre las islas, dejando libre la
  // visual a Primavera. Al editar la red o mover un objeto se omite el módulo
  // afectado, en lugar de estrechar el corredor n72–n71 o atravesar un tronco.
  const obstaculos = [];
  const sonda = new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0));
  world.traverse(n => {
    if (n.name==='Rama de jacaranda' || n.name==='Árbol_tronco' ||
        n.userData.id || n.userData.editableId?.startsWith('sculpture')) {
      n.updateWorldMatrix(true,false);
      const limite = new THREE.Box3().setFromObject(n);
      if (limite.min.y < base+.50 && limite.max.y > base+.04) obstaculos.push(limite);
    }
  });
  function libre(x,z,ancho,fondo,alto) {
    const planta = rectanglePolygon(x,z,ancho+.10,fondo+.10);
    if (reservas.some(r=>polygonsOverlap(r,planta))) return false;
    const volumen = new THREE.Box3().setFromCenterAndSize(
      new THREE.Vector3(x,base+alto/2,z),new THREE.Vector3(ancho+.10,alto,fondo+.10));
    if (obstaculos.some(b=>volumen.intersectsBox(b))) return false;
    return planta.every(p => {
      sonda.ray.origin.set(p.x,1,p.z);
      return sonda.intersectObject(piso,false).length > 0;
    });
  }
  for (const px of [583,593]) for (const pz of [485.1,501.5]) {
    const x = X(px), z = Z(pz), ancho = X(593)-X(583)-.025, fondo = .54;
    if (!libre(x,z,ancho,fondo,.50)) continue;
    for (const lado of [-1,1]) {
      box(grupo,'Apoyo_banca_Plaza_Roja',x+lado*(ancho/2-.25),base+.177,z,.30,.354,.48,'#8d8b83');
    }
    box(grupo,'Canto_inferior_banca_Plaza_Roja',x,base+.366,z,ancho-.06,.024,fondo-.05,'#76756f');
    box(grupo,'Asiento_banca_Plaza_Roja',x,base+.433,z,ancho,.11,fondo,'#ada59a');
  }
  mobiliarioEntreIslas(c,raiz,plaza,base,libre);
}

function mobiliarioEntreIslas(c,raiz,plaza,base,libre) {
  const {THREE,X,Z,box,material} = c;
  const grupo=sector(c,raiz,plaza,'Orillas_del_andador_entre_islas',
    'Casa Abierta al Tiempo 6:05.80–6:12.46 · https://www.youtube.com/watch?v=eQDEis3RD5E&t=366s · Posiciones aproximadas.');
  const gris='#484544', rojo='#ab2a3b';
  // Una luminaria a cada lado del paso. El collar oscuro sujeta el globo
  // opal y el fuste arranca de una placa atornillada en el arriate.
  for (const lado of [-1,1]) {
    const x=X(576.5), z=lado<0 ? Z(483.9) : Z(501.9);
    if (libre(x,z,.52,.52,3.66)) {
      box(grupo,'Dado_de_farol_entre_islas',x,base+.052,z,.38,.104,.38,'#756e65');
      box(grupo,'Placa_de_farol_entre_islas',x,base+.117,z,.248,.032,.248,rojo);
      const cilindro=(nombre,y,a,b,h,color)=>{
        const pieza=new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,12),material(color));
        pieza.position.set(x,base+y,z);
        pieza.name=nombre;
        grupo.add(pieza);
      };
      cilindro('Fuste_rojo_entre_islas',1.525,.046,.069,2.80,rojo);
      cilindro('Cuello_del_globo_entre_islas',3.042,.134,.071,.26,gris);
      cilindro('Aro_del_globo_entre_islas',3.40,.267,.267,.026,'#726d64');
      const globo=new THREE.Mesh(new THREE.SphereGeometry(.264,16,10),material('#f1efe3'));
      globo.name='Globo_opal_entre_islas';
      globo.position.set(x,base+3.40,z);
      grupo.add(globo);
    }
    // Franja de tierra bajo las dos losas de la banca. Se recorta también
    // al editar la red para no invadir el corredor reservado a los peatones.
    const centro=X(587), ancho=X(598)-X(576), fondo=1.18;
    const borde = lado<0 ? Z(484.55) : Z(501.45);
    if (!libre(centro,borde,ancho,fondo,.05)) continue;
    box(grupo,'Tierra_bajo_las_bancas',centro,base+.007,borde,ancho,.014,fondo,'#866d54');
    box(grupo,'Guarnicion_del_andador',centro,base+.018,borde-lado*(fondo-.12)/2,
      ancho,.036,.12,'#bdb39f');
    superficie(c,grupo,'Hojarasca_entre_las_bancas',cuadro=>{
      const tonos=['#b69b6b','#a98b60','#6b543d','#887b4b','#705b44'];
      for (let i=0;i<275;i++) {
        const px=centro+(ancho-.18)*(.5-Math.abs(Math.sin(i*43.8+lado)*325.41)%1);
        const pz=borde+.06*lado+(fondo-.26)*(.5-Math.abs(Math.sin(i*23.7)*239.15)%1);
        const a=.015+.052*(i%7)/6, u=a*Math.sin(i), v=a*Math.cos(i), y=base+.019+i%7*.0005;
        cuadro([px-u,y,pz-v],[px-.4*v,y+.003,pz+.4*u],[px+.4*v,y,pz-.4*u],
          [px+u,y+.005,pz+v],tonos[i%tonos.length]);
      }
    });
  }
  // Al terminar la hilera norte mirando hacia C se ve el dorso del par
  // blanco y rojo. Se reutiliza el modelo ya presente en los otros bordes.
  const par=plaza.getObjectByName('Refinar_poniente_papeleras_Plaza_Roja');
  const x=X(573.2), z=Z(484.65);
  if (!par || par.children.length<2 || !libre(x,z,.49,1.02,.85)) return;
  for (let i=0;i<2;i++) {
    const bote=par.children[i].clone();
    bote.name=i===0?'Papelera_roja_del_andador':'Papelera_clara_del_andador';
    bote.position.set(x,base,z+(i-.5)*.50);
    bote.rotation.y=-Math.PI/2;
    grupo.add(bote);
  }
}

function carteleraK(c,raiz) {
  const volumen=c.world.getObjectByName('K_volumen_0');
  const muro=volumen?.getObjectByName('Cuerpo integrado al pasillo');
  const pilares=volumen?.children.filter(n=>n.name==='Pilar integrado');
  if (!muro || pilares.length<7) return;
  const grupo=sector(c,raiz,volumen,'K_cartelera_de_la_galeria_hacia_J',
    'Casa Abierta al Tiempo 1:33.70 y 1:48.30 · https://www.youtube.com/watch?v=eQDEis3RD5E&t=93s · Avisos ilustrativos sin texto.');
  const z=muro.position.z+muro.scale.z/2;
  const a=pilares[2].position.x, b=pilares[6].position.x;
  // El muro bajo los conductos se ve de ida y de regreso frente a las yucas.
  // Los bloques tienen juntas finas alternadas y quedan detrás de los avisos.
  superficie(c,grupo,'K_tabique_blanco_en_galeria',cuadro=>{
    const tonos=['#dad9d1','#ddddd6','#d6d6cf','#e1e0da'];
    for (let j=0; j<13; j++) {
      const y=.354+.203*j;
      for (let x=a-(j%2)*.205; x<b; x+=.41) {
        const izq=Math.max(x,a), der=Math.min(x+.403,b);
        if (der-izq<.01) continue;
        const tono=tonos[Math.abs(Math.round(x*11+j*31))%4];
        cuadro([izq,y,z+.012],[der,y,z+.012],[izq,y+.197,z+.012],[der,y+.197,z+.012],tono);
      }
    }
  });
  const x0=(pilares[3].position.x+pilares[4].position.x)/2;
  c.box(grupo,'K_tablero_oscuro_de_anuncios',x0,1.88,z+.047,2.75,1.16,.055,'#35433f');
  superficie(c,grupo,'K_avisos_sin_texto',cuadro=>{
    const papel=['#e9e8df','#dde5e6','#e3e3d6','#d2d7dc','#f0ece1'];
    const color=['#a83341','#364367','#3c5d5c','#a74473','#c05d34'];
    for (let i=-10; i<=16; i++) {
      if (i===-7 || i===6 || i===11) continue;
      const enTablero=Math.abs(i)<=2;
      const x=x0+i*.49+(enTablero ? 0 : Math.sign(i)*.24);
      const f=z+(enTablero ? .081 : .026), w=.153+.023*((i+10)%4);
      const y=1.77+.095*Math.sin(8*i), h=.44+.082*((i+10)%4);
      const panel=(u,v,d,t)=>cuadro([x-w,u,d],[x+w,u,d],[x-w,v,d],[x+w,v,d],t);
      panel(y-h/2,y+h/2,f,papel[(i+10)%5]);
      panel(y+h/2-.12,y+h/2-.03,f+.006,color[(i+11)%5]);
    }
  });
}

function escalinata(c, raiz) {
  const {world,box} = c;
  const plaza = world.getObjectByName('Plaza_COSEI_detalle');
  if (!plaza) return;
  const grupo = sector(c,raiz,plaza,'Remates_de_la_explanada_COSEI',
    'Recorrido en RV 6:51–6:59 · corpus AZC 0018, 0020 y 0157. Franjas y cantos de concreto.');
  // Conservar las seis huellas y su ancho. La línea oscura se ve justo
  // debajo de la nariz clara. Los cortes transversales son aproximados.
  for (const escalon of plaza.children.filter(n=>/^Escalón_COSEI_\d+$/.test(n.name))) {
    const {x,y,z} = escalon.position, {x:w,y:h,z:d} = escalon.scale;
    const top = y+h/2, frente = z-d/2;
    box(grupo,'Canto_volado_peldano_COSEI',x,top-.019,frente,w-.07,.042,.044,'#d8d4c7');
    box(grupo,'Sombra_bajo_canto_COSEI',x,top-.062,frente,w-.07,.043,.021,'#827e76');
  }
  // En 0020 hay dos hileras de loseta ocre por franja. Se apoyan en las
  // bandas ya existentes sin tapar los dos canales oscuros de la terraza.
  const canales = world.getObjectByName('COSEI_pavimentos_de_llegada_a_Biblioteca');
  canales?.updateWorldMatrix(true,false);
  const cortes = canales?.children.filter(n=>n.name.startsWith('COSEI_franja_de_concreto'))
    .map(n=>new c.THREE.Box3().setFromObject(n)) ?? [];
  superficie(c,grupo,'Losetas_ocres_transversales_COSEI',cuadro => {
    const tonos = ['#d2b183','#d8b98d','#cfac7d','#d9bf97','#cba878'];
    for (const banda of plaza.children.filter(n=>n.name==='Junta_plataforma' && n.scale.x>n.scale.z)) {
      const {x,y,z} = banda.position, {x:w,y:h,z:d} = banda.scale;
      const alto=y+h/2+.005, ancho=w-.88, n=Math.round(ancho/.32);
      for (let fila=0; fila<2; fila++) for (let i=0; i<n; i++) {
        const a=x-ancho/2+i*ancho/n, b=a+ancho/n-.012;
        const u=z+(fila-1)*d/2+.009, v=u+d/2-.018;
        if (cortes.some(r=>a<r.max.x && b>r.min.x && z<r.max.z && z>r.min.z)) continue;
        cuadro([a,alto,u],[a,alto,v],[b,alto,u],[b,alto,v],tonos[(i*3+fila+i%3)%5]);
      }
    }
  });
}

function futbol7(c, raiz) {
  const {world,box,THREE} = c;
  const cancha=world.getObjectByName('Recinto_oblicuo_futbol_7');
  const lateral=cancha?.getObjectByName('Murete_blanco_cancha_7');
  const grada=world.getObjectByName('Gradas_deportivas_Q');
  if (!lateral || !grada) return;
  const referencia = 'Así es la UAM Azcapotzalco 11:28 · corpus AZC 0072 y 0073.';
  const borde = sector(c,raiz,cancha,'Malla_baja_frente_a_gradas_F7',referencia);
  const {x,y,z} = lateral.position, {x:w,y:h,z:d} = lateral.scale;
  const frente=x-w/2, inicio=z-d/2+.11, fin=z+d/2-.11, pie=y+h/2, alto=.93;
  const n = Math.round((fin-inicio)/2.05);
  for (let i=0; i<=n; i++) {
    box(borde,'Perfil_vertical_malla_F7',frente,y+alto/2,inicio+i*(fin-inicio)/n,
      .062,alto+h,.056,'#c3c9c4');
  }
  for (const cota of [pie-h+.045,pie,pie+alto]) {
    box(borde,'Solera_metalica_F7',frente,cota,z,.066,.053,fin-inicio,'#d7dcd7');
  }
  // Tejido romboidal rígido antes de la red alta flexible. Cada alambre
  // recorre el panel en diagonal, recortado en los extremos de la cancha.
  superficie(c,borde,'Rombos_malla_lateral_F7',cuadro=>{
    const u=frente-.01;
    for (const sentido of [-1,1]) for (let i=inicio-alto; i<fin; i+=.21) {
      const a=Math.max(inicio,i), b=Math.min(fin,i+alto);
      if (b-a<.015) continue;
      const altura = t => pie+(sentido===1 ? t-i : alto-t+i);
      const p=altura(a), q=altura(b);
      cuadro([u,p,a],[u,p+.012,a],[u,q,b],[u,q+.012,b],'#41494a');
    }
  });

  // El hueco de la escalera central se conserva entre las dos tribunas.
  const estructura = sector(c,raiz,grada,'Soportes_de_asientos_F7',referencia);
  const barra = (nombre,origen,destino,grosor) => {
    const a = new THREE.Vector3(...origen), b = new THREE.Vector3(...destino);
    const v=b.sub(a), centro=a.addScaledVector(v,.5);
    const m=box(estructura,nombre,centro.x,centro.y,centro.z,grosor,v.length(),grosor,'#e3e8e5');
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());
  };
  for (const lado of [-1,1]) {
    for (const t of [1.03,3.58,7.15]) {
      barra('Zanca_de_asientos_F7',[-.58,1.93,lado*t],[1.47,3.29,lado*t],.089);
      barra('Puntal_de_asientos_F7',[1.43,1.91,lado*t],[1.43,3.25,lado*t],.077);
    }
    for (const t of [.94,2.26,4.84,6]) {
      barra('Parante_de_respaldo_F7',[1.97,1.91,lado*t],[1.97,4.05,lado*t],.055);
    }
    for (const altura of [3.53,3.79]) {
      barra('Pasamanos_trasero_F7',[1.97,altura,.92*lado],[1.97,altura,7.15*lado],.044);
    }
  }
}

function porticoBiblioteca(c, raiz) {
  const {world,box} = c;
  const plaza = world.getObjectByName('Plaza_COSEI_detalle');
  const cristal = plaza?.getObjectByName('Acceso_acristalado_Biblioteca_I');
  const puerta = plaza?.getObjectByName('I_portico_retranqueado_acceso');
  if (!cristal || !puerta) return;
  const grupo = sector(c,raiz,plaza,'Biblioteca_I_cortinas_y_avisos',
    'Casa Abierta al Tiempo 2:44 · corpus AZC 0018, 0020, 0141. Avisos ilustrativos sin texto.');
  const montantes = plaza.children.filter(n=>n.name==='Montante_biblioteca');
  const piso = cristal.position.y-cristal.scale.y/2;
  const frente = cristal.position.z-cristal.scale.z/2-.025;
  const avisos = ['#e6e4d8','#b1c9d2','#ede7d0','#e2d0c8','#d6dccc'];
  // Primer registro de la cancelería. Las hojas quedan entre los perfiles.
  // Se omiten los módulos de la puerta y se conserva el vidrio superior.
  for (let i=0; i<montantes.length-1; i++) {
    const izq = montantes[i].position.x+.07, der = montantes[i+1].position.x-.07;
    if (der > puerta.position.x-puerta.scale.x/2-.04) break;
    const ancho = der-izq;
    for (let j=0; j<8; j++) {
      const x=izq+(j+.5)*ancho/8;
      const lama = box(grupo,'Pliegue_cortina_baja_I',x,piso+.535,frente,
        ancho/8-.006,.96,.019,j%2 ? '#64686c':'#777a7d');
      lama.rotation.y=j%2 ? -.065 : .065;
    }
    if (i===0 || i===4 || i===7) continue;
    for (let j=0; j<(i%3)+2; j++) {
      const x = izq+.30+j*.54, y = piso+1.55+.075*((i+j)%3);
      const tono = avisos[(i*3+j)%avisos.length];
      const alto=(i+j)%3 ? .57 : .71;
      box(grupo,'Aviso_en_cancel_I',x,y,frente-.012,.414,alto,.012,tono);
      box(grupo,'Cabecera_de_aviso_I',x,y+alto/2-.087,frente-.021,.367,.076,.008,
        ['#7d3139','#315768','#52575c'][(i+j)%3]);
    }
  }
}

function setosPlazaRoja(c, raiz) {
  const anclas = [
    ['Plaza_Roja_restaurada','Seto_bajo_Plaza_Roja'],
    ['Detalles_Maps_corredor_cultural_D_F','Seto_discontinuo_F'],
  ];
  for (const [padre,nombre] of anclas) {
    const ancla = c.world.getObjectByName(padre);
    if (!ancla) continue;
    const grupo = sector(c,raiz,ancla,'Follaje_'+nombre,
      'Casa Abierta al Tiempo 7:03 · SV015, SV706, SV707 y corpus AZC 0025. Setos recortados con claros.');
    // El recorte conserva las interrupciones de la galería y la planta de
    // cada bloque. La silueta superior y los tonos varían de un brote a otro.
    superficie(c,grupo,'Brotes_'+nombre,cuadro => {
      const tonos = ['#658144','#58783e','#5f814b','#718e57','#537342'];
      ancla.traverse(n => {
        if (n.name !== nombre) return;
        const {x,y,z} = n.position, {x:w,y:h,z:d} = n.scale;
        const nx = Math.max(1,Math.round(w/.32)), nz = Math.max(1,Math.round(d/.32));
        const bajo = y+h/2-.025;
        // Los vértices contiguos coinciden para que la poda sea continua.
        function punta(i,j) {
          const px=x-w/2+i*w/nx, pz=z-d/2+j*d/nz;
          const t = Math.sin(px*103.7+pz*217.3);
          const a = i===0 ? .027 : i===nx ? -.027 : .061*t;
          const b = j===0 ? .036 : j===nz ? -.036 : -.048*t;
          return [px+a,bajo+.31+.048*t-.065*(!j||j===nz),pz+b];
        }
        const pie = p => [p[0],bajo,p[2]];
        for (let i=0; i<nx; i++) for (let j=0; j<nz; j++) {
          const semilla = Math.abs(Math.round(x*123)+i*17+j*31+i*j*11);
          const a=punta(i,j), b=punta(i+1,j), u=punta(i,j+1), v=punta(i+1,j+1);
          cuadro(a,u,b,v,tonos[semilla%5]);
          if (!j) cuadro(pie(a),a,pie(b),b,'#405d36');
          if (!i) cuadro(pie(a),pie(u),a,u,'#496838');
          if (j===nz-1) cuadro(pie(u),pie(v),u,v,'#476638');
          if (i===nx-1) cuadro(pie(b),b,pie(v),v,'#587445');
        }
      });
    });
  }
}

export function detallarRecorridoAzc(contexto) {
  const {THREE,world} = contexto;
  const raiz = new THREE.Group();
  raiz.name = 'Detalles_recorrido_exteriores_AZC';
  world.add(raiz);
  raiz.updateWorldMatrix(true,false);
  frenteC(contexto,raiz);
  extremoG(contexto,raiz);
  bancasPlazaRoja(contexto,raiz);
  setosPlazaRoja(contexto,raiz);
  carteleraK(contexto,raiz);
  escalinata(contexto,raiz);
  porticoBiblioteca(contexto,raiz);
  futbol7(contexto,raiz);
  return raiz;
}
