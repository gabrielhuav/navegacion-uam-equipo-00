import * as THREE from './vendor/three.module.js';

export const ENCUADRES_ACCESOS_AZC = {
  puerta4: {objetivo: [-282, .6, 31.5], desplazamiento: [30, 8, 0]},
  puerta5: {objetivo: [-367.2, 1.6, 82.1], desplazamiento: [-12, 5.6, -12]},
  puerta6: {objetivo: [195.9, 1.3, 136.2], desplazamiento: [8, 10, 19]},
  puerta7: {objetivo: [260.5, 1.10, -73.5], desplazamiento: [16, 10.4, -22]},
};

// El eje X local sigue el vano. Al abrirse, las hojas quedan hacia el interior, en Z negativo.
const accesos = [
  {numero: 5, x: -366.45, z: 81.5329, giro: -Math.PI / 2, ancho: 6.66, caseta: [4.6171, -2.05, .10]},
  {numero: 6, x: 196.075, z: 137.02, giro: 0, ancho: 7.25, caseta: [5.025, -4.02, .321]},
];

export function crearAccesosSimuladosAzc(scene) {
  const grupo = new THREE.Group();
  grupo.name = 'Accesos_peatonales_simulados_AZC';
  grupo.userData.aproximado = true;
  scene.add(grupo);

  const cubo = new THREE.BoxGeometry();
  const materiales = new Map();
  function material(color) {
    if (!materiales.has(color)) materiales.set(color, new THREE.MeshStandardMaterial({color, roughness: .78}));
    return materiales.get(color);
  }

  function caja(padre, nombre, x, y, z, ancho, alto, fondo, color) {
    const malla = new THREE.Mesh(cubo, material(color));
    malla.name = nombre;
    malla.position.set(x, y, z);
    malla.scale.set(ancho, alto, fondo);
    padre.add(malla);
  }

  // Remata la banqueta entre el acceso peatonal y la acera de Eje 5 Norte.
  caja(grupo, 'Conexión de banqueta · Puerta 6', 194.97, .303, 143.335, 3, .09, 6.67, '#b3aba0');

  function caseta(puerta, x, z, suelo) {
    const cabina = new THREE.Group();
    cabina.name = 'Caseta_de_revisión';
    cabina.position.set(x, suelo - puerta.position.y, z);
    puerta.add(cabina);
    caja(cabina, 'Plinto de concreto', 0, .07, 0, 1.79, .14, 1.69, '#a9a598');
    caja(cabina, 'Murete', 0, .53, 0, 1.58, .79, 1.48, '#c1bcae');
    caja(cabina, 'Ventanas', 0, 1.32, 0, 1.53, .82, 1.43, '#415766');
    for (const lado of [-1, 1]) {
      for (const frente of [-1, 1]) {
        caja(cabina, 'Marco de ventana', lado * .76, 1.32, frente * .71, .075, .86, .075, '#626862');
      }
      caja(cabina, 'Parteluz', lado * .77, 1.32, 0, .055, .82, .055, '#626862');
    }
    caja(cabina, 'Marco de ventanilla', 0, 1.32, .725, .055, .82, .055, '#626862');
    caja(cabina, 'Repisa de ventanilla', -.80, .91, 0, .12, .07, .82, '#8e9086');
    caja(cabina, 'Cubierta', 0, 1.78, 0, 1.78, .17, 1.68, '#853e37');
  }

  function hoja(puerta, lado, mitad) {
    const bisagra = new THREE.Group();
    bisagra.name = lado < 0 ? 'Hoja_izquierda' : 'Hoja_derecha';
    bisagra.position.x = lado * mitad;
    puerta.add(bisagra);
    caja(puerta, 'Soporte de bisagra', lado * mitad, .87, 0, .065, 1.74, .065, '#603b36');

    const largo = mitad - .025;
    const columnas = Math.ceil(largo / .18);
    const reja = new THREE.InstancedMesh(cubo, material('#8f4039'), columnas + 2);
    reja.name = 'Perfiles metálicos de la hoja';
    const matriz = new THREE.Matrix4();
    for (let i = 0; i < columnas; i++) {
      const distancia = .045 + i * (largo - .09) / (columnas - 1);
      reja.setMatrixAt(i, matriz.makeScale(.042, 1.59, .045).setPosition(-lado * distancia, .875, 0));
    }
    for (const [i, y] of [.08, 1.67].entries()) {
      reja.setMatrixAt(columnas + i, matriz.makeScale(largo, .054, .065).setPosition(-lado * largo / 2, y, 0));
    }
    reja.instanceMatrix.needsUpdate = true;
    bisagra.add(reja);
    caja(bisagra, 'Cierre de la hoja', -lado * (largo - .1), .94, .01, .16, .095, .088, '#696866');
    return abierta => { bisagra.rotation.y = abierta ? -lado * Math.PI / 2 : 0; };
  }

  const [configurarPuerta5, configurarPuerta6] = accesos.map(({numero, x, z, giro, ancho, caseta: sitio}) => {
    const puerta = new THREE.Group();
    puerta.name = 'Puerta_peatonal_' + numero;
    puerta.position.set(x, .351, z);
    puerta.rotation.y = giro;
    grupo.add(puerta);
    caseta(puerta, ...sitio);
    const hojas = [-1, 1].map(lado => hoja(puerta, lado, ancho / 2));
    return abierta => hojas.forEach(orientar => orientar(abierta));
  });

  function actualizar({puerta5 = true, puerta6 = true} = {}) {
    configurarPuerta5(puerta5);
    configurarPuerta6(puerta6);
  }
  actualizar();
  return {grupo, actualizar};
}
