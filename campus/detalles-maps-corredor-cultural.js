import {BASE_ROUTES} from 'route-data';
import {polygonsOverlap, rectanglePolygon, segmentPolygon} from 'site-clearance';

// Paño visible en la ortofoto registrada entre la fachada de D y el estacionamiento.
// La sombra oculta la continuación y la foto a pie no distingue la puerta de D-001.
const llegadaD = [[365,252],[372,252],[380,265],[389,282.6],[353,282.6],[360,267]];
const setosD = [[348,273,354,280],[388,270,400,277]];
// Las islas ya aparecen en sector-acceso-plaza.js. Aquí se detalla su borde junto al andador.
const bordesF = [[512,556,539,558],[572,555,610,557]];

function formas(THREE,group) {
  const cubo = new THREE.BoxGeometry(1,1,1);
  const colores = new Map();
  const material = color => {
    if (!colores.has(color)) colores.set(color,new THREE.MeshStandardMaterial({color,roughness:.88}));
    return colores.get(color);
  };
  function caja(name,color,x,y,z,w,h,d) {
    const mesh = new THREE.Mesh(cubo.clone(),material(color));
    mesh.name = name;
    mesh.position.set(x,y,z);
    mesh.scale.set(w,h,d);
    mesh.receiveShadow = true;
    mesh.castShadow = h>1;
    group.add(mesh);
    return mesh;
  }
  function superficie(name,color,contorno,y) {
    // La planta X/Z se proyecta con normal positiva en Y.
    const cont = contorno.map(p => new THREE.Vector2(p.x,-p.z));
    const mesh = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(cont)),material(color));
    mesh.rotation.x = -Math.PI/2;
    mesh.position.y = y;
    mesh.receiveShadow = true;
    mesh.name = name;
    group.add(mesh);
    return mesh;
  }
  return {caja,superficie,material};
}

function reservaDePasos(net) {
  const nodos = new Map(net.nodos.map(n => [n.id,n]));
  return net.aristas.flatMap(({de,a}) => {
    const n = nodos.get(de), m = nodos.get(a);
    if (!n || !m || n.nivel!==0 || m.nivel!==0 || Math.hypot(n.x-m.x,n.z-m.z)<.001) return [];
    return [segmentPolygon(n,m,3.2)];
  });
}

export function crearDetallesMapsCorredorCultural(THREE,data,net=BASE_ROUTES) {
  const group = new THREE.Group();
  group.name = 'Detalles_Maps_corredor_cultural_D_F';
  group.userData = {approximate:true,visualOnly:true,reservasArbolado:[],
    reference:'Auditoría Maps AZC, zonas 05 a 07, corpus y Esri World Imagery registrada'};
  const {caja,superficie} = formas(THREE,group);
  const s = data.metersPerPixel;
  const punto = ([x,z]) => ({x:(x-895)*s,z:(z-390)*s});
  const rutas = reservaDePasos(net);
  const huella = ([x0,z0,x1,z1]) => rectanglePolygon(punto([(x0+x1)/2,0]).x,
    punto([0,(z0+z1)/2]).z,(x1-x0)*s,(z1-z0)*s);
  function arriates(rects,id) {
    for (const [x0,z0,x1,z1] of rects) {
      for (let x=x0;x<x1;x+=2.8) {
        const fin = Math.min(x+2.8,x1), base = huella([x,z0,fin,z1]);
        if (rutas.some(p => polygonsOverlap(p,base))) continue;
        const centro = punto([(x+fin)/2,(z0+z1)/2]);
        caja('Seto_discontinuo_'+id,'#47613e',centro.x,.545,centro.z,(fin-x)*s,.43,(z1-z0)*s);
      }
    }
  }
  const d = data.buildings.find(b => b.id==='D')?.rects[0];
  if (d && d[1]===283) {
    const llegada = llegadaD.map(punto);
    superficie('Andador_exterior_D_desde_estacionamiento','#b6b1a3',llegada,.337);
    group.userData.reservasArbolado.push(llegada);
    arriates(setosD,'D');
  }
  const f = data.buildings.find(b => b.id==='F')?.rects[0];
  if (f && f[1]===565) {
    // Foto a pie de junio 2023. El pavimento gris está entre la fachada y el
    // borde de los arriates. La ubicación exacta del medallón queda pendiente.
    superficie('Pavimento_gris_PB_F_Plaza_Roja','#a7aaa1',huella([487,559.02,644,565]),.377);
    superficie('Junta_andador_PB_F_Plaza_Roja','#817f76',huella([487,559.05,644,559.21]),.379);
    // El claro gris de la galería se separa del paño terracota por su propio despiece.
    for (let x = 489; x < 644; x += 4.8) {
      superficie('Junta_transversal_del_solado_F','#8b8c82',huella([x,559.22,x+.09,565]),.379);
    }
    arriates(bordesF,'F');
  }
  return group;
}

