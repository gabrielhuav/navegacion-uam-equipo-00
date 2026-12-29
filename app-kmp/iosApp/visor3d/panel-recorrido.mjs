import { crearRecorrido, fovRecorrido } from './recorrido-visor.mjs';

const reproducirIcono = 'M6 3v18l15-9z';
const pausar = 'M5 3h5v18H5zM14 3h5v18h-5z';
const icono = d => `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="${d}"/></svg>`;
const reloj = segundos => Math.floor(segundos / 60) + ':' + String(Math.floor(segundos % 60)).padStart(2, '0');
const tituloParada = p => p.interior ? 'Interior · ' + p.titulo : p.titulo;

// El panel vive en el mismo lienzo de iPhone y de Pages. La página y SwiftUI
// retiran sus controles externos mientras se reproduce, sin recrear el modelo.
const plantilla = `
<style>
  body.en-recorrido { grid-template-rows:minmax(0,1fr) auto; height:100vh; height:100dvh; }
  body.en-recorrido header, body.en-recorrido #lluvia { display:none; }
  body.en-recorrido #visor { min-height:0; }
  body.en-recorrido footer { padding-block:6px; }
  #recorrido [hidden] { display:none }
  #recorrido { font:1rem/1.35 system-ui,sans-serif; color:white; }
  #recorrido button {
    display:inline-flex; align-items:center; justify-content:center; gap:6px; min-height:44px; min-width:44px;
    padding:0 12px; background:#ffffff17; color:white; font:600 .94rem system-ui,sans-serif; cursor:pointer;
    border:1px solid transparent; border-radius:24px; touch-action:manipulation;
  }
  #recorrido button:disabled { opacity:.4; cursor:default; }
  #recorrido button:focus-visible { outline:3px solid #ffcd71; outline-offset:2px; }
  #recorrido button:enabled:hover { border-color:#ffffff91; }
  #recorrido #abrirRecorrido, #recorrido #reproducirRecorrido { background:#b50732; padding-inline:16px; }
  #abrirRecorrido { position:absolute; top:12px; left:12px; box-shadow:0 2px 10px #14172040; }
  #pelicula { position:absolute; inset:0; display:flex; flex-direction:column; justify-content:space-between;
    align-items:center; gap:12px; padding:10px; }
  #fundido { position:absolute; inset:0; background:#101520; opacity:0; }
  #fichaParada, #estadoRecorrido {
    position:relative; width:min(33rem,100%); box-sizing:border-box;
    padding:12px 16px; border-radius:18px; background:#101624f2;
    box-shadow:0 4px 16px #0003; border:1px solid #ffffff33;
  }
  #fichaParada { overflow:auto; }
  #estadoRecorrido { display:flex; align-items:center; gap:8px; justify-content:space-between;
    width:min(25rem,100%); padding:4px; border-radius:28px; }
  #elegirParada { position:relative; display:flex; align-items:center; justify-content:center;
    gap:6px; min-height:44px; padding-inline:12px; border-radius:24px; background:#ffffff17;
    color:#ffb9c7; font-size:.88rem; font-weight:650; }
  #elegirParada:focus-within { outline:3px solid #ffcd71; outline-offset:2px; }
  #selectorParada { position:absolute; inset:0; width:100%; height:100%; box-sizing:border-box;
    opacity:0; font:1rem system-ui,sans-serif; cursor:pointer; }
  #tituloParada { font-size:1.15rem; display:block; }
  #detalleParada { color:#edf1f6; font-size:.93rem; margin:4px 0 10px; }
  #avanceRecorrido { display:block; width:100%; height:5px; border:none; border-radius:4px; overflow:hidden;
    margin:0 0 10px; background:#ffffff35; accent-color:#ff426e; appearance:none; -webkit-appearance:none; }
  #avanceRecorrido::-webkit-progress-bar { background:transparent; }
  #avanceRecorrido::-webkit-progress-value { background:#ff426e; }
  #avanceRecorrido::-moz-progress-bar { background:#ff426e; }
  #relojRecorrido { color:#d9dfea; font-size:.82rem; font-variant-numeric:tabular-nums; white-space:nowrap; }
  #mandosRecorrido { display:flex; align-items:center; justify-content:center; gap:14px; }
  #recorrido .salto { padding:0; }
  @media (max-width:350px) {
    #estadoRecorrido { gap:4px; }
    #elegirParada { padding-inline:8px; }
  }
  @media (min-width:550px) and (max-height:500px) {
    #pelicula { padding-block:6px; }
    #fichaParada { width:min(55rem,100%); display:grid; grid-template-columns:1fr auto;
      gap:8px 16px; align-items:center; padding:8px 14px; }
    #detalleParada, #avanceRecorrido { margin:0; }
    #tituloParada { font-size:1rem; }
    #detalleParada { font-size:.84rem; }
    #avanceRecorrido { grid-column:1 / -1; }
    #mandosRecorrido { gap:6px; }
  }
</style>
<button type="button" id="abrirRecorrido">${icono(reproducirIcono)}Recorrido</button>
<section id="pelicula" aria-label="Recorrido virtual de Azcapotzalco" hidden>
  <div id="fundido"></div>
  <div id="estadoRecorrido">
    <label id="elegirParada">
      <span id="numeroParada"></span><span aria-hidden="true">▾</span>
      <select id="selectorParada" aria-label="Elegir parada del recorrido"></select>
    </label>
    <span id="relojRecorrido"></span>
    <button type="button" id="salirRecorrido">Salir</button>
  </div>
  <div id="fichaParada">
    <progress id="avanceRecorrido" max="1" value="0" aria-label="Avance del recorrido"></progress>
    <div aria-live="polite" aria-atomic="true">
      <strong id="tituloParada"></strong>
      <p id="detalleParada"></p>
    </div>
    <div id="mandosRecorrido">
      <button type="button" id="anteriorRecorrido" class="salto" aria-label="Parada anterior">${icono('M3 4h3v16H3zM20 4v16L8 12z')}</button>
      <button type="button" id="reproducirRecorrido">${icono(pausar)}<span>Pausar</span></button>
      <button type="button" id="siguienteRecorrido" class="salto" aria-label="Parada siguiente">${icono('M18 4h3v16h-3zM4 4v16l12-8z')}</button>
    </div>
  </div>
</section>`;

