import {semianchoSalidaBPx as semianchoPasoPx} from 'route-space';

const trazos = [
  { puerta: 'V1', nodos: ['n125', 'n126', 'n127', 'n128', 'n129', 'n24'], ancho: 2.7 },
  { puerta: 'P1', nodos: ['n1', 'n2'], ancho: 2.7 },
  { puerta: 'P2', nodos: ['n7', 'n8', 'n136', 'n9'], ancho: 3.15 },
  { puerta: 'P3', nodos: ['n93', 'n22'], ancho: 3.25 },
];

const referenciaCubiertaB = 'https://congresointernacionaldequimica.azc.uam.mx/extra/documentos/libro_resumenes_2018.pdf#page=38';

export function contornoDeAndador(eje, ancho) {
  const mitad = ancho / 2;
  const normales = eje.slice(1).map(([x, z], i) => {
    const dx = x - eje[i][0], dz = z - eje[i][1];
    const longitud = Math.hypot(dx, dz);
    return [-dz / longitud, dx / longitud];
  });
  const lados = [-1, 1].map(lado => eje.map(([x, z], i) => {
    const anterior = normales[Math.max(0, i - 1)];
    const siguiente = normales[Math.min(i, normales.length - 1)];
    const producto = anterior[0] * siguiente[0] + anterior[1] * siguiente[1];
    const distancia = lado * mitad / (1 + producto);
    return [
      x + distancia * (anterior[0] + siguiente[0]),
      z + distancia * (anterior[1] + siguiente[1]),
    ];
  }));
  return lados[0].concat(lados[1].reverse());
}

function cortarEnLimite(contorno, eje, valor, lado) {
  return contorno.flatMap((a, i) => {
    const b = contorno[(i + 1) % contorno.length];
    const da = (a[eje] - valor) * lado, db = (b[eje] - valor) * lado;
    const dentro = da >= -1e-8;
    if (dentro === (db >= -1e-8)) return dentro ? [a] : [];
    const q = da / (da - db);
    const cruce = a.map((c, j) => c + q * (b[j] - c));
    return dentro ? [a, cruce] : [cruce];
  });
}

