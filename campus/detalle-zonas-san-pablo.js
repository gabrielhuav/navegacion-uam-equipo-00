// La geometría nueva se acopla a los volúmenes actuales. Los cortes son visuales.
function grupoDeDetalle(THREE, padre, nombre, fuente) {
  const grupo = new THREE.Group();
  grupo.name = nombre;
  grupo.userData = {approximate: true, visualOnly: true, reference: fuente};
  padre.add(grupo);
  return grupo;
}

function detallarCaseta({THREE, world, box}) {
  const puerta = world.getObjectByName('Detalles_Puerta_2');
  const vidrio = puerta?.getObjectByName('Vidrio_caseta_Puerta_2');
  const base = puerta?.getObjectByName('Base_caseta_Puerta_2');
  const alero = puerta?.getObjectByName('Alero_caseta_Puerta_2');
  if (!vidrio || !base || !alero) return;

  const grupo = grupoDeDetalle(THREE, puerta, 'Alfeizar_y_vierteaguas_caseta_Puerta_2',
    'Foto oblicua de la Puerta 2 en Maps, diciembre de 2023. Perfil perimetral de la cabina acristalada.');
  const {x, y, z} = base.position;
  const {x: ancho, y: alto, z: fondo} = base.scale;
  box(grupo, 'Alfeizar_continuo_caseta', x, y+alto/2+.009, z,
    ancho+.14, .055, fondo+.14, '#aeb0a5');
  box(grupo, 'Marco_sombra_bajo_alero_caseta', x, alero.position.y-alero.scale.y/2-.021, z,
    ancho+.13, .042, fondo+.13, '#565d58');
}

function detallarLuminariaPuerta2({THREE, world, box, material}) {
  const puerta = world.getObjectByName('Detalles_Puerta_2');
  if (!puerta) return;
  const grupo = grupoDeDetalle(THREE, puerta, 'Luminaria_solar_junto_a_Puerta_2',
    'Street View, enero de 2025, rumbo 279. Poste visible hacia el norte del acceso; posición aproximada.');
  // El poste queda al interior del perímetro y a un costado de la entrada.
  grupo.position.set(-1.9, .12, -11.3);
  const metal = '#babcba';
  const poste = new THREE.Mesh(new THREE.CylinderGeometry(.052, .078, 6.05, 9), material(metal));
  poste.name = 'Poste_galvanizado_luminaria_solar';
  poste.position.y = 3.025;
  poste.castShadow = true;
  grupo.add(poste);
  box(grupo, 'Cruceta_luminaria_solar', 0, 5.58, 0, .089, .073, 1.03, metal);
  for (const z of [-.47, .47]) {
    box(grupo, 'Cabezal_luminaria_solar', -.10, 5.525, z, .31, .083, .27, '#525c5b');
    box(grupo, 'Difusor_luminaria_solar', -.146, 5.481, z, .187, .017, .18, '#e3e1d3');
  }
  const panel = new THREE.Group();
  panel.position.set(-.14, 6.09, -.17);
  panel.rotation.x = .25;
  grupo.add(panel);
  box(panel, 'Marco_panel_fotovoltaico', 0, 0, 0, .83, .05, 1.28, '#9fa6a2');
  box(panel, 'Cara_panel_fotovoltaico', 0, .032, 0, .77, .015, 1.22, '#35484a');
}

