// Escenas independientes para el visor. Las proporciones se interpretan a partir de las fotos.
function prepararCorte(THREE, nombre, evidencia) {
  const group = new THREE.Group();
  group.name = nombre;
  group.userData = {aproximado: true, evidencia};
  const lotes = new Map();
  const identidad = new THREE.Quaternion();
  const ejeY = new THREE.Vector3(0, 1, 0);

  function caja(color, x, y, z, ancho, alto, fondo, giro = identidad, opacidad = 1) {
    const clave = `${color}/${opacidad}`;
    if (!lotes.has(clave)) lotes.set(clave, {color, opacidad, cajas: []});
    lotes.get(clave).cajas.push({pos: [x, y, z], escala: [ancho, alto, fondo], giro});
  }

  function barra(color, inicio, fin, ancho, fondo = ancho) {
    const a = new THREE.Vector3(...inicio);
    const b = new THREE.Vector3(...fin);
    const delta = b.clone().sub(a);
    const largo = delta.length();
    const giro = new THREE.Quaternion().setFromUnitVectors(ejeY, delta.normalize());
    caja(color, ...a.lerp(b, .5).toArray(), ancho, largo, fondo, giro);
  }

  function marcarPiso(color, puntos, ancho) {
    for (let i = 1; i < puntos.length; i++) {
      const [x0, z0] = puntos[i - 1];
      const [x1, z1] = puntos[i];
      const giro = new THREE.Quaternion().setFromAxisAngle(ejeY, -Math.atan2(z1 - z0, x1 - x0));
      caja(color, (x0 + x1) / 2, .027, (z0 + z1) / 2, Math.hypot(x1 - x0, z1 - z0), .012, ancho, giro);
    }
  }

  function colocarMallas() {
    const geometria = new THREE.BoxGeometry();
    const matriz = new THREE.Matrix4();
    const posicion = new THREE.Vector3();
    const escala = new THREE.Vector3();
    for (const {color, opacidad, cajas} of lotes.values()) {
      const material = new THREE.MeshStandardMaterial({
        color, roughness: .82, opacity: opacidad, transparent: opacidad < 1, depthWrite: opacidad === 1,
      });
      const malla = new THREE.InstancedMesh(geometria, material, cajas.length);
      for (const [i, {pos, escala: dimensiones, giro}] of cajas.entries()) {
        matriz.compose(posicion.fromArray(pos), giro, escala.fromArray(dimensiones));
        malla.setMatrixAt(i, matriz);
      }
      malla.receiveShadow = opacidad === 1;
      group.add(malla);
    }
  }

  return {group, caja, barra, marcarPiso, colocarMallas};
}

