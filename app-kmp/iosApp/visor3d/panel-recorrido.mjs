import { crearRecorrido, fovRecorrido } from './recorrido-visor.mjs';
import { crearPanelPaseo, paseoValido } from './paseo-visor.mjs';
import { Box3, Vector3 } from './vendor/three.module.js';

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
  #accesoInteriores { position:absolute; top:12px; right:12px; padding-inline:14px; border-radius:24px;
    display:flex; align-items:center; gap:8px; min-height:44px; font-weight:600; background:#101624ed;
    box-shadow:0 2px 10px #14172040; }
  #accesoInteriores:focus-within { outline:3px solid #ffcd71; outline-offset:2px; }
  #selectorEdificio { position:absolute; inset:0; width:100%; height:100%; opacity:0; cursor:pointer; font:inherit; }
  #recorrido .edificioInterior { position:absolute; top:0; left:0; min-width:40px; min-height:40px;
    padding:4px; background:none; border:0; }
  #recorrido .edificioInterior span { display:grid; place-items:center; width:28px; height:28px; border-radius:50%;
    font:700 15px/1 system-ui; background:#851033; border:2px solid white; box-shadow:0 2px 6px #0006; }
  #recorrido .edificioInterior:hover span, #recorrido .edificioInterior:focus-visible span { background:#b50732; }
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
  #cabeceraParada { display:flex; align-items:center; justify-content:space-between; gap:8px; }
  #recorrido #caminarParada { background:#f9dce6; color:#740a2b; flex-shrink:0; }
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
<label id="accesoInteriores" hidden>
  Interiores <span aria-hidden="true">▾</span>
  <select id="selectorEdificio" aria-label="Elegir edificio para caminar">
    <option value="" disabled selected>Elegir edificio</option>
  </select>
</label>
<div id="etiquetasInteriores" hidden></div>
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
    <div>
      <div id="cabeceraParada">
        <strong id="tituloParada" aria-live="polite" aria-atomic="true"></strong>
        <button type="button" id="caminarParada" hidden>Caminar</button>
      </div>
      <p id="detalleParada" aria-live="polite"></p>
    </div>
    <div id="mandosRecorrido">
      <button type="button" id="anteriorRecorrido" class="salto" aria-label="Parada anterior">${icono('M3 4h3v16H3zM20 4v16L8 12z')}</button>
      <button type="button" id="reproducirRecorrido">${icono(pausar)}<span>Pausar</span></button>
      <button type="button" id="siguienteRecorrido" class="salto" aria-label="Parada siguiente">${icono('M18 4h3v16h-3zM4 4v16l12-8z')}</button>
    </div>
  </div>
