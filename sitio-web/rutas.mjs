// Misma red no dirigida, coste en metros y ritmo de 1,2 m/s que Red.rutaMasCorta en KMP.
export function rutaMasCorta(red, desde, hasta) {
  const nodos = new Map(red.nodos.map(nodo => [nodo.id, nodo]));
  if (!nodos.has(desde) || !nodos.has(hasta)) return null;
  const vecinos = new Map(red.nodos.map(nodo => [nodo.id, []]));
  for (const tramo of red.aristas) {
    vecinos.get(tramo.de).push({ siguiente: tramo.a, tramo });
    vecinos.get(tramo.a).push({ siguiente: tramo.de, tramo });
  }

  const distancia = new Map([[desde, 0]]);
  const previo = new Map();
  const pendientes = new Set([desde]);
  while (pendientes.size) {
    let actual;
    for (const candidato of pendientes) {
      if (actual === undefined || distancia.get(candidato) < distancia.get(actual)) actual = candidato;
    }
    if (actual === hasta) break;
    pendientes.delete(actual);
    for (const { siguiente, tramo } of vecinos.get(actual)) {
      const nueva = distancia.get(actual) + tramo.metros;
      if (nueva >= (distancia.get(siguiente) ?? Infinity)) continue;
      distancia.set(siguiente, nueva);
      previo.set(siguiente, { anterior: actual, tramo });
      pendientes.add(siguiente);
    }
  }
  if (!distancia.has(hasta)) return null;
  const metros = distancia.get(hasta);
  const camino = [nodos.get(hasta)];
  let escaleras = false;
  for (let id = hasta; id !== desde;) {
    const { anterior, tramo } = previo.get(id);
    escaleras ||= tramo.tipo === 'escalera';
    camino.push(nodos.get(anterior));
    id = anterior;
  }
  return { nodos: camino.reverse(), metros, minutos: Math.max(1, Math.ceil(metros / 1.2 / 60)), escaleras };
}

// Invierte la calibración de tres esquinas. La rotación al norte se aplica al conjunto del plano.
export function puntoEnPlano(geo, nodo) {
  const [lat, lon] = geo.superiorIzquierda;
  const dx = geo.superiorDerecha[1] - lon, dy = geo.superiorDerecha[0] - lat;
  const sx = geo.inferiorIzquierda[1] - lon, sy = geo.inferiorIzquierda[0] - lat;
  const determinante = dx * sy - sx * dy;
  return [
    geo.ancho * ((nodo.lon - lon) * sy - (nodo.lat - lat) * sx) / determinante,
    geo.alto * ((nodo.lat - lat) * dx - (nodo.lon - lon) * dy) / determinante,
  ];
}

function normalizar(texto) {
  return texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f-]/g, '');
}

export function activarPlanificador(sede, alCambiarRuta) {
  const id = nombre => document.getElementById(nombre);
  const dialogo = id('planificador');
  const formulario = id('elegirRuta');
  const desde = id('desde');
  const hasta = id('hasta');
  const buscar = id('buscarDestino');
  const aviso = id('avisoRuta');
  let red, lugares, seleccion;
  let cargando = false;

  function actualizarSeleccion() {
    const repetido = desde.value && desde.value === hasta.value;
    id('trazar').disabled = !desde.value || !hasta.value || repetido;
    aviso.textContent = repetido ? 'Elige dos lugares distintos.' : '';
  }

  function filtrarDestinos(elegido) {
    const terminos = normalizar(buscar.value.trim()).split(/\s+/);
    const resultados = lugares.filter(lugar => {
      const texto = normalizar(lugar.nombre + ' ' + lugar.id);
      return terminos.every(palabra => texto.includes(palabra));
    });
    hasta.replaceChildren(new Option(resultados.length ? 'Elige tu destino' : 'Sin coincidencias', ''));
    for (const lugar of resultados) hasta.add(new Option(lugar.nombre, lugar.id));
    hasta.disabled = resultados.length === 0;
    if (resultados.length === 1) hasta.value = resultados[0].id;
    else if (resultados.some(d => d.id === elegido)) hasta.value = elegido;
    actualizarSeleccion();
  }

  id('abrirRuta').onclick = async () => {
    dialogo.showModal();
    if (cargando) return;
    if (!red) {
      cargando = true;
      aviso.textContent = 'Cargando lugares…';
      try {
        const respuesta = await fetch('rutas.json');
        if (!respuesta.ok) throw Error('Red no disponible');
        const datos = await respuesta.json();
        if (datos.unidad !== sede || !datos.destinos.length) throw Error('Unidad incorrecta');
        lugares = datos.destinos.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', { numeric: true }));
        for (const lugar of lugares.filter(d => !d.edificio)) desde.add(new Option(lugar.nombre, lugar.id));
        id('aproximada').hidden = !datos.aproximada;
        red = datos;
      } catch {
        aviso.textContent = 'No se pudieron cargar las rutas. Cierra y vuelve a abrir Ruta para reintentar.';
        return;
      } finally {
        cargando = false;
      }
    }
    formulario.hidden = false;
    desde.value = seleccion?.desde.id ?? '';
    buscar.value = '';
    filtrarDestinos(seleccion?.hasta.id);
    if (dialogo.open) desde.focus();
  };
  buscar.oninput = () => filtrarDestinos(hasta.value);
  desde.onchange = hasta.onchange = actualizarSeleccion;
  formulario.onsubmit = evento => {
    evento.preventDefault();
    const origen = lugares.find(d => d.id === desde.value);
    const destino = lugares.find(d => d.id === hasta.value);
    if (!origen || !destino || origen === destino) return;
    const ruta = rutaMasCorta(red, origen.nodo, destino.nodo);
    if (!ruta) {
      aviso.textContent = 'No hay camino entre estos lugares.';
      return;
    }
    seleccion = { desde: origen, hasta: destino };
    id('distanciaRuta').textContent = ruta.nodos.length === 1
      ? 'Mismo acceso' : `${Math.trunc(ruta.metros)} m · ${ruta.minutos} min a pie`;
    id('lugaresRuta').textContent = `${origen.nombre} → ${destino.nombre}`;
    const indicaciones = [];
    if (red.aproximada) indicaciones.push(id('aproximada').textContent);
    if (ruta.escaleras) indicaciones.push('Incluye escaleras.');
    if (destino.edificio && destino.nivel != null && !destino.referencia?.includes('acceso')) {
      const piso = destino.nivel === 0 ? 'planta baja' : 'piso ' + destino.nivel;
      indicaciones.push(`Edificio ${destino.edificio} · ${piso}. La línea llega al acceso.`);
    }
    if (destino.referencia) indicaciones.push(destino.referencia);
    id('indicaciones').textContent = indicaciones.join(' ');
    id('resumenRuta').hidden = false;
    dialogo.close();
    alCambiarRuta(ruta.nodos);
  };
  id('limpiar').onclick = () => {
    seleccion = null;
    id('resumenRuta').hidden = true;
    id('abrirRuta').focus();
    alCambiarRuta([]);
  };
}
