import * as THREE from 'three';

// Andadores existentes de los croquis de Iztapalapa y Xochimilco. Cada fila usa dos puntos
// del eje, el lado y la distancia al centro en metros. Las lámparas son esquemáticas.
const tramos = {
  iztapalapa: [
    [[945,256],[931,271],1,4.2], [[931,271],[924,323],-1,4.2],
    [[924,323],[922,363],-1,4.1], [[922,363],[905,382],1,4.5],
    [[905,382],[876,386],-1,4.5], [[1009,475],[979,473],1,5.3],
    [[979,473],[949,473],1,5.1], [[949,473],[916,469],-1,5.1],
    [[916,469],[875,463],1,4.2], [[728,481],[766,482],-1,4.1],
    [[766,482],[795,485],-1,4.1], [[795,485],[819,492],1,4],
    [[882,438],[875,453],-1,3], [[879,487],[875,498],-1,3.8]
  ],
  xochimilco: [
    [[960,736],[960,670],1,4.4], [[960,670],[931,671],-1,3.1],
    [[960,670],[959,610],1,4.3], [[960,272],[967,269],1,4.2],
    [[947,556],[924,550],-1,3], [[901.5,416],[900.4,434],-1,2.5],
    [[900.4,434],[870,435],1,2.5], [[925,276],[925,380],-1,5.2],
    [[925,380],[925,418],1,5.2], [[925,418],[925,482],-1,5.2],
    [[928,193],[927.7,230],-1,3.2], [[927.7,230],[925,276],-1,4.5],
    [[949,283],[954,278],-1,4.4], [[915,189],[909,180],1,3.4],
    [[954.5,171.5],[951,168],1,3.4], [[942,846],[910,848],1,7.3],
    [[910,848],[879,849],-1,7.9]
  ]
};

export function colocarFaroles(world, sede, X, Z, box) {
  const grupo = new THREE.Group();
  grupo.name = 'Alumbrado_peatonal_esquematico';
  grupo.userData = { aproximado: true, uso: 'Representación de la maqueta; emplazamientos sin verificar en campo.' };
  world.add(grupo);
  for (const [a,b,lado,retiro] of tramos[sede]) {
    const dx = X(b[0])-X(a[0]), dz = Z(b[1])-Z(a[1]), longitud = Math.hypot(dx,dz);
    const nx = -dz/longitud*lado, nz = dx/longitud*lado;
    const poste = new THREE.Group();
    poste.name = 'Farol_de_andador';
    poste.position.set((X(a[0])+X(b[0]))/2 + nx*retiro, 0, (Z(a[1])+Z(b[1]))/2 + nz*retiro);
    poste.rotation.y = Math.atan2(-nx,-nz);
    grupo.add(poste);
    box(poste,'Zapata_de_farol',0,.18,0,.40,.26,.40,'#878a84');
    box(poste,'Fuste_de_farol',0,2.4,0,.14,4.4,.14,'#485553');
    box(poste,'Brazo_de_farol',0,4.53,.39,.12,.12,.88,'#485553');
    box(poste,'Cabezal_de_farol',0,4.49,.89,.38,.15,.69,'#394443');
    box(poste,'Difusor_de_farol_peatonal',0,4.405,.89,.31,.025,.56,'#eeeade');
  }
}

