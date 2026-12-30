// Escalera (2:08) y galería alta (2:31–2:48) del edificio C, reunidas en un corte.
// El recorrido permite reconocer sus acabados y su relación con el jardín.
export function crearInteriorEscalerasC(THREE, {recorrido = false} = {}) {
  const group = new THREE.Group();
  group.name = 'Interior_C_Escaleras_y_galeria_360';
  group.userData = {
    approximate: true,
    visualOnly: true,
    reference: [
      'https://www.youtube.com/watch?v=rU-4eFuBX2g&t=128s',
      'https://www.youtube.com/watch?v=rU-4eFuBX2g&t=145s',
      'https://www.youtube.com/watch?v=rU-4eFuBX2g&t=151s',
    ],
  };
  const cubo = new THREE.BoxGeometry();
  const tubo = new THREE.CylinderGeometry(1, 1, 1, 12);
  const maceta = new THREE.CylinderGeometry(1, .73, 1, 14);
  const hoja = new THREE.SphereGeometry(1, 9, 6);
  const materiales = new Map();
  const ejeY = new THREE.Vector3(0, 1, 0);

  function pieza(padre, nombre, geometria, color, posicion, escala, opacidad = 1) {
    const clave = color + '/' + opacidad;
    if (!materiales.has(clave)) {
      materiales.set(clave, new THREE.MeshStandardMaterial({
        color, opacity: opacidad, transparent: opacidad < 1, depthWrite: opacidad === 1,
        roughness: opacidad === 1 ? .87 : .3,
      }));
    }
    const malla = new THREE.Mesh(geometria, materiales.get(clave));
    malla.name = nombre;
    malla.position.set(...posicion);
    malla.scale.set(...escala);
    malla.receiveShadow = opacidad === 1;
    padre.add(malla);
    return malla;
  }

  function caja(padre, nombre, color, x, y, z, ancho, alto, fondo, opacidad) {
    return pieza(padre, nombre, cubo, color, [x, y, z], [ancho, alto, fondo], opacidad);
  }

  function barra(padre, nombre, color, inicio, fin, radio) {
    const a = new THREE.Vector3(...inicio);
    const b = new THREE.Vector3(...fin);
    const delta = b.clone().sub(a);
    const malla = pieza(padre, nombre, tubo, color, a.lerp(b, .5).toArray(), [radio, delta.length(), radio]);
    malla.quaternion.setFromUnitVectors(ejeY, delta.normalize());
  }

  const escalera = new THREE.Group();
  escalera.name = 'C_escalera_y_descanso';
  group.add(escalera);
  const galeria = new THREE.Group();
  galeria.name = 'C_galeria_alta_hacia_jardin';
  group.add(galeria);

  const concreto = '#b9b6a8', claro = '#cecdc2', plafon = '#e0dfd5';
  const marco = '#3e4b46', panelRojo = '#974c46', junta = '#8e766b';
  const gradas = 15, alzado = .18, huella = .285, alto = gradas * alzado;
  const frente = gradas * huella, ancho = 3.16, anchoMedio = ancho / 2;
  const borde = anchoMedio + .105;
  const tonos = ['#c87970', '#cf8275', '#c37b71', '#cd8179'];
  caja(escalera, 'C_piso_inferior_escalera', '#bb9a87', 0, -.125, frente + .79, 3.7, .25, 1.59);
  for (let i = 0; i < gradas; i++) {
    const nivel = (i + 1) * alzado;
    const z = frente - (i + .5) * huella;
    const coronacion = nivel - .034;
    caja(escalera, 'C_peldano_de_concreto', concreto, 0, (coronacion - .22) / 2, z, ancho, coronacion + .22, huella);
    for (let loseta = 0; loseta < 9; loseta++) {
      const modulo = ancho / 9, x = (loseta + .5) * modulo - anchoMedio;
      caja(escalera, 'C_huella_de_loseta_rosa', tonos[(loseta * 3 + i * 5) % tonos.length],
        x, nivel - .017, z, modulo - .008, .034, huella - .006);
    }
    // RV 2:08–2:10. En el contraperalte se distingue el acabado rojo
    // oscuro bajo el canto claro de la huella, también en el tramo superior.
    caja(escalera, 'C_frente_de_contrahuella', '#994844', 0, nivel - .105, z + huella / 2, ancho, .14, .012);
    caja(escalera, 'C_canto_de_peldano', junta, 0, nivel - .042, z + huella / 2 + .006, ancho, .018, .013);
  }

  for (const lado of [-1, 1]) {
    const x = lado * borde;
    // El corte conserva el muro macizo por debajo del pasamanos y aligera su remate.
    const perfil = new THREE.Shape();
    perfil.moveTo(frente, -.22);
    perfil.lineTo(0, -.22);
    perfil.lineTo(0, alto + (lado < 0 ? 1.12 : 1.4));
    perfil.lineTo(frente, lado < 0 ? 1.12 : 1.4);
    perfil.closePath();
    const muro = pieza(escalera, 'C_muro_solido_lateral_de_la_escalera',
      new THREE.ExtrudeGeometry(perfil, {depth: .21, bevelEnabled: false}), claro,
      [x + .105, 0, 0], [1, 1, 1]);
    muro.rotation.y = -Math.PI / 2;
    const xBarra = lado * (anchoMedio - .14);
    const color = '#9a2441';
    barra(escalera, 'C_pasamanos_tubular_de_escalera', color,
      [xBarra, .87, frente - .02], [xBarra, alto + .87, .02], .035);
    // Cerramos el extremo del tubo contra su muro en el arranque y el descanso.
    for (const [y, z] of [[.87, frente - .02], [alto + .87, .02]]) {
      barra(escalera, 'C_retorno_del_pasamanos', color, [xBarra, y, z], [lado * anchoMedio, y, z], .034);
    }
    for (const t of [.09, .29, .50, .71, .92]) {
      const y = .82 + alto * t, z = frente * (1 - t);
      barra(escalera, 'C_soporte_de_pasamanos', color, [lado * anchoMedio, y, z], [xBarra, y + .055, z], .016);
      caja(escalera, 'C_placa_de_anclaje_del_pasamanos', color, lado * (anchoMedio - .006), y, z, .019, .077, .054);
    }
  }

  // RV 2:47. En primera persona se ve la continuidad de la galería,
  // su viga exterior y la larga línea de luminarias hasta perderse de vista.
  // Se mantiene la longitud del corte abierto para la vista axonométrica.
  const modulos = recorrido ? 18 : 9, paso = 11.81 / 9;
  const principio = .01, largo = modulos * paso, fondo = principio - largo, medio = principio - largo / 2;
  const yTecho = alto + 2.76, xCancel = 1.72, xJardin = -1.77;
  caja(galeria, 'C_losa_de_descanso_y_galeria', '#bbb9ad', 0, alto - .113, medio, 3.7, .226, largo);
  caja(galeria, 'C_piso_claro_de_galeria', '#c4c2b6', 0, alto + .008, medio, 3.33, .016, largo - .015);
  for (const z of [-.83, -1.89, -3.32, -4.76, -6.2, -7.64, -9.08, -10.5]) {
    caja(galeria, 'C_junta_discreta_de_piso', '#b2b0a4', 0, alto + .018, z, 3.3, .004, .014);
  }
  caja(galeria, 'C_antepecho_continuo_hacia_jardin', concreto, xJardin, alto + .49, medio, .23, .98, largo);
  caja(galeria, 'C_coronacion_del_antepecho_de_concreto', claro, xJardin, alto + 1.009, medio, .29, .058, largo);
  caja(galeria, 'C_canto_blanco_de_plafon', '#d0cec3', xJardin, yTecho + .05, medio, .15, .19, largo);
  // Sección visible del plafón, del lado del cancel, para mantener abierto el corte.
  caja(galeria, 'C_plafon_blanco_de_galeria', plafon, .92, yTecho + .07, medio, 1.75, .14, largo);
  // El techo se completa solo a la altura de los ojos. El visor de cortes
  // conserva la sección retirada para ver la escalera y las macetas desde arriba.
  if (recorrido) {
    caja(galeria, 'C_plafon_hasta_el_antepecho', plafon, -.825, yTecho + .07, medio, 1.74, .14, largo);
    caja(galeria, 'C_viga_sobre_antepecho', '#aba79a', xJardin, yTecho - .153, medio, .235, .31, largo);
    // Remate a distancia en semisombra. No se atribuyen puertas o
    // dependencias concretas al fondo del corredor.
    caja(galeria, 'C_fondo_bajo_el_plafon', '#9eaba0', 0, alto + 1.38, fondo - .05, 3.7, 2.76, .10);
    caja(galeria, 'C_sombra_bajo_la_losa', '#797f76', 0, yTecho - .20, fondo + .012, 3.6, .4, .03);
    caja(galeria, 'C_zocalo_en_perspectiva', '#7a7d71', 0, alto + .12, fondo + .012, 3.6, .24, .03);
    // Prolongación hasta el pie de la escalera. El lado de la jardinera
    // queda abierto y el cancel alto continúa sobre el muro de la derecha.
    caja(escalera, 'C_techo_del_tramo_de_escalera', plafon, 0, yTecho + .07, 2.93, 3.68, .14, 5.84);
    caja(escalera, 'C_viga_del_lado_del_jardin', '#c8c6b9', xJardin, yTecho - .056, 2.93, .15, .205, 5.84);
    // Al volver la vista, prolongar el descanso inferior y los montantes.
    caja(escalera, 'C_remate_tras_la_escalera', '#d0c9ba', 0, yTecho/2, 5.85, 3.75, yTecho, .12);
    caja(escalera, 'C_lateral_del_descanso', claro, -1.76, .59, 5.07, .20, 1.18, 1.59);
    caja(escalera, 'C_cancel_de_arranque', '#93a69f', xCancel, yTecho/2, 5.07, .09, yTecho, 1.59);
    caja(escalera, 'C_muro_detras_del_cancel', '#b4bdb3', 2.46, yTecho/2, 2.93, .09, yTecho, 5.85);
    caja(escalera, 'C_friso_del_cancel', panelRojo, xCancel-.05, .56, 5.07, .06, 1.12, 1.59);
    for (const x of [-1.1,0,1.1]) {
      caja(escalera, 'C_vidrio_del_remate', '#a2b5af', x, 2.27, 5.77, 1.08, 2.47, .06);
      caja(escalera, 'C_marco_del_remate', marco, x-.55, 2.27, 5.74, .048, 2.50, .067);
    }
    caja(escalera, 'C_friso_de_arranque', panelRojo, 0, .51, 5.76, 3.33, 1.02, .08);
    caja(escalera, 'C_jardin_tras_el_descanso', '#88a482', -5.93, 2.79, 5.85, 8.22, 5.59, .11);
    for (const x of [xJardin, xCancel]) {
      caja(escalera, 'C_montante_del_descanso', '#bcbcb0', x, alto + 1.37, -.061, .16, 2.74, .14);
    }
    const paño = new THREE.Shape();
    paño.moveTo(0, alto + 1.4);
    paño.lineTo(frente, 1.4);
    paño.lineTo(frente, yTecho);
    paño.lineTo(0, yTecho);
    paño.closePath();
    const vidrio = new THREE.ExtrudeGeometry(paño, {depth: .046, bevelEnabled: false});
    pieza(escalera, 'C_vidrio_sobre_pretil_inclinado', vidrio, '#8ba298',
      [xCancel + .023, 0, 0], [1, 1, 1], .54).rotation.y = -Math.PI / 2;
    caja(escalera, 'C_perfil_de_vidrio_inclinado', marco, xCancel, alto / 2 + 1.412, frente / 2,
      .083, .052, Math.hypot(alto, frente)).rotation.x = Math.atan2(alto, frente);
    for (let i = 1; i <= 4; i++) {
      const yBase = alto * (1 - i / 4) + 1.4;
      caja(escalera, 'C_montante_de_vidrio_inclinado', marco, xCancel, (yBase + yTecho) / 2,
        i * frente / 4, .089, yTecho - yBase, .062);
    }
    caja(escalera, 'C_perfil_en_la_union_del_plafon', marco, xCancel, yTecho - .038, frente / 2, .089, .078, frente);
    caja(galeria, 'C_fondo_detras_del_vidrio', '#a5aeaa', 2.46, alto + 1.43, medio, .09, 2.86, largo);
    caja(galeria, 'C_franja_detras_del_vidrio', '#71817a', 2.398, alto + 1.46, medio, .041, .085, largo);
    for (let z = -2.9; z > fondo; z -= 2.84) {
      caja(galeria, 'C_junta_de_plafon', '#b9b9ac', 0, yTecho - .003, z, 3.38, .006, .021);
    }
  }

  for (let i = 0; i < modulos; i++) {
    const z = principio - (i + .5) * paso;
    caja(galeria, 'C_zocalo_rojo_de_cancel', i % 3 ? panelRojo : '#a1534a',
      xCancel, alto + .45, z, .105, .9, paso - .053);
    caja(galeria, 'C_vidrio_de_galeria', '#9daaa0', xCancel, alto + 1.77, z, .038, 1.71, paso - .061, .36);
    caja(galeria, 'C_montante_de_cancel', marco, xCancel, alto + 1.37, principio - i * paso, .147, 2.74, .057);
    caja(galeria, 'C_travesano_sobre_el_zocalo', marco, xCancel, alto + .92, z, .143, .057, paso);
    caja(galeria, 'C_travesano_medio_del_cancel', marco, xCancel, alto + 1.9, z, .095, .038, paso);
    caja(galeria, 'C_perfil_inferior_del_cancel', marco, xCancel, alto + .054, z, .143, .072, paso);
    caja(galeria, 'C_junta_de_coronacion_hacia_jardin', '#939386',
      xJardin, alto + 1.01, z, .293, .062, .014);
    // Aparejo mate visible en 2:25 al lado de la escalera.
    if (i < 2) {
      for (const [y, desfase] of [[1.12, 0], [1.31, .14]]) {
        for (const dz of [-.41, -.075, .26]) {
          caja(galeria, 'C_rectangulo_esmerilado_del_cancel', '#dad9ca',
            xCancel - .023, alto + y, z + dz + desfase, .006, .105, .245);
        }
      }
    }
  }
  caja(galeria, 'C_montante_extremo_de_cancel', marco, xCancel, alto + 1.37, fondo, .147, 2.74, .057);
  caja(galeria, 'C_marco_continuo_superior_de_cancel', marco, xCancel, yTecho - .065, medio, .19, .107, largo);
  caja(galeria, 'C_superficie_interior_detras_del_cancel', '#c4c0b4', 2.09, alto - .07, medio, .77, .14, largo);
  caja(galeria, 'C_soporte_de_fluorescentes_en_sofito', plafon, .07, yTecho + .045, medio, .16, .09, largo);
  for (let z = -1.48; z > fondo + .68; z -= 2.84) {
    caja(galeria, 'C_perfil_de_luminaria_de_plafon', '#c4c7bb', .07, yTecho - .032, z, .13, .065, 1.36);
    for (const x of [.035, .105]) {
      caja(galeria, 'C_tubo_fluorescente_blanco', '#f3efdf', x, yTecho - .066, z, .026, .027, 1.28);
    }
  }

  // RV 2:30.20. Letra de edificio y tres líneas en el panel suspendido.
  // Las bandas reproducen la distribución sin inventar flechas de ruta.
  caja(escalera, 'C_barra_superior_del_pano_suspendido', '#57534e', 0, yTecho + .015, -.36, 2.44, .058, .058);
  caja(escalera, 'C_pano_suspendido_sin_rotulo', '#762641', 0, yTecho - .225, -.36, 2.34, .415, .027);
  const tinta = '#f4e8db';
  const arco = new THREE.TorusGeometry(.097, .020, 5, 20, Math.PI * 1.55);
  const letraC = pieza(escalera, 'C_letra_del_directorio', arco, tinta, [-.945, yTecho - .238, -.342], [1, 1.12, .32]);
  letraC.rotation.z = .225 * Math.PI;
  for (let linea = 0; linea < 3; linea++) {
    const y = yTecho - .144 - linea * .089;
    const largo = [1.1, 1.71, 1.52][linea];
    caja(escalera, 'C_directorio_frente', tinta, .96 - largo / 2, y, -.342, largo, .018, .006);
  }
  for (const x of [-1.08, 1.08]) {
    caja(escalera, 'C_pletina_del_pano', '#747267', x, yTecho - .027, -.33, .048, .091, .013);
  }

  const verdes = ['#5e724b', '#728455', '#4f623e', '#41583a'];
  for (const [i, z] of [-3.45, -6.25, -9.09].entries()) {
    const x = xCancel - .31;
    // RV 2:44–2:48. Macetas oscuras con plantas altas junto al cancel.
    pieza(galeria, 'C_maceta_junto_al_cancel', maceta, i === 1 ? '#594b42' : '#443d38',
      [x, alto + .23, z], [.219, .43, .219]);
    pieza(galeria, 'C_tierra_de_maceta', tubo, '#514838', [x, alto + .442, z], [.195, .025, .195]);
    pieza(galeria, 'C_labio_de_maceta', tubo, '#53483e', [x, alto + .424, z], [.232, .042, .232]);
    const alturaPlanta = [1.62, 1.23, 1.85][i];
    for (let rama = 0; rama < 10; rama++) {
      const angulo = rama * Math.PI / 5 + .47 * i;
      const dx = Math.cos(angulo) * .22, dz = Math.sin(angulo) * .24;
      const y = alto + alturaPlanta + (rama % 3) * .22;
      barra(galeria, 'C_tallo_de_planta', '#6e7650', [x, alto + .44, z], [x + dx, y, z + dz], .012);
      const punta = pieza(galeria, 'C_hoja_de_planta', hoja, verdes[(rama + i) % verdes.length],
        [x + dx, y, z + dz], [.115, .254, .092]);
      punta.rotation.set(.36 * Math.sin(angulo), angulo, .5 * Math.cos(angulo));
    }
  }
  // Copas parciales fuera del antepecho, como contexto del lado abierto de la galería.
  const arboles = [[-3.15, -3.1, .94], [-3.87, -6.5, 1.19], [-3.28, -9.91, .84]];
  if (recorrido) {
    arboles.push([-3.97, 2.27, 1.65], [-3.6, -.44, 1.46], [-4.86, -4.4, 1.91], [-3.37, -12.59, 1.56],
      [-4.16, -16.13, 2.21], [-3.35, -19.31, 1.47], [-4.47, -22.57, 2.31]);
    // Las copas altas se interponen entre el antepecho y la planta
    // clara que asoma tras las ramas a 2:47.
    caja(galeria, 'C_planta_tras_el_arbolado', '#d6d7cd', -10.16, 4.1, -10.22, .25, 8.2, 30.44);
    caja(galeria, 'C_hueco_tras_el_arbolado', '#83938c', -10.02, 4.79, -10.22, .09, 1.1, 30.44);
    caja(galeria, 'C_cielo_entre_ramas', '#d1e4ec', -6.1, 15, -25.5, 11.9, 30, .08);
    caja(galeria, 'C_cielo_sobre_la_planta', '#d1e4ec', -10.16, 19.1, -10.22, .25, 21.8, 30.44);
    for (let i = 0; i < 8; i++) {
      const z = 1.65 - i * 3.57, y = 5.15 + (i % 3) * .37;
      const x = -6.56 + .44 * Math.cos(i * 2.3);
      barra(galeria, 'C_tronco_del_fondo', '#6e644e', [x, 0, z], [x, y, z], .16);
      for (let j = 0; j < 3; j++) {
        pieza(galeria, 'C_follaje_alto_del_patio', hoja, verdes[(i + j) % verdes.length],
          [x + Math.cos(2 * j + i), y + Math.sin(j * 2 + i), z + j - 1], [1.61, 1.68, 1.77]);
      }
    }
  }
  for (const [x, z, radio] of arboles) {
    barra(galeria, 'C_tronco_del_jardin_en_corte', '#6f6652', [x, .2, z], [x, alto + .82, z], .115);
    for (const [dx, dz] of [[-.27, -.25], [.20, .28], [-.17, .34]]) {
      pieza(galeria, 'C_copa_del_jardin_en_corte', hoja, dx > 0 ? '#738953' : '#60764a',
        [x + dx, alto + (dx > 0 ? .72 : .39), z + dz], [radio * .82, radio, radio * .85]);
    }
  }

  return {
    group,
    target: [-.18, alto * .8, -2.75],
    camera: [-8.4, 7.9, 14.1],
    etiquetas: [
      {texto: 'Escalera de loseta rosa', posicion: [0, 1.1, 2.68]},
      {texto: 'Galería alta hacia el jardín', posicion: [0, alto + 1.52, -6.4]},
    ],
  };
}
