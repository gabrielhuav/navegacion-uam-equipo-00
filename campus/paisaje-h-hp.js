// Croquis de la franja H–HP, orientado con georreferencia.json y la vista aérea.
// El jardín llega a las losas del andador y al costado de HP. Al otro lado
// del andador la franja verde continúa hasta el giro, sin isla en la calzada.
export const andadorHHP = [745,237.25,960,242.75];
export const terracotaCOSEI = '#b87861';
const anchoAndadorH = 2;
const bordeCalzada = 233;
const franjaHHP = [[740,bordeCalzada],[960,bordeCalzada],[960,andadorHHP[1]],
  [745,andadorHHP[1]],[742,238.14],[740,238.14]];
// Croquis HP–K–W de Gabriel. Cada pasillo tiene dos hileras opuestas.
// Sus bordes fijan también el eje del jardín compartido con el siguiente.
const pasoK = 43.4, semianchoK = 18, finFilasK = 346;
const pasillosK = [245.5,247,250,254,259].map((z,i)=>[981.1+i*pasoK,z,finFilasK]);
const cordonK = {centro:pasillosK[2][0],cruces:[-3,3],extremo:7};
const jardinesK = pasillosK.slice(1).map(([x,z])=>[x-pasoK/2,z+1,finFilasK-1]);
const filasK = pasillosK.flatMap(([x,z,fin],i)=>{
  const sentido = i%2 ? 1 : -1;
  // La última hilera comienza después del separador, del lado de K.
  return [[x-semianchoK,1,sentido,z,fin],
    [x+semianchoK,-1,sentido,i===pasillosK.length-1?270:z,fin]];
});
export const parcelasVerdesHHP = [
  [[753,andadorHHP[3]],[753,278],[893,278],[893,328.4],[908,328.4],
   [927.5,309],[941,322.5],[957.5,322.5],[957.5,andadorHHP[3]]],
  ...jardinesK.map(([x,a,b])=>[[x-3,a],[x+3,a],[x+3,b],[x-3,b]]),
  franjaHHP,
];

// Referencias en planta para orientar las baterías conservando las transformaciones del editor.
// Cada fila indica x, lado de cabecera, z inicial y z final. Los intersticios quedan como carriles.
export const trazadosHHP = {
  parking_2: {
    limites: [901,185,1174,365],
    // La quinta isleta de la secuencia de H cae dentro del paño de HP.
    frenteHP: {isletas:[925], carriles:[[904.7,193,215]], finIsletas:[214.8]},
    // Cinco isletas dobles hasta el paso n31–n48. Al otro lado,
    // la media isleta junto al cierre de W abre solamente hacia K.
    frenteK: {
      sector:'K', desfase:1, isletas:[966,1005,1044,1083,1122,1161],
      finIsletas:[224,228,232,236,236,237.85],
      carriles:[[945.5],[985.5],[1024.5],[1063.5],[1102.5],null],
      remate:{inicio:222.12,ancho:2.30},
    },
    filasK, pasillosK, cordonK, anchoPaso:4.6,
    // Tras la fila de W se puede ir de la rampa a la puerta sin salir al carril.
    andadorW:[1174,255.75,1177.05,372.1],
    accesosW:[[276.24,3,1182.49,.32],[309.68,2.4,1177.07,.18]],
    // SV025–034 y M005, M122. Baterías enfrentadas entre los cordones
    // arbolados. La boca del pasillo central se abre en diagonal hacia H.
    filas: [[971,1,249,345],[998,-1,251,345],[1028,1,258,345],
      [1059,-1,251,342],[1099,1,248,345],[1130,-1,248,345]],
    carriles: [[984.5,243,356],[1043.5,248,356],[1114.5,255,356]],
    pintura: pintarPasosHP,
  },
  parking_6: {
    limites: [740,180,901,270],
    // El lado de la guarnición sigue la vía de la barda. La primera
    // isleta termina antes de la transición al paso interior más estrecho.
    isletas: [764,804.6,845.2,884.4],
    finIsletas: [211.82,214.8,214.8,214.8],
    // Al editar el rectángulo libremente se recalculan las filas locales.
    get filas() {
      return this.isletas.flatMap(x=>[[x-8.15,-1,195.4,208],[x+8.15,1,195.4,208]]);
    },
    carriles: [[746.5,187,212],[784.3,190,215],[824.9,190,215],[864.8,190,215]],
  },
};

