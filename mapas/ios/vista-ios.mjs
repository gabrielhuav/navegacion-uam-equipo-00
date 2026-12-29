import { configurarCampus3D } from './visor/visor.mjs';
import { consultaMeteo, lluviaActual } from './visor/clima.mjs';
import { activarPlanificador, puntoEnPlano } from './rutas.mjs';

const id = nombre => document.getElementById(nombre);
const { sede, titulo } = document.body.dataset;
const [geo, entorno] = await Promise.all(['georreferencia.json', 'entorno-movil.json'].map(async recurso => {
  const respuesta = await fetch(recurso);
  return respuesta.json();
}));
const { superiorIzquierda: origen, superiorDerecha: este, inferiorIzquierda: sur } = geo;
const latitud = Math.cos(origen[0] * Math.PI / 180);
const ax = (este[1] - origen[1]) * latitud / geo.ancho;
const bx = (sur[1] - origen[1]) * latitud / geo.alto;
const sign = Math.sign(ax * (sur[0] - origen[0]) / geo.alto - bx * (este[0] - origen[0]) / geo.ancho);
const norma = Math.hypot(ax, bx);
const norte = [-bx * sign / norma, ax * sign / norma];
const panelPlano = id('panelPlano');
const giroPlano = Math.atan2(-norte[0], -norte[1]);
const coseno = Math.cos(giroPlano), seno = Math.sin(giroPlano);
const esquinas = [[0, 0], [geo.ancho, 0], [0, geo.alto], [geo.ancho, geo.alto]];
const colorRuta = {
  azcapotzalco:'#cd032e', cuajimalpa:'#f08200', iztapalapa:'#57a519', lerma:'#ad25a8', xochimilco:'#0072ce',
}[sede];
let puntos2D = [], puntos3D = [], acercarRuta = false, reinicio = 0;
id('plano').setAttribute('width', geo.ancho);
id('plano').setAttribute('height', geo.alto);
id('orientacion').setAttribute('transform', `rotate(${giroPlano * 180 / Math.PI})`);
id('lineaRuta').setAttribute('stroke', colorRuta);
id('finRuta').setAttribute('fill', colorRuta);

function encuadrarPlano() {
  if (panelPlano.hidden || !panelPlano.clientWidth || !panelPlano.clientHeight) return;
  const puntos = acercarRuta ? puntos2D : esquinas;
  const xs = puntos.map(([x, y]) => x * coseno - y * seno);
  const ys = puntos.map(([x, y]) => x * seno + y * coseno);
  const ancho = Math.max(...xs) - Math.min(...xs), alto = Math.max(...ys) - Math.min(...ys);
  const margen = acercarRuta ? Math.max(36, Math.max(ancho, alto) * 0.12) : 0;
  const marco = [Math.min(...xs) - margen, Math.min(...ys) - margen, ancho + 2 * margen, alto + 2 * margen];
  id('lamina').setAttribute('viewBox', marco.join(' '));
  id('encuadre').textContent = acercarRuta ? 'Ver unidad' : 'Acercar ruta';
  // Los marcadores, igual que en 3D, conservan su tamaño aparente al cambiar el encuadre.
  const escala = Math.min(panelPlano.clientWidth / marco[2], panelPlano.clientHeight / marco[3]);
  for (const nombre of ['inicioRuta', 'finRuta']) id(nombre).setAttribute('r', 7 / escala);
}