// Conexión CBI, p. 14, muestra la modulación del atrio y las instalaciones de las galerías.
export function crearInteriorW(THREE, {recorrido = false} = {}) {
  const {group, caja, barra, colocarMallas} = prepararCorte(
    THREE, 'Interior_W_Atrio', 'Conexión CBI núm. 19, pp. 13–14; Aleph UAM-A, 21 enero 2020; Recorrido en RV, 11:15–11:25',
  );
  const concreto = '#b9bab1', junta = '#93968e', muro = '#deded2', rojo = '#a63c43';
  const piso = ['#303638', '#383e40', '#3c4243', '#34393c'];
  const zMuro = -1.65, largoMuro = 20.65, altoMuro = 2.83;
  const bandeja = '#727976', tuberia = '#8e4e49';
  const anchoAtrio = 10.0, fondo = 24, xInterior = anchoAtrio / 2, xExterior = 7.9;
  const acabadoGaleria = ['#dadbd3', '#e2e2d8', '#dcddd4'];
  const azulejoPB = ['#9da5a0', '#aab0aa', '#a2a9a3', '#949d97'];
  caja(concreto, 0, -.23, 0, 2 * xExterior, .42, fondo);
  caja('#55595a', 0, -.025, 0, anchoAtrio, .05, fondo);
  const columnasPiso = 16, filasPiso = 38;
  const anchoLoseta = anchoAtrio / columnasPiso, fondoLoseta = fondo / filasPiso;
  for (let fila = 0; fila < filasPiso; fila++) {
    for (let col = 0; col < columnasPiso; col++) {
      const x = (col + .5) * anchoLoseta - xInterior;
      const z = (fila + .5) * fondoLoseta - fondo / 2;
      caja(piso[(fila * 5 + col + Math.floor(fila / 6)) % piso.length], x, .005, z, anchoLoseta - .014, .015, fondoLoseta - .014);
    }
  }

  // Aparejo a media pieza generado en el visor, sin incorporar la fotografía.
  const anchoMuestra = 64, altoMuestra = 32;
  const ladrillo = new Uint8Array(anchoMuestra * altoMuestra * 4);
  for (let y = 0; y < altoMuestra; y++) {
    for (let x = 0; x < anchoMuestra; x++) {
      const fila = Math.floor(y / 16);
      const posicion = x + fila * 16;
      const mortero = y % 16 === 0 || posicion % 32 < 2;
      const tono = mortero ? 155 : 221 + (Math.floor(posicion / 32) + fila) % 3 * 4;
      ladrillo.set([tono, tono - 3, tono - 12, 255], 4 * (y * anchoMuestra + x));
    }
  }
  const esmalte = new THREE.DataTexture(ladrillo, anchoMuestra, altoMuestra);
  esmalte.colorSpace = THREE.SRGBColorSpace;
  esmalte.wrapS = esmalte.wrapT = THREE.RepeatWrapping;
  esmalte.repeat.set(largoMuro / .64, altoMuro / .24);
  esmalte.magFilter = THREE.LinearFilter;
  esmalte.minFilter = THREE.LinearMipmapLinearFilter;
  esmalte.generateMipmaps = true;
  esmalte.needsUpdate = true;
  const pañoEsmaltado = new THREE.PlaneGeometry(largoMuro, altoMuro);
  const materialEsmaltado = new THREE.MeshStandardMaterial({map: esmalte, roughness: .69});
  caja(muro, 0, 4.2, -11.94, 2 * xExterior, 8.4, .12);
  // El video mira a ambos lados de la estructura de vidrio y muestra la pila al pie.
  const pilaZ = -10.78, vidrioZ = -10.94, anchoPila = 6.8;
  caja('#676d69', 0, .13, pilaZ, anchoPila, .26, 1.58);
  caja('#355c5c', 0, .26, pilaZ, anchoPila - .36, .027, 1.22);
  for (const z of [pilaZ - .72, pilaZ + .72]) {
    caja('#7b817e', 0, .32, z, anchoPila, .22, .14);
  }
  for (const x of [-3.33, 3.33]) {
    caja('#7b817e', x, .32, pilaZ, .14, .22, 1.58);
    caja('#263a37', x * .96, 1.62, vidrioZ, .10, 2.79, .12);
  }
  caja('#547f78', 0, 1.65, vidrioZ, 6.36, 2.66, .052, undefined, .52);
  caja('#525d58', 0, 2.99, vidrioZ, 6.40, .065, .089);
  caja('#53635e', 0, .353, vidrioZ, 6.36, .079, .084);
  for (const x of [-1.5, -.5, .5, 1.5]) {
    caja('#a6cebd', x, 1.59, vidrioZ + .035, .062, 1.84, .014, undefined, .38);
  }
  for (const x of [-2.5, -1.67, -.84, 0, .84, 1.67, 2.5]) {
    caja('#3b4f48', x, .315, pilaZ + .35, .10, .10, .15);
  }
  for (const x of [5.3, -5.75]) {
    caja('#5b615e', x, 1.11, -11.85, 1.47, 2.22, .09);
    for (const lado of [-1, 1]) {
      caja(rojo, x + lado * .339, 1.08, -11.79, .66, 2.16, .065);
      caja('#c4bbb0', x + lado * .085, 1.03, -11.75, .048, .13, .022);
    }
  }
  caja('#692e33', 6.75, 1.22, -11.8, .63, .68, .19);
  caja('#b15455', 6.75, 1.22, -11.69, .5, .56, .036);
  caja('#bba89e', 6.75, 1.27, -11.666, .28, .29, .016);

  for (const lado of [-1, 1]) {
    const corredor = lado * (xInterior + xExterior) / 2;
    const borde = lado * xInterior;
    const anchura = xExterior - xInterior;
    caja('#dbd9cd', corredor, .016, 0, anchura, .035, fondo);
    // Instalaciones visibles suspendidas en el intradós de ambas galerías.
    for (const alto of [2.47, 5.49]) {
      const tomas = [xInterior + .46, xInterior + .61, xInterior + .74];
      tomas.forEach((x, i) => {
        const color = ['#696e67', '#935450', '#838783'][i];
        barra(color, [lado * x, alto, -9.64], [lado * x, alto, 10.57], i === 1 ? .063 : .041);
      });
      for (const z of [-8.82, -5.60, -2.38, .84, 4.06, 7.28, 10.35]) {
        caja('#727975', lado * (xInterior + .60), alto + .001, z, .39, .034, .041);
        caja('#7d837e', lado * (xInterior + .46), alto + .106, z, .026, .212, .035);
        caja('#7d837e', lado * (xInterior + .74), alto + .106, z, .026, .212, .035);
      }
    }

    for (let nivel = 0; nivel <= 2; nivel++) {
      const y = nivel * 3.02;
      caja(muro, lado * xExterior, y + 1.42, zMuro, .16, altoMuro, largoMuro);
      // El aparejo fino de las galerías se inspecciona en el editor. En la
      // vista desde el pórtico basta el paño de fondo, sin textura raster.
      if (!recorrido) {
        const ceramica = new THREE.Mesh(pañoEsmaltado, materialEsmaltado);
        ceramica.position.set(lado * (xExterior - .086), y + 1.42, zMuro);
        ceramica.rotation.y = -lado * Math.PI / 2;
        ceramica.receiveShadow = true;
        group.add(ceramica);
      }

      const xInstalaciones = lado * (xExterior - .68);
      caja(tuberia, xInstalaciones - lado * .265, y + 2.76, zMuro, .058, .058, 19.8);
      for (const desfase of [-.16, .16]) {
        caja(bandeja, xInstalaciones + desfase, y + 2.64, zMuro, .032, .072, 19.8);
      }
      for (let z = -11.1; z < 8.15; z += .54) {
        caja(bandeja, xInstalaciones, y + 2.62, z, .35, .03, .035);
      }
      for (let tramo = 0; tramo < 6; tramo++) {
        const z = -9.75 + tramo * 3.30;
        if (nivel === 0) {
          // Los paños grises bajo los tragaluces mantienen el despiece horizontal del video.
          for (let fila = 0; fila < 7; fila++) {
            for (let col = 0; col < 5; col++) {
              const tono = azulejoPB[(fila * 3 + col + tramo) % azulejoPB.length];
              caja(tono, lado * (xExterior - .111), .16 + fila * .281, z + (col - 2) * .593,
                .032, .268, .579);
            }
          }
        }
        caja('#768581', lado * (xExterior - .102), y + 2.33, z, .038, .52, 2.92);
        for (const desplazamiento of [-1.12, -.37, .39, 1.13]) {
          caja('#c9c9bf', lado * (xExterior - .13), y + 2.33, z + desplazamiento, .035, .54, .044);
        }

        const zPuerta = z + .91;
        caja('#5e6661', lado * (xExterior - .103), y + 1.033, zPuerta, .054, 2.066, .94);
        caja(rojo, lado * (xExterior - .141), y + 1.006, zPuerta, .048, 2.012, .84);
        caja('#d4c5ab', lado * (xExterior - .174), y + 1.03, zPuerta + .26, .026, .10, .042);
        caja('#e9e4d8', lado * (xExterior - .17), y + 1.515, zPuerta - .19, .017, .13, .155);

        caja('#a0a39a', corredor, y + 2.74, z, .24, .09, 1.83);
        caja('#efe9d7', corredor, y + 2.685, z, .20, .032, 1.78);
        caja('#939a92', xInstalaciones, y + 2.78, z + .64, .032, .24, .038);
      }
      if (nivel === 0) continue;
      caja(concreto, corredor, y - .17, -.57, anchura, .34, 22.84);
      caja(concreto, borde + lado * .08, y + .35, -.57, .16, .70, 22.84);
      caja(rojo, borde + lado * .08, y + .87, -.57, .058, .07, 22.84);
      // Piezas blancas en dos hileras, con juntas rehundidas sobre el soporte.
      const anchoPanel = 22.84 / 11;
      for (let panel = 0; panel < 11; panel++) {
        const z = -.57 - 22.84 / 2 + (panel + .5) * anchoPanel;
        for (let fila = 0; fila < 2; fila++) {
          caja(acabadoGaleria[(panel + fila + nivel) % acabadoGaleria.length],
            borde - lado * .013, y + .175 + fila * .35, z, .024, .329, anchoPanel - .029);
        }
      }
      for (let z = -11.45; z < 10.78; z += 2.22) {
        caja(rojo, borde + lado * .08, y + .78, z, .045, .235, .048);
      }
    }
  }

  for (const y of [3.02, 6.04, 8.98]) {
    caja(concreto, 0, y - .16, -9.75, 2 * xExterior, .32, 2.12);
    caja(concreto, 0, y + .33, -8.72, anchoAtrio, .66, .12);
    caja(rojo, 0, y + .73, -8.72, anchoAtrio, .065, .065);
    for (let x = -4.25; x <= 4.25; x += 1.0625) {
      caja(junta, x, y + .33, -8.656, .018, .63, .01);
      caja(rojo, x, y + .695, -8.72, .044, .082, .045);
    }
  }

  for (let bloque = 0; bloque < 3; bloque++) {
    const centroZ = -6.8 + bloque * 4.4;
    caja('#34594b', -7.49, .865, centroZ, .64, 1.73, 3.14);
    for (let fila = 0; fila < 3; fila++) {
      for (let puerta = 0; puerta < 7; puerta++) {
        const y = .352 + fila * .529;
        const z = centroZ - 1.32 + puerta * .44;
        caja((fila + puerta) % 5 === 0 ? '#668a5b' : '#507a55', -7.158, y, z, .031, .511, .421);
        caja('#334a3a', -7.133, y + .041, z + .138, .022, .076, .028);
      }
    }
  }

  // Planos translúcidos y arcos segmentados, abiertos hacia el frente para leer el corte.
  const semicubierta = 5.23, arranque = 9.00, flecha = 2.05, segmentos = 16;
  const perfil = Array.from({length: segmentos + 1}, (_, i) => {
    const angulo = Math.PI * (1 - i / segmentos);
    return [semicubierta * Math.cos(angulo), arranque + flecha * Math.sin(angulo)];
  });
  // La vista desde las galerías distingue los dos cordones y el alma triangular de cada arco.
  const cordonInferior = perfil.map(([x, y]) => [x * .989, y - .17 - .18 * (y - arranque) / flecha]);
  for (const z of [-9.8, -7.52, -5.24, -2.96, -.68, 1.6, 3.88, 6.16, 8.44]) {
    for (let i = 1; i < perfil.length; i++) {
      const [x0, y0] = perfil[i - 1];
      const [x1, y1] = perfil[i];
      barra(rojo, [x0, y0, z], [x1, y1, z], .115, .082);
      barra(rojo, [...cordonInferior[i - 1], z], [...cordonInferior[i], z], .062);
    }
    for (let i = 1; i < perfil.length - 1; i += 2) {
      const inferior = [...cordonInferior[i], z];
      barra(rojo, [...perfil[i - 1], z], inferior, .042);
      barra(rojo, inferior, [...perfil[i + 1], z], .042);
    }
  }
  for (const i of [0, 3, 6, 8, 10, 13, 16]) {
    const [x, y] = perfil[i];
    caja(rojo, x, y, -.68, .085, .085, 18.28);
  }
  for (let i = 1; i < perfil.length; i++) {
    const [x0, y0] = perfil[i - 1];
    const [x1, y1] = perfil[i];
    const giro = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.atan2(y1 - y0, x1 - x0));
    for (let paño = 0; paño < 5; paño++) {
      const z = -8.66 + paño * 2.28;
      caja('#c2d9df', (x1 + x0) / 2, (y1 + y0) / 2 + .037, z, Math.hypot(x1 - x0, y1 - y0), .035, 2.24, giro, .31);
    }
  }

  // En la axonométrica se retira la embocadura, que taparía la vista de la pila.
  if (recorrido) porticoDeW(THREE, group, caja, barra);
  colocarMallas();
  return {
    group, target: [0, 3.6, -1.2], camera: [7, 12.8, 35.3],
    etiquetas: [
      {texto: 'Atrio longitudinal', posicion: [0, .6, 3.5]},
      {texto: 'Muro de vidrio y pila', posicion: [0, 2.98, -10.62]},
      {texto: 'Galerías de ambos lados', posicion: [4.8, 6.84, -3.4]},
      {texto: 'Cerchas curvas rojas', posicion: [0, 11.28, -5.3]},
    ],
  };
}