// SV024 y SV026 miran desde HP hacia los extremos de fila frente a K.
// M119 no confirma demarcación junto a W. Las franjas no atribuyen
// prioridad de paso ni crean un cruce en la red.
function pintarPasosHP({draw,site,X,Z,r,subtractObstacles,ejes}) {
  const x0 = X((r[0]+r[2])/2), z0 = Z((r[1]+r[3])/2);
  const z = Z(352)-z0, ancho = .21, largo = 2.75;
  for (const eje of ejes) {
    const franjas = Array.from({length:15},(_,i)=>eje-x0+(i-7)*.37);
    // Si una edición de un edificio o andador recorta el pavimento,
    // retirar el paso completo para que no queden rayas sueltas.
    if (franjas.some(x=>!draw.clear(x,z,ancho,largo,[...site.hard,...site.pedestrian]) ||
        subtractObstacles(draw.footprint(x,z,ancho,largo),site.paved,.00001).length)) continue;
    for (const x of franjas) {
      const [pieza] = draw.draw('Franja_paso_HP_K',x,.312,z,ancho,.012,largo,'#f7da69');
      pieza.userData = {approximate:true,historic:true,visualOnly:true,reference:'SV024, SV026, M119'};
    }
  }
}

// Los puntos originales conservan el ID editable del árbol. El cuarto dato
// reubica algunas copas en el jardín contiguo al nuevo pavimento de H.
const arboles = [
  [767,254,1.0],[787,260,1.25],[808,254,1.18,[797,254]],[823,254,1.18,[852,252]],[847,263,1.0,[852,264]],
  [868,254,1.32],[884,259,1.15],[901,249,1.45],[922,251,1.24],[940,258,1.12],
  [944,279,1.18],[943,305,1.30],[921,306,1.06],[892,288,.93,[906,288]],
  // Mantener las claves de los quince árboles editables. Los otros cinco
  // forman parte del paisaje fijo, como los de las isletas cortas.
  ...jardinesK.flatMap(([x,a,b],i)=>{
    const semillas = [
      [[1012,268,1.1],[1011,287,1.35],[1013,307,1.12],[1013,325,1.39],[1013,342,1.12]],
      [[1078,253,1.25],[1079,273,1.08],[1081,290,1.4],[1078,313,1.3],[1077,328,1.1]],
      [],
      [[1142,262,1.22],[1143,281,1.38],[1142,303,1.22],[1144,323,1.35],[1143,337,1.18]],
    ][i];
    return Array.from({length:5},(_,j)=>{
      const z = a+7+j*(b-a-14)/4;
      return semillas[j] ? [...semillas[j],[x,z]] : [x,z,j%2?1.24:1.12,null,true];
    });
  }),
  [903,226,1.2,[903,265]], // Conservar el árbol editable en el jardín, fuera del giro H–HP.
];

// SV022, CyADtv, junio de 2019. La cubierta queda entre dos troncos,
// fuera de parking_2 y del paso de K. La vista no permite contar las plazas.
function cubiertaBicicletas({THREE,box,material,cylinder,X,Z}, padre) {
  const g = new THREE.Group();
  g.name = 'Bicicletero_junto_al_andador_K_W';
  g.position.set(X(1081.75),.10,Z(367.8));
  g.userData = {approximate:true,visualOnly:true,reference:'SV022',historic:true,capacityVerified:false};
  padre.add(g);
  const rojo = '#b92d35';
  box(g,'Base_bicicletero_K_W',0,.03,0,4.08,.06,2.06,'#aaa89d');
  const techo = box(g,'Cubierta_roja_bicicletero_K_W',0,2.5,0,4.2,.07,2.15,rojo);
  techo.rotation.x = -Math.atan(.07);
  techo.castShadow = true;
  for (const z of [-.84,.84]) {
    const alto = 2.32 + .07*z;
    box(g,'Travesano_bicicletero_K_W',0,alto+.11,z,3.92,.10,.09,rojo);
    for (const x of [-1.8,1.8]) {
      const poste = new THREE.Mesh(cylinder,material(rojo));
      poste.name = 'Tubo_rojo_bicicletero_K_W';
      poste.scale.set(.052,alto,.052);
      poste.position.set(x,.06+alto/2,z);
      poste.castShadow = true;
      g.add(poste);
    }
  }
  const arco = new THREE.CatmullRomCurve3([[.06,-.39],[.72,-.39],[.86,-.32],
    [.88,0],[.86,.32],[.72,.39],[.06,.39]].map(([y,z])=>new THREE.Vector3(0,y,z)));
  const tubo = new THREE.TubeGeometry(arco,18,.03,8,false);
  for (const x of [-1,0,1]) {
    const soporte = new THREE.Mesh(tubo,material(rojo));
    soporte.name = 'Soporte_bicicletero_K_W';
    soporte.position.x = x;
    g.add(soporte);
  }
}