function detallarPlantaBajaCICTE({THREE, buildingGroups, box}) {
  const edificio = buildingGroups.get('A');
  const fachada = edificio?.getObjectByName('CICTE_marcos_de_azotea_y_celosia');
  if (!fachada) return;
  const paños = fachada.children.filter(malla => malla.name==='Pano_bajo_acristalado_CICTE');
  const losa = edificio.getObjectByName('Losa_nivel_1_A');
  if (!losa || !paños.length) return;

  const grupo = grupoDeDetalle(THREE, edificio, 'Entrepano_de_obra_PB_CICTE',
    'Corpus propio, imagen_0050 e imagen_0051. Montantes de concreto claro y soportes rojizos durante la obra.');
  for (const paño of paños) {
    const {x, y, z} = paño.position;
    const {x: ancho, y: alto} = paño.scale;
    box(grupo, 'Zocalo_de_concreto_del_ventanal_CICTE', x, y-alto/2+.105, z-.065,
      ancho-.015, .21, .063, '#b6b7ac');
    box(grupo, 'Travesano_de_ventanal_PB_CICTE', x, y+.03, z-.062,
      ancho-.035, .064, .052, '#b8bbb2');
    for (const signo of [-1, 1]) {
      box(grupo, 'Montante_secundario_PB_CICTE', x+signo*ancho*.225, y, z-.061,
        .055, alto, .049, '#b5b9b0');
    }
  }
  const frente = paños[0].position.z;
  const techo = losa.position.y-losa.scale.y/2;
  const claro = techo-1.98;
  for (const t of [-.31, -.045]) {
    const x = losa.position.x+t*losa.scale.x;
    box(grupo, 'Perfil_rojizo_visto_detras_del_tapial_CICTE', x, 1.98+claro/2, frente+.33,
      .095, claro, .09, '#9d503d');
    box(grupo, 'Perfil_rojizo_visto_detras_del_tapial_CICTE', x+.24, 1.98+claro/2, frente+.33,
      .069, claro, .075, '#8b4636');
  }
}