// Pórtico según 0102, 0103 y el recorrido RV 10:45–11:02. Las proporciones
// se ajustan al corte del atrio, sin asignar un aula a las puertas rojas.
function porticoDeW(THREE, group, caja, barra) {
  const concreto = '#bebcb3', rojo = '#983338', piso = 3.02, radio = 1.63;
  const x = 2.74, arranque = 8.73, frente = 12.26;
  const materiales = new Map();
  function pieza(nombre, geo, color, x, y, z) {
    if (!materiales.has(color)) materiales.set(color, new THREE.MeshStandardMaterial({color, roughness: .75}));
    const m = new THREE.Mesh(geo, materiales.get(color));
    m.name = nombre;
    m.position.set(x, y, z);
    group.add(m);
    return m;
  }

  caja('#d5d2c9', 0, -.091, 13, 10.06, .22, 4.36);
  // RV 11:00–11:03. Bandas oscuras sobre el pavimento claro y junta
  // fina entre piezas. Las dos papeleras quedan al pie de la escalera.
  for (const z of [11.18, 12.73, 14.28]) caja('#66635b', 0, .021, z, 10, .006, .14);
  for (let x=-4.8;x<5;x+=.60) caja('#bdb9ae',x,.020,13,.007,.004,4.36);
  for (const [x, color] of [[.58,'#aa3446'],[.98,'#ebe9de']]) {
    caja(color,x,.396,11.79,.364,.748,.356);
    caja(color,x,.796,11.79,.398,.086,.39);
    caja(color,x,.91,11.79,.375,.158,.37);
    caja('#483b38',x,.919,11.98,.291,.085,.024);
    caja('#bdb8aa',x,.522,11.97,.161,.19,.014);
  }
  // Acera en el exterior del corte, sobre la línea de los dos muros.
  caja('#b8b5ab', 0, -.173, 18.21, 18, .21, 6.06);
  for (let i = -6; i <= 6; i++) {
    caja('#898b83', i * 1.28, -.066, 18.21, .016, .007, 6.06);
  }
  for (const z of [16.46, 17.74, 19.02, 20.30]) caja('#898b83', 0, -.066, z, 18, .007, .016);
  // La copa y el tronco a la derecha en 0102–0103 acotan la entrada
  // desde el andador. Son contexto del corte, ajeno al arbolado del GLB exterior.
  const copa = new THREE.IcosahedronGeometry(1, 1);
  const tronco = new THREE.CylinderGeometry(.14, .26, 7.2, 10);
  // Fondo esquemático al girar desde el umbral de W. El andador y las
  // masas verdes contextualizan el acceso sin enlazar con el mapa exterior.
  caja('#b8b5ab', 0, -.173, 23.13, 18, .21, 3.8);
  caja('#809166', 0, -.28, 9, 34, .24, 32);
  caja('#cadbd7', 0, 5.5, 24.92, 36, 13, .19);
  caja('#cadbd7', -13.9, 5.5, 9, .19, 13, 32);
  caja('#cadbd7', 17.88, 5.5, 9, .19, 13, 32);
  caja('#87976d', 14.88, 1.21, 23.41, 6.12, 2.62, .55);
  for (const lado of [-1,1]) caja('#bdd0c7', lado*13, 4, -7, 10, 9, .1);
  for (let i=0;i<9;i++) {
    const xt = -11.08+i*2.78, zt = 23.61+.38*Math.sin(i);
    pieza('W_tronco_sobre_el_andador', tronco, '#716c5b', xt, 3.5, zt);
    pieza('W_copas_al_otro_lado', copa, i%2 ? '#668054' : '#788f53', xt, 5.2+i%3, zt)
      .scale.set(2.65,2.48,1.78);
    pieza('W_seto_al_otro_lado', copa, '#67834f', xt, .31, zt+.13)
      .scale.set(2.74,.8+.21*(i%2),1.02);
  }
  for (const z of [5.73,10.7,14.54,18.24]) {
    pieza('W_tronco_lateral', tronco, '#716c5b', -10, 3.5, z);
    pieza('W_copas_laterales', copa, '#738a53', -10, 4.83, z).scale.set(2.42,2.35,2.94);
    pieza('W_setos_laterales', copa, '#67834f', -10,.26,z).scale.set(1.28,1.1,2.41);
  }
  // RV 10:55–11:01. Al costado del pórtico se ve césped, arbolado
  // y una fachada clara de dos ventanas corridas. Solo fondo del corte.
  caja('#79945a', 11.52, -.183, 5.08, 12.54, .19, 20.2);
  caja('#bcb7aa', 17.5, 3.48, 4.9, .44, 7.16, 29.8);
  for (const y of [1.92, 5.08]) {
    caja('#485750', 17.254, y, 4.9, .081, .98, 29.8);
    for (let z = -9.95; z < 19.8; z += 1.9) caja('#89887e', 17.2, y, z, .042, .98, .074);
  }
  for (const [xt, zt] of [[11.48, 1.76], [13.55, 6.32], [10.66, 10.46], [13.98, 14.4]]) {
    pieza('W_tronco_del_fondo', tronco, '#726651', xt, 3.5, zt);
    for (let j = 0; j < 4; j++) {
      const dx = 1.54 * Math.cos(j * 2.4), dz = 1.84 * Math.sin(j * 2.4);
      const y = 6.18 + .85 * j;
      barra('#736851', [xt, y - 2.32, zt], [xt + dx, y, zt + dz], .17);
      pieza('W_copa_del_fondo', copa, j % 2 ? '#728854' : '#57774b', xt + dx, y, zt + dz)
        .scale.set(2.1, 1.75, 2.25);
    }
  }
  for (const lado of [-1, 1]) {
    const xt = lado * 5.83;
    pieza('W_tronco_junto_al_portico', tronco, '#6c6553', xt, 3.5, 15.94);
    for (let i = 0; i < 5; i++) {
      const ax = xt + Math.cos(i * 2.4) * 1.18;
      const az = 15.93 + Math.sin(i * 2.4) * .88;
      const ay = 5.72 + i * .63;
      barra('#655e50', [xt, ay - 2.48, 15.94], [ax, ay, az], .127);
      pieza('W_follaje_del_acceso', copa, i % 2 ? '#718257' : '#4c714e', ax, ay, az)
        .scale.set(1.71, 1.19, 1.49);
    }
    for (const z of [12.05, 13.68, 14.80]) {
      pieza('W_borde_verde_del_acceso', copa, '#617e53', lado * 6.57, .24, z).scale.set(1.22, .93, 1.04);
    }
  }
  const grises = ['#b9b9af', '#c1c1b7', '#c2c3bb', '#bbbcb3'];
  const marca = new THREE.CircleGeometry(.019, 7);
  for (const lado of [-1, 1]) {
    const cara = lado * 5.06;
    caja('#868981', cara + lado * .10, 4.53, 12.02, .20, 9.06, 6.22);
    for (let i = 0; i < 5; i++) {
      const z = 9.54 + i * 1.24;
      for (let j = 0; j < 9; j++) {
        const y = (j + .5) * piso / 3;
        caja(grises[(i + j * 3) % 4], cara - lado * .014, y, z, .032, .995, 1.229);
        for (const dz of [-.46, .46]) {
          pieza('W_huella_de_cimbra', marca, '#75766e', cara - lado * .033, y + .32, z + dz)
            .rotation.y = -lado * Math.PI / 2;
        }
      }
    }
  }
  // Dos hojas, umbral de aluminio y jaladeras al encuentro en el muro izquierdo.
  caja('#5c5854', -5, 1.16, 11.46, .085, 2.32, 1.92);
  caja('#afa79b', -4.91, .046, 11.46, .28, .041, 1.92);
  for (const lado of [-1, 1]) {
    caja('#a3443d', -4.94, 1.15, 11.46 + lado * .455, .056, 2.20, .895);
    caja('#c2c5bd', -4.878, 1.07, 11.46 + lado * .094, .079, .228, .032);
  }
  caja('#e0dcd1',-4.901,1.86,11.12,.022,.158,.265);

  // Dos tramos por planta. Los bordes de las mesetas y su pasamanos
  // siguen el mismo centro para que continúen en los tramos rectos.
  const perfil = new THREE.Shape();
  perfil.absarc(0, 0, radio, 0, Math.PI, false);
  perfil.absarc(0, 0, radio - .13, Math.PI, 0, true);
  perfil.closePath();
  const peto = new THREE.ExtrudeGeometry(perfil, {depth: .81, bevelEnabled: false, curveSegments: 15});
  const plataforma = new THREE.CylinderGeometry(radio, radio, .23, 32, 1, false, -Math.PI / 2, Math.PI);
  const rail = new THREE.TorusGeometry(radio - .065, .027, 7, 32, Math.PI);
  const finAlma = frente + radio * .67;
  caja('#a9aaa3', x, 3.77, (arranque + finAlma) / 2, .148, 7.54, finAlma - arranque);
  for (let nivel = 0; nivel < 3; nivel++) {
    const altura = nivel * piso, y = altura + piso / 2;
    caja(concreto, 0, altura + piso - .143, arranque - .75, 10.1, .286, 1.50);
    caja('#b4b3ac', -1.98, altura + piso + .355, arranque - .081, 6.17, .71, .162);
    caja(rojo, -1.98, altura + piso + .86, arranque - .081, 6.17, .045, .045);
    for (const lado of [-1, 1]) {
      const centro = x + lado * radio / 2;
      const z0 = lado < 0 ? arranque : frente, z1 = lado < 0 ? frente : arranque;
      const base = lado < 0 ? altura : y;
      for (let i = 0; i < 9; i++) {
        caja(i % 2 ? '#cecec6' : concreto, centro, base + (i + 1) * piso / 18 - .10,
          z0 + (z1 - z0) * (i + .5) / 9, radio, .20, (frente - arranque) / 9);
      }
      const borde = x + lado * (radio - .065);
      const giro = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0),
        -Math.atan2((lado < 0 ? 1 : -1) * piso / 2, frente - arranque));
      const largo = Math.hypot(frente - arranque, piso / 2);
      caja('#d3d2cb', centro, base + piso / 4 - .115, (frente + arranque) / 2, radio, .18, largo, giro);
      // El parapeto sigue la pendiente y tiene extremos verticales.
      const perfilRampa = new THREE.Shape();
      perfilRampa.moveTo(z0, base - .20);
      perfilRampa.lineTo(z1, base + piso / 2 - .20);
      perfilRampa.lineTo(z1, base + piso / 2 + .81);
      perfilRampa.lineTo(z0, base + .81);
      perfilRampa.closePath();
      pieza('W_pretil_inclinado', new THREE.ExtrudeGeometry(perfilRampa, {depth: .13, bevelEnabled: false}),
        concreto, borde + .065, 0, 0).rotation.y = -Math.PI / 2;
      barra(rojo, [borde, base + .965, z0], [borde, base + piso / 2 + .965, z1], .048);
      for (const t of [.04, .5, .96]) {
        caja(rojo, borde, base + t * piso / 2 + .89, z0 + t * (z1 - z0), .034, .164, .034);
      }
    }
    pieza('W_descanso_curvo', plataforma, concreto, x, y - .115, frente);
    pieza('W_peto_curvo', peto, concreto, x, y + .81, frente).rotation.x = Math.PI / 2;
    pieza('W_pasamanos_curvo', rail, rojo, x, y + .965, frente).rotation.x = Math.PI / 2;
    for (let i = 1; i < 6; i++) {
      const a = i * Math.PI / 6;
      caja(rojo, x + (radio - .065) * Math.cos(a), y + .89, frente + (radio - .065) * Math.sin(a), .035, .16, .035);
    }
  }
  caja('#dcdad1', 0, 9.49, 12.03, 10.41, .23, 6.25);
  for (const z of [9.02, 11.01, 13, 14.99]) {
    for (const y of [8.96, 9.35]) caja(rojo, 0, y, z, 10.3, .085, .11);
    for (let i = 0; i < 20; i++) {
      const y = i % 2 ? 8.96 : 9.35;
      barra(rojo, [-5 + i / 2, y, z], [-4.5 + i / 2, 18.31 - y, z], .048);
    }
  }
  const xMaceta = 2.12, zMaceta = 14.09;
  pieza('W_maceta_negra', new THREE.CylinderGeometry(.39, .23, .79, 18), '#303332', xMaceta, .415, zMaceta);
  pieza('W_tierra', new THREE.CylinderGeometry(.35, .35, .02, 18), '#554939', xMaceta, .82, zMaceta);
  const hoja = new THREE.SphereGeometry(1, 8, 5);
  for (let i = 0; i < 12; i++) {
    const a = i * 2.40, r = .29 + .05 * (i % 3);
    const dx = r * Math.cos(a), dz = r * Math.sin(a), y = .96 + .10 * (i % 4);
    barra('#566442', [xMaceta, .81, zMaceta], [xMaceta + dx, y, zMaceta + dz], .018);
    const m = pieza('W_follaje', hoja, i % 2 ? '#557846' : '#698345', xMaceta + dx, y, zMaceta + dz);
    m.scale.set(.102, .192, .051);
    m.rotation.set(.68 * Math.sin(a), 0, -.68 * Math.cos(a));
  }
}

