// Movimiento con la misma escala y orientación en el visor completo y el de iOS.
// Cada tramo contiene dos posiciones del ojo y el radio libre de ambos extremos.
const limitar = (n, min, max) => Math.max(min, Math.min(max, n));
const vector = (v, n) => Array.isArray(v) && v.length === n && v.every(Number.isFinite);

function proyectar([ax, ay, az, bx, by, bz, radio], x, z) {
  const dx = bx - ax, dz = bz - az;
  const t = limitar(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1);
  const px = ax + t * dx, pz = az + t * dz;
  const distancia = Math.hypot(x - px, z - pz);
  const escala = distancia > radio ? radio / distancia : 1;
  return {
    x: px + (x - px) * escala, y: ay + (by - ay) * t, z: pz + (z - pz) * escala,
    exceso: Math.max(0, distancia - radio), distancia,
  };
}

export function paseoValido(paseo) {
  if (!vector(paseo?.inicio, 5) || !Array.isArray(paseo.tramos) ||
      !paseo.tramos.every(s => vector(s, 7) && s[6] > 0)) return false;
  const [x, y, z, tx, tz] = paseo.inicio;
  return Math.hypot(tx - x, tz - z) > .01 && paseo.tramos.some(s => {
    const p = proyectar(s, x, z);
    return p.exceso < .001 && Math.abs(p.y - y) < .05;
  });
}

export function crearCaminante(paseo) {
  if (!paseoValido(paseo)) throw new TypeError('Falta una posición inicial transitable');
  const [x0, y0, z0, tx, tz] = paseo.inicio;
  let x = x0, y = y0, z = z0, giro = Math.atan2(tx - x, z - tz), inclinacion = 0;
  return {
    get camara() {
      const horizontal = Math.cos(inclinacion);
      return [x, y, z, x + Math.sin(giro) * horizontal, y + Math.sin(inclinacion), z - Math.cos(giro) * horizontal];
    },
    girar(horizontal, vertical = 0) {
      giro = (giro + horizontal) % (2 * Math.PI);
      inclinacion = limitar(inclinacion + vertical, -1.28, 1.28);
    },
    mover(frente, lateral) {
      const n = Math.ceil(Math.hypot(frente, lateral) / .05);
      if (!n) return false;
      const dx = (frente * Math.sin(giro) + lateral * Math.cos(giro)) / n;
      const dz = (lateral * Math.sin(giro) - frente * Math.cos(giro)) / n;
      const origenX = x, origenZ = z;
      for (let i = 0; i < n; i++) {
        // Proyectar sobre el corredor deja deslizarse a lo largo del borde.
        // Rechazar saltos entre tramos cercanos en planta que están a otra altura.
        let mejor;
        for (const s of paseo.tramos) {
          // No saltar a un pasillo cercano a través de una pared delgada.
          const origen = proyectar(s, x, z);
          if (origen.exceso > 1e-7 || Math.abs(origen.y - y) > .25) continue;
          const p = proyectar(s, x + dx, z + dz);
          if (Math.abs(p.y - y) > .25) continue;
          if (!mejor || p.exceso < mejor.exceso ||
              (p.exceso === mejor.exceso && p.distancia < mejor.distancia)) mejor = p;
        }
        if (!mejor) break;
        ({x, y, z} = mejor);
      }
      return Math.hypot(x - origenX, z - origenZ) > .0001;
    },
  };
}