// I3, recorrido CyADtv de junio de 2019. Los extremos de las losas existentes
// y los ejes n24–n30 fijan el trazado. Las cámaras no son puntos topográficos.
function andadorSanPablo({THREE,box,slab,material,farolGlobo,X,Z,S},padre) {
  const g = new THREE.Group();
  g.name = 'Andador_HP_San_Pablo_I3';
  g.userData = {approximate:true,visualOnly:true,historic:true,reference:'CyADtv SV045–059 · junio 2019',
    note:'Longitud de setos, número y posición de faroles, papeleras y pintura ilustrativos.'};
  padre.add(g);

  // Unir el vado con Posgrados y Posgrados con H. En el extremo de H se
  // estrecha la losa junto al remate de la guarnición del estacionamiento.
  for (const [a,b,perfil] of [
    [235,266,[[235,237.63,242.37],[266,235,242]]],
    [542,745,[[542,235,242],[561,237.25,242.75],[735,237.25,242.75],
      [738.8,238.14,242.75],[742,238.14,242.75],[745,237.25,242.75]]],
  ]) {
    const contorno = [...perfil.map(([x,z])=>[x,z]),...perfil.map(([x,,z])=>[x,z]).reverse()];
    const forma = new THREE.Shape(contorno.map(([x,z])=>new THREE.Vector2(X(x),-Z(z))));
    const losa = new THREE.Mesh(new THREE.ExtrudeGeometry(forma,{depth:.23,bevelEnabled:false}),material('#aaa99e'));
    losa.name = 'Enlace_losas_I3';
    losa.position.y = .10;
    losa.rotation.x = -Math.PI/2;
    losa.receiveShadow = true;
    g.add(losa);
    for (let x=a+8; x<b-3; x+=8) {
      const i = perfil.findIndex(p=>p[0]>=x), u = perfil[i-1], v = perfil[i];
      const z = j=>u[j]+(v[j]-u[j])*(x-u[0])/(v[0]-u[0]);
      box(g,'Junta_losas_I3',X(x),.331,Z((z(1)+z(2))/2),.035,.006,(z(2)-z(1))*S()-.10,'#8b8a7e');
    }
  }

  // Huecos en los pasos de SV048, 050 y 052, las llegadas a D y H y las
  // bases de los árboles. Se conservan los setos existentes desde x=790.
  const borde = new THREE.Group();
  borde.name = 'Mobiliario_y_setos_I3';
  g.add(borde);
  const setos = [
    [233.85,[[232,238],[244,252],[265,273],[278,298],[303,331],[337,362],[367,382],
      [387,396],[409,417],[423,443],[459,466],[481,500]]],
    [235.65,[[565,569],[584,596],[604,609],[631,634],[641,645],[650,657],
      [673,681],[688,694],[701,705],[720,733],[757,771]]],
    [245.6,[[278,292],[301,313],[324,337],[350,365],[391,399],[417,422],
      [441,447],[477,486],[493,504],[564,571],[582,588],[644,649],[656,662],
      [685,695],[719,728],[792,802]]],
  ];
  const cota = (x,z)=>z>240&&x>=270&&x<531 ? .245 : x>=748&&z>240 ? .27 : x>=745 ? .306 : .10;
  for (const [z,tramos] of setos) for (const [a,b] of tramos) {
    const alto = a<260 ? 1.22 : .52, ancho = z<235 ? .49 : .56;
    const base = cota((a+b)/2,z);
    box(borde,'Seto_recortado_I3',X((a+b)/2),base+alto/2,Z(z),(b-a)*S(),alto,ancho,'#496939');
    box(borde,'Copa_seto_I3',X((a+b)/2),base+alto+.035,Z(z),(b-a)*S()-.07,.07,ancho-.06,'#698949');
  }
  for (const [x,z] of [[257,245.6],[319,245.6],[378,245.6],[402,233.85],[434,245.6],
    [474,245.6],[514,233.85],[574,245.6],[609,245.6],[666,235.65],[710,245.6],
    [789,245.6],[846,245.6]]) {
    farolGlobo(borde,'I3',X(x),cota(x,z),Z(z),z<240?0:Math.PI,'CyADtv SV047, SV050–051 y SV054–056');
  }
  for (const [x,z] of [[265,245.6],[437,245.6],[510,233.85]]) {
    const y = cota(x,z);
    box(borde,'Papelera_roja_I3',X(x),y+.33,Z(z),.44,.66,.43,'#b82f32');
    box(borde,'Boca_papelera_I3',X(x),y+.71,Z(z),.40,.10,.39,'#403b36');
    box(borde,'Tapa_blanca_I3',X(x),y+.83,Z(z),.54,.14,.52,'#f0ede1');
  }

  // SV046–047. Sólo color de pavimento. Sin pictogramas, plazas asignadas ni
  // información de accesibilidad en la red o en las fichas de los cajones.
  for (const x of [797,851]) {
    slab(g,[x-2.7,bordeCalzada-3,x+2.7,bordeCalzada],'#d7b849',.310,.008,'Contorno_pintura_I3');
    slab(g,[x-2.4,bordeCalzada-2.72,x+2.4,bordeCalzada-.28],'#309da3',.315,.006,'Pintura_turquesa_I3');
  }
}

