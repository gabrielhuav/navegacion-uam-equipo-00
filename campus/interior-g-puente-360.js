// Paso del primer piso de E hacia H. Se conserva el nombre histórico de la
// función y de sus mallas. RV 5:11.6, puerta E-112. A 5:14.4 se ve la señal
// E hacia H, K, L y J. A 5:24 se lee «Edificio H» y «1er piso».
export function crearInteriorPuenteG(THREE, {recorrido = false} = {}) {
  const group = new THREE.Group();
  group.name = 'Interior_G_pasillo_y_puente_hacia_H';
  group.userData = {
    approximate: true,
    visualOnly: true,
    reference: 'https://www.youtube.com/watch?v=rU-4eFuBX2g&t=311s',
    tramo: '5:01–5:24', origen: 'E', destino: 'H', piso: 1,
  };
  const materiales = new Map();
  const bloque = new THREE.BoxGeometry(1, 1, 1);
  const tubo = new THREE.CylinderGeometry(1, 1, 1, 10);
  const gris = '#918d83';
  const soffit = '#efeee5';

  function material(color) {
    if (!materiales.has(color)) {
      materiales.set(color, new THREE.MeshStandardMaterial({color, roughness: .8}));
    }
    return materiales.get(color);
  }

  function caja(nombre, color, centro, medidas) {
    const pieza = new THREE.Mesh(bloque, material(color));
    pieza.name = nombre;
    pieza.position.set(...centro);
    pieza.scale.set(...medidas);
    pieza.receiveShadow = true;
    group.add(pieza);
    return pieza;
  }

  function tuberia(nombre, color, desde, hasta, radio) {
    const inicio = new THREE.Vector3(...desde);
    const fin = new THREE.Vector3(...hasta);
    const vector = fin.clone().sub(inicio);
    const pieza = new THREE.Mesh(tubo, material(color));
    pieza.name = nombre;
    pieza.position.copy(inicio).lerp(fin, .5);
    pieza.scale.set(radio, vector.length(), radio);
    pieza.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vector.normalize());
    group.add(pieza);
  }

  caja('G_losa_del_pasillo_y_puente', '#dfe1da', [0, -.11, -.48], [3.7, .22, 21.35]);
  caja('G_plafon_del_pasillo', soffit, [0, 3.17, 4.55], [3.79, .2, 11.5]);
  caja('G_plafon_del_puente', soffit, [0, 3.17, -5.55], [3.75, .2, 8.74]);
  // Una junta en cada extremo del puente, no franjas de ruta peatonal.
  for (const z of [-1.13, -9.81]) {
    caja('G_junta_en_el_cambio_de_solado', '#393a36', [0, .003, z], [3.24, .007, .17]);
    for (let i = 0; i < 14; i++) {
      const franja = caja('G_franja_amarilla_de_junta', '#edb637',
        [-1.49 + i * .229, .008, z], [.108, .005, .149]);
      franja.rotation.y = -.42;
    }
  }
  for (const z of [-9.75, -1.16, 5.37]) {
    caja('G_trabe_bajo_plafon', '#dfdfd7', [0, 2.99, z], [3.72, .25, .29]);
  }

  const tonos = ['#dbdcd2', '#d5d6cd', '#e1e1d8'];
  // 5:01. Ventilas altas y puerta roja a la izquierda. El costado hacia
  // los árboles se abre por arriba del pretil antes de pisar el puente.
  const zPuerta = 1.33;
  {
    const lado = -1;
    const muro = lado * 1.76;
    caja('G_muro_interior_de_la_galeria', '#c2c4bc', [muro, 1.23, 4.49], [.22, 2.46, 11.35]);
    caja('G_zoclo_de_la_galeria', '#a8ada4', [muro - lado * .13, .083, 4.49], [.05, .166, 11.35]);
    for (let hilada = 0; hilada < 11; hilada++) {
      const inicio = -1.18 - (hilada % 2) * .41;
      for (let z = inicio; z < 10.15; z += .82) {
        const desde = Math.max(z, -1.18);
        const hasta = Math.min(z + .82, 10.15);
        caja('G_pieza_horizontal_clara_del_muro', tonos[(hilada + Math.round((z - inicio) / .82)) % tonos.length],
          [muro - lado * .125, .22 + hilada * .196, (desde + hasta) / 2],
          [.034, .182, hasta - desde - .012]);
      }
    }
    caja('G_antepecho_del_vano_alto', '#b7bbb2', [muro, 2.45, 4.49], [.24, .27, 11.35]);
    caja('G_vidrio_oscuro_del_vano_alto', '#525b57', [muro, 2.78, 4.49], [.1, .48, 11.35]);
    for (const y of [2.54, 2.77, 3.01]) {
      caja('G_marco_horizontal_del_vano_alto', '#c8ccc2', [muro - lado * .09, y, 4.49],
        [.045, .046, 11.35]);
    }
    for (let z = -.95; z < 10.18; z += 1.38) {
      caja('G_montante_de_ventila', '#b8bfb4', [muro - lado * .09, 2.78, z], [.051, .47, .048]);
    }

    caja('G_marco_de_hoja_roja', '#b2b6ad', [-1.587, 1.14, zPuerta], [.077, 2.28, 1.16]);
    caja('G_hoja_roja_del_pasillo', '#a5263f', [-1.546, 1.11, zPuerta], [.041, 2.21, 1.046]);
    caja('G_tirador_de_hoja_roja', '#aea894', [-1.484, 1.04, zPuerta + .411], [.10, .052, .103]);
    const placaE112 = caja('E_placa_junto_a_112', '#89304d', [-1.59, 1.74, zPuerta + .835], [.042, .228, .441]);
    placaE112.userData.rotulo = 'Maestría en Economía E-112';
  }
  for (const lado of [-1, 1]) {
    const muro = lado * 1.76;
    caja('G_antepecho_continuo_del_puente', gris, [muro, .55, -5.49], [.24, 1.1, 8.65]);
    caja('G_coronacion_del_antepecho', '#d1d3c7', [muro, 1.115, -5.49], [.31, .046, 8.65]);
    caja('G_trabe_longitudinal_del_puente', '#a9aea7', [muro, 2.92, -5.49], [.26, .38, 8.65]);
  }
  // Desde el puente se ve en fuga la continuación de H. Completar doce
  // módulos solo para la cámara a pie, sin cambiar la longitud del corte
  // de inspección ni atribuir esta medida al edificio real.
  const modulosExtra = recorrido ? 11 : 0;
  const prolongacion = modulosExtra * 1.18;
  for (const [centro, largo] of [[4.49, 11.31], [-13.38 - prolongacion / 2, 7.13 + prolongacion]]) {
    caja('G_pretil_hacia_el_jardin', gris, [1.76, .55, centro], [.24, 1.1, largo]);
    caja('G_coronacion_hacia_el_jardin', '#d1d3c7', [1.76, 1.115, centro], [.31, .046, largo]);
    caja('G_trabe_hacia_el_jardin', '#bfc1b6', [1.76, 2.94, centro], [.24, .36, largo]);
  }

  // 5:09–5:24. En este tramo las luminarias son paneles transversales
  // enrasados al plafón blanco. La de la llegada tiene luz más cálida.
  for (const z of [8.94, 6.42, 3.6, 1.23, -2.08, -4.4, -6.72, -9.04]) {
    caja('E_marco_empotrado', '#b2aea6', [0, 3.052, z], [1.20, .036, .51]);
    caja('E_difusor_de_plafon', z < -9 ? '#fff1bf' : '#e3e1d8', [0, 3.03, z], [1.14, .015, .46]);
  }

  // La escalera de 4:49 queda antes de E. H continúa al mismo
  // nivel, con el cancel oscuro y zócalo rojo a la izquierda (5:23).
  caja('H_losa_de_la_galeria', '#d2d2c6', [0, -.11, -14.05 - prolongacion / 2], [3.70, .22, 5.79 + prolongacion]);
  caja('H_plafon_de_la_galeria', soffit, [0, 3.17, -13.43 - prolongacion / 2], [3.75, .20, 7.02 + prolongacion]);
  for (let z = -10.46; z > -16.94 - prolongacion; z -= 2.52) {
    caja('H_luz_de_tubo', '#fff7e2', [0, 3.02, z], [.16, .073, 1.12]);
  }
  for (let i = 0; i < 6 + modulosExtra; i++) {
    const z = -10.41 - i * 1.18;
    caja('H_zocalo_rojo', '#9f4543', [-1.77, .45, z], [.125, .90, 1.18]);
    caja('H_vidrio_de_galeria', '#80918d', [-1.77, 1.99, z], [.05, 2.16, 1.18]);
    caja('H_montante_oscuro', '#303633', [-1.715, 1.54, z + .57], [.121, 3.08, .059]);
    if (i >= 6) {
      caja('H_perfil_del_ventanal_en_fuga', '#414642', [-1.715, .91, z], [.117, .047, 1.18]);
      caja('H_junta_en_galeria', '#acaea3', [0, .004, z + .57], [3.28, .009, .026]);
      continue;
    }
    for (const y of [.91, 2.38, 2.61, 2.84]) {
      caja('H_perfil_oscuro', '#303633', [-1.715, y, z], [.117, .047, 1.18]);
    }
    for (let j = 0; j < 4; j++) {
      caja('H_franja_esmerilada', '#d1d8d1', [-1.735, 1.39, z + j * .275 - .417], [.022, .118, .212]);
    }
  }
  // Volúmenes parciales de contexto, sin modificar el arbolado exterior.
  const copa = new THREE.IcosahedronGeometry(1, 1);
  const verdes = ['#567149', '#71884c', '#80935c', '#657f4f'];
  const arboles = [5.12, .4, -4.55, -9.10, -13.55, -17.61];
  if (recorrido) arboles.push(-21.35, -25.83, -30.21);
  for (const [i, z] of arboles.entries()) {
    const xTronco = 4.86 + (i % 3) * .49;
    tuberia('E_tronco_junto_al_puente', '#605746', [xTronco, -3.32, z], [xTronco - .33, 3.78, z + .35], .13);
    for (const [k, dx] of [-.61, .55, .17].entries()) {
      const rama = new THREE.Mesh(copa, material(verdes[(i + k) % verdes.length]));
      rama.position.set(xTronco + dx, 2.62 + (i + k) % 3 * .72, z + k * .78);
      rama.scale.set(1.7, 1.41, 1.89);
      tuberia('E_rama_hacia_copa', '#655c4d', [xTronco - .16, .64 + k * .42, z + .17], rama.position, .061);
      rama.name = 'G_copa_vista_sobre_el_pretil';
      group.add(rama);
    }
  }

  if (recorrido) {
    // Fondo del jardín y del corredor de origen al mirar hacia E.
    caja('E_luz_entre_arboles', '#c8dada', [15.91, 2, -10.72], [.15, 11, 43.52]);
    for (const z of [10.54,-32.14]) {
      caja('E_horizonte_entre_arboles', '#bbcebe', [5, 2, z], [22, 11, .1]);
    }
    caja('E_fondo_en_semisombra', '#a9b2a7', [0, 1.53, 10.19], [3.74, 3.08, .12]);
    caja('E_viga_sobre_el_fondo', '#c4c5bc', [0, 2.87, 10.10], [3.74, .36, .18]);
    for (const x of [-1.6,-.54,.54,1.6]) {
      caja('E_perfil_de_fondo', '#767f78', [x, 1.37, 10.11], [.061, 2.74, .075]);
    }
    caja('E_jardin_bajo_el_paso', '#718455', [9, -3.36, -9.24], [14, .18, 39.4]);
    caja('E_andador_entre_arboles', '#c6ba9e', [7.6, -3.25, -9.24], [1.84, .08, 39.4]);
    // Segunda línea de follaje y claros entre troncos visibles en 5:14–5:21.
    for (let i = 0; i < 11; i++) {
      const masa = new THREE.Mesh(copa, material(verdes[(i + 1) % verdes.length]));
      masa.position.set(10.8 + i % 2, 1.46 + (i % 3) * .61, 6.42 - i * 3.36);
      masa.scale.set(2.43, 2.14, 2.94);
      masa.name = 'E_arbolado_del_fondo';
      group.add(masa);
    }
    // Fachada clara y vanos horizontales vistos a la izquierda del paso
    // alto. Lado, ritmo y altura se interpretan desde el propio puente.
    caja('G_cuerpo_claro_tras_el_puente', '#dad9ce', [-6.35, 1.64, -7.49], [.32, 9.48, 22.16]);
    caja('E_fondo_de_la_fachada', '#d7d7cb', [-6.35, 1.64, 7.1], [.32, 9.48, 7.02]);
    caja('G_retorno_del_cuerpo_claro', '#c7c9be', [-4, 1.64, -18.39], [4.42, 9.48, .36]);
    for (const y of [-1.46, 1.64, 4.74]) {
      caja('G_vuelo_sobre_ventanales', '#c7c8be', [-5.94, y + .78, -7.49], [.52, .18, 22.1]);
      caja('G_ventana_al_fondo_del_patio', '#718580', [-4, y, -18.17], [3.88, 1.11, .11]);
      for (const x of [-4.97, -4, -3.03]) {
        caja('G_perfil_al_fondo_del_patio', '#bcbeb6', [x, y, -18.09], [.049, 1.12, .066]);
      }
      for (let i = 0; i < 7; i++) {
        const z = 1.95 - 3.15 * i;
        caja('G_ventanal_horizontal_del_fondo', i % 2 ? '#647978' : '#758781', [-6.14, y, z], [.11, 1.11, 2.89]);
        caja('G_travesaño_de_ventanal', '#aaafa7', [-6.062, y + .264, z], [.061, .053, 2.91]);
        caja('G_alfeizar_de_ventanal', '#bbbdb2', [-6.026, y - .59, z], [.32, .067, 2.97]);
        for (const dz of [-.73, 0, .73]) {
          caja('G_montante_de_ventanal', '#b7b8ae', [-6.063, y, z + dz], [.066, 1.12, .043]);
        }
      }
    }
    // Remate neutro de la perspectiva. El sombreado marca la profundidad
    // sin señalar qué hay al final del corredor ni presuponer una puerta.
    const fin = -16.94 - prolongacion;
    caja('H_fondo_de_la_perspectiva', '#657572', [0, 1.53, fin], [3.64, 3.06, .09]);
    const sombras = ['#a3afa7', '#9ca8a1', '#919f99', '#83918c', '#74807b', '#66726c'];
    for (const [i, tono] of sombras.entries()) {
      caja('H_sombra_bajo_plafon', tono, [0, .25 + i * .5, fin + .058], [3.6, .50, .02]);
    }
    for (const x of [-1.18, -.37, .37, 1.18]) {
      caja('H_perfil_en_el_fondo', '#56645d', [x, 1.50, fin + .10], [.04, 3, .067]);
    }
    caja('H_canto_de_plafon', '#858d85', [0, 2.935, fin + .47], [3.64, .27, .94]);
  }

  const placa = new THREE.Shape();
  placa.moveTo(-1.44, -.18);
  placa.lineTo(1.05, -.18);
  placa.quadraticCurveTo(1.43, -.18, 1.44, .18);
  placa.lineTo(-1.44, .18);
  placa.closePath();
  const forma = new THREE.ShapeGeometry(placa);
  function senal(letra, z) {
    const cartel = new THREE.Mesh(forma, material('#843644'));
    cartel.name = 'G_senal_granate_edificio_' + letra;
    cartel.position.set(0, 2.675, z);
    group.add(cartel);
    for (const x of [-1.05, 1.02]) {
      tuberia('G_sujecion_de_la_senal', '#788279', [x, 2.84, z], [x, 3.08, z], .012);
    }
    if (letra === 'E') {
      texto(cartel, 'E', -1.32, .128, .036);
      texto(cartel, 'EDIFICIOS H, K, L ↑', -.93, .132, .017);
      texto(cartel, 'EDIFICIO J ↑', -.93, -.021, .017);
    } else {
      texto(cartel, 'EDIFICIO H', -1.31, .093, .026);
      texto(cartel, '1ER PISO', .16, .031, .014);
      texto(cartel, 'H', .99, .107, .03);
    }
  }

  // Texto en malla plana, disponible también al exportar sin un navegador.
  const glifos = {
    G: ['01111','10000','10000','10111','10001','10001','01111'],
    E: ['11111','10000','10000','11110','10000','10000','11111'],
    D: ['11110','10001','10001','10001','10001','10001','11110'],
    I: ['111','010','010','010','010','010','111'],
    F: ['11111','10000','10000','11110','10000','10000','10000'],
    C: ['01111','10000','10000','10000','10000','10000','01111'],
    O: ['01110','10001','10001','10001','10001','10001','01110'],
    H: ['10001','10001','10001','11111','10001','10001','10001'],
    J: ['00111','00010','00010','00010','00010','10010','01100'],
    K: ['10001','10010','10100','11000','10100','10010','10001'],
    L: ['10000','10000','10000','10000','10000','10000','11111'],
    P: ['11110','10001','10001','11110','10000','10000','10000'],
    R: ['11110','10001','10001','11110','10100','10010','10001'],
    S: ['01111','10000','10000','01110','00001','00001','11110'],
    '1': ['010','110','010','010','010','010','111'],
    '2': ['01110','10001','00001','00010','00100','01000','11111'],
    '-': ['000','000','000','111','000','000','000'],
    ',': ['00','00','00','00','00','01','10'],
    '↑': ['00100','01110','10101','00100','00100','00100','00100'],
  };
  function texto(cartel, frase, x, y, paso) {
    const vertices = [];
    for (const caracter of frase) {
      const filas = glifos[caracter];
      if (filas) {
        filas.forEach((fila, j) => Array.from(fila).forEach((marca, i) => {
          if (marca !== '1') return;
          const a = x + i * paso;
          const b = y - j * paso;
          const q = paso * .96;
          vertices.push(a,b-q,0,a+q,b-q,0,a+q,b,0,a,b-q,0,a+q,b,0,a,b,0);
        }));
      }
      x += (filas ? filas[0].length + 1 : 4) * paso;
    }
    const geometria = new THREE.BufferGeometry();
    geometria.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometria.computeVertexNormals();
    const rotulo = new THREE.Mesh(geometria, material('#f4e5d5'));
    rotulo.name = 'G_rotulo_' + frase;
    rotulo.position.z = .003;
    cartel.add(rotulo);
  }
  const rotuloE112 = new THREE.Group();
  rotuloE112.position.set(-1.56, 1.74, zPuerta + .835);
  rotuloE112.rotation.y = Math.PI / 2;
  group.add(rotuloE112);
  texto(rotuloE112, 'E-112', -.155, .045, .013);
  senal('E', -1.4);
  senal('H', -9.46);

  return {
    group,
    camera: [.12, 2.48, 10.82],
    target: [0, 1.31, -4.0],
    etiquetas: [],
  };
}
