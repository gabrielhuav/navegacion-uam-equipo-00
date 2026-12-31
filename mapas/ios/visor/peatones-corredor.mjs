import * as THREE from './vendor/three.module.js';

const BANQUETA = 9.07;
const REFUGIO = .88;
const VENTANA_PEATONAL = 6;
const MARGEN_CRUCE = .36;
const DURACION_REVISION = 1.6;
const ESPERA_ACCESO = 18;
const ACCESOS = {
  uam: {
    puerta: 'n7', revision: [-365.55, 82.7],
    patrullas: [
      // El responsable se queda delante de la hoja, a un lado del paso.
      [[-367.04, .322, 83.63], [-366.88, .322, 84.04]],
      // El apoyo cambia de costado por detrás de la caseta, hacia el interior.
      [[-366.1, .10, 85.8], [-366.1, .10, 88.15], [-362.4, .10, 88.15], [-362.4, .10, 85.8]],
      [[-366.5, .10, 90.12], [-362.5, .10, 90.12]],
    ],
  },
  ferrocarriles: {
    puerta: 'n93', revision: [197.34, 132.65],
    patrullas: [
      [[198.45, .321, 132.65], [198.65, .321, 131.25]],
      [[202.7, .321, 130.05], [205.3, .321, 130.05]],
      [[202.85, .321, 131.85], [205.22, .321, 131.85]],
    ],
  },
};
const NIVELES = {
  bajo: {banqueta: 3, pasajeros: 2, bajan: 1},
  medio: {banqueta: 4, pasajeros: 4, bajan: 2},
  alto: {banqueta: 6, pasajeros: 6, bajan: 3},
};
const estilos = [
  {nombre: 'Estudiante', ropa: '#a44235', pantalon: '#263855', piel: '#be8d68', accesorio: '#3a5368', mochila: true},
  {nombre: 'Personal', ropa: '#588287', pantalon: '#41434a', piel: '#976748', accesorio: '#393734'},
  {nombre: 'Estudiante', ropa: '#dab869', pantalon: '#363843', piel: '#d1a387', accesorio: '#687159', mochila: true},
  {nombre: 'Personal', ropa: '#436187', pantalon: '#555056', piel: '#a47051', accesorio: '#544234'},
];

const uniforme = {
  nombre: 'Vigilancia', ropa: '#293e51', pantalon: '#25323b', piel: '#aa7759',
  accesorio: '#283745', guardia: true,
};

function crearFigura(estilo, geometrias, materiales, llevaCredencial = false) {
  const grupo = new THREE.Group();
  grupo.name = estilo.nombre + '_del_corredor';
  const cuerpo = new THREE.Group();
  grupo.add(cuerpo);
  const pieza = (padre, geo, color, x, y, z, sx, sy, sz) => {
    if (!materiales.has(color)) materiales.set(color, new THREE.MeshStandardMaterial({color, roughness: .89}));
    const malla = new THREE.Mesh(geometrias[geo], materiales.get(color));
    malla.position.set(x, y, z);
    malla.scale.set(sx, sy, sz);
    padre.add(malla);
    return malla;
  };
  pieza(cuerpo, 'torso', estilo.ropa, 0, 1.14, 0, .39, .54, .24);
  pieza(cuerpo, 'esfera', estilo.piel, 0, 1.51, .012, .22, .27, .23);
  pieza(cuerpo, 'esfera', '#302821', 0, 1.61, -.014, .23, .12, .24);
  if (estilo.guardia) {
    pieza(cuerpo, 'esfera', estilo.accesorio, 0, 1.655, -.008, .25, .095, .27);
    pieza(cuerpo, 'caja', estilo.accesorio, 0, 1.628, .113, .21, .024, .115);
    pieza(cuerpo, 'caja', '#cebb84', .09, 1.29, .096, .049, .059, .022);
  }
  if (estilo.mochila) {
    pieza(cuerpo, 'caja', estilo.accesorio, 0, 1.19, -.147, .29, .34, .12);
    for (const lado of [-1, 1]) pieza(cuerpo, 'caja', estilo.accesorio, lado * .115, 1.22, .121, .034, .31, .025);
  }
  const articulaciones = [-1, 1].map(lado => {
    const pierna = new THREE.Group(), brazo = new THREE.Group();
    pierna.position.set(lado * .104, .865, 0);
    brazo.position.set(lado * .23, 1.35, 0);
    cuerpo.add(pierna, brazo);
    pieza(pierna, 'extremidad', estilo.pantalon, 0, -.35, 0, .135, .73, .13);
    pieza(pierna, 'caja', '#282827', 0, -.816, .038, .129, .088, .253);
    pieza(brazo, 'extremidad', estilo.ropa, 0, -.20, 0, .094, .41, .096);
    pieza(brazo, 'esfera', estilo.piel, 0, -.431, .01, .08, .118, .08);
    if (!estilo.mochila && !estilo.guardia && lado === -1) pieza(brazo, 'caja', estilo.accesorio, .032, -.53, -.002, .12, .22, .27);
    return {pierna, brazo, lado};
  });
  const manoDerecha = articulaciones[1].brazo;
  const credencial = llevaCredencial
    ? pieza(manoDerecha, 'caja', '#eef1dc', 0, -.498, .03, .153, .098, .015)
    : null;
  if (credencial) {
    credencial.name = 'Credencial_simulada';
    credencial.rotation.x = 1.24;
    credencial.visible = false;
    credencial.userData.suelta = true;
  }
  return {
    grupo,
    animar(paso, andando, gesto = 0) {
      const balanceo = andando ? Math.sin(paso * 6.3) * .42 : 0;
      cuerpo.position.y = andando ? .026 * Math.abs(balanceo) / .42 : 0;
      for (const {pierna, brazo, lado} of articulaciones) {
        pierna.rotation.x = lado * balanceo;
        brazo.rotation.x = -lado * balanceo * .72;
      }
      manoDerecha.rotation.x -= gesto * 1.24;
      if (credencial) credencial.visible = gesto > .05;
    },
  };
}