// Las dos fotos miran de C a Puerta 4 (−X). La pared queda hacia +Z.
// El letrero, las vitrinas y el seto se leen desde la planta baja. La
// repetición en los tramos lejanos es ilustrativa, sin números de aulas.
export function detallarPasilloB({THREE,box,material,galeria:g,suelo,ancho,frente,centro,fondoPaso,
  rasante,dintel,vestibulo,entrada,semivano,cruceA}) {
  const fin=ancho/2, inicio=-fin+vestibulo, pared=fondoPaso-.018;
  const alto=dintel-rasante;
  const caja=(nombre,...args)=>box(g,'B_'+nombre,...args);
  function lienzo(w,h,dibujar) {
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    dibujar(canvas.getContext('2d'),w,h);
    const mapa=new THREE.CanvasTexture(canvas);
    mapa.colorSpace=THREE.SRGBColorSpace;
    mapa.anisotropy=4;
    return mapa;
  }
  function mosaico(columnas,filas,fondo,tono,junta) {
    const mapa=lienzo(256,256,(p,w,h)=>{
      p.fillStyle=junta;p.fillRect(0,0,w,h);
      for(let i=0;i<4;i++)for(let j=0;j<4;j++){
        p.fillStyle=(i+j*3)%7?fondo:tono;
        p.fillRect(i*64+.8,j*64+.8,62.4,62.4);
      }
    });
    mapa.wrapS=mapa.wrapT=THREE.RepeatWrapping;
    mapa.repeat.set(columnas/4,filas/4);
    return new THREE.MeshStandardMaterial({map:mapa,roughness:.52});
  }
  suelo.material=mosaico(Math.round(ancho/.48),8,'#dbd9d1','#d7d4cc','#b4b1a7');
  suelo.userData.disposeMaterial=true;
  caja('borde_terrazo_PB',0,rasante+.003,frente+.095,ancho,.006,.19,'#a4a39c');
  caja('trabe_jardin_PB',0,dintel-.185,frente+.11,ancho,.37,.26,'#9c9a90');
  caja('trabe_salida_PB',inicio,dintel-.16,centro,.34,.32,fondoPaso-frente,'#9b978e');
  for(let k=0;k<3;k++)caja('canalizacion_PB',(fin+inicio)/2,dintel-.052,pared-.10-k*.075,
    fin-inicio,.052,.048,'#6d7371');
  // Los paneles van bajo la losa. Usar focos de calle aquí iluminaría
  // la azotea y quemaría el piso al sumar los haces de luz contiguos.
  const panel=new THREE.MeshStandardMaterial({color:'#fbfffc',emissive:'#ecf6ff',emissiveIntensity:.65});
  const n=Math.round(ancho/3.15);
  for(let i=0;i<n;i++){
    const x=fin-(i+.5)*ancho/n;
    caja('marco_plafon_PB',x,dintel-.015,centro,.425,.03,1.32,'#b7bab8');
    const luz=caja('luz_galeria_PB',x,dintel-.038,centro,.368,.019,1.24,'#fbfffc');
    luz.material=panel;
    if(i===0)luz.userData.disposeMaterial=true;
    if(i%2===0&&x>inicio)caja('abrazadera_PB',x,dintel-.086,pared-.176,.055,.024,.36,'#606562');
  }
  // La cabeza de concreto que se ve junto a C lleva la vitrina de tres carteles.
  const esquina=fin-5.05;
  caja('muro_vitrina_C',fin-2.525,rasante+alto/2,pared-.07,5.05,alto,.18,'#b2ada3');
  const cartelera=lienzo(512,288,(p,w,h)=>{
    p.fillStyle='#783644';p.fillRect(0,0,w,h);
    for(let i=0;i<3;i++){
      const x=12+i*167;
      p.fillStyle='#f6f3e9';p.fillRect(x,12,152,264);
      p.fillStyle=['#bbb950','#39568a','#28736b'][i];p.fillRect(x+9,27,134,172);
      p.fillStyle='#ffffffbb';
      p.beginPath();p.arc(x+74,111,43,0,Math.PI*2);p.fill();
      p.fillStyle='#564942';
      for(let j=0;j<4;j++)p.fillRect(x+12,213+j*12,j===3?79:125,5);
      p.fillStyle='#e1ded7';p.fillRect(x-6,0,3,h);
    }
  });
  const afiches=new THREE.MeshStandardMaterial({map:cartelera,roughness:.37});
  function vitrina(x,z) {
    caja('marco_vitrina_PB',x,1.86,z,1.65,.98,.075,'#d7d8d5');
    const avisos=new THREE.Mesh(new THREE.PlaneGeometry(1.55,.88),afiches);
    avisos.name='B_carteles_vitrina_PB';
    avisos.rotation.y=Math.PI;avisos.position.set(x,1.86,z-.039);
    g.add(avisos);
    return avisos;
  }
  vitrina(fin-3.58,pared-.194).userData.disposeMaterial=true;
  const azulejo=mosaico(36,13,'#e2e0da','#dbdbd5','#a8aaa5');
  let primera=true;
  for(const [a,b] of [[inicio,entrada-semivano],[entrada+semivano,esquina]]){
    const tramos=Math.max(1,Math.round((b-a)/6.45)), largo=(b-a)/tramos;
    for(let j=0;j<tramos;j++){
      const x=b-(j+.5)*largo;
      const paño=caja('azulejo_blanco_PB',x,rasante+1.105,pared,largo,2.21,.04,'#e2e0da');
      paño.material=azulejo;
      if(primera){paño.userData.disposeMaterial=true;primera=false;}
      caja('ventana_alta_PB',x,rasante+2.39,pared-.017,largo-.11,.35,.045,'#283637');
      caja('junta_entre_panos_PB',x+largo/2-.06,rasante+alto/2,pared-.026,.115,alto,.095,'#aea99b');
      if(largo<5)continue;
      const puerta=x+.53;
      caja('marco_puerta_PB',puerta,rasante+1.106,pared-.045,1.055,2.212,.076,'#99958d');
      caja('puerta_roja_PB',puerta,rasante+1.073,pared-.09,.94,2.146,.038,'#993737');
      caja('manija_PB',puerta+.34,rasante+.99,pared-.135,.17,.04,.07,'#dedcd2');
      caja('marco_ventanilla_PB',x+1.99,rasante+1.367,pared-.049,1.53,1.51,.082,'#bdbcb5');
      caja('ventanilla_PB',x+1.99,rasante+1.367,pared-.096,1.34,1.31,.035,'#405153');
      if(j%3===0)vitrina(x-1.41,pared-.076);
      else for(let i=0;i<4;i++){
        const u=x-.53-.47*i,y=1.85+.12*Math.sin(i*4+j);
        caja('aviso_PB',u,y,pared-.029,.345,.5,.012,i===2?'#eee1ce':'#faf8ee');
        caja('cabecera_aviso_PB',u,y+.18,pared-.037,.24,.038,.006,'#845b54');
      }
    }
  }
  const rotulo=lienzo(1024,192,(p,w,h)=>{
    p.fillStyle='#69132b';p.beginPath();p.moveTo(0,0);p.lineTo(w,0);
    p.quadraticCurveTo(w,h,w-h*.84,h);p.lineTo(0,h);p.fill();
    p.fillStyle='#fffaf0';p.font='bold 159px Arial';p.fillText('B',48,154);
    p.font='bold 127px Arial';p.fillText('Edificio B',366,149,555);
    p.save();p.translate(34,156);p.rotate(-Math.PI/2);p.font='bold 26px Arial';p.fillText('Edificio',0,0);p.restore();
  });
  const placa=new THREE.Mesh(new THREE.PlaneGeometry(1.94,.364),
    new THREE.MeshBasicMaterial({map:rotulo,alphaTest:.49}));
  placa.name='B_rotulo_desde_C';placa.userData.disposeMaterial=true;
  placa.rotation.y=Math.PI/2;placa.position.set(fin-3.2,dintel-.295,centro);g.add(placa);
  const reverso=placa.clone();
  reverso.name='B_rotulo_desde_San_Pablo';reverso.rotation.y=-Math.PI/2;
  reverso.position.x-=.015;reverso.userData.disposeMaterial=false;g.add(reverso);
  for(const lado of [-1,1])caja('suspension_rotulo_PB',placa.position.x,dintel-.057,centro+lado*.69,.018,.114,.018,'#616661');
  // Deja abiertos el cruce al jardín de A y la explanada junto a C.
  const copa=new THREE.DodecahedronGeometry(1);
  const jardin=Number.isFinite(cruceA)?Math.max(inicio,cruceA+1.65):inicio;
  for(let x=jardin;x<fin-6;x+=4.35){
    const largo=Math.min(fin-6-x,x<jardin+18?4.38:3.02);
    const h=x<jardin+18?1.09:.59;
    if(largo<.45)continue;
    const matas=Math.ceil(largo/.6);
    caja('seto_jardin_PB',x+largo/2,.10+h/2,frente-.43,largo,h,.54,'#405c2c');
    for(let j=0;j<matas;j++){
      const brote=new THREE.Mesh(copa,material(j%3?'#507439':'#587940'));
      brote.name='B_follaje_PB';
      brote.position.set(x+(j+.5)*largo/matas,.04+h*.79+.05*Math.sin(x+j),frente-.4);
      brote.scale.set(.48,h*.48+.10,.42);brote.rotation.y=x+j;g.add(brote);
    }
  }
  // Sólo materiales propios de la galería. Conservar el color de día
  // del concreto, del follaje y del resto de los módulos del campus.
  const locales=new Map();
  for(const pieza of g.children){
    if(!pieza.isMesh||pieza.material.map||pieza.material===panel)continue;
    const original=pieza.material;
    if(!locales.has(original)){
      locales.set(original,original.clone());
      pieza.userData.disposeMaterial=true;
    }
    pieza.material=locales.get(original);
  }
  // Un módulo de luz suave bajo cada difusor, sin añadir luces dinámicas
  // al render. La modulación sigue el eje X y cae hacia el borde del jardín.
  const reflejo=lienzo(128,128,p=>{
    const luz=p.createRadialGradient(64,64,0,64,64,64);
    luz.addColorStop(0,'#f5f6fa');luz.addColorStop(1,'#aaaaaa');
    p.fillStyle=luz;p.fillRect(0,0,128,128);
  });
  reflejo.wrapS=THREE.RepeatWrapping;
  reflejo.repeat.x=n;
  suelo.material.emissiveMap=reflejo;
  azulejo.emissiveMap=azulejo.map;
  afiches.emissiveMap=cartelera;
  // Cambian de brillo por la noche: el visor no los junta con otros del mismo color.
  for(const m of locales.values())m.__sinFusion=true;
  return intensidad=>{
    panel.emissiveIntensity=.65+intensidad*1.2;
    for(const m of locales.values())m.emissive.copy(m.color).multiplyScalar(.14*intensidad);
    suelo.material.emissive.setScalar(.18*intensidad);
    azulejo.emissive.setScalar(.14*intensidad);
    afiches.emissive.setScalar(.11*intensidad);
    placa.material.color.setScalar(1-.73*intensidad);
  };
}