function construirCubiertaPuerta4({THREE, grupo, data, porId, aCroquis}) {
  const nodos = ['n3', 'n4'];
  if (!nodos.every(id => porId.has(id))) return;
  const punto = id => {
    const {x, z} = porId.get(id);
    return [x, z];
  };
  // La lámina sigue la recta desde San Pablo hasta antes del cruce de Puerta 5.
  const [inicio, fin] = nodos.map(punto);
  const longitud = Math.hypot(fin[0] - inicio[0], fin[1] - inicio[1]);
  if (longitud <= .6) return;
  const ux = (fin[0] - inicio[0]) / longitud, uz = (fin[1] - inicio[1]) / longitud;
  const retiro = .30;
  const eje = [[inicio[0] + retiro * ux, inicio[1] + retiro * uz],
    [fin[0] - retiro * ux, fin[1] - retiro * uz]];
  // El vestíbulo de B termina en la fila 491 del croquis. El ancho del
  // piso y el del acceso al jardín son independientes del vano del portón.
  const escala = data.metersPerPixel;
  const anchoPaso = 2 * semianchoPasoPx * escala;
  const anchoCubierta = 8.30, distanciaPoste = 3.70;
  const aleroBajo = 3.12, aleroAlto = 3.32;
  const suelo = .307;
  // La lámina cubre el ancho del piso. Su extremo interior queda antes
  // de la boca del ramal hacia Puerta 5, que mide seis píxeles de ancho.
  const semianchoP5Px = 3;
  const largoTerracota = Math.min(longitud - retiro - semianchoP5Px * escala - .10, 32);
  if (largoTerracota <= 0) return;
  const cubierta = new THREE.Group();
  cubierta.name = 'Andador_techado_Puerta_4_Edificio_B';
  cubierta.userData = {
    reference: referenciaCubiertaB, approximate: true, acceso: 'P1', edificio: 'B',
    nodos, anchoPaso, anchoCubierta, largoTerracota,
    detalle: 'Láminas terracota en la salida a Av. San Pablo. El camino sigue recto al vestíbulo de B.'
  };
  grupo.add(cubierta);

  // Cada sección transversal conecta los dos aleros del mismo paño.
  const contorno = contornoDeAndador(eje, anchoCubierta);
  const [x0, z0] = contorno[0], [x3, z3] = contorno[3];
  function seccion(avance, relieve = 0) {
    const dx = ux * avance, dz = uz * avance;
    return [[x0 + dx, aleroBajo + relieve, z0 + dz], [x3 + dx, aleroAlto + relieve, z3 + dz]];
  }
  function paño(nombre, color, secciones) {
    const posiciones = [];
    for (let i = 1; i < secciones.length; i++) {
      const [a, b] = secciones[i - 1], [c, d] = secciones[i];
      posiciones.push(...a, ...b, ...c, ...b, ...d, ...c);
    }
    const lamina = new THREE.BufferGeometry();
    lamina.setAttribute('position', new THREE.Float32BufferAttribute(posiciones, 3));
    lamina.computeVertexNormals();
    const techo = new THREE.Mesh(lamina,
      new THREE.MeshStandardMaterial({color, roughness: .67, side: THREE.DoubleSide}));
    techo.name = nombre;
    techo.castShadow = techo.receiveShadow = true;
    techo.userData.disposeMaterial = true;
    cubierta.add(techo);
  }
  const pliegues = Math.max(1, Math.round(largoTerracota / .33));
  const paso = largoTerracota / pliegues;
  const secciones = [seccion(0)];
  for (let i = 0; i < pliegues; i++) {
    secciones.push(seccion((i + .31) * paso), seccion((i + .42) * paso, .032),
      seccion((i + .58) * paso, .032), seccion((i + .69) * paso));
  }
  secciones.push(seccion(largoTerracota));
  paño('B_laminas_terracota_salida_San_Pablo', '#9b5245', secciones);

  const numPaños = cubierta.children.length;
  const geometriaBarra = new THREE.BoxGeometry(1, 1, 1);
  const acero = new THREE.MeshStandardMaterial({color: '#902f31', roughness: .56, metalness: .25});
  function barra(nombre, x, y, z, largo, alto, fondo) {
    const pieza = new THREE.Mesh(geometriaBarra, acero);
    pieza.name = nombre;
    pieza.position.set(x, y, z);
    pieza.scale.set(largo, alto, fondo);
    pieza.castShadow = true;
    if (cubierta.children.length === numPaños) pieza.userData.disposeMaterial = true;
    cubierta.add(pieza);
    return pieza;
  }
  const [x, z] = eje[0];
  const pendiente = (aleroAlto - aleroBajo) / anchoCubierta;
  const alturaEje = (aleroAlto + aleroBajo) / 2;
  const giro = -Math.atan2(uz, ux);
  // Las dos correas longitudinales reciben los perfiles transversales
  // y dejan el centro despejado. Cada pie descansa dentro de la losa.
  for (const lado of [-1, 1]) {
    const t = lado * distanciaPoste;
    const correa = barra('B_correa_lateral_de_cubierta', x + ux*largoTerracota/2 - uz*t,
      alturaEje + t*pendiente - .18, z + uz*largoTerracota/2 + ux*t, largoTerracota, .10, .10);
    correa.rotation.y = giro;
  }
  const disco = new THREE.CylinderGeometry(.245, .245, .048, 20);
  const opal = new THREE.MeshStandardMaterial({color:'#fff5df',roughness:.63});
  const vanos = Math.max(1, Math.round(largoTerracota / 5.4));
  const separacion = vanos > 1 ? Math.min(5.4, (largoTerracota - 1.5) / (vanos-1)) : 0;
  for (let i = 0; i < vanos; i++) {
    const avance = largoTerracota / 2 + (i - (vanos-1)/2) * separacion;
    const cx = x + avance * ux, cz = z + avance * uz;
    const perfil = barra('B_perfil_transversal_de_cubierta', cx, alturaEje - .07, cz,
      .085, .12, Math.hypot(anchoCubierta, aleroAlto - aleroBajo));
    perfil.rotation.set(-Math.atan(pendiente), giro, 0, 'YXZ');
    for (const lado of [-1, 1]) {
      const t = lado * distanciaPoste, px = cx - uz*t, pz = cz + ux*t;
      const altoPoste = alturaEje + t*pendiente - .23 - suelo;
      barra('B_poste_lateral_del_andador', px, suelo + altoPoste / 2, pz, .09, altoPoste, .09).rotation.y = giro;
      // La riostra abre hacia la correa en el plano de cada hilera.
      const sentido = avance < largoTerracota/2 ? 1 : -1;
      const alto = altoPoste - .36, salida = sentido * .65;
      const medio = sentido * .071 + salida / 2;
      const riostra = barra('B_riostra_lateral_del_andador', px + ux*medio, suelo + .35 + alto/2,
        pz + uz*medio, .054, Math.hypot(alto, salida), .054);
      riostra.rotation.set(0, giro, -Math.atan2(salida, alto), 'YXZ');
    }
    barra('B_soporte_lampara_del_andador', cx, alturaEje - .164, cz, .19, .068, .21).rotation.y = giro;
    // El visor nocturno y el entorno móvil comparten el nombre del difusor.
    const luz = new THREE.Mesh(disco, opal);
    luz.name = 'Luminaria';
    luz.position.set(cx, alturaEje - .222, cz);
    if (i === 0) luz.userData.disposeMaterial = true;
    cubierta.add(luz);
  }

  // La corrección de Gabriel alinea el eje con el portón de San Pablo
  // (fila 482) y conserva la columna 159 para el ramal a Puerta 5.
  const b = data.buildings.find(edificio => edificio.id === 'B');
  if (!b || !porId.has('n2')) return;
  const oeste = b.rects[0][0] + (b.offsetX || 0) / escala;
  const norte = b.rects[0][1] + (b.offsetZ || 0) / escala;
  const [umbral] = aCroquis(punto('n2'));
  const [inicioX, fila] = aCroquis(inicio);
  const [columna] = aCroquis(fin);
  const frente = fila - semianchoPasoPx, fondo = fila + semianchoPasoPx;
  // Ambos bordes llegan rectos al vano de B, incluso tras el empalme en T.
  const llegada = [[inicioX,frente], [oeste,frente], [oeste,fondo], [inicioX,fondo]];

  function losa(nombre, contorno, nodosPiso, ancho, desnivel, color='#d5cbb1') {
    const forma = new THREE.Shape(contorno.map(([x,z]) => new THREE.Vector2((x-895)*escala, (390-z)*escala)));
    const espesor = .25;
    const geo = new THREE.ExtrudeGeometry(forma, {depth: espesor, bevelEnabled: false});
    const p = geo.attributes.position;
    // Ajustar las caras comunes a las cotas de las banquetas, sin escalón.
    for (let i=0; i<p.count; i++) p.setZ(i,p.getZ(i)+desnivel(p.getX(i),-p.getY(i)));
    geo.computeVertexNormals();
    const piso = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({color, roughness: .88}));
    piso.name = nombre;
    piso.rotation.x = -Math.PI / 2;
    piso.position.y = suelo - espesor;
    piso.receiveShadow = true;
    piso.userData = { approximate:true, nodos:nodosPiso, ancho, referencia:referenciaCubiertaB, disposeMaterial:true };
    grupo.add(piso);
  }
  losa('B_ensanche_tras_Puerta_4', [[umbral,frente], [inicioX,frente], [inicioX,fondo], [umbral,fondo]],
    ['n2','n3'], anchoPaso, x => x < inicio[0]-.01 ? .351-suelo : 0);
  losa('Andador_enrasado_de_llegada_al_B', llegada, [...nodos,'n134'], anchoPaso, () => 0);
  // Llegada exterior al tapial por el jardín entre A y B, a nivel de la galería.
  if (porId.has('n25') && porId.has('n26')) {
    const [xA,zA] = punto('n26'), [xB] = punto('n25');
    const anchoJardin = 2.7;
    const acceso = contornoDeAndador([[xA,zA-.08], [xB,(norte-390)*escala]], anchoJardin);
    losa('Llegada_exterior_jardin_A', acceso.map(aCroquis), ['n25','n26'], anchoJardin, () => 0, '#b5a68b');
  }
  if (!porId.has('n136')) return;
  const [x5,z5] = punto('n136'), anchoP5 = trazos.find(t => t.puerta === 'P2').ancho;
  const [finalX,finalZ] = aCroquis([x5,z5-anchoP5/2]);
  const ramal = [[columna-semianchoP5Px,fondo], [columna+semianchoP5Px,fondo],
    [finalX+semianchoP5Px,finalZ], [finalX-semianchoP5Px,finalZ]];
  losa('B_andador_hacia_Puerta_5', ramal, ['n4','n136'], 2*semianchoP5Px*escala,
    (x,z) => z > z5-anchoP5 ? .351-suelo : 0);
}

