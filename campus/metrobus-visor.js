import {
  crearCapaMetrobus, FRECUENCIA_METROBUS, DURACION_PASO_METROBUS,
  horaMetrobusCDMX, progresoMetrobus, servicioMetrobus,
} from 'metrobus-azc';
import { dibujarConPlumasV2 } from 'plumas-visor';

export function crearMetrobusVisor({scene, enfocar, enfocarAcceso}) {
  const trafico = document.getElementById('nivelTrafico');
  const motos = document.getElementById('motosTrafico');
  const maniobras = document.getElementById('maniobrasTrafico');
  const semaforos = document.getElementById('semaforosTrafico');
  const peatones = document.getElementById('peatonesTrafico');
  const nivelPeatones = document.getElementById('nivelPeatones');
  const controlNivelPeatones = document.getElementById('controlNivelPeatones');
  const puerta5 = document.getElementById('puerta5Abierta');
  const puerta6 = document.getElementById('puerta6Abierta');
  const vigilancia = document.getElementById('modoVigilancia');
  const verAcceso = document.getElementById('verAcceso');
  verAcceso.addEventListener('change', () => {
    if (verAcceso.value) enfocarAcceso(verAcceso.value);
    verAcceso.value = '';
  });
  const panel = document.getElementById('metrobusPanel');
  const mostrar = document.getElementById('metrobusVisible');
  const modo = document.getElementById('metrobusModo');
  const panelIntervalo = document.getElementById('metrobusIntervalo');
  const panelHorario = document.getElementById('metrobusHorario');
  const cada = document.getElementById('metrobusCada');
  const reloj = document.getElementById('metrobusReloj');
  const intervalo = document.getElementById('metrobusFrecuencia');
  const ficha = document.getElementById('metrobusFuturo');
  const estado = document.getElementById('metrobusEstado');
  const horaVisor = document.getElementById('hora');
  const simulacion = crearCapaMetrobus({scene});

  let frecuencia = FRECUENCIA_METROBUS, intervaloFrecuente = 30;
  let estacionVista = 'uam', inicioRecorridoDemo = 0;
  let inicioDemo = null, inicioFrecuente = null, fechaBase = Date.now();
  let segundo = -1, hora = null, paso = {}, texto = '';
  let horaInicial = horaVisor.valueAsNumber;

  for (const control of [trafico, motos, maniobras, semaforos, peatones, nivelPeatones, puerta5, puerta6, vigilancia]) {
    const clave = 'salones-uam:visor-completo:' + control.id;
    const casilla = control.type === 'checkbox';
    try {
      const guardado = localStorage.getItem(clave);
      if (casilla) {
        if (guardado === 'true' || guardado === 'false') control.checked = guardado === 'true';
      } else if (Array.from(control.options).some(opcion => opcion.value === guardado)) {
        control.value = guardado;
      }
    } catch {
      // El HTML autónomo también puede abrirse sin acceso al almacenamiento.
    }
    control.addEventListener('change', () => {
      try { localStorage.setItem(clave, casilla ? control.checked : control.value); } catch {}
    });
  }

  function mostrarDensidad() {
    controlNivelPeatones.hidden = !peatones.checked;
  }
  mostrarDensidad();
  peatones.addEventListener('change', mostrarDensidad);
  function actualizarControlesTrafico() {
    motos.disabled = maniobras.disabled = trafico.value === 'apagado';
  }
  actualizarControlesTrafico();
  trafico.addEventListener('change', actualizarControlesTrafico);

  function leerReloj() {
    const ahora = Date.now();
    if (reloj.value === 'local') return horaMetrobusCDMX(new Date(ahora));
    // El deslizador del visor fija la hora inicial. Se deja correr a velocidad real.
    if (horaInicial !== horaVisor.valueAsNumber) {
      horaInicial = horaVisor.valueAsNumber;
      fechaBase = ahora;
    }
    const base = horaMetrobusCDMX(new Date(fechaBase));
    const minutos = horaInicial * 60 + (ahora - fechaBase) / 60000;
    return {dia: (base.dia + Math.floor(minutos / 1440)) % 7, minuto: minutos % 1440};
  }

  function cambiar() {
    frecuencia = Math.max(2, Math.min(30, Math.round(intervalo.valueAsNumber) || FRECUENCIA_METROBUS));
    intervalo.value = frecuencia;
    intervaloFrecuente = Math.max(30, Math.min(120, Math.round(cada.valueAsNumber / 10) * 10 || 30));
    cada.value = intervaloFrecuente;
    panel.hidden = !mostrar.checked;
    panelIntervalo.hidden = modo.value !== 'frecuente';
    panelHorario.hidden = !panelIntervalo.hidden;
    inicioDemo = null;
    inicioFrecuente = null;
    segundo = -1;
  }

  function mostrarFicha() {
    if (!ficha.open) ficha.showModal();
  }

  function demostrarPaso() {
    enfocar(estacionVista);
    inicioRecorridoDemo = simulacion.inicioDemo(estacionVista);
    inicioDemo = performance.now();
  }

  mostrar.addEventListener('change', cambiar);
  modo.addEventListener('change', cambiar);
  cada.addEventListener('change', cambiar);
  intervalo.addEventListener('change', cambiar);
  reloj.addEventListener('change', () => { fechaBase = Date.now(); cambiar(); });
  horaVisor.addEventListener('input', () => { fechaBase = Date.now(); segundo = -1; });
  document.getElementById('metrobusVista').addEventListener('click', () => { estacionVista = 'uam'; });
  document.getElementById('metrobusFerrocarriles').addEventListener('click', () => { estacionVista = 'ferrocarriles'; });
  document.getElementById('metrobusAhora').addEventListener('click', demostrarPaso);
  document.getElementById('metrobusInfo').addEventListener('click', mostrarFicha);
  document.getElementById('metrobusOtroPaso').addEventListener('click', () => {
    ficha.close();
    demostrarPaso();
  });
  cambiar();

  return {
    configurarRed: simulacion.configurarRed,
    actualizar(tiempo, visible = true) {
      simulacion.capa.visible = mostrar.checked && visible;
      simulacion.estacion.visible = visible;
      simulacion.corredor.visible = visible;
      if (visible) simulacion.animarTrafico(tiempo, trafico.value, {
        motos: motos.checked, peatones: peatones.checked, nivelPeatones: nivelPeatones.value,
        maniobras: maniobras.checked, semaforos: semaforos.checked,
        puerta5: puerta5.checked, puerta6: puerta6.checked, vigilancia: vigilancia.value,
      });
      if (!simulacion.capa.visible) return;
      const demo = inicioDemo === null ? 1 : inicioRecorridoDemo + (tiempo - inicioDemo) / 1000 / DURACION_PASO_METROBUS;
      let proximoTexto;
      if (modo.value === 'frecuente') {
        inicioFrecuente ??= tiempo - 14_000;
        const segundos = (tiempo - inicioFrecuente) / 1000;
        const ciclo = 2 * intervaloFrecuente;
        const aVilla = segundos % ciclo / DURACION_PASO_METROBUS;
        const aRosario = (segundos + intervaloFrecuente) % ciclo / DURACION_PASO_METROBUS;
        simulacion.posicionar({aVilla, aRosario: demo < 1 ? demo : aRosario});
        proximoTexto = `Simulación · cada ${intervaloFrecuente} s`;
      } else {
        const actual = Math.floor(tiempo / 1000);
        if (segundo !== actual) {
          hora = leerReloj();
          paso = progresoMetrobus(hora, frecuencia);
          segundo = actual;
        }
        const transcurrido = (tiempo / 1000 - actual) / DURACION_PASO_METROBUS;
        const aVilla = paso.aVilla === null ? null : paso.aVilla + transcurrido;
        const aRosario = paso.aRosario === null ? null : paso.aRosario + transcurrido;
        simulacion.posicionar(demo < 1 ? {aRosario: demo} : {aVilla, aRosario});
        const hh = String(Math.floor(hora.minuto / 60)).padStart(2, '0');
        const mm = String(Math.floor(hora.minuto % 60)).padStart(2, '0');
        proximoTexto = `${hh}:${mm} · ${servicioMetrobus(hora) ? 'En horario simulado' : 'Fuera del horario simulado'}`;
      }
      if (demo < 1) proximoTexto = 'Demostración hacia El Rosario';
      else inicioDemo = null;
      if (texto !== proximoTexto) {
        estado.textContent = proximoTexto;
        texto = proximoTexto;
      }
    },
    tocarAutobus(raycaster) {
      if (!simulacion.direccionTocada(raycaster)) return false;
      mostrarFicha();
      return true;
    },
    dibujarConPlumas(raiz, dibujar) {
      return dibujarConPlumasV2(raiz, simulacion.aperturaPlumas, dibujar);
    },
    sinMetrobus: simulacion.sinMetrobus,
  };
}