// Se conservan las piezas diurnas y sus materiales. Los nombres corresponden a los
// difusores ya modelados, o a los vidrios de aulas que pueden verse encendidas.
const focos = /^(Difusor_de_farol_peatonal|Difusor_blanco_Plaza_Roja|F7_difusor_de_proyector|P1_globo_luminaria|P1_difusor_de_luminaria|P2_luminaria_lineal_de_marquesina|P4_luminaria_globo|T_difusor_luz_empotrada|S_difusor_de_doble_linea|G_difusor_lineal_del_paso|H_luminaria_en_plafon_del_claustro|J_luminaria_empotrada_alero|Difusor_luminaria_solar|Luminaria_estacionamiento|Primavera_lente_luminaria|Lampara_luminaria|Lampara_hongo_sombrero|Luminaria_anillo_\d+|Luminaria_piso_letrero|Luminaria|Luminaria_lineal_bajo_portico_G)$/;
const ventanas = /^(?:Ventana_(?:lateral_)?nivel_\d+|[A-G]\d?_ventana_nivel_\d+|Ventana_modular_extremo_nivel_\d+|Ventana_caseta|Biblioteca_vidrio|T_ventanal_nivel_\d+|Cristal_azul_rehundido|Paño_acristalado_biblioteca|H_ventana_rehundida_hacia_patio|P4_vidrio_de_ventana_del_patio|J_ventanal_cafeteria)$/;
const exterior = /^(Difusor_de_farol_peatonal|Difusor_blanco_Plaza_Roja|F7_difusor_de_proyector|P1_globo_luminaria|P4_luminaria_globo|Difusor_luminaria_solar|Luminaria_estacionamiento|Lampara_luminaria|Lampara_hongo_sombrero|Luminaria_anillo_\d+|Luminaria)$/;
function posicionFoco(mesh) {
  const geo = mesh.geometry;
  if (!geo.boundingBox) geo.computeBoundingBox();
  const p = geo.boundingBox.getCenter(new THREE.Vector3()).applyMatrix4(mesh.matrixWorld);
  return p;
}

// Un solo proyector con textura lineal aplica los charcos de luz a las superficies reales.
// Muestreamos la misma matriz de proyección que usará Three.js en su pasada de luces.
function crearProyeccion(puntos, marco) {
  const ancho = marco.xMax-marco.xMin, fondo = marco.zMax-marco.zMin;
  const radio = Math.hypot(ancho,fondo)/2 + 20, altura = radio*8;
  const proyector = new THREE.SpotLight(0xffffff, 3.9, 0, Math.atan(radio/altura), 0, 0);
  proyector.name = 'Luz_sobre_los_andadores';
  proyector.position.set((marco.xMin+marco.xMax)/2,altura,(marco.zMin+marco.zMax)/2);
  proyector.target.position.copy(proyector.position).y = 0;
  proyector.shadow.camera.up.set(0,0,-1);
  proyector.shadow.camera.far = altura+50;
  proyector.updateMatrixWorld(); proyector.target.updateMatrixWorld();
  proyector.shadow.updateMatrices(proyector);
  const n = radio>320 ? 1024 : 512;
  const buffer = new Uint8Array(n*n*4);
  for (const {suelo,radioLuz,frio} of puntos) {
    const uv = suelo.clone(); uv.y=0; uv.applyMatrix4(proyector.shadow.matrix);
    const cx = uv.x*n-.5, cy = uv.y*n-.5, r = radioLuz*n/(2*radio);
    const rgb = frio ? [210,225,255] : [255,170,83];
    for (let y=Math.max(0,Math.floor(cy-r)); y<=Math.min(n-1,Math.ceil(cy+r)); y++) {
      for (let x=Math.max(0,Math.floor(cx-r)); x<=Math.min(n-1,Math.ceil(cx+r)); x++) {
        const d2 = ((x-cx)**2+(y-cy)**2)/(r*r);
        if (d2>=1) continue;
        const peso = (1-d2)**2/(1+2*d2), i=(y*n+x)*4;
        for(let c=0;c<3;c++) buffer[i+c]=Math.min(255,buffer[i+c]+Math.round(peso*rgb[c]));
        buffer[i+3]=255;
      }
    }
  }
  const tex = new THREE.DataTexture(buffer,n,n,THREE.RGBAFormat);
  tex.magFilter=tex.minFilter=THREE.LinearFilter; tex.needsUpdate=true;
  proyector.map=tex;
  return proyector;
}

