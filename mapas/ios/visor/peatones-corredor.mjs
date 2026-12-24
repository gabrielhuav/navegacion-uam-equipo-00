import * as THREE from './vendor/three.module.js';

const BANQUETA = 9.07;
const REFUGIO = .88;
const VENTANA_PEATONAL = 6;
const MARGEN_CRUCE = .36;
const estilos = [
  {nombre: 'Estudiante', ropa: '#a44235', pantalon: '#263855', piel: '#be8d68', accesorio: '#3a5368', mochila: true},
  {nombre: 'Personal', ropa: '#588287', pantalon: '#41434a', piel: '#976748', accesorio: '#393734'},
  {nombre: 'Estudiante', ropa: '#dab869', pantalon: '#363843', piel: '#d1a387', accesorio: '#687159', mochila: true},
  {nombre: 'Personal', ropa: '#436187', pantalon: '#555056', piel: '#a47051', accesorio: '#544234'},
];

function crearFigura(estilo, geometrias, materiales) {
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
    if (!estilo.mochila && lado === 1) pieza(brazo, 'caja', estilo.accesorio, .032, -.53, -.002, .12, .22, .27);
    return {pierna, brazo, lado};
  });
  return {
    grupo,
    animar(paso, andando) {
      const balanceo = andando ? Math.sin(paso * 6.3) * .42 : 0;
      cuerpo.position.y = andando ? .026 * Math.abs(balanceo) / .42 : 0;
      for (const {pierna, brazo, lado} of articulaciones) {
        pierna.rotation.x = lado * balanceo;
        brazo.rotation.x = -lado * balanceo * .72;
      }
    },
  };
}

/** Capa local sobre banqueta y pasos de cebra. El permiso es una función que
 * devuelve los segundos de rojo vehicular disponibles por cruce (0 si está
 * cerrado). También acepta un booleano con la ventana de seis segundos.
 */
export function crearPeatonesCorredor({cruces, cotaVial = .16}) {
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
  const personas = [
    // Las llegadas de San Pablo quedan antes de los postes y las escaleras.
    agregar(0, 0, [[6.2, BANQUETA], [.62, BANQUETA], [.62, REFUGIO]], 1.62, .25),
    agregar(0, 1, [[2.8, -BANQUETA], [-.62, -BANQUETA], [-.62, -REFUGIO]], 1.56, 1.2),
    agregar(1, 2, atravesar(-1, -.58), 1.64, .5),
    agregar(1, 3, atravesar(1, .58), 1.58, 1.15),
  ].filter(Boolean);

  function actualizar(tiempo, permiteCruzar = () => 0) {
    if (!Number.isFinite(tiempo)) return;
    const ventanas = crucesActivos.map((cruce, i) => {
      const permiso = permiteCruzar(i);
      if (typeof permiso === 'number') return Number.isFinite(permiso) ? Math.max(0, permiso) : 0;
      const abierto = permiso === true;
      if (abierto && cruce.abierto === false) cruce.desde = tiempo;
      if (!abierto) cruce.desde = null;
      cruce.abierto = abierto;
      return cruce.desde === null ? 0 : Math.max(0, VENTANA_PEATONAL - (tiempo - cruce.desde));
    });
    for (const persona of personas) {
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
  }

  function ocupaCarrilMetrobus(indice, lado) {
    const soporte = crucesActivos[indice]?.soporte;
    if (!grupo.visible || !soporte?.visible) return false;
    for (let padre = grupo.parent; padre; padre = padre.parent) if (!padre.visible) return false;
    return soporte.children.some(persona => {
      const {x, z} = persona.position;
      const distancia = z * lado;
      return persona.visible && Math.abs(x) <= 1.5 && distancia >= 1.52 && distancia <= 5.62;
    });
  }

  return {grupo, actualizar, ocupaCarrilMetrobus};
}