// Llegada desde C del video de Gabriel (1:13–1:22). El ancho y el número
// de peldaños son aproximados. El descanso termina dentro de D.
export function detallarVestibuloD({THREE,part,w,h,d,box,centro}) {
  const ancho=7.4, fondo=4.65, piso=.362, techo=3.03, cajaEscalera=3.95;
  const x0=centro-ancho/2, x1=centro+ancho/2;
  if (x0<=-w/2+.5 || x1>=w/2-.5 || d<=fondo || h<=cajaEscalera) return null;
  const concreto='#d3d0bd';
  // La cara opuesta y las dos alas conservan la huella. El hueco alto
  // detrás del dintel deja altura libre al llegar al descanso.
  box(part,'Cuerpo de concreto',0,h/2,-fondo/2,w,h,d-fondo,concreto);
  for (const [a,b] of [[-w/2,x0],[x1,w/2]]) {
    box(part,'D_lateral_del_vestibulo',(a+b)/2,h/2,(d-fondo)/2,b-a,h,fondo,concreto);
  }
  const g=new THREE.Group();
  g.name='D_vestibulo_hacia_C';
  g.userData={approximate:true,reference:'Video de la senda C–D, 1:13–1:22'};
  g.position.set(centro,0,d/2);
  part.add(g);
  const gris='#abaea9', rojo='#ae302f', oscuro='#303938';
  box(g,'D_cuerpo_sobre_escalera',0,(cajaEscalera+h)/2,-fondo/2,ancho,h-cajaEscalera,fondo,concreto);
  box(g,'D_losa_de_acceso',0,techo+.135,-.38,ancho,.27,1.30,gris);
  box(g,'D_muro_sobre_acceso',0,(techo+.27+cajaEscalera)/2,-.515,ancho,cajaEscalera-techo-.27,1.03,concreto);
  box(g,'D_piso_del_vestibulo',0,piso/2,-fondo/2,ancho,piso,fondo,'#b9b2a4');
  box(g,'D_fondo_del_descanso',0,(piso+cajaEscalera)/2,-fondo+.035,ancho,cajaEscalera-piso,.07,'#747874');

  const eje=-1.24, n=8, huella=.31, alzada=.156, inicio=-.86, fin=inicio-n*huella;
  for (let i=0;i<n;i++) {
    const alto=(i+1)*alzada, frente=inicio-i*huella;
    box(g,'D_escalon',eje,piso+alto/2,frente-huella/2,2.28,alto,huella,'#8c8981');
    box(g,'D_canto_del_peldano',eje,piso+alto-.019,frente+.008,2.29,.038,.028,'#dddbcf');
  }
  box(g,'D_descanso',eje,piso+n*alzada/2,(fin-fondo)/2,2.28,n*alzada,fondo+fin,gris);
  for (const x of [eje-1.05,eje+1.05]) {
    for (const i of [0,3,7]) {
      box(g,'D_apoyo_del_pasamanos',x,piso+(i+1)*alzada+.45,inicio-(i+.5)*huella,.05,.9,.05,oscuro);
    }
    const pasamanos=box(g,'D_pasamanos',x,piso+.9+(n+1)*alzada/2,(inicio+fin)/2,
      .065,.065,n*Math.hypot(huella,alzada),oscuro);
    pasamanos.rotation.x=Math.atan2(alzada,huella);
  }

  // Muro al lado derecho de la escalera con dos batientes y zócalo de tabique.
  const puerta=1.88, frente=-1.15;
  box(g,'D_muro_del_vano',puerta,(piso+cajaEscalera)/2,frente-.11,3.64,cajaEscalera-piso,.22,'#c7bfae');
  for (const lado of [-1,1]) {
    const x=puerta+lado*.465;
    box(g,'D_batiente_rojo',x,piso+1.11,frente+.038,.92,2.22,.076,rojo);
    box(g,'D_vidrio_del_batiente',x,piso+1.54,frente+.081,.70,1.05,.018,'#364546');
    box(g,'D_tirador',puerta+lado*.108,piso+1.01,frente+.113,.032,.36,.068,'#d0c7ad');
    box(g,'D_jamba_roja',puerta+lado*.978,piso+1.16,frente+.065,.096,2.32,.13,'#872324');
    for (let fila=0;fila<7;fila++) {
      const largo=.794;
      const juntas=fila%2?[0,.20,.60,largo]:[0,.40,largo];
      for (let j=1;j<juntas.length;j++) {
        const a=juntas[j-1], b=juntas[j];
        box(g,'D_tabique_del_zocalo',puerta+lado*(1.026+(a+b)/2),piso+.057+fila*.114,
          frente+.022,b-a-.009,.105,.044,(fila+j)%3?'#9e543e':'#aa6147');
      }
    }
  }
  box(g,'D_marco_rojo',puerta,piso+2.27,frente+.065,1.86,.10,.13,'#872324');
  return {x0,x1};
}