// Un solo dibujo de puntos para las aureolas. La prueba de profundidad oculta
// las luces detrás de los edificios y el tamaño sigue la perspectiva de la cámara.
function crearAureolas(puntos) {
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(puntos.flatMap(f=>f.p.toArray()),3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(puntos.flatMap(f=>f.frio?[.78,.90,1]:[1,.71,.36]),3));
  const mat=new THREE.ShaderMaterial({
    transparent:true, depthWrite:false, vertexColors:true, blending:THREE.AdditiveBlending,
    uniforms:{altura:{value:800},intensidad:{value:1}},
    vertexShader:`uniform float altura; varying vec3 tono;
      void main(){vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv;
      float distancia=projectionMatrix[3][3]==0.?max(1.,-mv.z):1.;
      gl_PointSize=clamp(altura*projectionMatrix[1][1]*1.15/distancia,3.5,52.);tono=color;}`,
    fragmentShader:`varying vec3 tono; uniform float intensidad;
      void main(){float d=length(gl_PointCoord*2.-1.);if(d>=1.) discard;
      float brillo=exp(-5.*d*d)*(1.-d);gl_FragColor=vec4(tono,intensidad*brillo*.56);
      #include <colorspace_fragment>
      }`
  });
  const halo=new THREE.Points(geo,mat), tam=new THREE.Vector2();
  halo.name='Aureolas_de_las_lamparas';
  halo.onBeforeRender=renderer=>{mat.uniforms.altura.value=renderer.getDrawingBufferSize(tam).y;};
  halo.renderOrder=3;
  return halo;
}

