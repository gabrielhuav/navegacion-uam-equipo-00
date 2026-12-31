// Corte parcial de J. Planta y fotos de la remodelación proyectada por VHSP y Giovanni
// Bertely (2009), contrastadas con las fotos comunitarias de 2017 y con el corpus exterior.
// https://bertely.wordpress.com/2009/05/22/cafeteria-uam-azcapotzalco/
export function crearInteriorCafeteria(THREE, {recorrido = false} = {}) {
  const group = new THREE.Group();
  group.name = 'Interior_J_Comedor';
  const cube = new THREE.BoxGeometry(1, 1, 1);
  const tube = new THREE.CylinderGeometry(1, 1, 1, 12);
  const materials = new Map();

  function material(color, opacity = 1) {
    const key = color + '/' + opacity;
    if (!materials.has(key)) materials.set(key, new THREE.MeshStandardMaterial({
      color, opacity, transparent: opacity < 1, depthWrite: opacity === 1, roughness: .82,
    }));
    return materials.get(key);
  }
  function mesh(name, geometry, color, x, y, z, w, h, d, opacity = 1) {
    const object = new THREE.Mesh(geometry, material(color, opacity));
    object.name = name;
    object.position.set(x, y, z);
    object.scale.set(w, h, d);
    object.castShadow = opacity === 1;
    object.receiveShadow = true;
    group.add(object);
    return object;
  }
  function box(name, color, x, y, z, w, h, d, opacity) {
    return mesh(name, cube, color, x, y, z, w, h, d, opacity);
  }
  function cylinder(name, color, x, y, z, radius, height) {
    return mesh(name, tube, color, x, y, z, radius, height, radius);
  }

  // TfcZUu2xgD8, 9:50–10:12. Se conserva el corte de la remodelación.
  // Las sillas recogidas corresponden al momento de la visita.
  const terracotta = '#ae4941', ochre = '#db9e56', blueGrey = '#808b93', concrete = '#c3b9a7';
  const aluminum = '#a1a7a3', dark = '#252226', orange = '#ed6219';
  box('Piso del comedor', terracotta, 0, -.16, 0, 17.4, .32, 13.6);
  // Dos áreas gris azul con pasillo rojo y banda ocre junto a las columnas.
  box('Piso terracota del pasillo central', '#b4453c', -2.275, .009, .7, .89, .018, 9.31);
  for (const x of [-5.35, .8]) {
    box('Paño gris azul del comedor', blueGrey, x, .009, .7, 4.7, .018, 8.75);
    for (const side of [-1, 1]) {
      box('Banda longitudinal terracota', terracotta, x + side * 2.49, .009, .7, .28, .018, 9.31);
      box('Banda transversal terracota', terracotta, x, .009, .7 + side * 4.515, 4.7, .018, .28);
    }
  }
  box('Banda al mostrador', terracotta, 6.47, .009, 5.08, 4.3, .018, .38);
  box('Piso detrás del cancel', '#79655b', 0, .009, -5.62, 17.15, .018, 2.14);
  for (let i = 0; i < 19; i++) {
    box('Junta del piso junto al cancel', '#5f5149', -8.25 + i * .915, .02, -5.62, .018, .004, 2.14);
  }
  box('Junta transversal del piso junto al cancel', '#5f5149', 0, .024, -5.62, 17.15, .004, .02);
  box('Muro alto de fondo', concrete, 0, 2.22, -6.75, 17.4, 4.44, .24);
  box('Muro lateral bajo plafón', '#c3ad94', -8.6, 1.75, -.7, .22, 3.5, 12.1);
  box('Friso bajo del muro lateral', '#ddd1b7', -8.48, .09, -.7, .045, .18, 12.1);

  for (const [x, z] of [[-7.75, -4.45], [-3.37, -4.45], [3.13, -4.45], [7.75, -4.45], [-3.37, 1.9], [3.13, 1.9]]) {
    box('Columna de sección cuadrada', '#eae6da', x, 1.76, z, .4, 3.52, .46);
    box('Zócalo claro de columna', '#ddd1b7', x, .075, z, .46, .15, .52);
    if (Math.abs(x) < 4) {
      box('Banda ocre al pie de columna', ochre, x, .022, z, 1.28, .008, 1.42);
      box('Placa verde en columna', '#307b54', x, 2.13, z + .24, .251, .18, .016);
      box('Filete de la placa sin indicaciones de ruta', '#e8ede0', x, 2.14, z + .251, .138, .027, .008);
      if (z > 0) {
        box('Placa granate sobre la banda verde', '#8c2927', x, 2.43, z + .24, .16, .21, .016);
        box('Diagonal blanca sobre placa', '#f3ece7', x, 2.43, z + .251, .015, .174, .007).rotation.z = -.62;
      }
    }
  }

  const glazingZ = -4.45;
  const bayWidth = 1.42;
  const bays = 12;
  for (let i = 0; i < bays; i++) {
    const x = (i + .5 - bays / 2) * bayWidth;
    const door = i === 5 || i === 6;
    box(door ? 'Hoja acristalada del cancel interior' : 'Paño acristalado', '#aec3b9', x, 1.46, glazingZ, bayWidth - .075, 2.65, .045, .19);
    for (const y of [.99, 1.47]) {
      box('Franja naranja del cancel', orange, x, y, glazingZ + .031, bayWidth - .075, .111, .016);
    }
    box('Travesaño inferior del cancel', aluminum, x, .67, glazingZ, bayWidth - .045, .045, .09);
    box('Travesaño alto del cancel', aluminum, x, 2.23, glazingZ, bayWidth - .045, .045, .09);
    box('Montante del cancel', aluminum, x - bayWidth / 2, 1.46, glazingZ, .06, 2.75, .09);
    if (door) {
      box('Perfil de la hoja', aluminum, x + Math.sign(x) * .025, 1.46, glazingZ + .065, .04, 2.66, .04);
      const handleX = x - Math.sign(x) * .47;
      cylinder('Tirador del cancel interior', dark, handleX, 1.11, glazingZ + .119, .022, .32);
      for (const y of [.98, 1.24]) {
        box('Anclaje del tirador', aluminum, handleX, y, glazingZ + .071, .031, .035, .10);
      }
    } else {
      // Zócalo bajo del paño fijo. Dejar libres las dos hojas del centro.
      box('Faldón bajo de aluminio', '#b5ad9d', x, .28, glazingZ - .034, bayWidth - .075, .43, .024);
      box('Remate sobre el faldón', aluminum, x, .507, glazingZ, bayWidth - .075, .037, .084);
    }
  }
  box('Montante extremo del cancel', aluminum, bays * bayWidth / 2, 1.46, glazingZ, .06, 2.75, .09);
  box('Cabezal del cancel', aluminum, 0, 2.83, glazingZ, 17.1, .09, .12);
  box('Umbral del cancel', '#81786b', 0, .032, glazingZ, 17.1, .064, .115);
  // 9:56.88, jardín y troncos tras el cristal. El fondo de este corte
  // sólo sirve para ver la profundidad y no localiza árboles del plano.
  for (let i = 0; i < bays; i++) {
    const x = (i + .5 - bays / 2) * bayWidth;
    box('Paño de fondo tras el cancel', i % 3 ? '#65746b' : '#839187', x, 1.63, -6.61,
      bayWidth - .053, 2.17, .035);
    box('Perfil de fondo', '#ded9cd', x, 2.27, -6.58, bayWidth - .053, .045, .034);
    box('Montante del ventanal posterior', '#ded9cd', x - bayWidth / 2, 1.64, -6.57, .065, 2.23, .043);
  }
  const foliage = new THREE.DodecahedronGeometry(1);
  for (const [x, lean] of [[-6.4,-.2],[-2.67,.14],[1.98,-.16],[5.6,.18]]) {
    cylinder('Tronco tras el ventanal', '#62504a', x, 1.46, -5.95, .122, 2.98).rotation.z = lean;
    for (const side of [-1,1]) {
      mesh('Follaje tras el ventanal', foliage, side < 0 ? '#60824b' : '#849e61',
        x + side * .52 - lean, 2.72 + side * .18, -5.94, 1.15, .74, .56);
    }
  }
  for (const x of [-7.1, -4.4, 3.8, 6.4]) {
    box('Jardinera al otro lado del vidrio', '#a38772', x, .29, -5.82, 2.46, .55, .72);
    for (let k = -2; k <= 2; k++) {
      mesh('Seto tras el vidrio', foliage, k%2 ? '#507543' : '#61864a', x + k*.49, .7, -5.82, .47, .36, .38);
    }
  }

  // Solo se cubre el fondo del corte para poder ver el comedor desde la cámara existente.
  for (const x of [-6.03, -2.03, 1.97]) {
    for (const z of [-3.62, -1.64]) {
      box('Retícula del plafón suspendido', '#777c78', x, 3.45, z, 3.12, .03, 1.35, .68);
      for (const side of [-1, 1]) {
        box('Perfil longitudinal de la retícula', aluminum, x, 3.446, z + side * .675, 3.19, .075, .044);
        box('Perfil transversal de la retícula', aluminum, x + side * 1.56, 3.446, z, .044, .075, 1.35);
      }
    }
  }
  for (const z of [-3.05, -1.1]) {
    cylinder('Ducto metálico del comedor', '#9da5a1', -1.93, 3.49, z, .135, 12.38).rotation.z = Math.PI / 2;
    for (let i = 0; i < 24; i++) {
      cylinder('Junta del ducto', '#7f8885', -7.75 + i * .5, 3.49, z, .14, .024).rotation.z = Math.PI / 2;
    }
    for (const x of [-6.03, -2.03, 1.97]) {
      box('Luminaria lineal', '#f5ecd2', x, 3.51, z - .22, 3.83, .04, .18);
      cylinder('Cuello del difusor', '#a3a7a0', x, 3.367, z, .093, .098);
      cylinder('Aro rojo del difusor', '#b74232', x, 3.3, z, .237, .072);
      cylinder('Difusor redondo de ventilación', '#d5d3c8', x, 3.267, z, .192, .037);
      cylinder('Centro del difusor', '#777d7b', x, 3.244, z, .15, .025);
      cylinder('Disco inferior del difusor', '#d8d9cd', x, 3.225, z, .098, .025);
    }
  }
  // El conducto retorna en el extremo de los dos ramales sobre las mesas.
  // Las abrazaderas y el radio del codo son interpretativos.
  const elbow = new THREE.TorusGeometry(.32, .135, 12, 8, Math.PI / 2);
  for (const side of [-1, 1]) {
    const z = -2.075 + side * .655;
    const end = mesh('Codo del ducto sobre las mesas', elbow, '#9da5a1', 4.26, 3.49, z, 1, 1, 1);
    end.rotation.x = side * Math.PI / 2;
    cylinder('Abrazadera del retorno', '#7d847f', 4.58, 3.49, z, .144, .044).rotation.x = Math.PI / 2;
  }
  cylinder('Retorno del ducto', '#9da5a1', 4.58, 3.49, -2.075, .135, 1.31).rotation.x = Math.PI / 2;
  if (recorrido) {
    // La vista a pie necesita la cara inferior del techo retirada en el
    // corte axonométrico. Se apoya en los mismos ejes de columnas.
    box('Techo claro del comedor', '#ebe7dc', 0, 3.91, 1.03, 17.22, .16, 10.94);
    for (const x of [-7.75, -3.37, 3.13, 7.75]) {
      box('Trabe sobre la retícula', '#c2beaf', x, 3.74, 1.03, .32, .22, 10.94);
      for (const z of [-4.45, 1.90]) {
        if (z > 0 && Math.abs(x) > 4) continue;
        box('Unión de columna y trabe', '#eae6da', x, 3.575, z, .4, .11, .46);
      }
    }
    for (const z of [-3.05, -1.1]) {
      for (const x of [-5.75, -1.75, 2.25]) {
        box('Tirante de ducto', aluminum, x, 3.724, z, .027, .22, .029);
      }
    }
  }

  // Galería de 2017. Vista parcial de la celosía desde el cancel.
  const trussColor = '#973e34';
  const trussBays = 8, trussWidth = 17.2;
  const trussPoint = (i, row) => [
    (i / trussBays - .5) * trussWidth,
    4.56 + row * .38,
    -3.14 - row * 1.65,
  ];
  function strut(name, start, end) {
    const a = new THREE.Vector3(...start), b = new THREE.Vector3(...end);
    const delta = b.clone().sub(a);
    const member = box(name, trussColor, ...a.clone().lerp(b, .5), .062, delta.length(), .062);
    member.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
  }
  for (let row = 0; row < 3; row++) {
    strut('Cordón de la celosía de J', trussPoint(0, row), trussPoint(trussBays, row));
    if (row === 2) continue;
    for (let i = 0; i <= trussBays; i++) {
      strut('Montante de la celosía de J', trussPoint(i, row), trussPoint(i, row + 1));
      if (i < trussBays) strut('Diagonal de la celosía de J', trussPoint(i, row), trussPoint(i + 1, row + 1));
    }
  }
  const globe = new THREE.SphereGeometry(1, 12, 8);
  for (const x of [-5.4, 0, 5.4]) {
    box('Suspensión del globo', aluminum, x, 4.47, -5.35, .023, .69, .023);
    mesh('Luminaria esférica bajo la celosía', globe, '#f1ece1', x, 4.05, -5.35, .23, .23, .23);
  }

  const chairs = new Map();
  function chairPart(name, color, x, y, z, w, h, d, giro = 0) {
    if (!chairs.has(name)) chairs.set(name, {color, matrices: []});
    const matrix = new THREE.Matrix4().makeRotationY(giro).scale(new THREE.Vector3(w, h, d)).setPosition(x, y, z);
    chairs.get(name).matrices.push(matrix);
  }
  for (const x of [-6.45, -4.28, -.34, 1.87]) for (const z of [-2.35, .75, 3.97]) {
    // 9:59.80. Dos mesas contiguas de pedestal con pies en cruz, asiento
    // naranja, base oscura y doble arco abierto en lugar de tablero trasero.
    for (const dx of [-.415, .415]) {
      const sx = x + dx;
      box('Tablero claro de mesa', '#e4e0d4', sx, .797, z, .818, .04, .9);
      box('Canto oscuro de mesa', dark, sx, .764, z, .825, .038, .905);
      cylinder('Pedestal de mesa', dark, sx, .409, z, .048, .68);
      for (const giro of [-.7854, .7854]) {
        box('Pie de mesa en cruz', dark, sx, .048, z, .68, .06, .057).rotation.y = giro;
      }
      for (const side of [-1, 1]) {
        const raised = recorrido;
        const y = v => raised ? .817 + (.475 - v) : .018 + v;
        const sz = z + side * (raised ? .256 : .702);
        chairPart('Bastidor de silla', dark, sx, y(.41), sz, .415, .054, .40);
        chairPart('Asiento naranja de silla', '#d85727', sx, y(.456), sz, .41, .038, .39);
        for (const leg of [-1, 1]) {
          chairPart('Pata delantera de silla', dark, sx + leg * .18, y(.20), sz - side * .168, .028, .4, .028);
          chairPart('Pata trasera de silla', dark, sx + leg * .18, y(.21), sz + side * .168, .028, .42, .028);
          chairPart('Codo del respaldo', dark, sx + leg * .18, y(.41), sz + side * .21, .028, .028, .12);
          chairPart('Montante del respaldo', dark, sx + leg * .18, y(.635), sz + side * .255, .028, .47, .028);
        }
        for (const h of [.727, .83]) for (const k of [-1, 0, 1]) {
          chairPart('Listón curvo de respaldo', dark, sx + .12*k, y(h), sz + side*(k ? .278 : .302),
            k ? .135 : .124, .057, .018, k*side*.38);
        }
      }
    }
  }

  // Agrupar las piezas repetidas de las sillas por acabado.
  for (const [name, {color, matrices}] of chairs) {
    const parts = new THREE.InstancedMesh(cube, material(color), matrices.length);
    parts.name = name;
    matrices.forEach((matrix, index) => parts.setMatrixAt(index, matrix));
    parts.instanceMatrix.needsUpdate = true;
    parts.castShadow = true;
    parts.receiveShadow = true;
    group.add(parts);
  }

  const counterX = 7.22;
  box('Base del mostrador', '#8e928d', counterX, .52, -.48, 1.55, 1.04, 9.1);
  box('Mostrador de acero inoxidable', '#bbc0bc', counterX, 1.08, -.48, 1.73, .13, 9.25);
  box('Zócalo oscuro del mostrador', dark, 6.43, .08, -.48, .054, .16, 9.04);
  // 10:31.63–10:45.27. El frente de la barra fría tiene paños de dos
  // colores. Se interpreta como el extremo del mostrador del corte de J.
  for (const z of [-4.2, -2.72]) {
    box('Paño de acero del mostrador', '#a5aca7', 6.43, .59, z, .044, .86, 1.45);
  }
  for (let i = 0; i < 8; i++) {
    const z = -1.568 + .75*i;
    box('Panel inferior naranja de la barra fría', '#ce723c', 6.43, .40, z, .045, .47, .742);
    box('Panel superior amarillo de la barra fría', '#e0b13f', 6.43, .825, z, .045, .37, .742);
  }
  box('Remate de barra fría', '#ceb661', 6.36, 1.086, 1.05, .045, .101, 6);
  for (const z of [-1.44, 2.88]) {
    cylinder('Soporte del monitor', dark, 6.38, 3.38, z, .029, .89);
    box('Monitor suspendido', '#2a2b2e', 6.38, 2.66, z, .084, .59, 1.014);
    box('Pantalla apagada', '#141b20', 6.331, 2.66, z, .018, .53, .954);
  }
  const shade = new THREE.CylinderGeometry(.038, .10, .34, 10);
  for (const z of [-.30, .69, 1.68]) {
    cylinder('Cable de lámpara de barra', dark, 6.62, 3.27, z, .011, 1.12);
    mesh('Pantalla ámbar', shade, '#c68328', 6.62, 2.54, z, 1, 1, 1);
    cylinder('Difusor de lámpara de barra', '#ffedbc', 6.62, 2.366, z, .092, .014);
  }
  for (const z of [-.78, 1.84]) {
    box('Base de equipo en barra', '#3f4140', 7.06, 1.235, z, .25, .18, .262);
    cylinder('Vaso de licuadora', '#b7c7bd', 7.06, 1.47, z, .096, .30);
    cylinder('Tapa de licuadora', dark, 7.06, 1.635, z, .106, .038);
  }
  for (const z of [-.42,-.29,-.16,-.03]) {
    cylinder('Botella en barra fría', '#ded6bc', 6.97, 1.244, z, .047, .197);
    cylinder('Dosificador de botella', '#d8c4a8', 6.97, 1.371, z, .022, .063);
  }
  box('Protección acristalada de servicio', '#aec5b9', 6.73, 1.44, -3.42, .036, .53, 2.76, .24);
  box('Perfil superior de la protección', aluminum, 6.73, 1.72, -3.42, .044, .043, 2.83);
  for (const z of [-4.83, -2.01]) {
    box('Soporte de la protección', aluminum, 6.73, 1.43, z, .06, .56, .053);
  }
  if (recorrido) {
    // El ventanal de la barra se ve al girar a la derecha. El cierre
    // posterior es escenográfico y no prolonga la planta del comedor.
    box('Fondo luminoso tras la barra', '#dce2d8', 10.28, 1.97, 0, .12, 4.04, 13.7);
    box('Paño de cierre de la toma', '#e7e3d9', 5.71, 1.94, 6.71, 9.24, 3.9, .14);
    box('Zócalo del cierre de la toma', '#c5bcaa', 5.71, .098, 6.63, 9.24, .194, .042);
    box('Remate del techo de la toma', '#ebe7dc', 4.87, 3.91, 6.57, 7.55, .16, .27);
    // Continuación del paño al girar hacia la parte retirada del corte.
    box('Cierre del comedor', '#e7e3d9', -3.76, 1.94, 6.71, 9.7, 3.9, .14);
    box('Zócalo del comedor', '#c5bcaa', -3.76, .098, 6.63, 9.7, .194, .042);
    box('Remate del techo del comedor', '#ebe7dc', -3.76, 3.91, 6.57, 9.7, .16, .27);
    box('Retorno del muro lateral', '#c3ad94', -8.6, 1.75, 6.02, .22, 3.5, 1.34);
    box('Canto del muro lateral', '#c3ad94', -8.6, 3.72, 0, .22, .44, 13.54);
    for (const x of [-7.75,-3.37,3.13,7.75]) {
      box('Pilastra en el cierre del comedor', '#ddd9cc', x, 1.93, 6.57, .34, 3.86, .17);
    }
    box('Zócalo claro bajo las ventanas de barra', concrete, 8.48, .39, 0, .144, .78, 13.54);
    box('Dintel de la barra', '#d0caba', 8.48, 3.48, 0, .144, .89, 13.54);
    box('Techo al fondo de la barra', '#ebe7dc', 9.45, 3.91, 0, 1.72, .16, 13.54);
    for (let i = 0; i < 10; i++) {
      const z = -6.03 + 1.34*i;
      box('Perfil del ventanal lateral', aluminum, 8.48, 1.92, z - .67, .082, 2.44, .052);
      box('Cristal lateral', '#c1dbdd', 8.48, 1.91, z, .032, 2.26, 1.29, .16);
      box('Franja naranja del ventanal lateral', orange, 8.45, 1.46, z, .024, .109, 1.28);
      box('Travesaño sobre el ventanal lateral', aluminum, 8.48, 2.62, z, .083, .05, 1.34);
      mesh('Copa detrás de la barra', foliage, i%2 ? '#8aab71' : '#698c57',
        9.57, 2.36 + (i%3)*.25, z, .58, 1.02, 1.16);
      if (i%2) cylinder('Tronco detrás de la barra', '#766356', 9.5, 1.22, z, .12, 2.54).rotation.x = .18;
    }
    box('Piso al otro lado del cristal', '#99ac83', 9.45, -.07, 0, 1.88, .12, 13.54);
    for (const z of [-2.1, 1.2, 4.5]) {
      box('Perfil del plafón de barra', aluminum, 6.48, 3.48, z, 4.02, .076, .056);
    }
  }
  for (const z of [-4.6, -2.6, -.6, 1.4, 3.4]) {
    cylinder('Poste de la fila', aluminum, 4.38, .52, z, .043, 1.04);
    cylinder('Base del poste', aluminum, 4.38, .034, z, .112, .068);
  }
  for (const y of [.42, .75, 1.02]) {
    cylinder('Pasamanos de acero de la fila', '#bec5c4', 4.38, y, -.6, .034, 8.12).rotation.x = Math.PI / 2;
  }
  for (const z of [-2.6, -2, -1.4]) {
    for (let i = 0; i < 5; i++) box('Charola apilada', '#943d37', 7.05, 1.16 + i * .029, z, .46, .02, .39);
  }

  return {
    group,
    target: [0, 1.15, -.65],
    camera: [17, 14, 23],
    etiquetas: [
      {texto: 'Comedor', posicion: [-3.15, .91, 3.8]},
      {texto: 'Fila de servicio', posicion: [5.8, 1.23, .6]},
      {texto: 'Cancel con franja naranja', posicion: [-3.25, 2.8, -4.45]},
    ],
  };
}