// Vanos existentes de E. Luz, instalaciones y plafón quedan al interior del
// corredor abierto; el friso cae desde arriba y deja visible el vano.
export function detallarGaleriaCulturalE({part,w,d,box,data}) {
  const ancho = Math.min(2.8,d*.32);
  const centro = (d-ancho)/2;
  const frente = d/2;
  const piso = data.storeyHeight;
  for (let nivel=0;nivel<3;nivel++) {
    const techo = (nivel+1)*piso-.31;
    box(part,'Plafon_claro_galeria_E_'+nivel,0,techo,centro,w,.09,ancho,'#e3dfd3');
    box(part,'Trabe_corrida_galeria_E_'+nivel,0,techo-.12,frente-.13,w,.36,.25,'#aaa99f');
    if (nivel>0) {
      box(part,'Coronacion_antepecho_E_'+nivel,0,nivel*piso+.925,frente-.13,w,.052,.226,'#b4b6ac');
    }
    for (let x=-w/2+2.8;x<w/2-1.8;x+=4.4) {
      box(part,'Lampara_transversal_galeria_E_'+nivel,x,techo-.077,centro,.092,.055,1.41,'#fbf5de');
    }
    if (nivel===2) {
      for (const despl of [.19,.32]) {
        box(part,'Instalacion_alta_galeria_E',0,techo-.16,frente-ancho+despl,w-.32,.09,.074,'#908477');
      }
    }
  }
}