new ResizeObserver(encuadrarPlano).observe(panelPlano);
id('encuadre').onclick = () => { acercarRuta = !acercarRuta; encuadrarPlano(); };
activarPlanificador(sede, nodos => {
  puntos2D = nodos.map(nodo => puntoEnPlano(geo, nodo));
  puntos3D = nodos.map(nodo => [nodo.x, nodo.z]);
  acercarRuta = nodos.length > 0;
  id('trazo').setAttribute('display', acercarRuta ? 'inline' : 'none');
  if (acercarRuta) {
    reinicio++;
    const trazado = puntos2D.join(' ');
    id('bordeRuta').setAttribute('points', trazado);
    id('lineaRuta').setAttribute('points', trazado);
    for (const [nombre, punto] of [['inicioRuta', puntos2D[0]], ['finRuta', puntos2D.at(-1)]]) {
      id(nombre).setAttribute('cx', punto[0]);
      id(nombre).setAttribute('cy', punto[1]);
    }
  }
  mostrar();
});
const azcapotzalco = sede === 'azcapotzalco';
const trafico = id('nivelTrafico');
const motos = id('motosTrafico');
const maniobras = id('maniobrasTrafico');
const semaforos = id('semaforosTrafico');
const peatones = id('peatonesTrafico');
const nivelPeatones = id('nivelPeatones');
const autosEstacionados = id('autosEstacionados');
const puerta5 = id('puerta5Abierta');
const puerta6 = id('puerta6Abierta');
const vigilancia = id('modoVigilancia');
if (azcapotzalco) {
  for (const control of [trafico, motos, maniobras, semaforos, peatones, nivelPeatones, autosEstacionados, puerta5, puerta6, vigilancia]) {
    const clave = 'salones-uam:vista-ios:' + control.id;
    const casilla = control.type === 'checkbox';
    try {
      const guardado = localStorage.getItem(clave);
      if (casilla) {
        if (guardado === 'true' || guardado === 'false') control.checked = guardado === 'true';
      } else if (Array.from(control.options).some(opcion => opcion.value === guardado)) {
        control.value = guardado;
      }
    } catch {
      // Los controles también funcionan sin acceso al almacenamiento.
    }
    control.onchange = () => {
      try { localStorage.setItem(clave, casilla ? control.checked : control.value); } catch {}
      mostrar();
    };
  }
}
let modelo = true, inclinada = false, secuencia = 0, demoMetrobus = 0;
let enfoqueAcceso = '', revisionAcceso = 0;
id('noche').checked = new Date().getHours() < 7 || new Date().getHours() >= 19;

function mostrar() {
  const noche = id('noche').checked;
  const intervalo = Math.min(120, Math.max(30, Number(id('frecuencia').value) || 30));
  const mostrarCorredor = azcapotzalco && modelo;
  const simularMetrobus = azcapotzalco && id('metrobusActivo').checked;
  document.body.classList.toggle('oscuro', noche);
  panelPlano.hidden = modelo;
  id('modelo').hidden = id('ruta').hidden = id('estado').hidden = !modelo;
  id('vista2d').setAttribute('aria-pressed', String(!modelo));
  id('vista3d').setAttribute('aria-pressed', String(modelo));
  id('encuadre').hidden = modelo || !puntos2D.length;
  encuadrarPlano();
  id('inclinada').hidden = !modelo;
  id('inclinada').setAttribute('aria-pressed', String(inclinada));
  id('inclinada').textContent = inclinada ? 'Desde arriba' : 'Inclinar';
  id('simulacion').hidden = !mostrarCorredor;
  id('controlTrafico').hidden = id('controlMotos').hidden = id('controlPeatones').hidden =
    id('controlManiobras').hidden = id('controlSemaforos').hidden = id('controlMetrobus').hidden =
    id('estacionBus').hidden = id('controlEstacion').hidden = !mostrarCorredor;
  motos.disabled = maniobras.disabled = trafico.value === 'apagado';
  id('controlNivelPeatones').hidden = !mostrarCorredor || !peatones.checked;
  id('controlEstacionados').hidden = id('controlVigilancia').hidden = id('controlPuerta5').hidden =
    id('controlPuerta6').hidden = id('controlAccesos').hidden = !mostrarCorredor;
  id('verBus').hidden = id('controlFrecuencia').hidden = id('indicadoresMetrobus').hidden =
    !mostrarCorredor || !simularMetrobus;
  configurarCampus3D({
    secuencia: ++secuencia, sede, tituloModelo: 'Modelo 3D de ' + titulo, archivo: './modelo.glb',
    noche, oscuro: noche, visible: modelo, norte,
    inclinada, reinicio, ruta: puntos3D, colorRuta, lamparas: entorno.lamparas,
    nivelTrafico: trafico.value, motosTrafico: motos.checked, peatonesTrafico: peatones.checked,
    maniobras: maniobras.checked, semaforos: semaforos.checked,
    nivelPeatones: nivelPeatones.value, autosEstacionados: autosEstacionados.checked,
    intervaloMetrobus: simularMetrobus ? intervalo : 0, demoMetrobus,
    estacionMetrobus: id('estacionMetrobus').value,
    puerta5: puerta5.checked, puerta6: puerta6.checked, vigilancia: vigilancia.value, enfoqueAcceso, revisionAcceso,
  });
}