// OrbitControls limita la inclinación y la distancia durante la exploración.
// La cámara guiada apunta al objetivo del GLB directamente, incluso a nivel de suelo.
export function crearCamaraRecorrido(datos, camara, controles, interiores) {
  const salas = new Map();
  interiores?.traverse(objeto => {
    if (objeto.isMesh || !objeto.name.startsWith('Interior_')) return;
    objeto.visible = false;
    if (objeto.getObjectByProperty('isMesh', true)) salas.set(objeto.name.slice('Interior_'.length), objeto);
  });
  // El reloj se construye solo con las tomas disponibles, incluso sin el GLB opcional.
  const paradas = datos.paradas.filter(p => p.interior == null || salas.has(p.interior));
  const recorrido = crearRecorrido({ ...datos, paradas });
  let anterior, sala;
  return {
    recorrido,
    paradas,
    get enInterior() { return Boolean(sala); },
    abrir() {
      anterior = { ojo: camara.position.clone(), objetivo: controles.target.clone(),
        fov: camara.fov, near: camara.near, far: camara.far, habilitados: controles.enabled };
      controles.enabled = false;
      recorrido.iniciar();
    },
    elegir(indice) {
      recorrido.pausar();
      recorrido.saltar(indice - recorrido.indice);
    },
    actualizar(ms) {
      recorrido.actualizar(ms);
      const [x, y, z, tx, ty, tz] = recorrido.camara;
      const fov = fovRecorrido(camara.aspect);
      const nuevaSala = salas.get(recorrido.parada.interior);
      if (sala !== nuevaSala || camara.fov !== fov) {
        if (sala) sala.visible = false;
        sala = nuevaSala;
        if (sala) sala.visible = true;
        camara.near = sala ? .05 : anterior.near;
        camara.far = sala ? 36 : anterior.far;
        camara.fov = fov;
        camara.updateProjectionMatrix();
      }
      camara.position.set(x, y, z);
      camara.lookAt(tx, ty, tz);
    },
    salir() {
      recorrido.salir();
      if (sala) sala.visible = false;
      sala = undefined;
      camara.position.copy(anterior.ojo);
      camara.fov = anterior.fov;
      camara.near = anterior.near;
      camara.far = anterior.far;
      camara.updateProjectionMatrix();
      controles.target.copy(anterior.objetivo);
      controles.enabled = anterior.habilitados;
      controles.update();
    },
  };
}