export function crearAlumbrado({scene,hemi,sun,solar=null,alCambiar=null}) {
  const capa = new THREE.Group();
  capa.name='Iluminacion_nocturna_del_visor'; capa.visible=false; scene.add(capa);
  const dia = {cielo:hemi.color.clone(),suelo:hemi.groundColor.clone(),hemi:hemi.intensity,
    sol:sun.color.clone(),intensidad:sun.intensity, fondo:scene.background, niebla:scene.fog?.color.clone()};
  const noche = new THREE.Color('#142236');
  const acabado={color:0xffffff,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1};
  const lentes = new THREE.MeshBasicMaterial(acabado);
  const cristales = new THREE.MeshBasicMaterial(acabado);
  let intensidad=0, proyector=null, halo=null, cercanas=[], puntos=[], mundo=null, marco=null, reconstruir=true;
  const anterior = new THREE.Vector3(Infinity,0,0);

  function limpiar() {
    for (const mesh of capa.children) if (mesh.isInstancedMesh) mesh.dispose();
    proyector?.map.dispose();
    halo?.geometry.dispose(); halo?.material.dispose();
    capa.clear(); cercanas=[]; puntos=[]; proyector=null; halo=null;
  }

  function preparar() {
    limpiar(); mundo.updateMatrixWorld(true);
    const lotes=new Map(), vidrios=[];
    function incluir(mesh,material,color) {
      let porMaterial=lotes.get(mesh.geometry);
      if (!porMaterial) lotes.set(mesh.geometry,porMaterial=new Map());
      if (!porMaterial.has(material)) porMaterial.set(material,[]);
      porMaterial.get(material).push({mesh,color});
    }
    mundo.traverseVisible(mesh=>{
      if (!mesh.isMesh) return;
      if (ventanas.test(mesh.name)) { vidrios.push(mesh); return; }
      if (!focos.test(mesh.name)) return;
      const p=posicionFoco(mesh), frio=/F7_|^Lampara_luminaria$/.test(mesh.name);
      if (!/^Luminaria_anillo_/.test(mesh.name)) incluir(mesh,lentes,frio?'#e3f3ff':'#ffe4ac');
      if (exterior.test(mesh.name)) {
        const farol=mesh.name==='Difusor_de_farol_peatonal';
        const suelo=farol?mesh.parent.localToWorld(new THREE.Vector3(0,0,3.2)):p;
        puntos.push({p,suelo,frio,radioLuz:farol?9.5:THREE.MathUtils.clamp(p.y*1.6,4.3,15)});
      }
    });
    // Ventanas espaciadas en todo el campus, con variación determinista de temperatura.
    const salto=Math.max(3,Math.ceil(vidrios.length/160));
    const paleta=['#bd9c6b','#77959a','#dfb780','#a6ac9d'];
    for (let i=1;i<vidrios.length;i+=salto) incluir(vidrios[i],cristales,paleta[Math.floor(i/salto)%paleta.length]);
    for (const [geo,porMaterial] of lotes) for (const [material,entradas] of porMaterial) {
      const m=new THREE.InstancedMesh(geo,material,entradas.length);
      m.name=material===lentes?'Difusores_encendidos':'Ventanas_encendidas';
      entradas.forEach(({mesh,color},i)=>{m.setMatrixAt(i,mesh.matrixWorld);m.setColorAt(i,new THREE.Color(color));});
      // Al dibujarse después del acristalamiento original, sólo se iluminan caras visibles.
      m.renderOrder=2; m.computeBoundingSphere(); capa.add(m);
    }
    if(puntos.length) {
      proyector=crearProyeccion(puntos,marco); capa.add(proyector,proyector.target);
      halo=crearAureolas(puntos); capa.add(halo);
    }
    cercanas=Array.from({length:Math.min(2,puntos.length)},()=>{
      const luz=new THREE.PointLight('#ffdaa2',0,24,2); capa.add(luz); return luz;
    });
    reconstruir=false; anterior.set(Infinity,0,0);
  }

  function luzDiurna() {
    if(solar) return;
    hemi.color.copy(dia.cielo); hemi.groundColor.copy(dia.suelo); hemi.intensity=dia.hemi;
    sun.color.copy(dia.sol); sun.intensity=dia.intensidad; scene.background=dia.fondo;
    if(scene.fog&&dia.niebla) scene.fog.color.copy(dia.niebla);
  }
  function aplicar() {
    capa.visible=intensidad>.01;
    if(!solar) {
      if(capa.visible) {
        hemi.color.set('#adc5ef'); hemi.groundColor.set('#4b5567'); hemi.intensity=.37;
        sun.color.set('#b0caff'); sun.intensity=.34; scene.background=noche;
        if(scene.fog) scene.fog.color.copy(noche);
      } else luzDiurna();
    }
    if(!capa.visible||!mundo) return;
    if(reconstruir) preparar();
    if(proyector) proyector.intensity=3.9*intensidad;
    if(halo) halo.material.uniforms.intensidad.value=intensidad;
    lentes.color.setScalar(1.9); cristales.color.setScalar(.88);
    lentes.opacity=intensidad; cristales.opacity=.8*intensidad;
    for(const luz of cercanas) luz.intensity=57*intensidad;
  }
  function ajustar(valor) {
    intensidad=THREE.MathUtils.clamp(valor,0,1); aplicar();
    alCambiar?.(intensidad);
    document.getElementById('modoDia').setAttribute('aria-pressed',String(intensidad<.5));
    document.getElementById('modoNoche').setAttribute('aria-pressed',String(intensidad>=.5));
  }
  const hh=document.getElementById('hora');
  let horaDia=14.5;
  if(solar) solar.onCambio=estado=>{if(estado.noche<.5) horaDia=estado.hora; ajustar(estado.noche);};
  function elegir(esNoche) {
    if(!solar) { ajustar(esNoche?1:0); return; }
    hh.value=esNoche?21:horaDia; hh.oninput();
  }
  document.getElementById('modoDia').onclick=()=>elegir(false);
  document.getElementById('modoNoche').onclick=()=>elegir(true);
  return {
    generar(world,plan) { mundo=world; marco=plan; reconstruir=true; aplicar(); },
    enfocar(objetivo) {
      if(!capa.visible||!puntos.length||objetivo.distanceToSquared(anterior)<9) return;
      anterior.copy(objetivo);
      const cercanos=[...puntos].sort((a,b)=>a.p.distanceToSquared(objetivo)-b.p.distanceToSquared(objetivo));
      cercanas.forEach((luz,i)=>{const foco=cercanos[i]; luz.position.copy(foco.p); luz.position.y-=.35; luz.color.set(foco.frio?'#e4f1ff':'#ffd49c');});
    },
    renderPlano(render) {
      const visible=capa.visible; capa.visible=false;
      if(!solar && visible) luzDiurna();
      try { render(); }
      finally { if(visible) aplicar(); }
    }
  };
}