export function crearInteriorIncalli(THREE) {
  const group = new THREE.Group();
  group.name = 'Interior_esquematico_Auditorio_Incalli';
  group.userData = {approximate:true,visualOnly:true,reference:'Fotos de Incalli, galería Maps de agosto de 2024'};
  const {caja,material} = formas(THREE,group);
  const oscuro = '#302c2d', madera = '#875743', plantilla = new THREE.Object3D();
  const filas = 8, asientos = 14;
  function butacas(name,color,w,h,d,y,z) {
    const malla = new THREE.InstancedMesh(new THREE.BoxGeometry(w,h,d),material(color),filas*asientos);
    let i=0;
    for (let fila=0;fila<filas;fila++) for (let n=0;n<asientos;n++) {
      plantilla.position.set(-5.84+n*.90,y+fila*.22,z+fila*1.17);
      plantilla.updateMatrix();
      malla.setMatrixAt(i++,plantilla.matrix);
    }
    malla.name = name;
    malla.castShadow = true;
    malla.receiveShadow = true;
    group.add(malla);
  }
  caja('Corte_piso_auditorio','#726156',0,-.12,0,15.8,.25,17.8);
  caja('Tablado_escenario',oscuro,0,.38,-6.42,14.85,.76,4.88);
  caja('Frente_tablado','#52413a',0,.31,-3.956,14.8,.57,.11);
  caja('Fondo_escenario','#282729',0,2.67,-8.78,14.9,5.34,.18);
  caja('Marco_pantalla',oscuro,0,3.06,-8.66,8.6,4.1,.15);
  caja('Pantalla_de_proyeccion','#e8e5dd',0,3.06,-8.57,8.25,3.75,.031);
  for (let fila=0;fila<filas;fila++) {
    const y = .22+fila*.22, z = -2.79+fila*1.17;
    caja('Terraza_fila','#57504a',0,y/2,z,15.2,y,1.17);
    for (const lado of [-1,1]) {
      const x = lado*6.98;
      caja('Zanco_escalonado_lateral','#666461',x,y-.105,z-.38,1.3,.21,.404);
      caja('Luz_embutida_escalon','#ddcaa1',x,y-.04,z-.552,.22,.05,.03);
    }
  }
  butacas('Asientos_oscuro','#3e3a3d',.66,.12,.58,.68,-2.86);
  butacas('Respaldos_oscuro','#464247',.69,.57,.13,.83,-2.55);
  butacas('Soporte_butacas','#28282a',.083,.44,.50,.45,-2.86);
  for (const lado of [-1,1]) {
    const x = lado*7.65;
    // Se corta el muro de observación y se conserva el lateral opuesto.
    const alto = lado<0?5.1:1.08;
    caja('Muro_lateral_de_corte','#d0c6b9',x,alto/2,-.8,.20,alto,15.9);
    if (lado<0) {
      for (let i=0;i<8;i++) {
        const z = -7.82+i*1.9;
        caja('Panel_vertical_acustico',madera,x+.133,2.81,z,.10,3.64,1.64);
      }
      for (const z of [-6.0,-3.15,-.3,2.55]) {
        caja('Fragmento_plafon_acustico','#e3e0d7',-5.58,4.82,z,4.02,.18,2.14);
        caja('Empotrado_plafon','#bbb4a7',-5.6,4.70,z,1.41,.09,.96);
      }
    }
  }
  caja('Muro_posterior_bajo','#b0a39a',0,1.13,6.61,15.34,2.26,.16);
  // El umbral se incorpora después de crear el corte. Para la visita se
  // orienta su cara acabada hacia la sala y se nivela la circulación
  // posterior con la última fila. El encaje es ilustrativo.
  function prepararRecorrido() {
    group.getObjectByName('Muro_posterior_bajo').visible = false;
    const umbral = group.getObjectByName('Umbral_rojo_Auditorio_Incalli');
    if (umbral) {
      umbral.rotation.y = Math.PI;
      umbral.position.set(0,1.76,14.40);
      umbral.children.filter(p => /^(Piso_|Junta_)/.test(p.name)).forEach(p => p.visible = false);
    }
    caja('Descanso_superior_Incalli','#57504a',0,.88,6.87,15.2,1.76,1.77);
    caja('Muro_superior_Incalli','#bbb1a3',0,3.50,7.80,15.3,3.48,.18);
    caja('Muro_derecho_Incalli','#d0c6b9',7.65,3.10,-.8,.20,4.04,15.9);
    caja('Plafon_completo_Incalli','#cac3b5',0,5.14,-.51,15.36,.16,16.85);
    for (const lado of [-1,1]) {
      caja('Retorno_de_muro_Incalli','#d0c6b9',lado*7.65,2.55,7.49,.20,5.1,.68);
      caja('Jamba_de_escenario_Incalli',oscuro,lado*7.47,2.55,-8.76,.25,5.1,.19);
      for (const x of [3.43,5.52]) {
        caja('Panel_trasero_Incalli',madera,lado*x,3.39,7.67,1.82,2.86,.11);
      }
    }
    for (let i=0;i<8;i++) {
      caja('Panel_derecho_Incalli',madera,7.517,2.81,-7.82+i*1.9,.10,3.64,1.64);
    }
    for (const x of [-5.58,-1.86,1.86,5.58]) {
      for (const z of [-6,-3.15,-.30,2.55,5.4]) {
        if (x < -5 && z < 5) continue;
        caja('Nube_acustica_Incalli','#e3e0d7',x,4.82,z,3.37,.18,2.14);
        caja('Luminaria_de_plafon_Incalli','#fff2d3',x,4.70,z,1.41,.09,.96);
      }
    }
  }
  return {group,prepararRecorrido,target:[0,1.6,-1.15],camera:[20,15.3,21],
    etiquetas:[
      {texto:'Auditorio Incalli Ixcahuicopa',posicion:[0,5.25,-8.78]},
      {texto:'Escalones laterales',posicion:[6.82,.77,.3]},
    ]};
}