/** Capa local sobre banqueta y pasos de cebra. El permiso es una función que
 * devuelve los segundos de rojo vehicular disponibles por cruce (0 si está
 * cerrado). También acepta un booleano con la ventana de seis segundos.
 */
export function crearPeatonesCorredor({cruces, estaciones = {}, cotaVial = .16}) {
  const grupo = new THREE.Group();
  grupo.name = 'Peatones_animados_Eje_5_Norte';
  const geometrias = {
    caja: new THREE.BoxGeometry(),
    torso: new THREE.CylinderGeometry(.5, .39, 1, 6),
    extremidad: new THREE.CylinderGeometry(.5, .42, 1, 5),
    esfera: new THREE.SphereGeometry(.5, 7, 5),
  };
  const materiales = new Map();
  const crucesActivos = cruces.map(({x, z, giro}) => {
    const soporte = new THREE.Group();
    soporte.position.set(x, 0, z);
    soporte.rotation.y = -giro;
    grupo.add(soporte);
    return {soporte, abierto: null, desde: null};
  });

  const grupoVigilancia = new THREE.Group();
  grupoVigilancia.name = 'Vigilancia_simulada_accesos_Azc';
  const puestos = Object.fromEntries(Object.entries(ACCESOS).map(([estacion, acceso]) => {
    const caseta = new THREE.Group();
    caseta.name = 'Guardias_' + acceso.puerta;
    grupoVigilancia.add(caseta);
    return [estacion, {
      ...acceso, caseta, guardias: [], visitante: null, gesto: 0,
      cantidadAuto: Math.random() < .5 ? 2 : 3,
    }];
  }));
  const casetas = Object.values(puestos);
  let modoVigilancia, ultimaVigilancia = null;

  function configurarVigilancia(modo = 'auto') {
    if (modo === modoVigilancia) return;
    modoVigilancia = modo;
    grupoVigilancia.visible = modo !== 'apagada';
    for (const puesto of casetas) {
      const cantidad = modo === 'apagada' ? 0 : modo === 'dos' ? 2 : modo === 'tres' ? 3 : puesto.cantidadAuto;
      while (puesto.guardias.length < cantidad) {
        const indice = puesto.guardias.length;
        const figura = crearFigura(uniforme, geometrias, materiales);
        const recorrido = puesto.patrullas[indice].map(posicion => new THREE.Vector3(...posicion));
        const velocidad = .68 + Math.random() * .34;
        figura.grupo.name = 'Vigilancia_' + puesto.puerta + '_' + (indice + 1);
        const inicio = recorrido.length > 2 && Math.random() < .5 ? recorrido.length - 1 : 0;
        const sentido = inicio === 0 ? 1 : -1;
        const desde = recorrido[inicio];
        const hacia = recorrido[inicio + sentido];
        figura.grupo.position.copy(desde);
        figura.grupo.rotation.y = Math.atan2(hacia.x - desde.x, hacia.z - desde.z);
        puesto.caseta.add(figura.grupo);
        puesto.guardias.push({figura, recorrido, velocidad, hacia: inicio + sentido, sentido, esperaHasta: null, paso: 0});
      }
      for (const [indice, {figura}] of puesto.guardias.entries()) figura.grupo.visible = indice < cantidad;
      if (!cantidad) {
        puesto.visitante = null;
        puesto.gesto = 0;
      }
    }
  }
  configurarVigilancia();

  const mirada = new THREE.Vector3(), diferencia = new THREE.Vector3();

  function animarVigilancia(segundos) {
    if (!Number.isFinite(segundos)) return;
    if (!estaVisible(grupoVigilancia)) {
      ultimaVigilancia = null;
      return;
    }
    const dt = ultimaVigilancia === null ? 0 : THREE.MathUtils.clamp(segundos - ultimaVigilancia, 0, .12);
    ultimaVigilancia = segundos;
    for (const puesto of casetas) {
      for (const [indice, guardia] of puesto.guardias.entries()) {
        const {figura, recorrido, velocidad} = guardia;
        if (!figura.grupo.visible) continue;
        guardia.esperaHasta ??= segundos + .35 + indice * .49;
        const atendiendo = indice === 0 && puesto.visitante?.activo;
        const destino = recorrido[atendiendo ? 0 : guardia.hacia];
        const posicion = figura.grupo.position;
        diferencia.subVectors(destino, posicion);
        const restante = diferencia.length();
        const avanzar = atendiendo || segundos >= guardia.esperaHasta ? Math.min(restante, dt * velocidad) : 0;
        if (avanzar > 0) {
          posicion.addScaledVector(diferencia, avanzar / restante);
          guardia.paso += avanzar;
        }
        if (atendiendo && restante < .08) {
          puesto.visitante.figura.grupo.getWorldPosition(mirada);
          grupoVigilancia.worldToLocal(mirada);
          diferencia.subVectors(mirada, posicion);
        } else if (!atendiendo && restante < .012) {
          if (guardia.hacia === 0 || guardia.hacia === recorrido.length - 1) {
            guardia.sentido *= -1;
            guardia.esperaHasta = segundos + .75 + Math.random() * 1.35;
          }
          guardia.hacia += guardia.sentido;
        }
        if (diferencia.lengthSq() > .0001 && (avanzar > 0 || atendiendo)) {
          const orientar = Math.atan2(diferencia.x, diferencia.z) - figura.grupo.rotation.y;
          figura.grupo.rotation.y += Math.atan2(Math.sin(orientar), Math.cos(orientar)) * Math.min(1, dt * 6);
        }
        figura.animar(guardia.paso, avanzar > .0001, atendiendo ? puesto.gesto : 0);
      }
    }
  }

  function cota(z) {
    const distancia = Math.abs(z);
    if (distancia >= 8.22) return cotaVial + .21;
    if (distancia <= 1.76) return cotaVial + .36;
    return cotaVial + .046;
  }

  function agregar(indiceCruce, estilo, puntos, velocidad, pausaInicial) {
    const cruce = crucesActivos[indiceCruce];
    if (!cruce) return null;
    const figura = crearFigura(estilos[estilo], geometrias, materiales);
    cruce.soporte.add(figura.grupo);
    const [[x, z], [siguienteX, siguienteZ]] = puntos;
    figura.grupo.position.set(x, cota(z), z);
    figura.grupo.rotation.y = Math.atan2(siguienteX - x, siguienteZ - z);
    return {figura, indiceCruce, puntos, velocidad, pausaInicial, esperaHasta: null, indice: 0, sentido: 1, inicio: null};
  }

  const atravesar = (lado, lateral) => [
    [lado * 6.2, lado * BANQUETA], [lateral, lado * BANQUETA],
    [lateral, lado * REFUGIO], [lateral, -lado * REFUGIO],
    [lateral, -lado * BANQUETA], [-lado * 6.2, -lado * BANQUETA],
  ];
  const crucesAPie = [
    // Las llegadas de San Pablo quedan antes de los postes y las escaleras.
    agregar(0, 0, [[6.2, BANQUETA], [.62, BANQUETA], [.62, REFUGIO]], 1.62, .25),
    agregar(0, 1, [[2.8, -BANQUETA], [-.62, -BANQUETA], [-.62, -REFUGIO]], 1.56, 1.2),
    agregar(1, 2, atravesar(-1, -.58), 1.64, .5),
    agregar(1, 3, atravesar(1, .58), 1.58, 1.15),
  ].filter(Boolean);
  // Los recorridos longitudinales son independientes del semáforo.
  // En UAM empiezan después de las escaleras del puente.
  const paseos = [
    [0, 2, [[38, -BANQUETA], [72, -BANQUETA]], 1.42, .18],
    [0, 3, [[69, BANQUETA], [42, BANQUETA]], 1.36, .42],
    [1, 1, [[-19, BANQUETA], [-45, BANQUETA]], 1.48, .31],
    [1, 0, [[-48, -BANQUETA], [-25, -BANQUETA]], 1.34, .34],
    [0, 0, [[78, -BANQUETA], [98, -BANQUETA]], 1.39, .12],
    [0, 1, [[95, BANQUETA], [76, BANQUETA]], 1.49, .57],
  ];
  const paseantes = [];
  const pasajeros = [];
  const nodos = new Map(), vecinos = new Map();
  let densidad = NIVELES.bajo;
  const desembarques = {uam: 0, ferrocarriles: 0};
  let ultimoTiempo = null;

  function configurarRed(red) {
    nodos.clear();
    vecinos.clear();
    for (const nodo of red?.nodos ?? []) {
      if (nodo.nivel === 0 && Number.isFinite(nodo.x) && Number.isFinite(nodo.z)) {
        nodos.set(nodo.id, nodo);
        vecinos.set(nodo.id, []);
      }
    }
    for (const {de, a, tipo} of red?.aristas ?? []) {
      if (tipo !== 'exterior' || !nodos.has(de) || !nodos.has(a)) continue;
      vecinos.get(de).push(a);
      vecinos.get(a).push(de);
    }
  }

  function senderoCampus(puerta, semilla) {
    const puntos = [];
    let origen = nodos.get(puerta);
    if (!origen) return puntos;
    puntos.push(new THREE.Vector3(origen.x, .33, origen.z));
    const visitados = new Set([puerta]);
    let restante = 24 + 9 * (semilla % 3);
    while (restante > 0) {
      const salidas = vecinos.get(origen.id).filter(id => !visitados.has(id) && nodos.get(id).tipo !== 'acceso');
      if (!salidas.length) break;
      const siguiente = nodos.get(salidas[semilla % salidas.length]);
      const largo = Math.hypot(siguiente.x - origen.x, siguiente.z - origen.z);
      if (largo === 0) break;
      const t = Math.min(1, restante / largo);
      puntos.push(new THREE.Vector3(
        THREE.MathUtils.lerp(origen.x, siguiente.x, t),
        .33,
        THREE.MathUtils.lerp(origen.z, siguiente.z, t),
      ));
      restante -= largo;
      visitados.add(siguiente.id);
      origen = siguiente;
    }
    return puntos;
  }

  function trayectoPasajero({estacion, direccion, lado, desplazamiento, destinoCampus, semilla}) {
    const indice = estacion === 'uam' ? 0 : 1;
    const encuadre = estaciones[estacion];
    const soporte = crucesActivos[indice]?.soporte;
    if (!encuadre || !soporte) return null;
    const foco = encuadre.estacion;
    const haciaCruce = Math.sign(encuadre.cruce.x - foco.x);
    const ladoBus = direccion === 'aVilla' ? -1 : 1;
    const plataforma = (largo, lateral) => new THREE.Vector3(
      foco.x + largo * Math.cos(foco.giro) - lateral * Math.sin(foco.giro),
      .91,
      foco.z + largo * Math.sin(foco.giro) + lateral * Math.cos(foco.giro),
    );
    const carril = (x, z) => new THREE.Vector3(x, cota(z), z);
    const local = (x, y, z) => soporte.worldToLocal(new THREE.Vector3(x, y, z));

    const puntos = [
      {punto: soporte.worldToLocal(plataforma(3.5 + desplazamiento, ladoBus * 1.32))},
      {punto: soporte.worldToLocal(plataforma(3.5 + desplazamiento, desplazamiento * .16))},
      {punto: soporte.worldToLocal(plataforma(haciaCruce * 37, desplazamiento * .16))},
      {punto: carril(desplazamiento * .32, lado * REFUGIO)},
      {punto: carril(desplazamiento * .32, lado * BANQUETA), modo: 'cebra'},
    ];
    if (!destinoCampus) {
      if (estacion === 'uam') {
        // Dobla por la acera oriental de San Pablo y llega al límite de su tramo dibujado.
        // Mantiene holgura con el poste de la esquina y el carril vehicular.
        puntos.push(
          {punto: local(-375.03, .37, 157.99)},
          {punto: local(-375.62, .368, 157.99)},
          {punto: local(-375.62, .368, 203.75)},
        );
      } else {
        // El extremo de la banqueta exterior se encuentra a la derecha de la cebra.
        puntos.push({punto: carril(16.1, BANQUETA)});
      }
      return {indice, soporte, puntos};
    }

    const acceso = ACCESOS[estacion];
    const adentro = senderoCampus(acceso.puerta, semilla);
    if (estacion === 'uam') {
      const pasoX = -373.1 + desplazamiento * .2;
      puntos.push(
        {punto: local(pasoX, .35, 135.2)},
        {punto: local(pasoX, .29, 110.2)},
      );
      if (adentro.length > 1) {
        puntos.push(
          {punto: local(pasoX, .18, 100.15), modo: 'vado'},
          {punto: local(pasoX, .31, 97.9)},
          {punto: local(pasoX, .351, 81.5329 + desplazamiento * .24)},
        );
      }
    } else {
      puntos.push(
        {punto: carril(desplazamiento * .32, -BANQUETA + .2)},
        {punto: local(194.9701 + desplazamiento * .15, cota(-BANQUETA), 146.65)},
        {punto: local(194.48 + desplazamiento * .24, .351, 139.2)},
      );
    }
    if (adentro.length > 1) {
      const [revisionX, revisionZ] = acceso.revision;
      const [guardiaX, guardiaY, guardiaZ] = acceso.patrullas[0][0];
      const separacion = desplazamiento * .62;
      const revision = estacion === 'uam'
        ? local(revisionX + separacion, .351, revisionZ)
        : local(revisionX, .351, revisionZ + separacion);
      const retirada = estacion === 'uam'
        ? [{punto: local(-373.1, .35, 76.4)}]
        : [
          {punto: local(194.9701, cota(-BANQUETA), 146.65)},
          {punto: carril(16.1, -BANQUETA + .22)},
        ];
      puntos.push(
        {punto: revision, modo: 'acceso', retirada},
        {punto: revision, modo: 'credencial', mirar: local(guardiaX, guardiaY, guardiaZ)},
      );
      for (const punto of adentro.slice(1)) puntos.push({punto: soporte.worldToLocal(punto)});
    }
    return {indice, soporte, puntos, estacion};
  }

  function bajarPasajeros({estacion, direccion} = {}) {
    if (!estaVisible(grupo) || !estaciones[estacion]) return 0;
    const disponibles = densidad.pasajeros - pasajeros.filter(pasajero => pasajero.activo).length;
    let bajaron = 0;
    while (bajaron < Math.min(disponibles, densidad.bajan)) {
      const semilla = desembarques[estacion]++;
      const destinoCampus = estacion === 'uam' ? semilla % 3 !== 2 : semilla % 2 === 0;
      const desplazamiento = [0, 1.16, -1.16][bajaron];
      const trayecto = trayectoPasajero({
        estacion, direccion, destinoCampus, desplazamiento, semilla, lado: destinoCampus ? -1 : 1,
      });
      if (!trayecto) break;
      let pasajero = pasajeros.find(persona => !persona.activo);
      if (!pasajero) {
        const figura = crearFigura(estilos[pasajeros.length % estilos.length], geometrias, materiales, true);
        pasajero = {figura};
        pasajeros.push(pasajero);
      }
      Object.assign(pasajero, {
        ...trayecto, activo: true, tramo: 0, inicio: null, cruzandoVado: false, cruzandoAcceso: false, esperaAcceso: null,
        esperaHasta: (ultimoTiempo ?? 0) + bajaron * .65, velocidad: 1.44 + (semilla % 4) * .065,
      });
      trayecto.soporte.add(pasajero.figura.grupo);
      pasajero.figura.grupo.position.copy(trayecto.puntos[0].punto);
      const proximo = trayecto.puntos[1].punto;
      pasajero.figura.grupo.rotation.y = Math.atan2(
        proximo.x - trayecto.puntos[0].punto.x, proximo.z - trayecto.puntos[0].punto.z,
      );
      pasajero.figura.grupo.visible = true;
      pasajero.figura.animar(0, false);
      bajaron++;
    }
    return bajaron;
  }

  function responsableListo(puesto, pasajero) {
    const responsable = puesto.guardias[0];
    const {position, rotation} = responsable.figura.grupo;
    if (puesto.visitante !== pasajero || position.distanceTo(responsable.recorrido[0]) > .09) return false;
    pasajero.figura.grupo.getWorldPosition(mirada);
    grupoVigilancia.worldToLocal(mirada);
    diferencia.subVectors(mirada, position);
    return Math.cos(Math.atan2(diferencia.x, diferencia.z) - rotation.y) > .96;
  }

  function terminarAtencion(pasajero) {
    const puesto = puestos[pasajero.estacion];
    if (puesto?.visitante === pasajero) {
      puesto.visitante = null;
      puesto.gesto = 0;
    }
  }

  function retiraPasajero(pasajero) {
    terminarAtencion(pasajero);
    pasajero.activo = false;
    pasajero.cruzandoVado = false;
    pasajero.cruzandoAcceso = false;
    pasajero.figura.grupo.visible = false;
    pasajero.figura.animar(0, false);
  }

  function moverPasajeros(tiempo, ventanas, permiteCruzarVado, permiteAcceso) {
    for (const puesto of casetas) puesto.gesto = 0;
    for (const pasajero of pasajeros) {
      if (!pasajero.activo) continue;
      const {figura, puntos, tramo, velocidad, indice, estacion} = pasajero;
      const desde = puntos[tramo].punto;
      const {punto: hasta, modo, mirar, retirada} = puntos[tramo + 1];
      const largo = desde.distanceTo(hasta);
      const revisa = modo === 'credencial' && grupoVigilancia.visible;
      const duracion = revisa ? DURACION_REVISION : largo / velocidad;
      const puesto = puestos[estacion];
      if (revisa && puesto.visitante !== pasajero) pasajero.inicio = null;
      if (pasajero.inicio === null) {
        if (modo === 'acceso' && !permiteAcceso(estacion)) {
          pasajero.esperaAcceso ??= tiempo;
          if (tiempo - pasajero.esperaAcceso >= ESPERA_ACCESO) {
            pasajero.puntos = [{punto: desde}, ...retirada];
            pasajero.tramo = 0;
            pasajero.esperaAcceso = null;
          }
          figura.animar(0, false);
          continue;
        }
        const ventanaVado = modo === 'vado' ? permiteCruzarVado() : 0;
        const esperaCebra = modo === 'cebra' && ventanas[indice] < duracion + MARGEN_CRUCE;
        const esperaVado = modo === 'vado' && ventanaVado !== true && !(ventanaVado >= duracion + MARGEN_CRUCE);
        if (tiempo < pasajero.esperaHasta || esperaCebra || esperaVado) {
          figura.animar(0, false);
          continue;
        }
        if (revisa) {
          puesto.visitante ??= pasajero;
          if (!responsableListo(puesto, pasajero)) {
            figura.animar(0, false);
            continue;
          }
        } else if (modo === 'acceso' && grupoVigilancia.visible) {
          puesto.visitante ??= pasajero;
        }
        pasajero.inicio = tiempo;
        pasajero.cruzandoVado = modo === 'vado';
        pasajero.cruzandoAcceso = modo === 'acceso';
        const objetivo = mirar ?? hasta;
        figura.grupo.rotation.y = Math.atan2(objetivo.x - desde.x, objetivo.z - desde.z);
      }
      const progreso = duracion > 0 ? Math.min(1, (tiempo - pasajero.inicio) / duracion) : 1;
      figura.grupo.position.lerpVectors(desde, hasta, progreso);
      if (modo === 'cebra') figura.grupo.position.y = cota(figura.grupo.position.z);
      const gesto = revisa ? Math.min(1, progreso * 5, (1 - progreso) * 5) : 0;
      figura.animar(largo * progreso, largo > 0 && progreso < 1, gesto);
      if (gesto > 0) puesto.gesto = gesto * .45;
      if (progreso === 1) {
        pasajero.tramo++;
        pasajero.inicio = null;
        pasajero.cruzandoVado = false;
        pasajero.cruzandoAcceso = false;
        if (modo === 'credencial') terminarAtencion(pasajero);
        if (pasajero.tramo === puntos.length - 1) retiraPasajero(pasajero);
      }
    }
  }

  function actualizar(tiempo, permiteCruzar = () => 0, nivel = 'bajo', permiteCruzarVado = () => 0, permiteAcceso = () => true) {
    if (!Number.isFinite(tiempo)) return;
    if (ultimoTiempo !== null && tiempo - ultimoTiempo > 1) limpiarPasajeros();
    ultimoTiempo = tiempo;
    densidad = NIVELES[nivel] ?? NIVELES.bajo;
    while (paseantes.length < densidad.banqueta) paseantes.push(agregar(...paseos[paseantes.length]));
    for (const [i, persona] of paseantes.entries()) {
      if (persona) persona.figura.grupo.visible = i < densidad.banqueta;
    }
    const ventanas = crucesActivos.map((cruce, i) => {
      const permiso = permiteCruzar(i);
      if (typeof permiso === 'number') return Number.isFinite(permiso) ? Math.max(0, permiso) : 0;
      const abierto = permiso === true;
      if (abierto && cruce.abierto === false) cruce.desde = tiempo;
      if (!abierto) cruce.desde = null;
      cruce.abierto = abierto;
      return cruce.desde === null ? 0 : Math.max(0, VENTANA_PEATONAL - (tiempo - cruce.desde));
    });
    for (const persona of [...crucesAPie, ...paseantes.filter(item => item?.figura.grupo.visible)]) {
      const {figura, puntos, indice, sentido, velocidad, indiceCruce} = persona;
      persona.esperaHasta ??= tiempo + persona.pausaInicial;
      const siguiente = indice + sentido;
      const [x, z] = puntos[indice];
      const [destinoX, destinoZ] = puntos[siguiente];
      const largo = Math.hypot(destinoX - x, destinoZ - z);
      const duracion = largo / velocidad;
      const cruzaCarriles = Math.abs(destinoZ - z) > 6;
      if (persona.inicio === null) {
        if (tiempo < persona.esperaHasta || (cruzaCarriles && ventanas[indiceCruce] < duracion + MARGEN_CRUCE)) {
          figura.animar(0, false);
          continue;
        }
        persona.inicio = tiempo;
        figura.grupo.rotation.y = Math.atan2(destinoX - x, destinoZ - z);
      }
      const progreso = Math.min(1, (tiempo - persona.inicio) / duracion);
      const posZ = THREE.MathUtils.lerp(z, destinoZ, progreso);
      figura.grupo.position.set(THREE.MathUtils.lerp(x, destinoX, progreso), cota(posZ), posZ);
      figura.animar(progreso * largo, progreso < 1);
      if (progreso === 1) {
        persona.indice = siguiente;
        persona.inicio = null;
        if (siguiente === 0 || siguiente === puntos.length - 1) {
          persona.sentido *= -1;
          persona.esperaHasta = tiempo + 1.3;
        }
      }
    }
    moverPasajeros(tiempo, ventanas, permiteCruzarVado, permiteAcceso);
  }

  function estaVisible(objeto) {
    for (let padre = objeto; padre; padre = padre.parent) if (!padre.visible) return false;
    return true;
  }

  function ocupaVado() {
    return estaVisible(grupo) && pasajeros.some(pasajero => pasajero.activo && pasajero.cruzandoVado);
  }

  function ocupaAcceso(estacion) {
    return estaVisible(grupo) && pasajeros.some(pasajero =>
      pasajero.activo && pasajero.estacion === estacion && pasajero.cruzandoAcceso);
  }

  function ocupaCarrilMetrobus(indice, lado) {
    const soporte = crucesActivos[indice]?.soporte;
    if (!soporte || !estaVisible(soporte)) return false;
    return soporte.children.some(persona => {
      const {x, z} = persona.position;
      const distancia = z * lado;
      return persona.visible && Math.abs(x) <= 1.5 && distancia >= 1.52 && distancia <= 5.62;
    });
  }

  function limpiarPasajeros() {
    pasajeros.forEach(retiraPasajero);
  }

  return {
    grupo, actualizar, ocupaCarrilMetrobus, ocupaVado, ocupaAcceso, configurarRed, bajarPasajeros, limpiarPasajeros,
    grupoVigilancia, configurarVigilancia, animarVigilancia,
  };
}