function dibujarCorte(THREE, grupo) {
  const cubo = new THREE.BoxGeometry(1, 1, 1);
  const materiales = new Map();
  function material(color) {
    if (!materiales.has(color)) {
      materiales.set(color, new THREE.MeshStandardMaterial({color, roughness: .79}));
    }
    return materiales.get(color);
  }
  function caja(nombre, x, y, z, ancho, alto, fondo, color) {
    const malla = new THREE.Mesh(cubo, material(color));
    malla.name = nombre;
    malla.position.set(x, y, z);
    malla.scale.set(ancho, alto, fondo);
    malla.receiveShadow = true;
    grupo.add(malla);
    return malla;
  }
  return {caja, material};
}

function detallarLibreria(THREE, modelo) {
  const grupo = grupoDeDetalle(THREE, modelo.group, 'Mostrador_expositor_y_gavetas_Libreria_C',
    'Aleph 146, página 4, fotos de la Librería. Se reproduce el tipo de expositor; montaje actual por confirmar.');
  const {caja} = dibujarCorte(THREE, grupo);
  const madera = '#bc8049';
  const claro = '#d0a76e';
  const borde = '#bfc2b5';
  const x = -3.72;
  caja('Cuerpo_de_gavetas_Libreria', x, .325, -2.77, .70, .65, 2.86, madera);
  caja('Remate_de_gavetas_Libreria', x, .675, -2.77, .77, .065, 2.97, claro);
  for (const z of [-3.69, -2.77, -1.85]) {
    caja('Frente_de_gaveta_Libreria', x+.357, .346, z, .057, .42, .893, madera);
    caja('Tirador_de_gaveta_Libreria', x+.390, .50, z, .029, .027, .20, '#87694b');
  }
  const exhibicion = new THREE.Group();
  exhibicion.position.set(x+.007, .722, -2.77);
  exhibicion.rotation.z = -.43;
  grupo.add(exhibicion);
  const {caja: estante} = dibujarCorte(THREE, exhibicion);
  const soporte = '#c7a078';
  estante('Panel_inclinado_para_portadas_Libreria', 0, .304, 0, .058, .69, 2.89, soporte);
  for (const y of [.05, .275, .50]) {
    estante('Riel_claro_para_portadas_Libreria', .066, y, 0, .121, .025, 2.92, borde);
    for (let i=0; i<10; i++) {
      const color = ['#a58b71', '#987464', '#647984', '#bbad89'][(i+Math.round(y*5))%4];
      estante('Portada_neutra_en_expositor_Libreria', .042, y+.104,
        -1.29+i*.286, .035, .187, .189, color);
    }
  }
}