export function construirCaminosDePuertas({ THREE, world, data, net, meshPoly, vanos, acabadoVehicular }) {
  const grupo = new THREE.Group();
  grupo.name = 'Conexiones_peatonales_de_las_puertas';
  world.add(grupo);

  const escala = data.metersPerPixel;
  const aCroquis = ([x, z]) => [895 + x / escala, 390 + z / escala];
  const porId = new Map(net.nodos.map(nodo => [nodo.id, nodo]));
  for (const { puerta, nodos, ancho } of trazos) {
    if (!nodos.every(id => porId.has(id))) continue;
    const eje = nodos.map(id => {
      const { x, z } = porId.get(id);
      return [x, z];
    });
    const [x, z] = eje[0];
    const desdeEje5 = puerta === 'P3';
    const banqueta = desdeEje5 ? [x, z + 6 * escala] : [x - 12 * escala, z];
    const apoyaEnPuerta = desdeEje5 ? [x, z - .46] : [x + .46, z];

    const huella = contornoDeAndador(
      [banqueta, ...eje].filter(([ax, az], i, puntos) =>
        i === 0 || Math.hypot(ax - puntos[i - 1][0], az - puntos[i - 1][1]) > .01),
      ancho,
    );
    const interior = contornoDeAndador(eje, ancho);
    const exterior = contornoDeAndador([banqueta, apoyaEnPuerta], ancho);
    const pavimento = meshPoly(grupo, interior.map(aCroquis), .351, '#c1bcad', 'Andador_Puerta_' + puerta);
    pavimento.userData = { ancho, nodos, huellaXZ: huella };
    const delantal = meshPoly(grupo, exterior.map(aCroquis), .345, '#c5beb0', 'Banqueta_Puerta_' + puerta);
    delantal.userData.fueraDelPredio = true;

    // Un solo acabado atraviesa el encuentro banqueta–andador. Se despieza
    // en el límite del croquis para no ampliar la huella en el plano 2D.
    const primero = eje[1];
    const largoInicial = Math.hypot(primero[0] - x, primero[1] - z);
    const direccion = largoInicial > .02
      ? [(primero[0] - x) / largoInicial, (primero[1] - z) / largoInicial] : null;
    const frente = [banqueta[0] + .65 * (x - banqueta[0]), banqueta[1] + .65 * (z - banqueta[1])];
    if (direccion) {
      const profundidad = Math.min(.45 * largoInicial, puerta === 'V1' ? 1.6 : .95);
      const finDelUmbral = [x + profundidad * direccion[0], z + profundidad * direccion[1]];
      const huellaUmbral = contornoDeAndador([frente, [x, z], finDelUmbral], ancho - .21);
      for (const esExterior of [true, false]) {
        const nombre = (esExterior ? 'Boca_banqueta_' : 'Transicion_enrasada_del_acceso_') + puerta;
        const lado = esExterior === desdeEje5 ? 1 : -1;
        const huella = cortarEnLimite(huellaUmbral, desdeEje5 ? 1 : 0, desdeEje5 ? z : x, lado);
        if (huella.length < 3) continue;
        const umbral = meshPoly(grupo, huella.map(aCroquis), .355, '#c8c1ae', nombre);
        umbral.userData = {acceso: puerta, approximate: true, fueraDelPredio: esExterior};
      }
    }

    // La banqueta y el vano se distinguen mediante juntas superficiales.
    // Las juntas se acomodan en el ancho actual y quedan libres de resaltes.
    const distancia = Math.hypot(x - banqueta[0], z - banqueta[1]);
    const trazaBanqueta = puerta === 'V1' || puerta === 'P1' || puerta === 'P2';
    if (trazaBanqueta) {
      const hombro = (ancho - .16) / 2;
      for (let avance = .75; avance < distancia - .45; avance += 1.35) {
        const centro = [banqueta[0] + avance, z];
        const junta = [
          [centro[0] - .023, z - hombro], [centro[0] + .023, z - hombro],
          [centro[0] + .023, z + hombro], [centro[0] - .023, z + hombro],
        ];
        meshPoly(grupo, junta.map(aCroquis), .348, '#928c7e', 'Junta_banqueta_' + puerta)
          .userData.fueraDelPredio = true;
      }
      if (puerta === 'V1') {
        // Street View, enero 2025: remate amarillo a ambos lados de la entrada.
        // Las dos trazas terminan antes del borde peatonal.
        const calle = banqueta[0] - .14;
        for (const lado of [-1, 1]) {
          const z0 = z + lado * (ancho / 2 + .20);
          const z1 = z + lado * (ancho / 2 + 3.15);
          meshPoly(grupo, [[calle-.09,z0],[calle+.09,z0],[calle+.09,z1],[calle-.09,z1]].map(aCroquis),
            .349, '#bb9b45', 'Remate_amarillo_de_banqueta_Puerta_2').userData.fueraDelPredio = true;
        }
      }
    }
  }

  construirCubiertaPuerta4({THREE, grupo, data, porId, aCroquis});

  // Puerta 7 está documentada para circulación vehicular. Su entrada enlaza
  // la abertura del cierre con el carril interior junto a R.
  const puerta7 = vanos.find(vano => vano.id === 'V3');
  const gate = data.gates.find(puerta => puerta.id === 'V3');
  if (!puerta7 || !gate) return;
  const [a, b] = puerta7.extremosXZ;
  const umbral = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const calle = [umbral[0], umbral[1] - 4 * escala];
  const carril = [(gate.x - 895) * escala, (gate.y - 390) * escala];
  const llegada = [(gate.x - 904) * escala, carril[1]];
  const huella = contornoDeAndador([calle, umbral, carril, llegada], 5.3);
  const pavimento = meshPoly(grupo, huella.map(aCroquis),
    acabadoVehicular.y, acabadoVehicular.color, 'Continuidad_vehicular_Puerta_7');
  const superficieEstacionamiento = THREE.ShapeUtils.triangulateShape(huella.map(([x,z])=>new THREE.Vector2(x,z)),[])
    .map(cara=>cara.map(i=>({x:huella[i][0],z:huella[i][1]})));
  pavimento.userData = { acceso: 'V3', modo: 'vehicle', approximate: true, superficieEstacionamiento };

  // El encuentro inmediato se lee como un vado, no como un andador nuevo.
  // Las dos franjas quedan dentro del carril y no colocan resaltes.
  const dx = carril[0] - umbral[0], dz = carril[1] - umbral[1];
  const largo = Math.hypot(dx, dz);
  if (largo < 3.55) return;
  const u = dx / largo, v = dz / largo;
  for (const lado of [-1, 1]) {
    const paralelo = 2.24 * lado;
    const [inicio, fin] = [.79, largo - 2.72].map(t =>
      [umbral[0] + t * u - v * paralelo, umbral[1] + t * v + u * paralelo]);
    meshPoly(grupo, contornoDeAndador([inicio, fin], .085).map(aCroquis),
      .316, '#aaa89d', 'Encuentro_lateral_enrasado_vado_V3').userData =
      {acceso: 'V3', modo: 'vehicle', approximate: true};
  }
}
