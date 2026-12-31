// Ubicación aproximada sobre el croquis invertido de Gabriel. Las dos
// referencias distinguen un rótulo manuscrito, refugios, cuencos y piedra.
// Posiciones internas y gatos ilustrativos. No se modifica la red peatonal.
export function crearVillaMiau({THREE,material,data,X,Z}) {
  const villa=new THREE.Group();
  villa.name='Villa_Miau';
  villa.userData={approximate:true,reference:'Croquis, fotografía del letrero e ilustración de Villa Miau facilitados por Gabriel'};
  villa.position.set(X(795),.1,Z(156));
  const [a,b]=data.site;
  const pendiente=(b[1]-a[1])/(b[0]-a[0]);
  villa.rotation.y=-Math.atan(pendiente);
  const distancia=(156-a[1]-pendiente*(795-a[0]))*data.metersPerPixel*Math.cos(villa.rotation.y);
  const v=(x,y,z)=>new THREE.Vector3(x,y,z);
  const cubo=new THREE.BoxGeometry(), esfera=new THREE.SphereGeometry(1,12,8);
  const cilindro=new THREE.CylinderGeometry(1,1,1,12);
  function grupo(padre,nombre,x,y,z,angulo=0) {
    const g=new THREE.Group();
    g.name=nombre;
    g.position.set(x,y,z);
    g.rotation.y=angulo;
    padre.add(g);
    return g;
  }
  function pieza(g,nombre,geo,color,x,y,z,ancho=1,alto=1,fondo=1) {
    const m=new THREE.Mesh(geo,material(color));
    m.name=nombre;
    m.position.set(x,y,z);
    m.scale.set(ancho,alto,fondo);
    m.castShadow=m.receiveShadow=true;
    g.add(m);
    return m;
  }
  const caja=(g,n,c,x,y,z,w,h,d)=>pieza(g,n,cubo,c,x,y,z,w,h,d);
  const ovalo=(g,n,c,x,y,z,w,h,d)=>pieza(g,n,esfera,c,x,y,z,w,h,d);
  const disco=(g,n,c,x,y,z,r,h)=>pieza(g,n,cilindro,c,x,y,z,r,h,r);
  function curva(g,n,c,r,puntos,segmentos=12) {
    const eje=new THREE.CatmullRomCurve3(puntos.map(p=>v(...p)));
    return pieza(g,n,new THREE.TubeGeometry(eje,segmentos,r,7,false),c,0,0,0);
  }
  function relieve(g,n,c,perfil,x,y,z,d) {
    return pieza(g,n,new THREE.ExtrudeGeometry(perfil,{depth:d,bevelEnabled:false,curveSegments:8}),c,x,y,z);
  }

  // Revestimiento sobre la cara interior de los paneles de cierre existentes.
  // Cada piedra ocupa su celda de Voronoi, con una junta delgada de mortero.
  let semilla=795156;
  const azar=()=>((semilla=Math.imul(semilla,1664525)+1013904223>>>0)/4294967296);
  const pared=grupo(villa,'Villa_Miau_piedra_gris',0,0,.17-distancia);
  const piedras=['#878780','#a7a59d','#9da19d','#858f94','#b7b4aa','#96948e'];
  const zonas=piedras.map(()=>[]), centros=[];
  for(let i=0;i<17;i++)for(let j=0;j<4;j++)
    centros.push([-4.1+(i+.12+.76*azar())*.45,(j+.1+.8*azar())*.41]);
  for(const [x,y] of centros) {
    let pol=[[-4.1,.012],[3.55,.012],[3.55,1.635],[-4.1,1.635]];
    for(const [u,w] of centros) {
      if(x===u&&y===w)continue;
      const lado=([px,py])=>(px-(x+u)/2)*(u-x)+(py-(y+w)/2)*(w-y);
      pol=pol.flatMap((p,i)=>{
        const q=pol[(i+1)%pol.length],dp=lado(p),dq=lado(q),salida=dp<=0?[p]:[];
        if((dp<=0)!==(dq<=0))salida.push(p.map((a,k)=>a+(q[k]-a)*dp/(dp-dq)));
        return salida;
      });
    }
    const celda=pol.map(([px,py])=>new THREE.Vector2(x+(px-x)*.958,y+(py-y)*.958));
    zonas[Math.floor(azar()*zonas.length)].push(new THREE.Shape(celda));
  }
  zonas.forEach((formas,i)=>pieza(pared,'Villa_Miau_lajas',new THREE.ShapeGeometry(formas),piedras[i],0,0,.002));

  // Letras de trazo oscuro modeladas en el frente. Se conservan también
  // al exportar el GLB sin fuentes, texturas ni lienzos del navegador.
  const poste=grupo(villa,'Villa_Miau_poste_oxidado',0,0,0);
  disco(poste,'Fuste_acero_oxidado','#845037',0,1.2,0,.105,2.4);
  for(const [i,r] of [[0,.21],[1,1.4],[2,2.3],[3,3.8],[4,5.35]]) {
    const chapa=new THREE.CylinderGeometry(.106,.106,2.4,5,1,true,r,.23+i*.06);
    pieza(poste,'Patina_del_poste',chapa,['#986443','#694433','#a06c46','#76472c','#a87652'][i],0,1.2,0);
  }
  for(const y of [.44,1.18,2.36])disco(poste,'Cincho_del_poste','#493e32',0,y,0,.109,.018);
  const letrero=grupo(poste,'Villa_Miau_letrero',0,1.19,.118);
  letrero.rotation.z=-.043;
  const placa=new THREE.Shape();
  placa.moveTo(-.35,-.1);placa.lineTo(.35,-.1);placa.quadraticCurveTo(.37,-.1,.37,-.08);
  placa.lineTo(.37,.08);placa.quadraticCurveTo(.37,.1,.35,.1);placa.lineTo(-.35,.1);
  placa.quadraticCurveTo(-.37,.1,-.37,.08);placa.lineTo(-.37,-.08);placa.quadraticCurveTo(-.37,-.1,-.35,-.1);
  relieve(letrero,'Villa_Miau_placa_blanca','#fffaf0',placa,0,0,-.01,.014);
  const trazos={
    V:[[[0,1],[.38,0],[.72,1]]],
    i:[[[.06,.62],[.04,0]],[[.06,.88],[.06,.83]]],
    l:[[[.07,1],[.04,.03]]],
    a:[[[.06,.57],[.18,.65],[.36,.65],[.47,.53],[.46,.01]],[[.46,.39],[.25,.42],[.09,.35],[.03,.21],[.08,.07],[.24,.02],[.43,.15]]],
    M:[[[0,0],[.06,1],[.42,.37],[.8,1],[.81,0]]],
    u:[[[.05,.64],[.03,.16],[.1,.03],[.28,0],[.47,.15],[.48,.64]],[[.47,.17],[.47,0]]],
  };
  let avance=-.323;
  const tinta=[];
  for(const letra of 'Villa Miau') {
    if(letra===' '){avance+=.047;continue;}
    for(const puntos of trazos[letra]) {
      let previo;
      for(const [x,y] of puntos) {
        const p=new THREE.Vector2(avance+.106*x,-.059+.125*y);
        const punto=new THREE.Shape();
        punto.absarc(p.x,p.y,.0066,0,Math.PI*2,false);
        tinta.push(punto);
        if(previo) {
          const d=p.clone().sub(previo).normalize(),n=new THREE.Vector2(-d.y,d.x).multiplyScalar(.0066);
          tinta.push(new THREE.Shape([previo.clone().add(n),p.clone().add(n),p.clone().sub(n),previo.clone().sub(n)]));
        }
        previo=p;
      }
    }
    avance+=.106*({V:.72,i:.1,l:.1,a:.5,M:.81,u:.5}[letra])+.026;
  }
  pieza(letrero,'Villa_Miau_texto',new THREE.ShapeGeometry(tinta,4),'#352637',0,0,.006);
  for(const lado of [-1,1])ovalo(letrero,'Remache_del_letrero','#855334',lado*.352,.018,.005,.006,.006,.003);

  // Refugios con frente recortado y cubierta semicilíndrica.
  function refugio(x,z,color,giro) {
    const casa=grupo(villa,'Villa_Miau_refugio',x,0,z,giro);
    function arco(perfil,r,y) {
      const h=Math.abs(r),k=.55228475*r;
      perfil.bezierCurveTo(-r,y+Math.abs(k),-k,y+h,0,y+h);
      perfil.bezierCurveTo(k,y+h,r,y+Math.abs(k),r,y);
    }
    const techo=new THREE.Shape();
    techo.moveTo(-.351,.267);techo.lineTo(-.351,.333);
    arco(techo,.351,.333);
    techo.lineTo(.351,.267);techo.lineTo(.315,.267);techo.lineTo(.315,.333);
    arco(techo,-.315,.333);
    techo.lineTo(-.315,.267);techo.closePath();
    relieve(casa,'Cubierta_curva_del_refugio',color,techo,0,0,-.42,.84);
    const fondo=new THREE.Shape();
    fondo.moveTo(-.316,.27);fondo.lineTo(-.316,.333);arco(fondo,.316,.333);
    fondo.lineTo(.316,.27);fondo.closePath();
    relieve(casa,'Fondo_del_refugio','#443a34',fondo,0,0,-.407,.03);
    const frente=new THREE.Shape();
    frente.moveTo(-.318,.27);frente.lineTo(-.318,.333);arco(frente,.318,.333);
    frente.lineTo(.318,.27);frente.lineTo(.157,.27);frente.lineTo(.157,.348);
    arco(frente,-.157,.348);frente.lineTo(-.157,.27);frente.closePath();
    relieve(casa,'Frente_con_vano_arqueado',color,frente,0,0,.371,.036);
    const gris='#474347';
    caja(casa,'Base_del_refugio',gris,0,.049,0,.62,.098,.766);
    caja(casa,'Fondo_de_la_base',gris,0,.175,-.368,.63,.195,.04);
    for(const l of [-1,1]){
      caja(casa,'Costado_del_refugio',gris,l*.304,.175,0,.04,.195,.768);
      caja(casa,'Jamba_del_refugio',gris,l*.24,.175,.364,.166,.195,.046);
    }
    caja(casa,'Manta_del_refugio','#8c6959',0,.106,0,.55,.034,.732);
  }
  refugio(.60,-1.71,'#f2d6a6',-.12);
  refugio(1.48,-1.65,'#d66d34',-.17);

  function cuenco(x,z,color,agua) {
    const g=grupo(villa,'Villa_Miau_cuenco',x,0,z);
    pieza(g,'Cuenco',new THREE.CylinderGeometry(.136,.106,.09,16,1,true),color,0,.047,0);
    pieza(g,'Borde_redondeado',new THREE.TorusGeometry(.136,.011,6,18),color,0,.092,0).rotation.x=Math.PI/2;
    disco(g,agua?'Agua':'Alimento',agua?'#88bdd1':'#8c5633',0,.073,0,.124,.008);
    if(!agua)for(let i=0;i<21;i++){
      const t=i*2.4,r=.023*Math.sqrt(i);
      ovalo(g,'Croqueta',i%2?'#a46639':'#bf894c',Math.sin(t)*r,.08,Math.cos(t)*r,.017,.012,.017);
    }
  }
  cuenco(-.34,.27,'#2a7498',true);
  cuenco(.022,.34,'#257e65',false);
  cuenco(1.25,-.16,'#408db5',true);

  // Postura sentada, paso y descanso, con las cabezas orientadas al jardín.
  const crema='#fff0d4',nariz='#bd7067',negro='#282732';
  const oreja=new THREE.ConeGeometry(1,1,5);
  function gato(nombre,x,z,giro,pelaje,marca,pose,escala) {
    const g=grupo(villa,'Villa_Miau_gato_'+nombre,x,0,z,giro);
    g.scale.setScalar(escala);
    const anda=pose==='paso',duerme=pose==='descanso';
    const formas=(n,c,...args)=>ovalo(g,n,c,...args);
    if(anda) {
      formas('Lomo',pelaje,0,.227,-.06,.105,.108,.222);
      formas('Pecho',crema,0,.215,.099,.082,.098,.083);
      for(const s of [-1,1])for(const pata of [-1,1]){
        const d=pata*.146-.056+s*pata*.042;
        formas('Pata',pelaje,s*.059,.131,d,.038,.119,.042).rotation.x=-s*pata*.32;
        formas('Calcetin',crema,s*.059,.029,d+s*pata*.026+.016,.038,.029,.054);
      }
      curva(g,'Cola_en_alto',pelaje,.028,[[0,.23,-.225],[0,.31,-.364],[.055,.47,-.402],[.08,.571,-.34],[.08,.55,-.28]]);
      formas('Punta_de_la_cola',crema,.08,.55,-.28,.029,.03,.028);
    } else if(duerme) {
      formas('Lomo',pelaje,0,.105,0,.208,.109,.152);
      formas('Manos',crema,-.065,.032,.122,.088,.032,.065);
      curva(g,'Cola_recogida',marca,.035,[[.151,.107,-.04],[.19,.077,.087],[.106,.046,.174],[-.003,.035,.191]]);
    } else {
      formas('Lomo',pelaje,0,.196,-.032,.11,.193,.126).rotation.x=.31;
      formas('Pechera',crema,0,.231,.06,.083,.128,.076);
      for(const s of [-1,1]){
        formas('Anca',pelaje,s*.081,.092,-.059,.078,.091,.103);
        formas('Pata_delantera',pelaje,s*.046,.12,.083,.038,.113,.05);
        formas('Mano',crema,s*.046,.027,.114,.044,.027,.058);
      }
      curva(g,'Cola_curva',pelaje,.03,[[-.05,.09,-.125],[-.18,.056,-.158],[-.271,.033,-.07],[-.26,.035,.073],[-.185,.035,.12]]);
      formas('Punta_de_la_cola',crema,-.185,.035,.12,.03,.03,.032);
    }
    const cabeza=grupo(g,'Cabeza',duerme?-.099:0,anda?.332:duerme?.147:.386,anda?.151:duerme?.099:.065,
      anda?.81:duerme?.12:-.25);
    cabeza.rotation.x=duerme?.12:-.27;
    cabeza.rotation.z=duerme?-.3:.085;
    const cara=(n,c,...args)=>ovalo(cabeza,n,c,...args);
    cara('Cabeza_redonda',pelaje,0,0,0,.111,.095,.092);
    cara('Barbilla',crema,0,-.049,.061,.052,.034,.034);
    for(const lado of [-1,1]){
      const o=pieza(cabeza,'Oreja',oreja,pelaje,lado*.071,.083,0,.052,.117,.043);
      o.rotation.z=-lado*.33;
      pieza(cabeza,'Interior_de_oreja',oreja,'#df998e',lado*.073,.088,.018,.033,.075,.033).rotation.z=o.rotation.z;
      if(duerme)cara('Parpado',negro,lado*.046,0,.084,.019,.004,.004).rotation.z=lado*.17;
      else {
        cara('Iris',anda?'#bdcd7c':'#b1bc67',lado*.044,.014,.081,.021,.021,.01);
        cara('Pupila','#201e1d',lado*.044,.014,.088,.012,.017,.008);
        cara('Brillo','#fffdf1',lado*.044-.005,.022,.095,.004,.004,.003);
      }
      cara('Hocico',crema,lado*.021,-.024,.085,.03,.025,.022);
      for(const h of [-1,1]){
        const bigote=pieza(cabeza,'Bigote',cilindro,'#f8ead6',lado*.081,-.031+.011*h,.097,.0013,.094,.0013);
        bigote.rotation.z=lado*(Math.PI/2-.135*h);
      }
      if(!anda)cara('Rayas_en_la_frente',marca,lado*.038,.063,.055,.008,.029,.015).rotation.x=-.68;
    }
    cara('Nariz',nariz,0,-.014,.108,.013,.009,.007);
    if(!anda)cara('Raya_central',marca,0,.066,.061,.009,.029,.014).rotation.x=-.71;
    return g;
  }
  gato('atigrado',-.601,.575,.48,'#d58a44','#975530','sentado',1.02);
  gato('negro_y_blanco',.591,.599,-1.11,'#33313c',crema,'paso',1.01);
  gato('gris',1.71,-.691,.06,'#929799','#626371','descanso',1.02);
  gato('carey_claro',-.584,-.929,.23,'#eee1cc','#af805f','sentado',.82);

  // Tierra, hojas sueltas y matas bajas entre los árboles de la maqueta.
  const terreno=grupo(villa,'Villa_Miau_suelo',0,0,0);
  for(const [x,z,r,d] of [[.95,-1.5,1.32,.82],[-.6,-.23,.86,.79],[.22,.23,.97,.57]]) {
    const suelo=disco(terreno,'Suelo_de_tierra','#8c795e',x,.002,z,r,.006);
    suelo.scale.z=d;
  }
  const hojas=['#afa55e','#a58149','#b3ac73','#7b8646'];
  for(let i=0;i<4;i++){
    const formas=[];
    for(let j=0;j<30;j++){
      const x=azar()*4.6-2.25,z=azar()*3.7-1.48,d=azar()*Math.PI;
      const vertices=[[.04,0],[0,.015],[-.04,0],[0,-.015]].map(([u,w])=>
        new THREE.Vector2(x+u*Math.cos(d)-w*Math.sin(d),z+u*Math.sin(d)+w*Math.cos(d)));
      formas.push(new THREE.Shape(vertices));
    }
    const m=pieza(terreno,'Hojarasca',new THREE.ShapeGeometry(formas),hojas[i],0,.008+i*.0003,0);
    m.rotation.x=-Math.PI/2;
    m.castShadow=false;
  }
  return villa;
}
