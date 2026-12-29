// Reloj y cámara compartidos por los visores Three.js de Azcapotzalco.
// El formato de cada toma es [ojo X, Y, Z, objetivo X, Y, Z] en metros del GLB.
export function fovRecorrido(aspecto) {
  return 54 + 15 * Math.max(0, Math.min(1, (1 - aspecto) * 2));
}

const encuadre = v => Array.isArray(v) && v.length === 6 && v.every(Number.isFinite);
const texto = valor => typeof valor === 'string' && valor.trim() !== '';
const suave = t => t * t * (3 - 2 * t);

export function crearRecorrido(datos) {
  const paradas = datos?.paradas;
  if (datos?.version !== 1 || !Array.isArray(paradas) || !paradas.length)
    throw new TypeError('Se necesita un recorrido con paradas de la versión 1.');
  const ids = new Set();
  const cortes = [0];
  for (const p of paradas) {
    if (!texto(p?.id) || ids.has(p.id) || !texto(p.titulo) || !texto(p.detalle) ||
        !Number.isFinite(p.segundos) || p.segundos <= 0 || !encuadre(p.desde) || !encuadre(p.hasta))
      throw new TypeError('Parada inválida en el recorrido: ' + cortes.length);
    ids.add(p.id);
    cortes.push(cortes[cortes.length - 1] + p.segundos * 1000);
  }
  const total = cortes[paradas.length];
  let estado = 'inactivo', indice = 0, tiempo = 0, ultimo = null;

  function situar(i, nuevoEstado) {
    indice = i;
    tiempo = cortes[i];
    estado = nuevoEstado;
    ultimo = null;
  }

  return {
    get activo() { return estado !== 'inactivo'; },
    get reproduciendo() { return estado === 'reproduciendo'; },
    get terminado() { return estado === 'terminado'; },
    get indice() { return indice; },
    get cantidad() { return paradas.length; },
    get parada() { return paradas[indice]; },
    get duracion() { return total / 1000; },
    get tiempo() { return tiempo / 1000; },
    get progreso() { return tiempo / total; },
    get camara() {
      const {desde, hasta} = paradas[indice];
      const t = suave((tiempo - cortes[indice]) / (cortes[indice + 1] - cortes[indice]));
      return desde.map((v, i) => v + (hasta[i] - v) * t);
    },
    // Oscurecer sólo al cambiar de toma. Nunca hay vuelos entre ubicaciones
    // distintas ni queda un fundido a medias cuando se pausa para mirar.
    get fundido() {
      if (!this.reproduciendo) return 0;
      const inicio = indice > 0 ? tiempo - cortes[indice] : Infinity;
      const fin = indice + 1 < paradas.length ? cortes[indice + 1] - tiempo : Infinity;
      return suave(Math.max(0, 1 - Math.min(inicio, fin) / 350));
    },
    iniciar() { situar(0, 'reproduciendo'); },
    salir() { situar(0, 'inactivo'); },
    pausar() {
      if (this.reproduciendo) estado = 'pausado';
      ultimo = null;
    },
    alternar() {
      if (this.terminado) this.iniciar();
      else if (this.reproduciendo) this.pausar();
      else if (this.activo) estado = 'reproduciendo';
    },
    saltar(paso) {
      const destino = indice + paso;
      if (this.activo && Number.isInteger(destino) && destino >= 0 && destino < paradas.length)
        situar(destino, this.reproduciendo ? 'reproduciendo' : 'pausado');
    },
    // Marca absoluta de requestAnimationFrame. Al reanudar se ignora el
    // intervalo en pausa y se continúa exactamente desde el fotograma visto.
    actualizar(ms) {
      if (!this.reproduciendo || !Number.isFinite(ms)) return;
      if (ultimo !== null) tiempo = Math.min(total, tiempo + Math.max(0, ms - ultimo));
      ultimo = ms;
      while (indice + 1 < paradas.length && tiempo >= cortes[indice + 1]) indice++;
      if (tiempo >= total) estado = 'terminado';
    },
  };
}