export function montarRecorrido(datos, camara, controles, lienzo, pedirDibujo, alCambiar, interiores) {
  const guia = crearCamaraRecorrido(datos, camara, controles, interiores);
  const { recorrido } = guia;
  const panel = document.createElement('div');
  panel.id = 'recorrido';
  panel.innerHTML = plantilla;
  const id = nombre => panel.querySelector('#' + nombre);
  const abrir = id('abrirRecorrido'), reproducir = id('reproducirRecorrido');
  const selector = id('selectorParada');
  guia.paradas.forEach((p, i) => {
    selector.add(new Option(`${i + 1}. ${tituloParada(p)}`, p.id));
  });
  const anterior = id('anteriorRecorrido'), siguiente = id('siguienteRecorrido');
  const avance = id('avanceRecorrido'), fundido = id('fundido');
  let indice, segundo, accion;

  function actualizar(ms) {
    if (!recorrido.activo) return;
    guia.actualizar(ms);
    if (indice !== recorrido.indice) {
      indice = recorrido.indice;
      id('numeroParada').textContent = `Parada ${indice + 1} de ${recorrido.cantidad}`;
      selector.selectedIndex = indice;
      id('tituloParada').textContent = tituloParada(recorrido.parada);
      id('detalleParada').textContent = recorrido.parada.detalle;
      anterior.disabled = indice === 0;
      siguiente.disabled = indice === recorrido.cantidad - 1;
    }
    const etiqueta = recorrido.terminado ? 'Repetir' : recorrido.reproduciendo ? 'Pausar' : 'Reanudar';
    if (accion !== etiqueta) {
      accion = etiqueta;
      reproducir.querySelector('path').setAttribute('d', recorrido.reproduciendo ? pausar : reproducirIcono);
      reproducir.querySelector('span').textContent = etiqueta;
    }
    if (segundo !== Math.floor(recorrido.tiempo)) {
      segundo = Math.floor(recorrido.tiempo);
      id('relojRecorrido').textContent = reloj(segundo) + ' / ' + reloj(recorrido.duracion);
    }
    avance.value = recorrido.progreso;
    fundido.style.opacity = recorrido.fundido;
  }

  function alternarPanel(activo) {
    abrir.hidden = activo;
    id('pelicula').hidden = !activo;
    alCambiar(activo);
    (activo ? reproducir : abrir).focus({ preventScroll: true });
    pedirDibujo();
  }
  function salir() {
    if (!recorrido.activo) return;
    guia.salir();
    alternarPanel(false);
  }

  abrir.onclick = () => {
    guia.abrir();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) recorrido.pausar();
    actualizar();
    alternarPanel(true);
  };
  reproducir.onclick = () => { recorrido.alternar(); pedirDibujo(); };
  selector.onpointerdown = () => { recorrido.pausar(); pedirDibujo(); };
  selector.onkeydown = evento => {
    if (evento.key !== 'Tab' && evento.key !== 'Escape') { recorrido.pausar(); pedirDibujo(); }
  };
  selector.onchange = () => { guia.elegir(selector.selectedIndex); pedirDibujo(); };
  anterior.onclick = () => { recorrido.saltar(-1); pedirDibujo(); };
  siguiente.onclick = () => { recorrido.saltar(1); pedirDibujo(); };
  id('salirRecorrido').onclick = salir;
  function tecla(evento) {
    if (!recorrido.activo || evento.target === selector || evento.altKey || evento.ctrlKey || evento.metaKey) return;
    if (evento.key === 'Escape') salir();
    else if (evento.key === 'ArrowRight') siguiente.click();
    else if (evento.key === 'ArrowLeft') anterior.click();
    else return;
    evento.preventDefault();
  }
  document.addEventListener('keydown', tecla);
  lienzo.parentElement.append(panel);
  return {
    get activo() { return recorrido.activo; },
    get enInterior() { return guia.enInterior; },
    get reproduciendo() { return recorrido.reproduciendo; },
    actualizar,
    salir,
    pausar() { recorrido.pausar(); pedirDibujo(); },
    mostrar(visible) { panel.hidden = !visible; },
    desmontar() {
      salir();
      document.removeEventListener('keydown', tecla);
      panel.remove();
    },
  };
}