function detallarDocenciaD(THREE, modelo) {
  const grupo = grupoDeDetalle(THREE, modelo.group, 'Espera_y_acabados_de_Posgrados_D',
    'Posgrados CyAD, fotos institucionales ND_1 y ND_2. Bancas rojizas junto a la cara libre del corredor interior.');
  const {caja} = dibujarCorte(THREE, grupo);
  const herrería = '#464b48';
  const aluminio = '#a9aea8';
  const tapiz = '#9b5f58';

  for (const z of [-4.88, -4.34, -3.80, -3.26, -2.72, -2.18]) {
    caja('Base_de_asiento_Posgrados_D', -1.78, .205, z, .43, .081, .13, herrería);
    caja('Soporte_de_asiento_Posgrados_D', -1.86, .263, z, .054, .524, .046, herrería);
    caja('Asiento_rojizo_Posgrados_D', -1.73, .475, z, .484, .092, .473, tapiz);
    const respaldo = caja('Respaldo_rojizo_Posgrados_D', -1.98, .738, z,
      .084, .395, .466, tapiz);
    respaldo.rotation.z = .11;
  }

  // Juntas del terrazo claro y zócalo bajo la cancelería observados en ND_2.
  caja('Zocalo_del_corredor_Posgrados_D', 2.179, .067, -.648, .037, .129, 9.67, '#a3a29a');
  for (let z=-5.3; z<5.6; z+=.68) {
    caja('Junta_transversal_del_terrazo_D', 0, .002, z, 4.58, .003, .014, '#aaa79e');
  }
  for (let x=-1.91; x<2.2; x+=.69) {
    caja('Junta_longitudinal_del_terrazo_D', x, .002, 0, .014, .003, 11.27, '#aaa79e');
  }
  caja('Manija_horizontal_del_cancel_D', 1.49, 1.075, -1.20, .59, .042, .047, aluminio);
  for (const x of [1.25, 1.73]) {
    caja('Extremo_de_manija_del_cancel_D', x, 1.075, -1.233, .04, .04, .065, aluminio);
  }
  const placa = modelo.group.getObjectByName('Banda_gris_de_Posgrados_D');
  placa.material.color.set('#dbdbd5');
}