export function crearVistaLibreria(THREE, {recorrido = false} = {}) {
  const group = new THREE.Group();
  group.name = 'Vista_esquematica_cancel_Libreria_C';
  group.userData = {approximate:true,visualOnly:true,reference:'Librería UAM-A y Aleph núm. 146, p. 4; disposición de mobiliario esquemática'};
  const {caja} = formas(THREE,group);
  const vidrio = new THREE.MeshStandardMaterial({color:'#bad2d0',transparent:true,opacity:.27,roughness:.22});
  const zCancel = .04, gris = '#8d9b99';
  caja('Corredor_terracota_Libreria','#a2604d',0,-.11,2.1,9.8,.22,4.2);
  caja('Piso_madera_Libreria','#946744',0,-.105,-2.8,9.6,.21,5.6);
  caja('Muro_posterior_de_corte','#d5c9b4',0,1.45,-5.60,9.6,2.9,.16);
  caja('Panel_lateral_Libreria','#5a5952',4.76,1.48,-2.8,.15,2.97,5.6);
  // Para caminar, retirar la primera isla del umbral y estrechar
  // las restantes dejando libres los pasos frente a cajas y gavetas.
  const escala = recorrido ? .795 : 1;
  for (let z=-4.8;z<(recorrido ? -2 : -.7);z+=1.23) {
    caja('Isla_de_madera_Libreria','#8f6849',0,.87,z,4.86*escala,1.72,recorrido ? .13 : .52);
    if (recorrido) {
      caja('Base_de_la_isla','#78553b',0,.2,z,4.88*escala,.40,.55);
      for (const lado of [-1,1]) {
        caja('Costado_de_la_isla','#986c47',lado*2.485*escala,.87,z,.055,1.74,.64);
      }
    }
    for (const y of [.43,.94,1.44]) {
      caja('Canto_estante_Libreria','#bc9369',0,y,z,5.03*escala,.087,.65);
      for (let i=0;i<14;i++) {
        const color = ['#896045','#815453','#a39162','#526a67'][Math.floor(i/2)%4];
        caja('Libros_en_exhibicion',color,(-2.27+i*.343)*escala,y+.139,z+.17,.27*escala,.19,.14);
        if (recorrido) {
          // Portadas de color y fajas sin títulos, visibles desde ambos lados.
          const x=(-2.27+i*.343)*escala;
          caja('Portadas_del_reverso',color,x,y+.139,z-.17,.27*escala,.19,.14);
          caja('Faja_clara_de_portada','#e2d2b0',x,y+.166,z+.241,.16*escala,.02,.004);
        }
      }
    }
  }
  for (const x of [-3.56,-2.17,-.75,.75,2.17,3.56]) {
    const pano = new THREE.Mesh(new THREE.BoxGeometry(1.365,2.72,.045),vidrio);
    pano.name = Math.abs(x)<1?'Hoja_acristalada_Libreria':'Fijo_acristalado_Libreria';
    const abierta = recorrido && Math.abs(x)<1;
    const centro = x+(abierta ? Math.sign(x)*1.45 : 0);
    const z = zCancel+(abierta ? .099 : 0);
    pano.position.set(centro,1.4,z);
    group.add(pano);
    caja('Franja_esmerilada_Libreria','#b6c5bd',centro,1.22,z+.026,1.358,.31,.011);
  }
  for (const x of [-4.23,-2.87,-1.46,1.46,2.87,4.23]) {
    caja('Perfil_metalico_Libreria',gris,x,1.4,zCancel,.049,2.79,.08);
  }
  for (const x of recorrido ? [-1.67,1.67] : [-.22,.22]) {
    const dz = recorrido ? .099 : 0;
    caja('Tirador_Libreria','#c5cfcd',x,1.08,.108+dz,.064,.47,.073);
    for (const dy of [-.22,.22]) caja('Soporte_tirador_Libreria','#bfcac7',x,1.08+dy,.07+dz,.047,.044,.10);
  }
  for (const x of [-1.26,0,1.26]) {
    caja('Base_pedestal_control_Libreria','#777d79',x,.051,-.52,.19,.10,.41);
    caja('Pedestal_control_Libreria','#9ba5a0',x,.68,-.53,.095,1.33,.32);
  }
  // Aleph documenta tres cajas y un área de lockers. El corte conserva abierto el acceso central.
  for (const z of [-4.55,-3.35,-2.15]) {
    caja('Mostrador_caja_Libreria','#956c50',3.53,.51,z,.74,1.02,1.14);
    caja('Cubierta_mostrador_Libreria','#c19b74',3.51,1.035,z,.82,.11,1.20);
    caja('Terminal_caja_Libreria','#565b59',3.55,1.23,z,.12,.28,.30);
  }
  for (const z of [-1.38,-.94,-.50]) {
    for (let nivel=0;nivel<4;nivel++) {
      const y = .26 + nivel*.38;
      caja('Puerta_locker_Libreria','#a1a8a4',4.27,y,z,.38,.36,.416);
      caja('Cerradura_locker_Libreria','#5c6461',4.071,y,z-.116,.027,.085,.028);
    }
  }
  caja('Dintel_Libreria','#a8a398',0,2.99,.01,9.66,.42,.23);
  caja('Friso_rojo_Libreria','#8e3833',0,3.015,.149,6.0,.31,.07);
  if (recorrido) {
    caja('Plafon_Libreria','#e4dfd5',0,2.97,-2.80,9.72,.15,5.65);
    caja('Paño_izquierdo_Libreria','#dbd5c8',-4.77,1.46,-2.8,.13,2.92,5.65);
    for (const lado of [-1,1]) {
      caja('Jamba_Libreria','#c9c3b7',lado*4.53,1.42,.02,.58,2.84,.15);
      for (const z of [-4.38,-2.36,-.95,2.06]) {
        caja('Lampara_Libreria','#fff0cd',lado*2.64,z>0 ? 3.13 : 2.87,z,1.16,.056,.26);
      }
    }
    caja('Plafon_del_corredor_Libreria','#ded9cc',0,3.22,2.1,9.84,.14,4.30);
    caja('Fondo_del_corredor_Libreria','#cecabd',0,1.62,4.20,9.86,3.24,.16);
    caja('Zocalo_del_corredor_Libreria','#938678',0,.12,4.10,9.68,.24,.07);
    for (const lado of [-1,1]) {
      caja('Perspectiva_lateral_Libreria','#b2b5aa',lado*4.91,1.62,2.14,.12,3.24,4.28);
      for (let i=0;i<5;i++) caja('Junta_terracota_Libreria','#89513c',lado*(i+.5)*.95,.002,2.1,.01,.005,4.2);
    }
    for (let i=1;i<5;i++) caja('Junta_transversal_Libreria','#89513c',0,.002,i*.84,9.76,.005,.01);
    for (let i=1;i<16;i++) caja('Duela_Libreria','#7a5037',0,.002,-i*.35,9.48,.004,.009);
  }
  return {group,target:[0,1.25,-.48],camera:[8.4,5.2,11.4],
    etiquetas:[{texto:'Librería UAM Azcapotzalco',posicion:[0,3.29,.16]}]};
}