const flecha = '<svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><path d="M12 20V4m-7 7 7-7 7 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>';
const plantilla = `
<style>
  .azc-paseo {position:absolute;inset:0;z-index:12;pointer-events:none;font:14px/1.4 system-ui,sans-serif;color:#fff;
    --izq:max(14px,env(safe-area-inset-left));--der:max(14px,env(safe-area-inset-right));--pie:max(15px,env(safe-area-inset-bottom))}
  .azc-paseo [hidden]{display:none!important}
  .azc-paseo *{box-sizing:border-box}
  .azc-paseo :is(button,select){font:600 14px/1.25 system-ui,sans-serif;min-height:44px;min-width:44px;margin:0;
    padding:8px 14px;display:inline-flex;align-items:center;justify-content:center;gap:6px;cursor:pointer;color:#fff;
    background:#17232ced;border:1px solid #ffffff50;border-radius:24px;touch-action:manipulation;width:auto;text-transform:none}
  .azc-paseo button:hover{background:#34424c}
  .azc-paseo :focus-visible{outline:3px solid #ffcb69;outline-offset:3px}
  .azc-oferta{pointer-events:auto;position:absolute;bottom:var(--pie);left:50%;transform:translateX(-50%);
    width:min(366px,calc(100% - 24px));max-height:calc(100% - 26px);overflow:auto;
    padding:15px 16px 16px;background:#fffdf8;color:#1c3031;border-radius:18px;box-shadow:0 5px 26px #101b2470}
  .azc-oferta small,.azc-oferta strong{display:block;padding-right:36px}
  .azc-oferta small{font-weight:750;color:#94183d;font-size:11px;text-transform:uppercase;letter-spacing:.09em}
  .azc-oferta strong{font-size:18px;line-height:1.2;margin:3px 0 9px}
  .azc-paseo .azc-cerrar{position:absolute;top:4px;right:4px;color:#283c3d;background:transparent;
    font-size:23px;border:0;padding:0}
  .azc-paseo .azc-cerrar:hover{background:#0001}
  .azc-paseo .azc-entrar{width:100%;background:#94183d;border:none;margin-top:10px}
  .azc-paseo .azc-entrar:hover{background:#73122e}
  .azc-oferta select{width:100%;background:#fff;color:#203331;border-color:#c5cdc9;border-radius:10px}
  .azc-andar{position:absolute;inset:0;pointer-events:none;user-select:none;-webkit-user-select:none}
  .azc-mirada{position:absolute;inset:0;pointer-events:auto;touch-action:none;cursor:grab}
  .azc-mirada:active{cursor:grabbing}
  .azc-cabecera{position:absolute;top:max(12px,env(safe-area-inset-top));left:var(--izq);display:flex;
    align-items:center;gap:8px;max-width:calc(100% - 184px)}
  .azc-cabecera button,.azc-paseo .azc-reiniciar{pointer-events:auto;flex-shrink:0}
  .azc-cabecera strong{padding:9px 15px;border-radius:24px;background:#17232ce6;overflow:hidden;
    text-overflow:ellipsis;white-space:nowrap;min-width:0}
  .azc-paseo .azc-reiniciar{position:absolute;bottom:var(--pie);right:var(--der);padding:10px}
  .azc-direccion{position:absolute;left:var(--izq);bottom:var(--pie);display:grid;
    grid-template-columns:repeat(3,44px);grid-template-rows:repeat(3,44px);gap:2px;border-radius:50%;
    background:radial-gradient(circle,#16262ab0 0 35%,#16262a55 36% 63%,transparent 64%)}
  .azc-direccion button{padding:0;pointer-events:auto;touch-action:none;background:#15242de0;box-shadow:0 2px 10px #10192033}
  .azc-direccion button.activa,.azc-direccion button:active{background:#a51140}
  .azc-direccion button:nth-child(1){grid-area:1/2}
  .azc-direccion button:nth-child(2){grid-area:2/1}
  .azc-direccion button:nth-child(3){grid-area:2/3}
  .azc-direccion button:nth-child(4){grid-area:3/2}
  .azc-direccion button:nth-child(2) svg{transform:rotate(-90deg)}
  .azc-direccion button:nth-child(3) svg{transform:rotate(90deg)}
  .azc-direccion button:nth-child(4) svg{transform:rotate(180deg)}
  .azc-consejo{position:absolute;bottom:var(--pie);left:max(166px,calc(50% - 159px));max-width:min(318px,calc(100% - 239px));
    padding:9px 13px;border-radius:12px;background:#15242deb;font-size:13px;text-align:center;line-height:1.3}
  .azc-consejo:empty{display:none}
  @media(max-width:560px){
    .azc-cabecera{flex-direction:column;align-items:flex-start;max-width:calc(100% - 28px)}
    .azc-cabecera strong{white-space:normal;max-width:100%;font-size:13px;border-radius:10px}
    .azc-consejo{font-size:12px;left:166px;padding:7px 8px}
  }
  @media(max-height:320px){.azc-cabecera strong{display:none}}
</style>
<section class="azc-oferta" aria-label="Entrar al edificio" hidden>
  <button type="button" class="azc-cerrar" aria-label="Cerrar ficha">×</button>
  <small></small><strong></strong>
  <select aria-label="Elegir interior"></select>
  <button type="button" class="azc-entrar">Entrar en primera persona</button>
</section>
<section class="azc-andar" aria-label="Explorar en primera persona" hidden>
  <div class="azc-mirada"></div>
  <div class="azc-cabecera">
    <button type="button" aria-keyshortcuts="Escape">
      <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M20 12H4m7 7-7-7 7-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>
      Salir
    </button>
    <strong></strong>
  </div>
  <div class="azc-direccion" role="group" aria-label="Caminar">
    <button type="button" aria-label="Avanzar" data-tecla="w">${flecha}</button>
    <button type="button" aria-label="Paso a la izquierda" data-tecla="a">${flecha}</button>
    <button type="button" aria-label="Paso a la derecha" data-tecla="d">${flecha}</button>
    <button type="button" aria-label="Retroceder" data-tecla="s">${flecha}</button>
  </div>
  <span class="azc-consejo" role="status"></span>
  <button type="button" class="azc-reiniciar" aria-label="Volver al punto de entrada" title="Volver al punto de entrada">
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3 5v6h6M3 11a9 9 0 1 1 2 7" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" fill="none"/></svg>
  </button>
</section>`;

