import {
  ACESFilmicToneMapping,
  Box3,
  DirectionalLight,
  HemisphereLight,
  InstancedMesh,
  Matrix4,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from './vendor/three.module.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { GLTFLoader } from './vendor/loaders/GLTFLoader.js';
import { crearAlumbradoEsquematico } from './alumbrado.mjs';
import { crearCapaMetrobus, caminosMetrobusAzc,
  horaMetrobusCDMX, progresoMetrobus, DURACION_PASO_METROBUS } from './metrobus.mjs';

const modeloCanvas = document.getElementById('modelo');
const rutaCanvas = document.getElementById('ruta');
const estado = document.getElementById('estado');
const rutaDibujo = rutaCanvas.getContext('2d');

function mostrarEstado(mensaje) {
  estado.hidden = !mensaje;
  estado.textContent = mensaje;
}

function instanciarRepeticiones(raiz, ladoCelda) {
  raiz.updateMatrixWorld(true);
  const aRaiz = raiz.matrixWorld.clone().invert();
  const transformacion = new Matrix4();
  const grupos = new Map();
  raiz.traverseVisible(objeto => {
    if (objeto.type !== 'Mesh' || objeto.children.length || objeto.morphTargetInfluences
        || Array.isArray(objeto.material) || objeto.material.transparent) return;
    transformacion.multiplyMatrices(aRaiz, objeto.matrixWorld);
    if (transformacion.determinant() <= 0) return;

    // Agrupar por zona conserva el descarte fuera de cámara al acercarse a un edificio.
    const x = Math.floor(transformacion.elements[12] / ladoCelda);
    const z = Math.floor(transformacion.elements[14] / ladoCelda);
    const clave = [objeto.geometry.id, objeto.material.id, objeto.layers.mask, objeto.renderOrder, x, z].join(':');
    if (!grupos.has(clave)) grupos.set(clave, []);
    grupos.get(clave).push(objeto);
  });

  for (const grupo of grupos.values()) {
    if (grupo.length < 2) continue;
    const primero = grupo[0];
    const instancias = new InstancedMesh(primero.geometry, primero.material, grupo.length);
    instancias.layers.mask = primero.layers.mask;
    instancias.renderOrder = primero.renderOrder;
    grupo.forEach((objeto, indice) => {
      instancias.setMatrixAt(indice, transformacion.multiplyMatrices(aRaiz, objeto.matrixWorld));
      objeto.visible = false;
    });
    raiz.add(instancias);
  }
}

function iniciarVisor() {
  const renderer = new WebGLRenderer({
    canvas: modeloCanvas, antialias: true, alpha: true, logarithmicDepthBuffer: true,
  });
  renderer.toneMapping = ACESFilmicToneMapping;
  const escena = new Scene();
  const camara = new PerspectiveCamera(42, 1, 0.1, 10_000);
  const controles = new OrbitControls(camara, modeloCanvas);
  controles.maxPolarAngle = Math.PI / 2 - 12 * Math.PI / 180;
  controles.enableDamping = false;
  const ambiente = new HemisphereLight(0xffffff, 0xc9d1c8, 1.3);
  const sol = new DirectionalLight(0xfff6e5, 2.6);
  sol.position.set(-300, 500, -220);
  escena.add(ambiente, sol);
  const faroles = crearAlumbradoEsquematico(escena);
  const metrobus = crearCapaMetrobus({scene: escena, caminos: caminosMetrobusAzc});
  let paseDemo = null, ultimoDemo, ultimoSegundo = -1, pasos = {};

  const lectorGLB = new GLTFLoader();
  const centro = new Vector3();
  const desplazamientoCamara = new Vector3();
  const punto = new Vector3();
  const encuadres = new Map();
  let configuracion;
  let estadoAplicado;
  let archivoSolicitado;
  let modelo;
  let abortarPeticion;
  let cargaEnCurso = Promise.resolve();
  let falloCarga = false;
  let coloresOriginales = new Map();
  let escalaPlano = 1;
  let ancho = 1;
  let alto = 1;
  let cuadroSolicitado = false;

  function ajustarLienzo() {
    ancho = Math.max(1, modeloCanvas.clientWidth);
    alto = Math.max(1, modeloCanvas.clientHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setSize(ancho, alto, false);
    rutaCanvas.width = Math.round(ancho * dpr);
    rutaCanvas.height = Math.round(alto * dpr);
    rutaDibujo.setTransform(dpr, 0, 0, dpr, 0, 0);
    camara.aspect = ancho / alto;
    camara.updateProjectionMatrix();
  }

  function trazarRuta() {
    rutaDibujo.clearRect(0, 0, ancho, alto);
    if (!modelo || configuracion.ruta.length < 2) return;

    const puntos = configuracion.ruta.map(([x, z]) => {
      punto.set(x, escalaPlano * 0.004, z).project(camara);
      if (punto.z < -1 || punto.z > 1) return null;
      return [(punto.x + 1) * ancho / 2, (1 - punto.y) * alto / 2];
    });

    rutaDibujo.lineCap = 'round';
    rutaDibujo.lineJoin = 'round';
    rutaDibujo.beginPath();
    let continuo = false;
    for (const coordenada of puntos) {
      if (coordenada) {
        if (continuo) rutaDibujo.lineTo(...coordenada);
        else rutaDibujo.moveTo(...coordenada);
      }
      continuo = Boolean(coordenada);
    }
    rutaDibujo.lineWidth = 9;
    rutaDibujo.strokeStyle = '#fff';
    rutaDibujo.stroke();
    rutaDibujo.lineWidth = 5;
    rutaDibujo.strokeStyle = configuracion.colorRuta;
    rutaDibujo.stroke();

    function marcar(posicion, color) {
      if (!posicion) return;
      rutaDibujo.beginPath();
      rutaDibujo.arc(...posicion, 7, 0, Math.PI * 2);
      rutaDibujo.lineWidth = 2;
      rutaDibujo.strokeStyle = '#fff';
      rutaDibujo.fillStyle = color;
      rutaDibujo.fill();
      rutaDibujo.stroke();
    }

    marcar(puntos[0], '#2e7d32');
    marcar(puntos.at(-1), configuracion.colorRuta);
  }

  function dibujarMetrobus(tiempo) {
    const activo = configuracion.sede === 'azcapotzalco' && Boolean(configuracion.metrobus);
    metrobus.capa.visible = activo && Boolean(modelo);
    if (!metrobus.capa.visible) return false;
    if (ultimoDemo !== configuracion.demoMetrobus) {
      if (ultimoDemo !== undefined) {
        paseDemo = tiempo;
        const [x, z] = caminosMetrobusAzc.aRosario[0];
        const objetivo = new Vector3(x + 75, 1, z);
        const direccion = camara.position.clone().sub(controles.target).setLength(135);
        controles.target.copy(objetivo);
        camara.position.copy(objetivo).add(direccion);
        controles.update();
      }
      ultimoDemo = configuracion.demoMetrobus;
    }
    const segundo = Math.floor(tiempo / 1000);
    if (segundo !== ultimoSegundo) {
      ultimoSegundo = segundo;
      pasos = progresoMetrobus(horaMetrobusCDMX(), configuracion.metrobus);
    }
    const demo = paseDemo === null ? 1 : .078 + (tiempo - paseDemo) / 1000 / DURACION_PASO_METROBUS;
    const interpolacion = (tiempo / 1000 - segundo) / DURACION_PASO_METROBUS;
    metrobus.posicionar(demo < 1 ? {aRosario: demo} : {
      aVilla: pasos.aVilla === null ? null : pasos.aVilla + interpolacion,
      aRosario: pasos.aRosario === null ? null : pasos.aRosario + interpolacion,
    });
    return demo < 1 || pasos.aVilla !== null || pasos.aRosario !== null;
  }

  function pedirDibujo() {
    if (cuadroSolicitado || !configuracion?.visible) return;
    cuadroSolicitado = true;
    requestAnimationFrame(tiempo => {
      cuadroSolicitado = false;
      if (!configuracion.visible) return;
      const enMovimiento = dibujarMetrobus(tiempo);
      renderer.render(escena, camara);
      trazarRuta();
      if (modelo && !renderer.getContext().isContextLost()) {
        modeloCanvas.setAttribute('aria-label', configuracion.tituloModelo);
        modeloCanvas.removeAttribute('aria-hidden');
        mostrarEstado('');
      }
      if (enMovimiento) pedirDibujo();
    });
  }

  function guardarEncuadre({ sede, inclinada }) {
    encuadres.set(sede, { inclinada, posicion: camara.position.clone(), objetivo: controles.target.clone() });
  }

  function encuadrar(encuadreAnterior) {
    if (!modelo) return;
    const { norte: [norteX, norteZ], inclinada } = estadoAplicado;
    const elevacion = (inclinada ? 39 : 80) * Math.PI / 180;
    const semiFov = camara.fov * Math.PI / 360;
    const fovLimitante = Math.min(semiFov, Math.atan(Math.tan(semiFov) * camara.aspect));
    const distancia = escalaPlano * 1.03 / Math.sin(fovLimitante);
    const alSur = distancia * Math.cos(elevacion);
    desplazamientoCamara.set(-norteX * alSur, distancia * Math.sin(elevacion), -norteZ * alSur);
    if (encuadreAnterior?.inclinada === inclinada) {
      controles.target.copy(encuadreAnterior.objetivo);
      camara.position.copy(encuadreAnterior.posicion);
    } else {
      controles.target.copy(centro);
      camara.position.copy(centro).add(desplazamientoCamara);
    }
    controles.maxDistance = Math.max(distancia * 4, escalaPlano * 8);
    controles.minDistance = escalaPlano * 0.06;
    camara.near = Math.max(0.05, escalaPlano * 0.0005);
    camara.far = controles.maxDistance * 4;
    camara.updateProjectionMatrix();
    controles.update();
  }

  function iluminar() {
    const { noche, oscuro } = configuracion;
    document.body.classList.toggle('oscuro', noche || oscuro);
    renderer.toneMappingExposure = noche ? 0.85 : 1.15;
    sol.color.set(noche ? 0x91adff : 0xfff6e5);
    sol.intensity = noche ? 0.34 : 2.6;
    ambiente.intensity = noche ? 0.32 : 1.3;
    faroles.mostrar(noche);
    for (const [material, color] of coloresOriginales) {
      // Las superficies sin iluminación también reflejan el cambio a Noche.
      material.color.copy(color);
      if (noche && material.isMeshBasicMaterial) {
        material.color.multiplyScalar(0.48);
        material.color.r *= 0.72;
        material.color.g *= 0.86;
      }
    }
  }

  function soltarModelo(raiz) {
    const geometrias = new Set();
    const materiales = new Set();
    const texturas = new Set();
    const imagenes = new Set();
    raiz.traverse(objeto => {
      if (!objeto.isMesh) return;
      if (objeto.isInstancedMesh) objeto.dispose();
      geometrias.add(objeto.geometry);
      for (const material of [objeto.material].flat()) materiales.add(material);
    });
    for (const material of materiales) {
      for (const valor of Object.values(material)) {
        if (valor?.isTexture) texturas.add(valor);
      }
      material.dispose();
    }
    for (const textura of texturas) {
      if (textura.image?.close) imagenes.add(textura.image);
      textura.dispose();
    }
    for (const imagen of imagenes) imagen.close();
    for (const geometria of geometrias) geometria.dispose();
  }

  function solicitarModelo(archivo) {
    abortarPeticion?.abort();
    const peticion = new AbortController();
    abortarPeticion = peticion;
    archivoSolicitado = archivo;
    falloCarga = false;
    // GLTFLoader no puede cancelar una decodificación iniciada. Esperar evita retener dos escenas a la vez.
    cargaEnCurso = cargaEnCurso.then(() => {
      if (!peticion.signal.aborted) return cargarModelo(archivo, peticion.signal);
    });
  }

  async function cargarModelo(archivo, signal) {
    if (modelo) {
      escena.remove(modelo);
      renderer.renderLists.dispose();
      soltarModelo(modelo);
      modelo = null;
      coloresOriginales.clear();
    }
    modeloCanvas.setAttribute('aria-hidden', 'true');
    mostrarEstado('Cargando modelo 3D…');
    pedirDibujo();

    try {
      const respuesta = await fetch(archivo, { signal });
      if (!respuesta.ok) throw new Error('El paquete no contiene el modelo.');
      const gltf = await lectorGLB.parseAsync(await respuesta.arrayBuffer(), '');
      if (signal.aborted) {
        soltarModelo(gltf.scene);
        return;
      }

      const caja = new Box3().setFromObject(gltf.scene);
      if (caja.isEmpty() || !Number.isFinite(caja.min.x)) {
        soltarModelo(gltf.scene);
        throw new Error('El modelo no tiene un encuadre válido.');
      }
      caja.getCenter(centro);
      escalaPlano = caja.getSize(new Vector3()).length() / 2;
      instanciarRepeticiones(gltf.scene, Math.max(escalaPlano / 3, 1));
      modelo = gltf.scene;
      modelo.traverse(objeto => {
        if (!objeto.isMesh) return;
        for (const material of [objeto.material].flat()) {
          if (material.color && !coloresOriginales.has(material)) {
            coloresOriginales.set(material, material.color.clone());
          }
        }
      });
      escena.add(modelo);
      iluminar();
      encuadrar(encuadres.get(estadoAplicado.sede));
      pedirDibujo();
    } catch (error) {
      if (signal.aborted) return;
      falloCarga = true;
      mostrarEstado('No se pudo abrir el modelo 3D de esta unidad.');
      console.error(error);
    }
  }

  controles.addEventListener('change', pedirDibujo);
  new ResizeObserver(() => {
    ajustarLienzo();
    pedirDibujo();
  }).observe(modeloCanvas);
  modeloCanvas.addEventListener('webglcontextlost', evento => {
    evento.preventDefault();
    modeloCanvas.setAttribute('aria-hidden', 'true');
    mostrarEstado('Se interrumpió el visor 3D.');
  });
  modeloCanvas.addEventListener('webglcontextrestored', () => {
    if (!modelo) mostrarEstado('No se pudo abrir el modelo 3D de esta unidad.');
    pedirDibujo();
  });
  ajustarLienzo();
  // Detecta la llegada de un autobús con un solo cuadro cada segundo.
  setInterval(() => {
    if (configuracion?.visible && configuracion.sede === 'azcapotzalco' && configuracion.metrobus) pedirDibujo();
  }, 1000);

  return nuevoEstado => {
    if (configuracion?.secuencia > nuevoEstado.secuencia) return;
    const estabaVisible = configuracion?.visible;
    configuracion = nuevoEstado;
    if (!nuevoEstado.visible) return;
    const anterior = estadoAplicado;
    if (anterior?.sede !== nuevoEstado.sede) faroles.cambiarPosiciones(nuevoEstado.lamparas ?? []);
    if (anterior?.metrobus !== nuevoEstado.metrobus) ultimoSegundo = -1;
    const reencuadrar = anterior?.sede === nuevoEstado.sede
      && (anterior.inclinada !== nuevoEstado.inclinada || anterior.reinicio !== nuevoEstado.reinicio);
    estadoAplicado = nuevoEstado;
    if (reencuadrar) encuadres.delete(nuevoEstado.sede);
    iluminar();
    if (archivoSolicitado !== nuevoEstado.archivo || (!estabaVisible && falloCarga)) {
      if (modelo && !reencuadrar) guardarEncuadre(anterior);
      solicitarModelo(nuevoEstado.archivo);
      return;
    }
    if (reencuadrar) encuadrar();
    pedirDibujo();
  };
}

let configurarCampus3D;
try {
  configurarCampus3D = iniciarVisor();
} catch (error) {
  mostrarEstado('El dispositivo no pudo iniciar el visor 3D.');
  console.error(error);
  configurarCampus3D = () => {};
}

export { configurarCampus3D };
