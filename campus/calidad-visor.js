// calidad-visor.js · Ajusta la nitidez del dibujo a lo que aguanta el equipo. Ningún nivel quita piezas, autos, gente ni controles:
// sólo cambian los pixeles que se calculan y a qué distancia los autos usan su versión de más detalle (trafico-azc-visor.js).
const MINIMO = .7, PASOS = [1, .85, .72, .6];

/** dimensionar(): vuelve a pedir el tamaño del lienzo. En «Automática» la nitidez baja si los cuadros tardan y sube cuando sobra tiempo. */
export function crearCalidad({renderer, metrobus, dimensionar, densidad = globalThis.devicePixelRatio || 1}) {
  let nivel = 'automatica', paso = 0, anterior = null, suma = 0, n = 0, holgados = 0, bajadas = 0, tope = 0; // tope: tras tres bajadas deja de probar a subir, para no oscilar
  const base = () => Math.min(densidad, 2);
  function aplicar() {
    const pr = nivel === 'alta' ? base() : nivel === 'ligera' ? Math.min(densidad, 1) * .85 : Math.max(Math.min(MINIMO, base()), base() * PASOS[paso]);
    if (Math.abs(pr - renderer.getPixelRatio()) < .01) return; renderer.setPixelRatio(pr); dimensionar();
  }
  metrobus.alCambiarCalidad(valor => { nivel = valor; paso = tope = bajadas = 0; suma = n = holgados = 0; aplicar(); });
  return {
    get nivel() { return nivel; },
    /** Una vez por cuadro. Mide tandas de 45 cuadros; las pausas (pestaña oculta, cargas) no cuentan. */
    cuadro(tiempo) {
      const dt = anterior === null ? 0 : tiempo - anterior; anterior = tiempo; if (nivel !== 'automatica' || dt <= 0 || dt > 400) return;
      suma += dt; if (++n < 45) return; const media = suma / n; suma = n = 0;
      if (media > 38 && paso < PASOS.length - 1) { paso++; holgados = 0; if (++bajadas > 2) tope = paso; aplicar(); }
      else if (media < 19 && paso > tope && ++holgados >= 6) { paso--; holgados = 0; aplicar(); }
      else if (media >= 19) holgados = 0;
    },
  };
}