export function crearVistaGaleriaDelTiempo(THREE, {recorrido = false} = {}) {
  const group = new THREE.Group();
  group.name = 'Corte_esquematico_Galeria_del_Tiempo_C';
  group.userData = {
    approximate: true,
    visualOnly: true,
    reference: 'Aleph 259 p. 12 y Aleph 368 p. 18. Sala C PB, Guía Universitaria núm. 183.'
  };
  const {caja} = formas(THREE,group);
  const muro = '#ece9e1';
  const marco = '#474440';
  caja('Piso_corte_Galeria','#aaa192',0,-.12,0,12.8,.24,9.4);
  caja('Muro_fondo_Galeria',muro,0,1.78,-4.6,12.8,3.56,.20);
  caja('Muro_lateral_Galeria',muro,-6.3,1.78,-.76,.20,3.56,7.48);
  caja('Seccion_muro_lateral_Galeria',muro,6.3,.38,-.76,.20,.76,7.48);
  caja('Rodapie_fondo_Galeria','#d3cbc0',0,.08,-4.479,12.36,.16,.045);
  caja('Rodapie_lateral_Galeria','#d3cbc0',-6.179,.08,-.76,.045,.16,7.24);
  for (let z=-3.9;z<4.5;z+=.78) {
    caja('Junta_piso_Galeria','#918a80',0,.001,z,12.4,.004,.013);
  }
  for (let x=-5.96;x<6.1;x+=.78) {
    caja('Junta_piso_Galeria','#918a80',x,.001,0,.013,.004,8.92);
  }

  // Los marcos representan el montaje sin reproducir las piezas expuestas.
  for (const [x,ancho,alto] of [[-4.69,1.10,1.00],[-2.87,1.14,1.14],[-.83,1.50,1.02],[1.45,1.42,1.06],[3.75,1.59,1.14]]) {
    caja('Marco_exposicion_Galeria',marco,x,1.69,-4.46,ancho,alto,.07);
    caja('Paspartu_neutro_Galeria','#f7f2e3',x,1.69,-4.418,ancho-.09,alto-.09,.027);
    caja('Plano_expositivo_neutro','#b6aea0',x,1.69,-4.40,ancho*.68,alto*.67,.009);
  }
  for (const [z,ancho] of [[-3.21,1.16],[-1.43,1.22],[.39,1.04]]) {
    caja('Marco_lateral_Galeria',marco,-6.17,1.71,z,.07,1.12,ancho);
    caja('Paspartu_lateral_Galeria','#f7f2e3',-6.129,1.71,z,.027,1.025,ancho-.09);
    caja('Plano_expositivo_lateral_neutro','#c5b7a4',-6.109,1.71,z,.009,.68,ancho*.67);
  }
  if (recorrido) {
    caja('Plafon_Galeria','#ebe7df',0,3.61,0,12.8,.14,9.4);
    caja('Muro_de_cierre_Galeria',muro,0,1.78,4.6,12.8,3.56,.20);
    caja('Rodapie_de_cierre_Galeria','#d3cbc0',0,.08,4.479,12.36,.16,.045);
    caja('Lateral_alto_Galeria',muro,6.3,2.16,-.76,.2,2.8,7.48);
    for (const lado of [-1,1]) {
      caja('Retorno_Galeria',muro,lado*6.3,1.78,3.74,.2,3.56,1.52);
      caja('Rodapie_retorno_Galeria','#d3cbc0',lado*6.179,.08,3.74,.045,.16,1.52);
    }
    caja('Rodapie_derecho_Galeria','#d3cbc0',6.179,.08,-.76,.045,.16,7.48);
    // Composición ilustrativa. Ningún plano representa una obra identificada.
    const paleta=['#687b79','#af6d50','#81939b','#cfac65','#85806b'];
    const disco=new THREE.CircleGeometry(1,24);
    for (const [i,x] of [-4.69,-2.87,-.83,1.45,3.75].entries()) {
      const mancha=new THREE.Mesh(disco,new THREE.MeshStandardMaterial({color:paleta[i]}));
      mancha.name='Forma_abstracta_del_montaje';
      mancha.position.set(x+(i%2 ? .11 : -.09),1.70,-4.388);
      mancha.scale.set(.18+i*.018,.24,1);
      group.add(mancha);
      caja('Forma_rectangular_del_montaje',paleta[(i+2)%5],x+(i%2 ? -.09 : .13),1.62,-4.38,
        .17,.43,.007).rotation.z=(i-2)*.23;
      caja('Cartela_de_sala','#e7e1d1',x-.27,.96,-4.47,.19,.09,.065);
    }
    for (const [i,z] of [-3.21,-1.43,.39].entries()) {
      for (let j=0;j<3;j++) caja('Composicion_lateral',paleta[(i+j)%5],-6.10,
        1.71+.075*(1-j),z-.175+j*.175,.009,.42-j*.06,.128);
    }
    for (const [i,x] of [-4.55,-1.82,1.29,4.18].entries()) {
      const ancho=i%2 ? 1.24 : 1.74;
      caja('Montaje_en_el_regreso',marco,x,1.68,4.44,ancho,1.23,.09);
      caja('Paspartu_del_regreso','#fffae8',x,1.68,4.39,ancho-.08,1.15,.02);
      caja('Plano_neutro_del_regreso',i%2 ? '#b5bcb8' : '#bfaa91',x,1.68,4.37,ancho-.36,.82,.02);
    }
  }
  for (const z of recorrido ? [-3.33,-.30,3.33] : [-3.33,-.30]) {
    caja('Riel_de_iluminacion_Galeria','#74716b',0,3.45,z,11.65,.09,.065);
    for (const x of [-4.7,-2.35,0,2.35,4.7]) {
      caja('Soporte_luminaria_Galeria','#77746d',x,3.30,z,.055,.24,.055);
      caja('Luminaria_dirigida_Galeria','#dedbd3',x,3.13,z-.055,.15,.16,.17);
    }
  }
  return {group,target:[0,1.11,-.4],camera:[11.9,9.0,13.7],etiquetas:[
    {texto:'Galería del Tiempo',posicion:[0,3.71,-4.45]}
  ]};
}
