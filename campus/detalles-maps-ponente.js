// Paños visibles en panoramas fechados. Se proyectan al perímetro del croquis.
// Las fotos no determinan los extremos ni la altura medida de cada cierre.
const referencias = [
  {lado: 0, punto: [1408, 208], celdas: 3, tipo: 'Piedra_R', perfiles: ['muro_R'],
    pano: 'YzBF1O3cR6V4Kkg8U6hwCw', fecha: '2024-07', rumbo: 31.42},
  {lado: 1, punto: [1712, 643], celdas: 4, tipo: 'Ferrocarriles', perfiles: ['muro_F7', 'reja_F7'],
    pano: 'HY5f0h236SqOvdbIBTZyLg', fecha: '2024-07', rumbo: 87.03},
  {lado: 2, punto: [1481, 700], celdas: 4, tipo: 'Borde_campo_natural', perfiles: ['reja_campo'],
    pano: 'eHE0c5cqGgSA4rgjgE5WSw', fecha: '2025-01', rumbo: 194.57},
];
const paso = 8;
const suelo = .095; // La cara del predio está en .1; la cimentación se solapa sólo 5 mm.
const alturasDeUnion = {
  muro_R: 2.57, muro_F7: 2.46, reja_F7: 2.46,
  reja_campo: 2.38, muro_Eje_5: 1.89, reja_Eje_5: 2.26,
  reja_San_Pablo: 1.91, reja_CICTE: 1.91, 'paño_acanalado': 1.91,
  cierre_esquematico: 1.75,
};
const aceroRojo = new Set(['reja_CICTE', 'reja_San_Pablo']);
const muroPiedra = new Set(['muro_R', 'muro_F7', 'muro_Eje_5']);

// Las transiciones que se pierden entre panoramas se aproximan sobre el eje
// del croquis. Las secciones sin evidencia directa retienen un cierre liso.
function perfilDeFondo(lado, x, z, indice) {
  switch (lado) {
    case 0: return x >= 1310 ? 'muro_R' : 'cierre_esquematico';
    case 1:
      if (z < 396) return 'muro_R';
      return Math.floor(indice / 2) % 2 ? 'reja_F7' : 'muro_F7';
    case 2:
      if (x < 865) return 'cierre_esquematico';
      return Math.floor(indice / 2) % 2 ? 'reja_Eje_5' : 'muro_Eje_5';
    default:
      if (z >= 332 && z < 436) return 'reja_CICTE';
      return z < 608 ? 'reja_San_Pablo' : 'paño_acanalado';
  }
}