</section>`;

// Se conservan las mallas originales bajo Edificio_* al crear las instancias.
// La caja descarta candidatos lejanos. El primer impacto en una superficie
// decide el edificio, incluso si tapa a otro que sí tiene una sala.
export function indexarEdificios(modelo) {
  const edificios = new Map();
  modelo?.traverse(n => {
    const id = n.userData.id;
    if (id && n.name === 'Edificio_' + id) {
      const caja = new Box3().setFromObject(n);
      if (!caja.isEmpty()) edificios.set(id, { objeto: n, caja });
    }
  });
  return {
    edificios,
    tocar(rayo) {
      let edificio, distancia = Infinity;
      for (const [id, { objeto, caja }] of edificios) {
        if (!rayo.ray.intersectsBox(caja)) continue;
        const impacto = rayo.intersectObject(objeto, true)[0];
        if (impacto && impacto.distance < distancia) {
          edificio = id;
          distancia = impacto.distance;
        }
      }
      return edificio;
    },
  };
}

// Solo el primer cambio desde la maqueta guarda la cámara orbital. Caminar
// desde una parada conserva su reloj en pausa y la misma vista al regresar.
export function crearCamaraRecorrido(datos, camara, controles, interiores) {
  const salas = new Map();
  interiores?.traverse(objeto => {
    if (objeto.isMesh || !objeto.name.startsWith('Interior_')) return;
    objeto.visible = false;
    if (objeto.getObjectByProperty('isMesh', true)) salas.set(objeto.name.slice('Interior_'.length), objeto);
  });
  const paradas = datos.paradas.filter(p => p.interior == null || salas.has(p.interior));
  const recorrido = crearRecorrido({ ...datos, paradas });
  const porEdificio = new Map();
  for (const p of paradas) {
    if (!p.interior || !p.edificio || !paseoValido(p.paseo)) continue;
    if (!porEdificio.has(p.edificio)) porEdificio.set(p.edificio, []);
    porEdificio.get(p.edificio).push(p);
  }
  let anterior, sala, caminando = false;
  function guardar() {
    anterior = { ojo: camara.position.clone(), objetivo: controles.target.clone(),
      fov: camara.fov, near: camara.near, far: camara.far, habilitados: controles.enabled };
    controles.enabled = false;
  }
  function restaurar() {
    if (sala) sala.visible = false;
    sala = undefined;
    if (!anterior) return;
    camara.position.copy(anterior.ojo);
    camara.fov = anterior.fov;
    camara.near = anterior.near;
    camara.far = anterior.far;
    camara.updateProjectionMatrix();
    controles.target.copy(anterior.objetivo);
    controles.enabled = anterior.habilitados;
    controles.update();
    anterior = undefined;
  }
  function encuadrar(nuevaSala) {
    const fov = caminando ? (camara.aspect < 1 ? 78 : 68) : fovRecorrido(camara.aspect);
    if (sala === nuevaSala && camara.fov === fov) return;
    if (sala) sala.visible = false;
    sala = nuevaSala;
    if (sala) sala.visible = true;
    camara.near = sala ? .05 : anterior.near;
    camara.far = sala ? 36 : anterior.far;
    camara.fov = fov;
    camara.updateProjectionMatrix();
  }
  function mirar([x, y, z, tx, ty, tz]) {
    camara.position.set(x, y, z);
    camara.lookAt(tx, ty, tz);
  }
  function actualizar(ms) {
    if (caminando) return encuadrar(sala);
    if (!recorrido.activo) return;
    recorrido.actualizar(ms);
    encuadrar(salas.get(recorrido.parada.interior));
    mirar(recorrido.camara);
  }
  const disponible = p => porEdificio.get(p?.edificio)?.includes(p) ?? false;
  return {
    recorrido, paradas, porEdificio, disponible, actualizar,
    get caminando() { return caminando; },
    get enInterior() { return Boolean(sala); },
    abrir() {
      if (caminando || recorrido.activo) return;
      guardar();
      recorrido.iniciar();
    },
    elegir(indice) {
      if (caminando) return;
      recorrido.pausar();
      recorrido.saltar(indice - recorrido.indice);
    },
    entrar(parada) {
      if (caminando || !disponible(parada) || (recorrido.activo && recorrido.parada !== parada)) return false;
      if (recorrido.activo) recorrido.pausar();
      else guardar();
      caminando = true;
      encuadrar(salas.get(parada.interior));
      const [x, y, z, tx, tz] = parada.paseo.inicio;
      mirar([x, y, z, tx, y, tz]);
      return true;
    },
    mirar(pose) {
      if (caminando) mirar(pose);
    },
    dejarPaseo() {
      if (!caminando) return;
      caminando = false;
      if (recorrido.activo) actualizar();
      else restaurar();
    },
    salir() {
      caminando = false;
      recorrido.salir();
      restaurar();
    },
  };
}

export function montarRecorrido(datos, camara, controles, lienzo, pedirDibujo, alCambiar, interiores, modelo) {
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
  const caminar = id('caminarParada'), selectorEdificio = id('selectorEdificio');
  const capa = id('etiquetasInteriores'), acceso = id('accesoInteriores');
  const seleccion = indexarEdificios(guia.porEdificio.size ? modelo : null);
  const etiquetas = [];
  const paseo = crearPanelPaseo({
    contenedor: lienzo.parentElement, lienzo, camara: guia.mirar,
    entrar(parada) {
      if (!guia.entrar(parada)) return false;
      alternarPanel(true);
    },
    salir() {
      guia.dejarPaseo();
      alternarPanel(recorrido.activo);
    },
  });
  function ofrecer(edificio, foco) {
    const opciones = guia.porEdificio.get(edificio);
    if (!opciones?.length || !seleccion.edificios.has(edificio)) {
      paseo.ocultar();
      return;
    }
    paseo.ofrecer(opciones, foco);
  }
  // El selector también da acceso con teclado y cuando el mapa es demasiado
  // pequeño para mostrar dos etiquetas vecinas sin superponer sus botones.
  for (const edificio of [...guia.porEdificio.keys()].sort()) {
    const volumen = seleccion.edificios.get(edificio);
    if (!volumen) continue;
    const nombre = 'Edificio ' + edificio;
    selectorEdificio.add(new Option(nombre, edificio));
    const ancla = datos.etiquetas?.[edificio];
    const punto = volumen.caja.getCenter(new Vector3());
    punto.y = volumen.caja.max.y + 1;
    if (Array.isArray(ancla) && ancla.length === 3 && ancla.every(Number.isFinite)) punto.fromArray(ancla);
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'edificioInterior';
    boton.title = nombre + ' · Ver interiores';
    boton.setAttribute('aria-label', boton.title);
    boton.append(document.createElement('span'));
    boton.firstElementChild.textContent = edificio;
    boton.onclick = () => ofrecer(edificio, boton);
    boton.hidden = true;
    capa.append(boton);
    etiquetas.push({ punto, boton });
  }
  selectorEdificio.onchange = () => {
    ofrecer(selectorEdificio.value, selectorEdificio);
    selectorEdificio.selectedIndex = 0;
  };
  acceso.hidden = capa.hidden = !etiquetas.length;
  const proyeccion = new Vector3();
  function proyectar(ancho, alto) {
    if (!etiquetas.length || panel.hidden || !(ancho > 0 && alto > 0)) return;
    camara.updateMatrixWorld();
    const usadas = [];
    for (const { punto, boton } of etiquetas) {
      proyeccion.copy(punto).project(camara);
      const x = Math.round((1 + proyeccion.x) * ancho / 2);
      const y = Math.round((1 - proyeccion.y) * alto / 2);
      boton.hidden = Math.abs(proyeccion.z) > 1 || x < 20 || x > ancho - 20 || y < 78 || y > alto - 20 ||
        usadas.some(p => Math.abs(p.x - x) < 42 && Math.abs(p.y - y) < 42);
      if (boton.hidden) continue;
      boton.style.transform = `translate(${x}px,${y}px) translate(-50%, -50%)`;
      usadas.push({x, y});
    }
  }
  let indice, segundo, accion;

  function actualizar(ms, ancho, alto) {
    if (!recorrido.activo && !guia.caminando) return proyectar(ancho, alto);
    guia.actualizar(ms);
    if (guia.caminando) return paseo.actualizar(ms);
    if (indice !== recorrido.indice) {
      indice = recorrido.indice;
      id('numeroParada').textContent = `Parada ${indice + 1} de ${recorrido.cantidad}`;
      selector.selectedIndex = indice;
      id('tituloParada').textContent = tituloParada(recorrido.parada);
      id('detalleParada').textContent = recorrido.parada.detalle;
      caminar.hidden = !guia.disponible(recorrido.parada);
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
    const cambioModo = abrir.hidden !== activo;
    abrir.hidden = activo;
    acceso.hidden = capa.hidden = activo || !etiquetas.length;
    id('pelicula').hidden = !recorrido.activo || guia.caminando;
    if (cambioModo) alCambiar(activo);
    pedirDibujo();
  }
  function salir() {
    paseo.ocultar();
    if (guia.caminando) paseo.salir();
    if (!recorrido.activo) return;
    guia.salir();
    alternarPanel(false);
    abrir.focus({ preventScroll: true });
  }

  abrir.onclick = () => {
    paseo.ocultar();
    guia.abrir();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) recorrido.pausar();
    actualizar();
    alternarPanel(true);
    reproducir.focus({ preventScroll: true });
  };
  caminar.onclick = () => {
    if (guia.disponible(recorrido.parada)) paseo.iniciar(recorrido.parada, caminar);
  };
  reproducir.onclick = () => { recorrido.alternar(); pedirDibujo(); };
  selector.onpointerdown = () => { recorrido.pausar(); pedirDibujo(); };
  selector.onkeydown = evento => {
    if (evento.key !== 'Tab' && evento.key !== 'Escape') { recorrido.pausar(); pedirDibujo(); }
  };
  function mostrarParada() { actualizar(); pedirDibujo(); }
  selector.onchange = () => { guia.elegir(selector.selectedIndex); mostrarParada(); };
  anterior.onclick = () => { recorrido.saltar(-1); mostrarParada(); };
  siguiente.onclick = () => { recorrido.saltar(1); mostrarParada(); };
  id('salirRecorrido').onclick = salir;
  function tecla(evento) {
    if (!recorrido.activo || guia.caminando || evento.target === selector || evento.altKey || evento.ctrlKey || evento.metaKey) return;
    if (evento.key === 'Escape') salir();
    else if (evento.key === 'ArrowRight') siguiente.click();
    else if (evento.key === 'ArrowLeft') anterior.click();
    else return;
    evento.preventDefault();
  }
  document.addEventListener('keydown', tecla);
  lienzo.parentElement.append(panel);
  return {
    get activo() { return recorrido.activo || guia.caminando; },
    get enInterior() { return guia.enInterior; },
    get reproduciendo() { return recorrido.reproduciendo || guia.caminando; },
    tocar(rayo) {
      if (panel.hidden || this.activo || !etiquetas.length) return;
      ofrecer(seleccion.tocar(rayo), selectorEdificio);
    },
    ocultarOferta() { paseo.ocultar(); },
    actualizar,
    salir,
    pausar() { recorrido.pausar(); pedirDibujo(); },
    mostrar(visible) {
      panel.hidden = !visible;
      if (!visible) paseo.ocultar();
    },
    desmontar() {
      salir();
      paseo.destruir();
      document.removeEventListener('keydown', tecla);
      panel.remove();
    },
  };
}
