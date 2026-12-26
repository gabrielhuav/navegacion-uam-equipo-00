const el = id => document.getElementById(id);
const imagen = el('imagen');
const plano = document.querySelector('canvas');
const formato = new Intl.NumberFormat('es-MX', {maximumFractionDigits: 2});
let sede, vista = 'despues';

function trazar() {
  const trazos = vista === 'antes' ? sede.trazosAntes : sede.trazosDespues;
  const {metros, destinos} = sede[vista];
  el('total').textContent = (vista === 'antes' ? 'Antes' : 'Después') +
    ' · ' + formato.format(metros) + ' m de red · ' + destinos + ' destinos en ' + sede.nombre;
  for (const nombre of ['antes', 'despues']) el(nombre).setAttribute('aria-pressed', nombre === vista);
  if (!imagen.naturalWidth) return;
  const w = plano.width = imagen.naturalWidth, h = plano.height = imagen.naturalHeight;
  document.querySelector('.recorte').style.width = Math.round(540 * w / h) + 'px';
  const ctx = plano.getContext('2d');
  ctx.beginPath();
  ctx.lineCap = 'round';
  for (const [x1, y1, x2, y2] of trazos) {
    ctx.moveTo(x1 * w, y1 * h);
    ctx.lineTo(x2 * w, y2 * h);
  }
  for (const [color, grosor] of [['white', 5], ['#004cdc', 2.5]]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = grosor * Math.max(h / 540, w / 800);
    ctx.stroke();
  }
}

function elegirZona(id) {
  const zona = sede.zonas.find(z => z.id === id) ??
    sede.zonas.find(z => z.despues.destinos.length > z.antes.destinos.length) ?? sede.zonas[0];
  el('zona').value = zona.id;
  const [x, y, x2, y2] = zona.limites;
  const centrar = t => Math.max(0, Math.min(1, (3 * t - .5) / 2)) * 100;
  imagen.parentElement.style.transformOrigin = centrar((x + x2) / 2) + '% ' + centrar((y + y2) / 2) + '%';
  el('ampliar').textContent = imagen.parentElement.classList.contains('ampliada') ? 'Ver plano completo' : 'Ampliar zona ' + zona.id;
  for (const boton of el('rejilla').children) boton.setAttribute('aria-pressed', boton.value === zona.id);
  el('m1').textContent = formato.format(zona.antes.metros);
  el('m2').textContent = formato.format(zona.despues.metros);
  el('d1').textContent = zona.antes.destinos.length;
  el('d2').textContent = zona.despues.destinos.length;
  el('huellas').textContent = zona.edificios.length ? 'Edificios en el plano · ' + zona.edificios.join(', ') :
    zona.predio ? 'Sin edificios registrados en esta zona.' : 'Zona exterior al predio.';
  const actual = zona[vista];
  el('titulo').textContent = 'Destinos ' + (vista === 'antes' ? 'anteriores' : 'actuales') + ' en ' + zona.id;
  el('nota').textContent = actual.destinos.length ? '' : actual.metros ?
    'El recorrido pasa por aquí sin una parada marcada.' : 'Sin tramos registrados en esta zona.';
  el('lugares').replaceChildren(...actual.destinos.map(nombre => {
    const item = document.createElement('li');
    item.textContent = nombre;
    return item;
  }));
  const fichas = sede.referenciasVisuales.filter(f => f.zona === zona.id);
  el('fichas').hidden = !fichas.length;
  el('referencias').replaceChildren(...fichas.map(f => {
    const fila = document.createElement('li');
    const a = document.createElement('a');
    a.href = '../auditoria/#' + f.id;
    a.textContent = f.nombre;
    fila.append(a, f[vista] == null ? ' · sin red' : ' · ' + formato.format(f[vista]) + ' m');
    return fila;
  }));
  history.replaceState(null, '', '#' + sede.slug + '/' + zona.id);
}

function elegirUnidad(unidad, id) {
  sede = unidad;
  el('unidad').value = sede.slug;
  el('abrir').href = '../ios/' + sede.slug + '/';
  for (const [i, zona] of sede.zonas.entries()) {
    const [x, y, x2, y2] = zona.limites;
    Object.assign(el('rejilla').children[i].style, {
      left: x * 100 + '%', top: y * 100 + '%', width: (x2 - x) * 100 + '%', height: (y2 - y) * 100 + '%'
    });
  }
  imagen.alt = 'Plano de ' + sede.nombre;
  plano.width = 0;
  imagen.src = el('abrir').href + 'plano_2d.png';
  elegirZona(id);
  trazar();
}

try {
  const respuesta = await fetch('datos.json');
  if (!respuesta.ok) throw Error(respuesta.status);
  const {unidades} = await respuesta.json();
  for (const u of unidades) el('unidad').add(new Option(u.nombre, u.slug));
  for (const {id} of unidades[0].zonas) {
    el('zona').add(new Option(id, id));
    const boton = document.createElement('button');
    boton.value = id;
    boton.setAttribute('aria-label', id);
    boton.title = 'Zona ' + id;
    boton.onclick = () => elegirZona(id);
    boton.onfocus = () => {
      if (imagen.parentElement.classList.contains('ampliada') && boton.matches(':focus-visible')) elegirZona(id);
    };
    el('rejilla').append(boton);
  }
  el('ampliar').onclick = () => {
    const activa = imagen.parentElement.classList.toggle('ampliada');
    el('ampliar').setAttribute('aria-pressed', activa);
    elegirZona(el('zona').value);
  };
  imagen.onload = trazar;
  imagen.onerror = () => { el('total').textContent = 'No se pudo cargar el plano. Consulta la tabla de zonas.'; };
  el('zona').onchange = e => elegirZona(e.target.value);
  el('unidad').onchange = e => elegirUnidad(unidades.find(u => u.slug === e.target.value));
  for (const nombre of ['antes', 'despues']) el(nombre).onclick = () => {
    vista = nombre;
    trazar();
    elegirZona(el('zona').value);
  };
  function abrirEnlace() {
    const [slug, id] = location.hash.slice(1).split('/');
    elegirUnidad(unidades.find(u => u.slug === slug) ?? unidades[0], id);
  }
  window.addEventListener('hashchange', abrirEnlace);
  abrirEnlace();
} catch (error) {
  el('total').textContent = 'No se pudo abrir el informe. Recarga la página o descarga el CSV.';
  console.error(error);
}
