import {
  ACESFilmicToneMapping,
  Box3,
  Color,
  DirectionalLight,
  HemisphereLight,
  InstancedMesh,
  Matrix4,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
} from './vendor/three.module.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { GLTFLoader } from './vendor/loaders/GLTFLoader.js';
import { crearAlumbradoEsquematico } from './alumbrado.mjs';
import { crearVida } from './vida-vista.mjs';
import { estacionarEspecialesAzc } from './vehiculos-estacionados-azc.mjs';
import { ENCUADRES_ACCESOS_AZC } from './accesos-simulados-azc.mjs';
import { dibujarConPlumasV2, esBrazoPlumaV2 } from './plumas-visor.mjs';
import { crearCapaMetrobus,
  ENCUADRES_METROBUS_AZC, horaMetrobusCDMX, progresoMetrobus,
  DURACION_PASO_METROBUS } from './metrobus.mjs';

const modeloCanvas = document.getElementById('modelo');
const rutaCanvas = document.getElementById('ruta');
const estado = document.getElementById('estado');
const capaIndicadores = document.getElementById('indicadoresMetrobus');
const rutaDibujo = rutaCanvas.getContext('2d');
const fueraDelEncuadre = new Set([
  'Base_maqueta',
  'Marca_copyright_modelo',
  'Eje_5_Norte_Montevideo',
  'Av_San_Pablo',
  'Vialidades_exteriores_referencia',
  'Contexto_Calzadas_Xochimilco',
]);

function limitesDeLaMaqueta(raiz) {
  raiz.updateMatrixWorld(true);
  const limites = new Box3();
  const cajaMalla = new Box3();
  function incluir(objeto) {
    if (fueraDelEncuadre.has(objeto.name)) return;
    if (objeto.isMesh) {
      if (!objeto.geometry.boundingBox) objeto.geometry.computeBoundingBox();
      cajaMalla.copy(objeto.geometry.boundingBox).applyMatrix4(objeto.matrixWorld);
      limites.union(cajaMalla);
    }
    objeto.children.forEach(incluir);
  }
  incluir(raiz);
  return limites.isEmpty() ? limites.setFromObject(raiz) : limites;
}