// Los bordes amarillos de SV022–034 y SV042–044 siguen el interior del
// contorno arbolado. Dos curvas por cabecera unen los lados longitudinales.
function isletasAdministrativos({THREE,box,material,X,Z},padre,base) {
  const grupo = new THREE.Group();
  grupo.name = 'Isletas_arboladas_administrativos_HP';
  grupo.userData = {approximate:true,historic:true,visualOnly:true,reference:'CyADtv SV022–034 y SV042–044'};
  padre.add(grupo);
  const plano = puntos=>new THREE.Shape(puntos.map(p=>new THREE.Vector2(p.x,-p.y)));
  function borde(puntos,nombre,isleta) {
    const forma = new THREE.ExtrudeGeometry(plano(puntos),{depth:.13,bevelEnabled:false});
    const pieza = new THREE.Mesh(forma,material('#ffca28'));
    pieza.name = nombre;
    pieza.userData = {approximate:true,isleta};
    pieza.rotation.x = -Math.PI/2;
    pieza.position.y = base;
    pieza.receiveShadow = true;
    grupo.add(pieza);
  }
  // El paso n30–n31 queda ya fuera del césped. Ambos laterales de cada
  // isleta unen sus cabeceras sin cortes ni losas sobre el asfalto.
  for (let i=1;i<=jardinesK.length;i++) {
    const j = 2;
    const vertices = parcelasVerdesHHP[i].map(([x,z])=>new THREE.Vector2(X(x),Z(z)));
    const n = vertices.length;
    const normales = vertices.map((a,k)=>{
      const b = vertices[(k+1)%n];
      return new THREE.Vector2(a.y-b.y,b.x-a.x).normalize();
    });
    // Desplazar cada lado paralelamente y unir las esquinas en bisectriz.
    function perfil(retiro) {
      const v = vertices.map((p,k)=>{
        const a = normales[(k+n-1)%n], b = normales[k];
        return p.clone().addScaledVector(a.clone().add(b),retiro/(1+a.dot(b)));
      });
      return v.map((p,k)=>{
        if (![0,1,j,j+1].includes(k)) return [p];
        const tangente = q=>p.clone().addScaledVector(q.clone().sub(p).normalize(),1.05-retiro);
        return new THREE.QuadraticBezierCurve(tangente(v[(k+n-1)%n]),p,tangente(v[(k+1)%n])).getPoints(6);
      });
    }
    const afuera = perfil(.035), dentro = perfil(.335);
    const franja = puntos=>[...puntos(afuera),...puntos(dentro).reverse()];
    for (const k of [0,j]) {
      borde(franja(v=>[...v[k],...v[k+1]]),'Cabezal_amarillo_isleta_HP',i);
    }
    for (const [a,b] of [[1,j],[j+1,n]]) {
      const lado = franja(v=>[v[a].at(-1),...v.slice(a+1,b).flat(),v[b%n][0]]);
      borde(lado,'Guarnicion_amarilla_isleta_HP',i);
    }
  }
  // Postes discretos en tierra entre los troncos. Sin rótulos ni flechas de sentido.
  for (const [x,z] of [[jardinesK[0][0],328],[jardinesK[0][0],266],[jardinesK[1][0],307]]) {
    box(grupo,'Poste_rojo_isleta_HP',X(x),base+1.08,Z(z),.105,2.16,.105,'#b32e32');
  }
}