// El panel sólo controla la vista. El anfitrión decide qué escena dibujar y
// conserva la órbita o la parada que hay que restituir al salir.
export function crearPanelPaseo({contenedor, lienzo, entrar, salir, camara}) {
  const raiz = document.createElement('div');
  raiz.className = 'azc-paseo';
  raiz.innerHTML = plantilla;
  contenedor.append(raiz);
  const ver = s => raiz.querySelector(s);
  const oferta = ver('.azc-oferta'), andar = ver('.azc-andar'), mirada = ver('.azc-mirada');
  const opciones = ver('select'), cerrar = ver('.azc-cerrar'), atras = ver('.azc-cabecera button');
  const consejo = ver('.azc-consejo'), botones = [...raiz.querySelectorAll('[data-tecla]')];
  const teclas = new Set(), dedos = new Map();
  const cancelar = new AbortController();
  const captura = {signal:cancelar.signal, capture:true};
  let actual, caminante, foco, arrastre, reloj, aviso, candidatas = [];
  function enfocar(el) { if (el?.isConnected) el.focus({preventScroll:true}); }
  function indicar(texto, duracion) {
    clearTimeout(aviso);
    consejo.textContent = texto;
    aviso = setTimeout(() => { consejo.textContent = ''; }, duracion);
  }
  function pulsada(k) { return teclas.has(k) || [...dedos.values()].includes(k); }
  function marcar() {
    for (const boton of botones) boton.classList.toggle('activa', pulsada(boton.dataset.tecla));
  }
  function soltar() {
    teclas.clear(); dedos.clear(); arrastre = null; reloj = null;
    marcar();
  }
  function reiniciar() {
    soltar();
    caminante = crearCaminante(actual.paseo);
    camara(caminante.camara);
  }
  function ocultar() {
    oferta.hidden = true;
    candidatas = [];
    contenedor.classList.remove('azc-con-oferta');
  }
  function ofrecer(paradas, origen) {
    if (actual) return false;
    ocultar();
    candidatas = paradas.filter(p => paseoValido(p.paseo));
    if (!candidatas.length) return false;
    foco = origen || lienzo;
    const primera = candidatas[0];
    const varias = candidatas.length > 1;
    ver('.azc-oferta small').textContent = 'Edificio ' + primera.edificio + ' · Interior aproximado';
    ver('.azc-oferta strong').textContent = varias ? 'Elige una sala' : primera.titulo;
    opciones.replaceChildren(...candidatas.map(p => new Option(p.titulo, p.id)));
    opciones.hidden = !varias;
    oferta.hidden = false;
    contenedor.classList.add('azc-con-oferta');
    enfocar(varias ? opciones : ver('.azc-entrar'));
    return true;
  }
  function iniciar(parada, origen) {
    if (actual || !paseoValido(parada?.paseo)) return false;
    ocultar();
    foco = origen || lienzo;
    actual = parada;
    if (entrar(parada) === false) { actual = null; return false; }
    andar.hidden = false;
    ver('.azc-cabecera strong').textContent = parada.titulo;
    contenedor.classList.add('azc-explorando');
    reiniciar();
    indicar(matchMedia('(pointer:coarse)').matches ?
      'Usa las flechas para caminar y arrastra para mirar.' :
      'Camina con WASD o las flechas. Arrastra para mirar.', 6500);
    enfocar(atras);
    return true;
  }
  function finalizar() {
    if (!actual) return;
    soltar();
    clearTimeout(aviso);
    const parada = actual;
    actual = caminante = null;
    andar.hidden = true;
    contenedor.classList.remove('azc-explorando');
    salir(parada);
    enfocar(foco);
  }
  function desplazar(frente, lado, metros) {
    const factor = metros / (Math.hypot(frente, lado) || 1);
    if (!caminante.mover(frente * factor, lado * factor) && !consejo.textContent)
      indicar('Límite del paseo. Prueba otra dirección.', 1800);
  }
  function actualizar(ms) {
    if (!actual || !Number.isFinite(ms)) return;
    const dt = limitar((ms - (reloj ?? ms)) / 1000, 0, .08);
    reloj = ms;
    const frente = Number(pulsada('w')) - Number(pulsada('s'));
    const lado = Number(pulsada('d')) - Number(pulsada('a'));
    const girar = Number(pulsada('arrowright')) - Number(pulsada('arrowleft'));
    const mirar = Number(pulsada('pageup')) - Number(pulsada('pagedown'));
    if (!dt || !(frente || lado || girar || mirar)) return;
    caminante.girar(girar * dt * 1.8, mirar * dt * 1.25);
    if (frente || lado) desplazar(frente, lado, dt * 1.9);
    camara(caminante.camara);
  }
  cerrar.onclick = () => { ocultar(); enfocar(foco); };
  ver('.azc-entrar').onclick = () => iniciar(candidatas[opciones.selectedIndex], foco);
  atras.onclick = finalizar;
  ver('.azc-reiniciar').onclick = () => { reiniciar(); indicar('Punto de entrada', 1350); };
  for (const boton of botones) {
    const k = boton.dataset.tecla;
    function paso() {
      desplazar(Number(k === 'w') - Number(k === 's'), Number(k === 'd') - Number(k === 'a'), .14);
      camara(caminante.camara);
    }
    boton.onpointerdown = e => {
      if (e.button !== 0 || !actual) return;
      boton.setPointerCapture(e.pointerId);
      dedos.set(e.pointerId, k);
      paso(); marcar();
    };
    boton.onpointerup = boton.onlostpointercapture = boton.onpointercancel = e => {
      dedos.delete(e.pointerId);
      marcar();
    };
    boton.onclick = e => { if (actual && e.detail === 0) paso(); };
  }
  mirada.onpointerdown = e => {
    if (arrastre || e.button !== 0) return;
    mirada.setPointerCapture(e.pointerId);
    arrastre = e;
  };
  mirada.onpointermove = e => {
    if (arrastre?.pointerId !== e.pointerId || !actual) return;
    const escala = Math.PI / Math.max(300, Math.min(850, mirada.clientWidth));
    caminante.girar((e.clientX - arrastre.clientX) * escala, (arrastre.clientY - e.clientY) * escala);
    arrastre = e;
    camara(caminante.camara);
  };
  mirada.onpointerup = mirada.onpointercancel = mirada.onlostpointercapture = e => {
    if (arrastre?.pointerId === e.pointerId) arrastre = null;
  };
  andar.oncontextmenu = e => e.preventDefault();
  function teclado(e) {
    if (e.type === 'keydown' && (e.ctrlKey || e.altKey || e.metaKey)) return;
    const presionar = e.type === 'keydown';
    if (e.key === 'Escape' && presionar && (actual || !oferta.hidden)) {
      e.preventDefault(); e.stopImmediatePropagation();
      if (!e.repeat) actual ? finalizar() : cerrar.click();
      return;
    }
    if (!actual) return;
    const k = ({ArrowUp:'w', ArrowDown:'s'})[e.key] || e.key.toLowerCase();
    if (!['w','s','a','d','arrowleft','arrowright','pageup','pagedown'].includes(k)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (presionar) {
      // Un toque breve puede caber entero entre dos fotogramas.
      if (!e.repeat && !teclas.has(k)) {
        if ('wasd'.includes(k)) desplazar(Number(k === 'w') - Number(k === 's'), Number(k === 'd') - Number(k === 'a'), .09);
        else caminante.girar((Number(k === 'arrowright') - Number(k === 'arrowleft')) * .05,
                            (Number(k === 'pageup') - Number(k === 'pagedown')) * .05);
        camara(caminante.camara);
      }
      teclas.add(k);
    } else teclas.delete(k);
    marcar();
  }
  document.addEventListener('keydown', teclado, captura);
  document.addEventListener('keyup', teclado, captura);
  document.addEventListener('visibilitychange', soltar, captura);
  window.addEventListener('blur', soltar, captura);
  return {
    get activo() { return Boolean(actual); },
    get ofrecido() { return !oferta.hidden; },
    ofrecer, ocultar, iniciar, salir:finalizar, actualizar,
    destruir() { finalizar(); ocultar(); cancelar.abort(); raiz.remove(); },
  };
}
