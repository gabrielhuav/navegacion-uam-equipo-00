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
  for (const px of [583,593]) for (const pz of [485.1,501.5]) {
    const x = X(px), z = Z(pz), ancho = 3.18, fondo = .54;
    const planta = rectanglePolygon(x,z,ancho+.10,fondo+.10);
    if (reservas.some(r=>polygonsOverlap(r,planta))) continue;
    const volumen = new THREE.Box3().setFromCenterAndSize(
      new THREE.Vector3(x,base+.25,z),new THREE.Vector3(ancho+.10,.50,fondo+.10));
    if (obstaculos.some(b=>volumen.intersectsBox(b))) continue;
    if (!planta.every(p => {
      sonda.ray.origin.set(p.x,1,p.z);
      return sonda.intersectObject(piso,false).length > 0;
    })) continue;
    for (const lado of [-1,1]) {
      box(grupo,'Apoyo_banca_Plaza_Roja',x+lado*1.34,base+.177,z,.30,.354,.48,'#8d8b83');
    }
    box(grupo,'Canto_inferior_banca_Plaza_Roja',x,base+.366,z,ancho-.06,.024,fondo-.05,'#76756f');
    box(grupo,'Asiento_banca_Plaza_Roja',x,base+.433,z,ancho,.11,fondo,'#ada59a');
  }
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
  bancasPlazaRoja(contexto,raiz);
  setosPlazaRoja(contexto,raiz);
  escalinata(contexto,raiz);
  porticoBiblioteca(contexto,raiz);
  futbol7(contexto,raiz);
  return raiz;
}