// La coordenada Z de cada enlace crece del pabellón hacia H. El paso
// estimado junto a HO comprende también la circulación previa n39–n40.
export function pasoBajoEnlaceH(spec,h,longitud,escala){
  if(!['HO_H','HP_H'].includes(spec.id)||!spec.levels.includes(0))return null;
  const oeste=spec.from==='HO',fachada=h.rects[0][oeste?0:2];
  const fin=longitud/2-1-Math.abs(spec.toAnchor[0]-fachada)*escala;
  const ancho=oeste?Math.max(anchoAndadorH,(fachada-746)*escala+1.1):anchoAndadorH;
  if(fin-ancho<=-longitud/2+.25)return null;
  return {inicio:fin-ancho,fin};
}

// Croquis de la vista a 9 px/m. El rectángulo de Serpentina II une el
// andador I3 con el vestíbulo de H. Su piso queda debajo del aro existente.
function pavimentosDeH({THREE,data,slab,S},padre) {
  const h=data.buildings.find(b=>b.id==='H');
  if(!h)return;
  const [izquierda,frente,derecha]=h.rects[0], ancho=anchoAndadorH/S();
  const grupo=new THREE.Group();
  grupo.name='Andador_y_explanada_de_H';
  grupo.userData={approximate:true,reference:'Croquis del frente de H y Serpentina II',ancho:anchoAndadorH};
  padre.add(grupo);
  const losa=(nombre,r)=>slab(grupo,r,terracotaCOSEI,.2125,.225,nombre);
  const eje=(izquierda+derecha)/2;
  losa('Explanada_de_Serpentina_II',[eje-19,andadorHHP[3],eje+19,frente-ancho]);
  losa('Andador_frente_H',[izquierda-ancho,frente-ancho,derecha+ancho,frente]);
  losa('Andador_costado_H_hacia_HO',[izquierda-ancho,frente,izquierda,377.5]);
  losa('Andador_costado_H_hacia_HP',[derecha,frente,derecha+ancho,362.5]);
}

export function construirPaisajeHHP(ctx) {
  const {THREE,world,meshPoly,slab,box,tree,X,Z,S} = ctx;
  const group = new THREE.Group();
  group.name = 'Jardines_y_andador_H_HP';
  group.userData = {approximate:true,reference:'Vista aérea Esri, mapa de CBI y panorama CyADtv en junio de 2019'};
  world.add(group);
  cubiertaBicicletas(ctx,group);
  andadorSanPablo(ctx,group);
  pavimentosDeH(ctx,group);

  const sueloVerde = .27;
  const colores = ['#789851','#6c8751','#759155','#6c8950','#759155'];
  for (const [i, puntos] of parcelasVerdesHHP.entries()) {
    if (puntos===franjaHHP) meshPoly(group,puntos,sueloVerde,colores[0],'Cesped_borde_andador_H_HP');
    else meshPoly(group,puntos,sueloVerde,colores[i],i===0?'Cesped_continuo_H_HP':'Cesped_camellon_H_HP_'+i);
  }

  isletasAdministrativos(ctx,group,sueloVerde);

  const [x0,z0,x1,z1] = andadorHHP;
  const borde = .16/S();
  slab(group,andadorHHP,'#a7a7a0',.302,.086,'Andador_losas_H_HP');
  for (const z of [z0,z1-borde]) {
    slab(group,[x0,z,x1,z+borde],'#c6c5b8',.344,.036,'Borde_concreto_andador_H_HP');
  }

  // Juntas superficiales de las losas, en una sola malla.
  const vertices = [];
  const zu = Z(z0+borde), zv = Z(z1-borde), half = .017;
  for (let x=x0+.92/S(); x<x1-.1; x+=.92/S()) {
    const l=X(x)-half, r=X(x)+half;
    vertices.push(l,.348,zu,l,.348,zv,r,.348,zv,l,.348,zu,r,.348,zv,r,.348,zu);
  }
  const juntas = new THREE.BufferGeometry();
  juntas.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  juntas.computeVertexNormals();
  const malla = new THREE.Mesh(juntas,new THREE.MeshStandardMaterial({color:'#7b7c76',roughness:.96}));
  malla.name = 'Juntas_losas_andador_H_HP';
  malla.receiveShadow = true;
  malla.userData.disposeMaterial = true;
  group.add(malla);

  // El panorama muestra setos interrumpidos hacia el carril, con claros en los cruces.
  for (const [inicio,fin,z] of [[790,813,235.5],[900,919,235.9],[927,934,236.4]]) {
    for (let x=inicio; x<=fin; x+=2.8) {
      slab(group,[x,z-.52,Math.min(x+2.86,fin+.12),z+.52],'#577144',.51,.48,'Seto_bajo_andador_H_HP');
    }
  }

  for (const [index,[px,pz,porte,nuevaPosicion,fijo]] of arboles.entries()) {
    const id=fijo?null:'tree_'+px+'_'+pz;
    const [x,z]=nuevaPosicion&&!ctx.data.elementEdits?.[id]?nuevaPosicion:[px,pz];
    const radio = (.72 + .16 * (index%4))/S();
    const alcorque = Array.from({length:9},(_,i)=>{
      const angulo=i*2*Math.PI/9;
      const bordeIrregular=radio*(.84+.15*Math.sin(i*3+index));
      return [x+Math.cos(angulo)*bordeIrregular,z+Math.sin(angulo)*bordeIrregular];
    });
    meshPoly(group,alcorque,sueloVerde+.008,'#8a7751','Tierra_bajo_copa_H_HP');
    tree(x,z,porte,false,sueloVerde,id);
  }
}