id('vista2d').onclick = () => { modelo = false; mostrar(); };
id('vista3d').onclick = () => { modelo = true; mostrar(); };
id('inclinada').onclick = () => { inclinada = !inclinada; mostrar(); };
id('noche').onchange = mostrar;
id('metrobusActivo').onchange = mostrar;
id('frecuencia').onchange = mostrar;
id('estacionMetrobus').onchange = mostrar;
document.addEventListener('pointerdown', evento => {
  if (!id('simulacion').contains(evento.target)) id('simulacion').open = false;
});
id('simulacion').onkeydown = evento => {
  if (evento.key === 'Escape' && id('simulacion').open) {
    id('simulacion').open = false;
    id('simulacion').querySelector('summary').focus();
  }
};
id('verBus').onclick = () => { id('simulacion').open = false; demoMetrobus++; mostrar(); };
id('verAcceso').onchange = evento => {
  if (!evento.target.value) return;
  id('simulacion').open = false;
  enfoqueAcceso = evento.target.value;
  evento.target.value = '';
  revisionAcceso++;
  mostrar();
};
function abrirFichaMetrobus(direccion) {
  if (!azcapotzalco || !modelo || id('fichaMetrobus').open) return;
  const terminal = { aVilla: 'Villa de Aragón', aRosario: 'El Rosario' }[direccion];
  const estacion = id('estacionMetrobus').selectedOptions[0].textContent;
  id('tituloMetrobus').textContent = terminal ? 'Línea 6 hacia ' + terminal : 'Metrobús · Línea 6';
  id('detalleMetrobus').textContent = estacion + ', sobre el Eje 5 Norte. El Rosario ↔ Villa de Aragón.';
  id('fichaMetrobus').showModal();
}
id('estacionBus').onclick = () => abrirFichaMetrobus();
id('modelo').addEventListener('metrobus-tocado', evento => abrirFichaMetrobus(evento.detail));
mostrar();

const lluvia = id('lluvia');
const dibujo = lluvia.getContext('2d');
const reducirMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
let peticion = null, animacion = null;
function pintar(tiempo) {
  if (document.hidden || document.body.classList.contains('en-recorrido')) {
    animacion = null;
    return;
  }
  const { clientWidth: ancho, clientHeight: alto } = lluvia;
  if (lluvia.width !== ancho || lluvia.height !== alto) {
    lluvia.width = ancho;
    lluvia.height = alto;
  }
  dibujo.clearRect(0, 0, ancho, alto);
  dibujo.fillStyle = 'rgba(23, 50, 87, .12)';
  dibujo.fillRect(0, 0, ancho, alto);
  dibujo.strokeStyle = 'rgba(205, 232, 255, .70)';
  dibujo.lineWidth = 1.35;
  dibujo.beginPath();
  for (let i = 0; i < 100; i++) {
    const y = (((i * 83 + 11) % 223) / 223 + tiempo / 1000 * (.62 + i % 7 / 11)) % 1;
    const x = ((((i * 131 + 37) % 251) / 251 - y * .1 + 1) % 1) * ancho;
    dibujo.moveTo(x, y * alto);
    dibujo.lineTo(x - 5, y * alto + 18 + i % 9);
  }
  dibujo.stroke();
  animacion = reducirMovimiento.matches ? null : requestAnimationFrame(pintar);
}

function mostrarLluvia(llueve) {
  if (animacion !== null) cancelAnimationFrame(animacion);
  animacion = null;
  lluvia.hidden = !llueve;
  if (llueve) pintar(0);
}

id('modelo').addEventListener('recorrido-activo', evento => {
  document.body.classList.toggle('en-recorrido', evento.detail);
  mostrarLluvia(!lluvia.hidden);
});
document.addEventListener('visibilitychange', () => mostrarLluvia(!lluvia.hidden));

async function actualizarClima() {
  peticion?.abort();
  const modo = id('clima').value;
  if (modo !== 'real') {
    id('estadoClima').textContent = '';
    mostrarLluvia(modo === 'lluvia');
    return;
  }
  const solicitud = new AbortController();
  peticion = solicitud;
  const timeout = setTimeout(() => solicitud.abort(), 10_000);
  try {
    const respuesta = await fetch(consultaMeteo(sede), { signal: solicitud.signal });
    if (!respuesta.ok) throw Error('Datos no disponibles');
    const llueve = lluviaActual((await respuesta.json()).current);
    if (peticion !== solicitud || id('clima').value !== 'real') return;
    id('estadoClima').textContent = llueve ? 'Lluvia estimada ·' : 'Sin lluvia estimada ·';
    mostrarLluvia(llueve);
  } catch {
    if (peticion !== solicitud || id('clima').value !== 'real') return;
    id('estadoClima').textContent = 'Tiempo sin confirmar ·';
    mostrarLluvia(false);
  } finally {
    clearTimeout(timeout);
    if (peticion === solicitud) peticion = null;
  }
}
id('clima').onchange = actualizarClima;
setInterval(() => {
  if (!document.hidden && id('clima').value === 'real') actualizarClima();
}, 15 * 60 * 1000);
actualizarClima();