function detallarMicroelectronicaF(THREE, modelo) {
  const fuente = 'Laboratorios de Electrónica UAM, F-302. Fotografías institucionales en el corpus web 000385–000387.';
  modelo.group.userData.reference = fuente;
  modelo.camera = [1.65, 7.35, 13.4];
  const grupo = grupoDeDetalle(THREE, modelo.group, 'Bancos_de_dos_niveles_y_pizarra_F302', fuente);
  const {caja, material} = dibujarCorte(THREE, grupo);
  const cubierta = '#81463d';
  const herrería = '#2b3030';
  const piedra = '#d9d9d2';
  const costado = new THREE.Shape();
  costado.moveTo(-.60, .04);
  costado.lineTo(.53, .04);
  costado.lineTo(.53, .86);
  costado.lineTo(.03, .86);
  costado.quadraticCurveTo(-.24, .88, -.28, 1.115);
  costado.lineTo(-.31, 1.207);
  costado.lineTo(-.60, 1.207);
  costado.closePath();
  const perfil = new THREE.ExtrudeGeometry(costado, {depth: .065, bevelEnabled: false});

  for (const repisa of modelo.group.children.filter(malla => malla.name==='Repisa_instrum_F302')) {
    const {x, z} = repisa.position;
    const largo = repisa.scale.x;
    repisa.visible = false;
    caja('Cubierta_alta_para_monitores_F302', x, 1.207, z+.028,
      largo+.04, .067, .432, cubierta);
    for (const extremo of [-1, 1]) {
      const ala = new THREE.Mesh(perfil, material(herrería));
      ala.name = 'Costado_negro_curvo_del_banco_F302';
      ala.position.set(x+extremo*(largo/2-.02)+.032, 0, z+.435);
      ala.rotation.y = -Math.PI/2;
      ala.castShadow = true;
      ala.receiveShadow = true;
      grupo.add(ala);
    }
  }

  // Las pantallas descansan sobre el escalón alto. Bajo él queda la instrumentación.
  const cambios = {
    Pantalla_de_instrumentacion_F302: [.258, -.30],
    Cristal_de_instrumentacion_F302: [.258, -.30],
    Osciloscopio_F302: [-.320, .073],
    Caratula_de_osciloscopio_F302: [-.320, .073],
  };
  for (const malla of modelo.group.children) {
    const ajuste = cambios[malla.name];
    if (ajuste) {
      malla.position.y += ajuste[0];
      malla.position.z += ajuste[1];
    }
    if (malla.name==='Asiento_laboratorio_F302') malla.material = material('#98684c');
    if (malla.name==='Pantalla_de_instrumentacion_F302') {
      caja('Pie_de_monitor_F302', malla.position.x, 1.255, malla.position.z,
        .20, .026, .142, herrería);
      caja('Cuello_de_monitor_F302', malla.position.x, 1.29, malla.position.z-.02,
        .036, .062, .047, herrería);
    }
  }

  // El fondo permanece acristalado. La pizarra se ancla al muro lateral del corte.
  caja('Paño_de_bloc_claro_F302', 4.85, 1.56, -.87, .105, 3.12, 6.64, piedra);
  for (const z of [-2.19, .26]) {
    caja('Marco_aluminio_pizarra_F302', 4.777, 1.69, z, .072, 1.42, 2.39, '#929790');
    caja('Pizarra_blanca_F302', 4.735, 1.69, z, .017, 1.337, 2.311, '#e8e9e3');
    caja('Charola_de_pizarra_F302', 4.688, .978, z, .104, .042, 2.39, '#a4a69d');
  }
  for (let y=.17; y<3.11; y+=.19) {
    caja('Junta_de_bloc_del_aula_F302', 4.796, y, -.87, .012, .014, 6.63, '#b3b4ad');
  }
}

export function detallarZonasSanPablo(contexto) {
  detallarCaseta(contexto);
  detallarLuminariaPuerta2(contexto);
  detallarPlantaBajaCICTE(contexto);
}

export function detallarCortesSanPablo(id, THREE, modelo) {
  if (id==='libreria') detallarLibreria(THREE, modelo);
  if (id==='docenciaD') detallarDocenciaD(THREE, modelo);
  if (id==='microelectronicaF') detallarMicroelectronicaF(THREE, modelo);
  return modelo;
}
