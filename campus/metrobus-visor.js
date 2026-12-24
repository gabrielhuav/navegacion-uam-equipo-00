import {
  crearCapaMetrobus, FRECUENCIA_METROBUS, DURACION_PASO_METROBUS,
  horaMetrobusCDMX, progresoMetrobus, servicioMetrobus,
} from 'metrobus-azc';

export function crearMetrobusVisor({scene, enfocar}) {
  const panel = document.getElementById('metrobusPanel');
  const mostrar = document.getElementById('metrobusVisible');
  const reloj = document.getElementById('metrobusReloj');
  const intervalo = document.getElementById('metrobusFrecuencia');
  const prueba = document.getElementById('metrobusAhora');
  const estado = document.getElementById('metrobusEstado');
  const horaVisor = document.getElementById('hora');
  const simulacion = crearCapaMetrobus({scene});

  let frecuencia = FRECUENCIA_METROBUS, inicioDemo = null, fechaBase = Date.now();
  let segundo = -1, hora = null, paso = {}, texto = '';
  let horaInicial = horaVisor.valueAsNumber;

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
    frecuencia = Math.max(2, Math.min(30, intervalo.valueAsNumber || FRECUENCIA_METROBUS));
    intervalo.value = frecuencia;
    panel.hidden = !mostrar.checked;
    inicioDemo = null;
    segundo = -1;
  }

  mostrar.addEventListener('change', cambiar);
  intervalo.addEventListener('change', cambiar);
  reloj.addEventListener('change', () => { fechaBase = Date.now(); cambiar(); });
  horaVisor.addEventListener('input', () => { fechaBase = Date.now(); segundo = -1; });
  prueba.addEventListener('click', () => {
    enfocar();
    inicioDemo = performance.now();
  });

  return {
    actualizar(tiempo, visible = true) {
      simulacion.capa.visible = mostrar.checked && visible;
      if (!mostrar.checked) return;
      const actual = Math.floor(tiempo / 1000);
      if (segundo !== actual) {
        hora = leerReloj();
        paso = progresoMetrobus(hora, frecuencia);
        segundo = actual;
      }
      // El paso de demostración empieza cerca de la estación en el carril hacia El Rosario.
      const demo = inicioDemo === null ? 1 : .108 + (tiempo - inicioDemo) / 1000 / DURACION_PASO_METROBUS;
      const transcurrido = (tiempo / 1000 - actual) / DURACION_PASO_METROBUS;
      let proximoTexto;
      if (demo < 1) {
        simulacion.posicionar({aRosario: demo});
        proximoTexto = 'Demostración hacia El Rosario';
      } else {
        inicioDemo = null;
        const aVilla = paso.aVilla === null ? null : paso.aVilla + transcurrido;
        const aRosario = paso.aRosario === null ? null : paso.aRosario + transcurrido;
        simulacion.posicionar({aVilla, aRosario});
        const hh = String(Math.floor(hora.minuto / 60)).padStart(2, '0');
        const mm = String(Math.floor(hora.minuto % 60)).padStart(2, '0');
        proximoTexto = `${hh}:${mm} · ${servicioMetrobus(hora) ? 'En horario simulado' : 'Fuera del horario simulado'}`;
      }
      if (texto !== proximoTexto) {
        estado.textContent = proximoTexto;
        texto = proximoTexto;
      }
    },
    sinMetrobus: simulacion.sinMetrobus,
  };
}