// El mapa y la UAM identifican el gimnasio de duela en R. La cubierta se muestra en corte.
export function crearInteriorR(THREE, {recorrido = false} = {}) {
  const {group, caja, barra, marcarPiso, colocarMallas} = prepararCorte(THREE, 'Interior_R_Gimnasio_duela', 'Coordinación General Académica UAM-A, foto de la cancha de duela; Expo Deportiva UAM-A; fotos comunitarias del gimnasio');
  const duela = ['#bd9255', '#c89d5c', '#cca463', '#c49b61', '#d3ab68', '#cda16b'];
  const rojo = '#a3333c', gris = '#848d8e', muro = '#e2e0d6', azul = '#36a4ce', ocre = '#c99c46';
  const blanco = '#f3ecda', linea = '#56656a', xBorde = 16.5, zFondo = -10.4, zFrente = 10.4;
  caja('#9d9c91', 0, -.27, 1.7, 33.3, .5, 24.3);
  caja('#be955b', 0, -.023, 0, 33, .05, 20.8);

  for (let fila = 0; fila < 65; fila++) {
    const z = zFondo + (fila + .5) * .32;
    let x = -xBorde;
    for (let i = 0; x < xBorde - .01; i++) {
      const ancho = Math.min(xBorde - x, i === 0 ? 1.1 + (fila % 4) * .39 : 2.9);
      caja(duela[(i * 5 + fila + Math.floor(fila / 7)) % duela.length], x + ancho / 2, .006, z, ancho - .008, .017, .314);
      x += ancho;
    }
  }

  const semicirculo = (cx, cz, radio, inicio, fin) => Array.from({length: 49}, (_, i) => {
    const angulo = inicio + (fin - inicio) * i / 48;
    return [cx + radio * Math.cos(angulo), cz + radio * Math.sin(angulo)];
  });
  const circulo = new THREE.Mesh(new THREE.CylinderGeometry(1.66, 1.66, .011, 48), new THREE.MeshStandardMaterial({color: azul, roughness: .82}));
  circulo.position.y = .019;
  group.add(circulo);
  marcarPiso(blanco, [[-14, -7.5], [14, -7.5], [14, 7.5], [-14, 7.5], [-14, -7.5]], .058);
  marcarPiso(blanco, [[0, -7.5], [0, 7.5]], .045);
  marcarPiso(blanco, semicirculo(0, 0, 1.66, 0, 2 * Math.PI), .05);
  marcarPiso(linea, [[-9.25, -8.05], [9.25, -8.05], [9.25, 8.05], [-9.25, 8.05], [-9.25, -8.05]], .035);

  for (const lado of [-1, 1]) {
    caja(azul, lado * 11.14, .019, 0, 5.72, .012, 4.76);
    marcarPiso(blanco, [[lado * 14, -2.38], [lado * 8.28, -2.38], [lado * 8.28, 2.38], [lado * 14, 2.38]], .049);
    const centro = lado * 8.28;
    const angulo = lado > 0 ? Math.PI : 0;
    marcarPiso(blanco, semicirculo(centro, 0, 1.82, angulo - Math.PI / 2, angulo + Math.PI / 2), .055);
    marcarPiso(blanco, semicirculo(lado * 12.43, 0, 6.30, angulo - Math.PI / 2, angulo + Math.PI / 2), .057);
    // Soportes triangulados por arriba del tablero y contra el muro de cabecera.
    caja(rojo, lado * 16.28, 3.8, 0, .34, 7.6, .28);
    for (const z of [-.59, .59]) {
      barra(rojo, [lado * 16.08, 7.43, z], [lado * 13.44, 3.97, z], .11);
      barra(rojo, [lado * 16.08, 5.20, z], [lado * 13.44, 3.62, z], .090);
    }
    caja(rojo, lado * 13.46, 3.65, 0, .095, .09, 1.27);
    caja('#c3d3d4', lado * 13.39, 3.49, 0, .035, 1.08, 1.79, undefined, .42);
    for (const y of [2.96, 4.02]) caja(rojo, lado * 13.38, y, 0, .046, .046, 1.80);
    for (const z of [-.872, .872]) caja(rojo, lado * 13.38, 3.49, z, .046, 1.08, .046);
    for (const y of [3.16, 3.60]) caja(rojo, lado * 13.35, y, 0, .055, .026, .62);
    for (const z of [-.30, .30]) caja(rojo, lado * 13.35, 3.38, z, .055, .45, .026);
    const aro = new THREE.Mesh(new THREE.TorusGeometry(.222, .026, 6, 24), new THREE.MeshStandardMaterial({color: '#ad5940', roughness: .83}));
    aro.position.set(lado * 13.09, 3.04, 0);
    aro.rotation.x = Math.PI / 2;
    group.add(aro);
  }

  caja(muro, 0, 2.19, zFondo, 33, 4.38, .20);
  caja(gris, 0, .38, zFondo + .112, 32.89, .76, .04);
  caja(muro, 0, 7.27, zFondo, 33, .92, .20);
  for (const x of [-10.65, 0, 10.65]) {
    caja('#708389', x, 5.67, zFondo, 10.22, 2.56, .115);
    for (let j = 0; j < 12; j++) {
      const montante = x - 4.75 + j * .86;
      caja('#b8c6c7', montante, 5.67, zFondo + .108, .23, 2.56, .12);
      caja(j % 4 === 0 ? '#acc4c9' : '#ced9d2', montante + .39, 5.71, zFondo + .068, .52, 2.36, .026);
    }
  }
  for (const x of [-16.2, -5.32, 5.32, 16.2]) caja(rojo, x, 3.97, zFondo + .20, .34, 7.94, .405);
  for (const x of [-11.9, 11.9]) {
    caja(rojo, x, 1.22, zFondo + .148, 2.08, 2.44, .105);
    caja('#c67575', x, 1.22, zFondo + .208, .058, 2.32, .02);
    for (const dx of [-.43, .43]) caja('#768488', x + dx, 1.57, zFondo + .213, .37, .35, .03);
  }

  for (const lado of [-1, 1]) {
    const largoMuro = lado < 0 ? 17.8 : 7.1;
    const centroMuro = zFondo + largoMuro / 2;
    caja(lado < 0 ? ocre : muro, lado * xBorde, 3.78, centroMuro, .19, 7.56, largoMuro);
    caja(gris, lado * (xBorde - .108), .12, centroMuro, .055, .24, largoMuro);
  }

  // Espalderas y portería junto al muro de la cabecera fotografiada por la UAM.
  const madera = '#76502d', maderaClara = '#ac7841';
  for (const centro of [-2.97, -1.77, .92]) {
    for (const z of [centro - .38, centro + .38]) caja(madera, -16.24, 1.27, z, .095, 2.54, .074);
    for (let y = .30; y <= 2.47; y += .21) caja(maderaClara, -16.14, y, centro, .053, .045, .82);
  }
  const golX = -15.61, golZ = -6.08, anchoGol = 2.62, altoGol = 1.83;
  const claroGol = '#eee7d4', oscuroGol = '#302c29', redGol = '#a59375';
  for (const z of [golZ - anchoGol / 2, golZ + anchoGol / 2]) {
    for (let i = 0; i < 10; i++) caja(i % 2 ? claroGol : oscuroGol, golX, (i + .5) * altoGol / 10, z, .072, altoGol / 10, .072);
    barra(redGol, [golX, altoGol, z], [golX - .70, 0, z], .035);
    caja(oscuroGol, golX - .35, .037, z, .74, .064, .048);
  }
  for (let i = 0; i < 14; i++) {
    const z = golZ - anchoGol / 2 + (i + .5) * anchoGol / 14;
    caja(i % 2 ? claroGol : oscuroGol, golX, altoGol, z, .072, .072, anchoGol / 14);
    barra(redGol, [golX, altoGol, z], [golX - .70, .05, z], .012);
  }
  for (let i = 1; i < 10; i++) caja(redGol, golX - .70 * i / 10, altoGol * (1 - i / 10), golZ, .012, .012, anchoGol);

  // Las fotos 2, 8 y 9 muestran las gradas lineales frente a los ventanales altos.
  const grisGradas = ['#a4a6a3', '#b9bab4', '#aeb0ab'];
  const tramos = [[-15.52, -12.2], [-11.07, 11.07], [12.2, 15.52]];
  for (let fila = 0; fila < 5; fila++) {
    const alto = .24 + fila * .36;
    const z = zFrente - 1.92 + fila * .81;
    for (const [inicio, fin] of tramos) caja(grisGradas[fila % 3], (inicio + fin) / 2, alto / 2, z, fin - inicio, alto, .82);
    for (const x of [-11.64, 11.64]) {
      caja('#989c97', x, (alto - .12) / 2, z - .21, 1.12, alto - .12, .405);
      caja('#aab0a9', x, alto / 2, z + .195, 1.12, alto, .405);
    }
  }
  for (const [inicio, fin] of tramos) {
    for (const y of [.61, 1.04]) caja(rojo, (inicio + fin) / 2, y, 8.06, fin - inicio, .105, .085);
    for (let x = inicio + .15; x < fin - .05; x += 1.76) caja(rojo, x, .52, 8.06, .075, 1.04, .086);
  }

  // Perfiles triangulados visibles en las fotos; se omite el cierre frontal para ver la cancha.
  const yTirante = 7.45, yAlero = 8.48, yCumbrera = 9.74;
  if (recorrido) {
    // Prolongar los faldones por encima de las cerchas y los muros
    // alrededor de las gradas. Se conserva el corte abierto en el editor.
    const pendiente = Math.atan2(yCumbrera-yAlero,10.6);
    for (const lado of [-1,1]) {
      const giro = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),lado*pendiente);
      caja('#dfdcd2',0,(yCumbrera+yAlero)/2+.17,.35+lado*5.3,33.2,.16,10.6/Math.cos(pendiente),giro);
      const inicio = lado < 0 ? 7.4 : -3.3;
      caja(lado < 0 ? ocre : muro, lado*xBorde, 3.78, (13.8+inicio)/2, .19, 7.56, 13.8-inicio);
      caja(gris, lado*xBorde, 7.95, 1.76, .19, .78, 24.26);
      for (let j=0;j<10;j++) {
        const z=.35+lado*(j+.5)*1.06;
        const alto = yCumbrera-(j+.5)*(yCumbrera-yAlero)/10-8.34+.24;
        for (const x of [-xBorde,xBorde]) caja(muro,x,8.34+alto/2,z,.19,alto,1.06);
      }
    }
    caja(muro,0,8.17,zFondo,33,.89,.20);
    caja(muro,0,4.25,13.8,33,8.5,.2);
    caja('#dbd9cf',0,8.53,12.34,33.2,.19,2.91);
    caja('#b2b1a8',0,5.27,13.65,32.8,.42,.17);
    for(const x of [-13,-8.2,-3.15,0,3.15,8.2,13]) caja(gris,x,4.2,13.57,.21,8.4,.32);
  }
  for (const x of [-16.2, -10.8, -5.4, 0, 5.4, 10.8, 16.2]) {
    caja(rojo, x, yTirante / 2, zFondo + .37, .28, yTirante, .34);
    caja(rojo, x, yTirante, .35, .14, .19, 21.2);
    for (const lado of [-1, 1]) {
      const objetivoZ = .35 + lado * 10.6;
      barra(rojo, [x, yCumbrera, .35], [x, yAlero, objetivoZ], .132, .185);
      for (let i = 0; i < 5; i++) {
        const z = .35 + lado * (i + 1) * 2.12;
        const y = yCumbrera + (yAlero - yCumbrera) * (i + 1) / 5;
        barra(rojo, [x, yTirante, z - lado * 2.12], [x, y, z], .078);
        barra(rojo, [x, yTirante, z], [x, y, z], .070);
      }
    }
  }
  for (const z of [-9.45, -5.25, -.98, 3.20, 7.43]) {
    const y = yCumbrera - (yCumbrera - yAlero) * Math.abs(z - .35) / 10.6;
    caja(rojo, 0, y, z, 32.4, .12, .10);
  }
  for (const x of [-13, -8.2, -3.15, 3.15, 8.2, 13]) {
    for (const z of [-6.2, -.2, 5.8]) {
      caja('#7b7772', x, 7.19, z, .052, .56, .052);
      caja('#f5ebcd', x, 6.91, z, .31, .13, .31);
    }
  }

  colocarMallas();
  return {
    group, target: [0, 2.2, .25], camera: [32, 24.3, 33],
    etiquetas: [
      {texto: 'Cancha de duela', posicion: [-2, .2, 1.3]},
      {texto: 'Gradas interiores', posicion: [6.4, 2.0, 11.25]},
      {texto: 'Ventanales altos', posicion: [0, 5.8, -10.22]},
    ],
  };
}