function distanciaDeEncuadre(caja, centro, haciaCamara, camara) {
  const horizontal = new Vector3(haciaCamara.z, 0, -haciaCamara.x).normalize();
  const vertical = new Vector3().crossVectors(haciaCamara, horizontal);
  const tangenteVertical = Math.tan(camara.fov * Math.PI / 360);
  const tangenteHorizontal = tangenteVertical * camara.aspect;
  const esquina = new Vector3();
  let distancia = 0;
  for (const x of [caja.min.x, caja.max.x]) {
    for (const y of [caja.min.y, caja.max.y]) {
      for (const z of [caja.min.z, caja.max.z]) {
        esquina.set(x, y, z).sub(centro);
        const lado = Math.abs(esquina.dot(horizontal)) / tangenteHorizontal;
        const alto = Math.abs(esquina.dot(vertical)) / tangenteVertical;
        distancia = Math.max(distancia, esquina.dot(haciaCamara) + 1.12 * Math.max(lado, alto));
      }
    }
  }
  return distancia;
}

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
    if (objeto.type !== 'Mesh' || objeto.children.length || objeto.morphTargetInfluences || esBrazoPlumaV2(objeto)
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
  const vida = crearVida({scene: escena});
  let redPeatonal = null;
  const metrobus = crearCapaMetrobus({scene: escena, mostrarEstacion: false});
  let paseDemo = null, inicioMetrobus = null, ultimoDemo, ultimoSegundo = -1, pasos = {};
  let inicioRecorridoDemo = .025;
  let ultimoAcceso;
  let siguienteCuadroMetrobus = 0;

  const lectorGLB = new GLTFLoader();
  const areaCampus = new Box3();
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
  let recorrido;
  let interiores;
  let mantenerEncuadre = false;

  const rayoToque = new Raycaster();
  const puntoPantalla = new Vector2();
  let toqueModelo;
  async function prepararRecorrido(archivo, signal) {
    try {
      const url = new URL('recorrido-azc.json', new URL(archivo, document.baseURI));
      const [respuesta, { montarRecorrido }] = await Promise.all([
        fetch(url, { signal }), import('./panel-recorrido.mjs'),
      ]);
      if (!respuesta.ok) throw Error('No se pudo abrir el recorrido de Azcapotzalco.');
      const datos = await respuesta.json();
      if (signal.aborted) return;
      if (datos.paradas.some(p => p.interior)) {
        try {
          const recurso = await fetch(new URL('interiores-azc.glb', url), { signal });
          if (!recurso.ok) throw Error('No se pudo abrir el modelo de interiores.');
          const gltf = await lectorGLB.parseAsync(await recurso.arrayBuffer(), '');
          if (signal.aborted) {
            soltarModelo(gltf.scene);
            return;
          }
          // Escena local con iluminación de sala, independiente de sol, tráfico y noche.
          const luz = new DirectionalLight(0xfff4db, 1.35);
          luz.position.set(4, 9, 6);
          interiores = new Scene();
          interiores.background = new Color(0xe4e8e7);
          interiores.add(gltf.scene, new HemisphereLight(0xfffaf4, 0xd2c6bb, 2.32), luz);
        } catch (error) {
          if (signal.aborted) return;
          console.warn('Se omitirán las tomas de interior.', error);
        }
      }
      recorrido = montarRecorrido(datos, camara, controles, modeloCanvas, pedirDibujo, activo => {
        toqueModelo = null;
        // Al volver, SwiftUI y Pages hacen más pequeño el lienzo al recuperar la cabecera.
        // Ese cambio de tamaño no debe sustituir el encuadre restaurado por el de toda la ruta.
        mantenerEncuadre = !activo;
        modeloCanvas.dispatchEvent(new CustomEvent('recorrido-activo', { detail: activo }));
        window.webkit?.messageHandlers?.recorridoActivo?.postMessage(activo);
      }, interiores, modelo);
      recorrido.mostrar(configuracion.visible && !renderer.getContext().isContextLost());
      // La descarga de interiores puede terminar después del primer dibujo.
      recorrido.actualizar(undefined, ancho, alto);
      pedirDibujo();
    } catch (error) {
      // La exploración y las rutas siguen disponibles aunque falle el recurso opcional.
      if (!signal.aborted) console.warn(error);
    }
  }

  function mostrarFichaMetrobus(direccion) {
    recorrido?.ocultarOferta();
    modeloCanvas.dispatchEvent(new CustomEvent('metrobus-tocado', { detail: direccion }));
    window.webkit?.messageHandlers?.metrobusTocado?.postMessage(direccion);
  }
  const indicadores = capaIndicadores ? Object.entries(metrobus.autobuses).map(([direccion, bus]) => {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'indicador-metrobus';
    boton.textContent = 'L6';
    boton.setAttribute('aria-label', direccion === 'aVilla'
      ? 'Metrobús Línea 6 hacia Villa de Aragón'
      : 'Metrobús Línea 6 hacia El Rosario');
    boton.hidden = true;
    boton.addEventListener('click', () => mostrarFichaMetrobus(direccion));
    capaIndicadores.append(boton);
    return { boton, bus };
  }) : [];
  const posicionIndicador = new Vector3();
  function dibujarIndicadores() {
    for (const { boton, bus } of indicadores) {
      if (recorrido?.activo || !metrobus.capa.visible || !bus.visible || camara.position.distanceTo(bus.position) < 180) {
        boton.hidden = true;
        continue;
      }
      posicionIndicador.copy(bus.position);
      posicionIndicador.y += 4;
      posicionIndicador.project(camara);
      const { x, y, z } = posicionIndicador;
      boton.hidden = Math.abs(x) > .94 || Math.abs(y) > .94 || Math.abs(z) > 1;
      if (boton.hidden) continue;
      const px = (x + 1) * ancho / 2;
      const py = (1 - y) * alto / 2;
      boton.style.transform = `translate(${px}px, ${py}px) translate(-50%, -100%)`;
    }
  }
  modeloCanvas.addEventListener('pointerdown', evento => {
    toqueModelo = !recorrido?.activo && evento.isPrimary && evento.button === 0
      ? { id: evento.pointerId, x: evento.clientX, y: evento.clientY }
      : null;
  });
  const esToque = evento => toqueModelo && toqueModelo.id === evento.pointerId &&
    Math.hypot(evento.clientX - toqueModelo.x, evento.clientY - toqueModelo.y) <= 8;
  // Si se giró la maqueta y el dedo volvió al inicio sigue siendo un arrastre.
  modeloCanvas.addEventListener('pointermove', evento => {
    if (toqueModelo && !esToque(evento)) toqueModelo = null;
  });
  modeloCanvas.addEventListener('pointercancel', () => { toqueModelo = null; });
  modeloCanvas.addEventListener('pointerup', evento => {
    const tocar = esToque(evento);
    toqueModelo = null;
    if (!tocar || recorrido?.activo || !puedeDibujar() || (!metrobus.capa.visible && !recorrido)) return;
    const rect = modeloCanvas.getBoundingClientRect();
    puntoPantalla.set(2 * (evento.clientX - rect.left) / rect.width - 1,
      1 - 2 * (evento.clientY - rect.top) / rect.height);
    camara.updateMatrixWorld();
    rayoToque.setFromCamera(puntoPantalla, camara);
    const direccion = metrobus.capa.visible && metrobus.direccionTocada(rayoToque);
    if (direccion) mostrarFichaMetrobus(direccion);
    else recorrido?.tocar(rayoToque);
  });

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
    if (recorrido?.activo || !modelo || configuracion.ruta.length < 2) return;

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
    const intervalo = configuracion.intervaloMetrobus;
    const activo = Boolean(intervalo ?? configuracion.metrobus);
    const enAzcapotzalco = configuracion.sede === 'azcapotzalco' && Boolean(modelo);
    metrobus.corredor.visible = enAzcapotzalco;
    metrobus.estacion.visible = enAzcapotzalco;
    vida.autos.visible = enAzcapotzalco && configuracion.autosEstacionados !== false;
    metrobus.capa.visible = enAzcapotzalco && activo;
    if (enAzcapotzalco) {
      metrobus.animarTrafico(tiempo, configuracion.nivelTrafico, {
        motos: configuracion.motosTrafico,
        maniobras: configuracion.maniobras,
        semaforos: configuracion.semaforos,
        peatones: configuracion.peatonesTrafico,
        nivelPeatones: configuracion.nivelPeatones,
        puerta5: configuracion.puerta5, puerta6: configuracion.puerta6,
        vigilancia: configuracion.vigilancia,
      });
      if (ultimoAcceso !== configuracion.revisionAcceso) {
        ultimoAcceso = configuracion.revisionAcceso;
        const acceso = ENCUADRES_ACCESOS_AZC[configuracion.enfoqueAcceso];
        if (acceso) {
          paseDemo = null;
          const desplazamiento = new Vector3(...acceso.desplazamiento);
          controles.minDistance = Math.min(escalaPlano * 0.06, desplazamiento.length());
          controles.target.fromArray(acceso.objetivo);
          camara.position.copy(controles.target).add(desplazamiento);
          controles.update();
        }
      }
    }
    if (!metrobus.capa.visible) return enAzcapotzalco;
    if (ultimoDemo !== configuracion.demoMetrobus) {
      if (configuracion.demoMetrobus > 0) {
        paseDemo = tiempo;
        const { estacion, cruce } = ENCUADRES_METROBUS_AZC[configuracion.estacionMetrobus]
          ?? ENCUADRES_METROBUS_AZC.uam;
        const objetivo = new Vector3((estacion.x + cruce.x) / 2, 1, (estacion.z + cruce.z) / 2);
        inicioRecorridoDemo = metrobus.inicioDemo(configuracion.estacionMetrobus);
        const distancia = Math.max(.75, .85 / camara.aspect);
        controles.target.copy(objetivo);
        camara.position.copy(objetivo).addScaledVector(new Vector3(-34, 83, 166), distancia);
        controles.update();
      }
      ultimoDemo = configuracion.demoMetrobus;
    }
    const demo = paseDemo === null ? 1 : inicioRecorridoDemo + (tiempo - paseDemo) / 1000 / DURACION_PASO_METROBUS;
    if (intervalo > 0) {
      // Pasos alternados, uno por sentido a la vez, sin depender de la hora del servicio.
      inicioMetrobus ??= tiempo - 14_000;
      const segundos = (tiempo - inicioMetrobus) / 1000;
      const ciclo = 2 * intervalo;
      const aVilla = segundos % ciclo / DURACION_PASO_METROBUS;
      const aRosario = (segundos + intervalo) % ciclo / DURACION_PASO_METROBUS;
      metrobus.posicionar({aVilla, aRosario: demo < 1 ? demo : aRosario});
      return enAzcapotzalco;
    }
    const segundo = Math.floor(tiempo / 1000);
    if (segundo !== ultimoSegundo) {
      ultimoSegundo = segundo;
      pasos = progresoMetrobus(horaMetrobusCDMX(), configuracion.metrobus);
    }
    const interpolacion = (tiempo / 1000 - segundo) / DURACION_PASO_METROBUS;
    metrobus.posicionar(demo < 1 ? {aRosario: demo} : {
      aVilla: pasos.aVilla === null ? null : pasos.aVilla + interpolacion,
      aRosario: pasos.aRosario === null ? null : pasos.aRosario + interpolacion,
    });
    return enAzcapotzalco;
  }

  function puedeDibujar() {
    return configuracion?.visible && !configuracion.suspendida && !document.hidden;
  }

  function pedirDibujo() {
    if (cuadroSolicitado || !puedeDibujar()) return;
    cuadroSolicitado = true;
    requestAnimationFrame(tiempo => {
      cuadroSolicitado = false;
      if (!puedeDibujar() || renderer.getContext().isContextLost()) return;
      const enMovimiento = !recorrido?.enInterior && dibujarMetrobus(tiempo);
      recorrido?.actualizar(tiempo, ancho, alto);
      renderer.toneMappingExposure = configuracion.noche && !recorrido?.enInterior ? 0.85 : 1.15;
      if (recorrido?.enInterior) renderer.render(interiores, camara);
      else dibujarConPlumasV2(enMovimiento ? modelo : null, metrobus.aperturaPlumas,
        () => renderer.render(escena, camara));
      trazarRuta();
      dibujarIndicadores();
      if (modelo && modeloCanvas.hasAttribute('aria-hidden')) {
        modeloCanvas.setAttribute('aria-label', configuracion.tituloModelo);
        modeloCanvas.removeAttribute('aria-hidden');
        mostrarEstado('');
      }
      if (recorrido?.activo) {
        if (recorrido.reproduciendo) pedirDibujo();
      } else if (enMovimiento && !siguienteCuadroMetrobus) {
        siguienteCuadroMetrobus = setTimeout(() => {
          siguienteCuadroMetrobus = 0;
          pedirDibujo();
        }, 32);
      }
    });
  }

  function guardarEncuadre({ sede, inclinada, ruta }) {
    encuadres.set(sede, { inclinada, ruta: JSON.stringify(ruta), posicion: camara.position.clone(), objetivo: controles.target.clone() });
  }

  function encuadrar(encuadreAnterior) {
    if (!modelo) return;
    mantenerEncuadre = false;
    const { norte: [norteX, norteZ], inclinada } = estadoAplicado;
    const elevacion = (inclinada ? 39 : 80) * Math.PI / 180;
    const alSur = Math.cos(elevacion);
    desplazamientoCamara.set(-norteX * alSur, Math.sin(elevacion), -norteZ * alSur).normalize();
    // Mantén el campus como límite de navegación aunque la cámara enfoque un andador corto.
    const distancia = distanciaDeEncuadre(areaCampus, centro, desplazamientoCamara, camara);
    const ruta = estadoAplicado.ruta;
    if (encuadreAnterior?.inclinada === inclinada && encuadreAnterior.ruta === JSON.stringify(ruta)) {
      controles.target.copy(encuadreAnterior.objetivo);
      camara.position.copy(encuadreAnterior.posicion);
    } else if (ruta.length >= 2) {
      const limites = new Box3();
      for (const [x, z] of ruta) limites.expandByPoint(new Vector3(x, escalaPlano * 0.004, z));
      // Margen para los marcadores y para que se vean también las fachadas a la llegada.
      limites.expandByScalar(10);
      limites.getCenter(controles.target);
      const cerca = distanciaDeEncuadre(limites, controles.target, desplazamientoCamara, camara);
      camara.position.copy(controles.target).addScaledVector(desplazamientoCamara, cerca);
    } else {
      controles.target.copy(centro);
      camara.position.copy(centro).addScaledVector(desplazamientoCamara, distancia);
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
    recorrido?.desmontar();
    recorrido = null;
    if (interiores) {
      soltarModelo(interiores);
      interiores = null;
    }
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
    vida.estacionar(null);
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
      areaCampus.copy(limitesDeLaMaqueta(gltf.scene));
      areaCampus.getCenter(centro);
      escalaPlano = caja.getSize(new Vector3()).length() / 2;
      if (estadoAplicado.sede === 'azcapotzalco') {
        vida.estacionar(gltf.scene);
        estacionarEspecialesAzc(vida);
        if (!redPeatonal) {
          const url = new URL('rutas.json', new URL(archivo, document.baseURI));
          redPeatonal = fetch(url).then(respuesta => {
            if (!respuesta.ok) throw Error('La red peatonal no está disponible');
            return respuesta.json();
          }).then(metrobus.configurarRed).catch(error => {
            redPeatonal = null;
            console.warn(error);
          });
        }
      }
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
      if (estadoAplicado.sede === 'azcapotzalco') prepararRecorrido(archivo, signal);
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
    if (configuracion?.visible && configuracion.ruta.length >= 2 && modelo && !recorrido?.activo && !mantenerEncuadre) encuadrar();
    pedirDibujo();
  }).observe(modeloCanvas);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) recorrido?.pausar();
    else pedirDibujo();
  });
  window.addEventListener('pagehide', () => recorrido?.pausar());
  modeloCanvas.addEventListener('webglcontextlost', evento => {
    evento.preventDefault();
    recorrido?.salir();
    recorrido?.mostrar(false);
    modeloCanvas.setAttribute('aria-hidden', 'true');
    mostrarEstado('Se interrumpió el visor 3D.');
  });
  modeloCanvas.addEventListener('webglcontextrestored', () => {
    recorrido?.mostrar(configuracion?.visible);
    if (!modelo) mostrarEstado('No se pudo abrir el modelo 3D de esta unidad.');
    pedirDibujo();
  });
  ajustarLienzo();
  // Detecta la llegada de un autobús con un solo cuadro cada segundo.
  setInterval(() => {
    if (puedeDibujar() && !recorrido?.activo && configuracion.sede === 'azcapotzalco' &&
        (configuracion.intervaloMetrobus ?? configuracion.metrobus)) pedirDibujo();
  }, 1000);

  return nuevoEstado => {
    if (configuracion?.secuencia > nuevoEstado.secuencia) return;
    const estabaVisible = configuracion?.visible;
    configuracion = nuevoEstado;
    recorrido?.mostrar(nuevoEstado.visible && !renderer.getContext().isContextLost());
    if (!nuevoEstado.visible) {
      recorrido?.salir();
      for (const { boton } of indicadores) boton.hidden = true;
      return;
    }
    if (nuevoEstado.suspendida) recorrido?.pausar();
    const anterior = estadoAplicado;
    if (anterior?.sede !== nuevoEstado.sede) faroles.cambiarPosiciones(nuevoEstado.lamparas ?? []);
    if (anterior?.metrobus !== nuevoEstado.metrobus) ultimoSegundo = -1;
    if (!estabaVisible || anterior?.sede !== nuevoEstado.sede ||
        anterior?.intervaloMetrobus !== nuevoEstado.intervaloMetrobus) {
      inicioMetrobus = null;
      paseDemo = null;
    }
    const reencuadrar = anterior?.sede === nuevoEstado.sede
      && (anterior.inclinada !== nuevoEstado.inclinada || anterior.reinicio !== nuevoEstado.reinicio
        || JSON.stringify(anterior.ruta) !== JSON.stringify(nuevoEstado.ruta));
    if (reencuadrar || archivoSolicitado !== nuevoEstado.archivo ||
        anterior?.revisionAcceso !== nuevoEstado.revisionAcceso ||
        anterior?.demoMetrobus !== nuevoEstado.demoMetrobus) recorrido?.salir();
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