export function crearDetallesMapsPonente(THREE, data, encuentros, vuelta) {
  const grupo = new THREE.Group();
  grupo.name = 'Cierres_Maps_poniente';
  grupo.userData = {
    aproximado: true,
    panos: [], vanos: [],
    referencia: 'Frente de San Pablo Xalpa, Eje 5, Central Rosario y Ferrocarriles en Street View (2024–2025)',
  };

  const cajaBase = new THREE.BoxGeometry();
  const unidad = cajaBase.toNonIndexed();
  cajaBase.dispose();
  const base = unidad.getAttribute('position');
  const vertice = new THREE.Vector3();
  const lotes = new Map();

  function caja(nombre, color, x, y, z, largo, alto, fondo, giro = 0) {
    const clave = `${nombre}/${color}`;
    if (!lotes.has(clave)) lotes.set(clave, {nombre, color, posiciones: []});
    const {posiciones} = lotes.get(clave);
    const cos = Math.cos(giro), sin = Math.sin(giro);
    for (let i = 0; i < base.count; i++) {
      vertice.fromBufferAttribute(base, i);
      const u = vertice.x * largo, v = vertice.y * alto;
      posiciones.push(x + cos * u - sin * v, y + sin * u + cos * v, z + vertice.z * fondo);
    }
  }

  function desdeSuelo(nombre, color, x, techo, largo, fondo) {
    caja(nombre, color, x, (suelo + techo) / 2, 0, largo, techo - suelo, fondo);
  }

  function muro(ancho, alto) {
    desdeSuelo('Muro_piedra', '#54534f', ancho / 2, .17 + alto, ancho, .25);
    const tonos = ['#676561', '#5c5b56', '#76716a', '#62615d'];
    const filas = Math.round(alto / .28), columnas = Math.ceil(ancho / .48);
    for (let fila = 0; fila < filas; fila++) {
      for (let col = 0; col <= columnas; col++) {
        const pasoX = ancho / columnas, altoFila = alto / filas;
        const inicio = (col - (fila % 2) * .41) * pasoX;
        const izquierda = Math.max(.024, inicio + .026), derecha = Math.min(ancho - .024, inicio + pasoX - .022);
        if (derecha - izquierda < .06) continue;
        const x = (izquierda + derecha) / 2, y = .17 + (fila + .5) * altoFila;
        const bloque = (3 * fila + col + Math.floor(col / 3)) % tonos.length;
        const giro = (((fila * 9 + col * 13) % 7) - 3) * .013;
        for (const cara of [-1, 1]) {
          caja('Juntas_de_piedra', tonos[bloque], x, y, cara * .126, derecha - izquierda, altoFila - .028, .026, giro);
        }
      }
    }
  }

  function reja(ancho, inferior, superior) {
    const rojo = '#873e39', altura = superior - inferior;
    const divisiones = Math.round(ancho / .155);
    for (let i = 0; i < divisiones; i++) {
      const x = ancho * (i + .5) / divisiones;
      caja('Barrotes_rojos', rojo, x, inferior + altura / 2, 0, .061, altura, .057);
    }
    caja('Travesaño_de_reja', '#763d39', ancho / 2, inferior + .074, 0, ancho, .075, .068);
    caja('Travesaño_de_reja', '#763d39', ancho / 2, superior - .070, 0, ancho, .067, .068);
  }

  function malla(ancho, inferior, superior, fondo) {
    const metal = '#716e62', altura = superior - inferior;
    caja('Poste_de_malla', metal, .032, inferior + altura / 2, fondo, .064, altura, .064);
    caja('Marco_de_malla', metal, ancho / 2, superior, fondo, ancho, .051, .052);
    const intervalo = .23;
    for (let origen = -altura; origen < ancho; origen += intervalo) {
      const a = Math.max(0, -origen), b = Math.min(altura, ancho - origen);
      if (b <= a) continue;
      const x = origen + (a + b) / 2, y = inferior + (a + b) / 2;
      const largo = Math.SQRT2 * (b - a);
      caja('Malla_eslabonada', metal, x, y, fondo, largo, .014, .014, Math.PI / 4);
      caja('Malla_eslabonada', metal, x, superior - y + inferior, fondo, largo, .014, .014, -Math.PI / 4);
    }
  }

  const escala = data.metersPerPixel;
  const plantillas = new Map();
  const materiales = new Map();
  const materialesEnUso = new Set();

  function piezasPaño(perfil, ancho) {
    const clave = perfil + '/' + ancho.toFixed(5);
    if (plantillas.has(clave)) return plantillas.get(clave);
    if (perfil === 'muro_R') {
      muro(ancho, 1.62);
      malla(ancho, 1.78, 2.57, .065);
    } else if (perfil === 'muro_F7' || perfil === 'reja_F7') {
      muro(ancho, perfil === 'muro_F7' ? 1.43 : .26);
      if (perfil === 'reja_F7') reja(ancho, .43, 1.60);
      malla(ancho, 1.58, 2.46, .055);
    } else if (perfil === 'reja_campo') {
      reja(ancho, .20, 1.88);
      malla(ancho, .24, 2.38, .12);
    } else if (perfil === 'muro_Eje_5') {
      muro(ancho, 1.72);
    } else if (perfil === 'reja_Eje_5') {
      muro(ancho, .19);
      reja(ancho, .36, 1.89);
      malla(ancho, 1.87, 2.26, .065);
      const piezasDeMalla = ['Poste_de_malla', 'Marco_de_malla', 'Malla_eslabonada'];
      for (const {nombre, posiciones} of lotes.values()) {
        if (!piezasDeMalla.includes(nombre)) continue;
        for (let y = 1; y < posiciones.length; y += 3) {
          posiciones[y + 1] += .54 * (posiciones[y] - 1.87);
        }
      }
    } else if (perfil === 'poste_terminal') {
      desdeSuelo('Poste_terminal_de_reja', '#803c37', ancho / 2, 1.94, ancho, .23);
      caja('Tapa_del_poste_terminal', '#733b35', ancho / 2, 1.957, 0, ancho - .018, .035, .213);
    } else if (perfil === 'reja_San_Pablo' || perfil === 'reja_CICTE') {
      desdeSuelo('Zocalo_bajo_San_Pablo', '#64615a', ancho / 2, .24, ancho, .29);
      reja(ancho, .24, 1.91);
      caja('Montante_rojo_San_Pablo', '#803c37', .05, 1.07, 0, .105, 1.67, .12);
      if (perfil === 'reja_CICTE') {
        for (const altura of [.59, .84, 1.09, 1.34, 1.59]) {
          caja('Travesaño_intermedio_CICTE', '#864541', ancho / 2, altura, 0, ancho, .036, .062);
        }
      }
    } else if (perfil === 'paño_acanalado') {
      desdeSuelo('Paño_acanalado_San_Pablo', '#6b7474', ancho / 2, 1.88, ancho, .13);
      for (let x = .06; x < ancho - .025; x += .14) {
        for (const cara of [-1, 1]) caja('Nervadura_de_lámina', '#838a88', x, 1.025, .076 * cara, .031, 1.69, .035);
      }
      caja('Remate_de_lámina', '#959b94', ancho / 2, 1.885, .018, ancho, .048, .18);
    } else {
      desdeSuelo('Cierre_sin_acabado_confirmado', '#777a71', ancho / 2, 1.75, ancho, .33);
    }

    const piezas = Array.from(lotes.values(), ({nombre, color, posiciones}) => {
      const geometria = new THREE.BufferGeometry();
      geometria.setAttribute('position', new THREE.Float32BufferAttribute(posiciones, 3));
      geometria.computeVertexNormals();
      if (!materiales.has(color)) materiales.set(color, new THREE.MeshStandardMaterial({color, roughness: .91}));
      const pieza = new THREE.Mesh(geometria, materiales.get(color));
      pieza.name = nombre;
      pieza.receiveShadow = true;
      return pieza;
    });
    lotes.clear();
    plantillas.set(clave, piezas);
    return piezas;
  }

  const pañosObservados = new Map();
  for (const {lado, punto, celdas, tipo, perfiles, pano, fecha, rumbo} of referencias) {
    const [x0, z0] = data.site[lado], [x1, z1] = data.site[(lado + 1) % data.site.length];
    const dx = x1 - x0, dz = z1 - z0, largo = Math.hypot(dx, dz);
    const centro = ((punto[0] - x0) * dx + (punto[1] - z0) * dz) / largo;
    const inicio = Math.max(0, Math.round(centro / paso - celdas / 2) * paso);
    for (let indice = 0; indice < celdas; indice++) {
      const desde = inicio + indice * paso;
      if (desde + paso > largo) break;
      const perfil = perfiles[indice % perfiles.length];
      pañosObservados.set(lado + '/' + desde, {tipo, perfil, referencia: {lado, desde, pano, fecha, rumbo}});
    }
  }

  const aModelo = ([x, z]) => [(x - 895) * escala, (z - 390) * escala];
  const claveXZ = p => p.map(c => Math.round(c * 1e5)).join('/');
  const sentidoInterior = Math.sign(data.site.reduce((suma, a, i) => {
    const b = data.site[(i + 1) % data.site.length];
    return suma + a[0] * b[1] - a[1] * b[0];
  }, 0));
  const encuentrosDePaños = new Map();

  function anotarEncuentro(tramo, perfil, inicio, fin, esRetorno) {
    const largo = Math.hypot(fin[0] - inicio[0], fin[1] - inicio[1]);
    const direccion = [(fin[0] - inicio[0]) / largo, (fin[1] - inicio[1]) / largo];
    for (const punto of [inicio, fin]) {
      const key = claveXZ(punto);
      if (!encuentrosDePaños.has(key)) encuentrosDePaños.set(key, {punto, lados: []});
      encuentrosDePaños.get(key).lados.push({tramo, perfil, direccion, esRetorno});
    }
  }

  function agregarTramo(inicio, fin, perfil, nombre) {
    const [dx, dz] = [fin[0] - inicio[0], fin[1] - inicio[1]];
    const longitud = Math.hypot(dx, dz);
    if (longitud < 1e-5) return;

    const tramo = new THREE.Group();
    tramo.name = nombre;
    tramo.rotation.y = -Math.atan2(dz, dx);
    tramo.position.set(inicio[0], 0, inicio[1]);
    tramo.userData.extremosXZ = [inicio, fin];
    grupo.add(tramo);
    if (perfil !== 'poste_terminal') anotarEncuentro(tramo, perfil, inicio, fin, nombre.startsWith('Encuentro_reja_'));
    for (const pieza of piezasPaño(perfil, longitud)) {
      const copia = pieza.clone();
      if (!materialesEnUso.has(copia.material)) {
        copia.userData.disposeMaterial = true;
        materialesEnUso.add(copia.material);
      }
      tramo.add(copia);
    }
  }

  for (let lado = 0; lado < data.site.length; lado++) {
    const a = data.site[lado], b = data.site[(lado + 1) % data.site.length];
    const [x0, z0] = aModelo(a);
    const [x1, z1] = aModelo(b);
    const dx = x1 - x0, dz = z1 - z0, largo = Math.hypot(dx, dz);
    const ux = dx / largo, uz = dz / largo;
    const aDistancia = ([x, z]) => (x - x0) * ux + (z - z0) * uz;
    const aPunto = t => [x0 + t * ux, z0 + t * uz];
    const cortes = [0, largo];
    const vanos = [];
    const pasoMetros = paso * escala;
    for (let t = pasoMetros; t < largo - 1e-6; t += pasoMetros) cortes.push(t);

    for (const gate of data.gates) {
      const portico = encuentros.get(gate.id);
      // V2 es la entrada vehicular junto a la Puerta 5 (palabra del usuario, 16 dic 2026): abre un vano en el paño acanalado.
      const sobreElLado = (lado === 3 && (portico || gate.id === 'V2')) || (lado === 2 && gate.id === 'P3') ||
        (lado === 0 && gate.id === 'V3');
      if (!sobreElLado) continue;

      const centro = aDistancia(aModelo([gate.x, gate.y]));
      // La reserva de V3 conserva el ancho del croquis. En Puerta 6 se
      // usa la franja del umbral observado desde la avenida.
      const proyecciones = portico ? portico.map(punto => ({punto, t: aDistancia(punto)})) :
        (gate.id === 'P3' ? [[gate.x - 6, a[1]], [gate.x + 11, a[1]]].map(punto => aDistancia(aModelo(punto))) :
          [centro - 3.55, centro + 3.55]).map(t => ({punto: aPunto(t), t}));
      proyecciones.sort((primero, segundo) => primero.t - segundo.t);
      const [primero, segundo] = proyecciones;
      cortes.push(primero.t, segundo.t);
      vanos.push([primero.t, segundo.t]);
      grupo.userData.vanos.push({id: gate.id, extremosXZ: proyecciones.map(p => p.punto)});

      for (const extremo of proyecciones) {
        const borde = aPunto(extremo.t);
        if (portico) {
          agregarTramo(borde, extremo.punto, 'reja_San_Pablo', 'Encuentro_reja_' + gate.id);
        }
        agregarTramo(aPunto(extremo.t - .095), aPunto(extremo.t + .095), 'poste_terminal', 'Poste_reja_' + gate.id);
      }
    }

    if (lado === 2 && vuelta.length) {
      const contorno = vuelta.map(aModelo);
      const inicio = aDistancia(contorno[0]), fin = aDistancia(contorno.at(-1));
      cortes.push(inicio, fin);
      vanos.push([inicio, fin]);
      // Usa los mismos puntos que la línea principal para sellar las juntas.
      contorno[0] = aPunto(inicio);
      contorno[contorno.length - 1] = aPunto(fin);
      for (let i = 1; i < contorno.length; i++) {
        agregarTramo(contorno[i - 1], contorno[i], 'muro_F7', 'Vuelta_exterior_Futbol_7');
      }
    }

    if (lado === 3) {
      for (const z of [332, 436, 608]) cortes.push(aDistancia(aModelo([a[0], z])));
    }

    cortes.sort((primero, segundo) => primero - segundo);
    for (let i = 1; i < cortes.length; i++) {
      const desde = cortes[i - 1], hasta = cortes[i];
      if (hasta - desde < 1e-5) continue;
      const mitad = (desde + hasta) / 2;
      if (vanos.some(([inicio, fin]) => mitad > inicio && mitad < fin)) continue;

      const xy = aPunto(mitad);
      const x = 895 + xy[0] / escala, z = 390 + xy[1] / escala;
      const indice = Math.floor(mitad / pasoMetros);
      const observado = pañosObservados.get(lado + '/' + indice * paso);
      const perfil = observado?.perfil ?? perfilDeFondo(lado, x, z, indice);
      agregarTramo(aPunto(desde), aPunto(hasta), perfil, observado?.tipo ?? perfil);
      if (observado) grupo.userData.panos.push(observado.referencia);
    }
  }
  // Los paños coinciden por eje, pero no siempre se tocan en sus caras altas.
  // Una única pieza arriostra cada quiebro o cambio de perfil. Se monta en
  // uno de sus paños y no añade aristas al circuito ni piezas en los vanos.
  const geomPilastra = new THREE.CylinderGeometry(1, 1, 1, 12);
  const caps = new Map();
  for (const {punto, lados} of encuentrosDePaños.values()) {
    if (lados.length !== 2 || lados.some(lado => lado.esRetorno)) continue;
    const [a, b] = lados;
    const producto = a.direccion[0] * b.direccion[0] + a.direccion[1] * b.direccion[1];
    const esquina = producto < .999;
    if (producto < -.999 || !esquina && a.perfil === b.perfil) continue;
    const piedra = muroPiedra.has(a.perfil) || muroPiedra.has(b.perfil);
    const roja = aceroRojo.has(a.perfil) && aceroRojo.has(b.perfil);
    const color = roja ? '#743c38' : piedra ? '#575651' : '#70736a';
    if (!caps.has(color)) caps.set(color, new THREE.MeshStandardMaterial({color, roughness: .9}));
    const radio = esquina ? .15 : .092;
    const retiro = esquina ? .095 : .066;
    const normales = [a, b].map(({direccion: [u, v]}) => [-v * sentidoInterior, u * sentidoInterior]);
    const escalaRetiro = retiro / (1 + producto);
    // Las direcciones conservan el sentido del anillo, incluidas las tres piezas de Fútbol 7.
    const pos = punto.map((c, i) => c + escalaRetiro * (normales[0][i] + normales[1][i]));
    const alto = Math.min(alturasDeUnion[a.perfil], alturasDeUnion[b.perfil]) + .025;
    const poste = new THREE.Mesh(geomPilastra, caps.get(color));
    poste.name = esquina ? 'Pilastra_de_esquina_perimetral' : 'Montante_de_transicion_perimetral';
    poste.position.set(pos[0], (suelo + alto) / 2, pos[1]);
    // El nodo conserva el eje auditado aunque se añada un remate hijo.
    a.tramo.updateMatrixWorld(true);
    a.tramo.worldToLocal(poste.position);
    poste.scale.set(radio, alto - suelo, radio);
    poste.receiveShadow = true;
    poste.userData = {approximate: true, puntoXZ: punto, perfiles: [a.perfil, b.perfil]};
    if (!materialesEnUso.has(poste.material)) {
      materialesEnUso.add(poste.material);
      poste.userData.disposeMaterial = true;
    }
    a.tramo.add(poste);
  }
  if (!caps.size) geomPilastra.dispose();
  unidad.dispose();
  return grupo;
}