// Gabriel confirma autos en los dos sentidos y una segunda línea amarilla
// junto a la calzada. M003 y M116 sitúan el ramal entre R y W. Las medidas
// son de la maqueta, con la orientación y la escala del croquis del editor.
export function bateriasFrenteW({layout,draw,site,r,S,battery,box,stallW,ejeV3,subtractObstacles}) {
  const [x0,z0,x1,z1]=r, escala=S();
  const x=px=>(px-(x0+x1)/2)*escala, z=pz=>(pz-(z0+z1)/2)*escala;
  function asfalto(a,b,u,v) {
    const area=draw.footprint(x((a+u)/2),z((b+v)/2),(u-a)*escala,(v-b)*escala);
    draw.pavement('Asfalto',area,site,site.hard);
  }
  // Sólo se ensanchan los dos extremos. La franja central deja libres
  // los anexos bajos, el servicio de W y el giro peatonal n32–n47.
  asfalto(x0,z0,x1,249);
  asfalto(x0,249,1210,z1);
  asfalto(1274,249,x1,z1);

  // Seguir el borde oblicuo en tres grupos. Las bocas de los cajones
  // enfrentados miran al mismo pasillo, con entrada por R–W a la derecha.
  const inicio=x(x0)+3.2;
  battery(z(227.8),1,inicio,inicio+4.5*stallW);
  battery(z(230.25),1,inicio+5*stallW+.34,inicio+8.5*stallW+.34);
  // Abrir el desfase en la esquina n32 para el giro hacia la entrada de W.
  battery(z(232.6),1,inicio+9*stallW+1.13,inicio+12.5*stallW+1.13);
  battery(z(250.2),-1,inicio,inicio+4.5*stallW);
  battery(z(250.2),-1,x(1277.6),x(x1)-1.55);

  // Pintura a ras de suelo. El eje peatonal n48–n49 puede atravesarla.
  // El borde de este tramo del colector está a ocho px de su eje.
  const a=x0+.35,b=x1-.35;
  const za=z(ejeV3(a)+8)+.65,zb=z(ejeV3(b)+8)+.65;
  const cx=(x(a)+x(b))/2,cz=(za+zb)/2,dx=x(b)-x(a),dz=zb-za;
  const ancho=.44;
  const envolvente=draw.footprint(cx,cz,dx+.05,Math.abs(dz)+ancho);
  if(!subtractObstacles(envolvente,site.paved,.002).length) {
    const linea=box(layout,'Linea_amarilla_W',cx,.317,cz,Math.hypot(dx,dz),.022,ancho,'#ffcb21');
    linea.rotation.y=-Math.atan2(dz,dx);
    linea.userData={pintura:true,peatonal:true,approximate:true};
  }
}
