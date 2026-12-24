import * as THREE from './vendor/three.module.js';

const URL_METEO = 'https://api.open-meteo.com/v1/forecast';
const CONSULTA_CADA = 15 * 60 * 1000;
const CENTROS_UAM = {
  azcapotzalco: [19.50306, -99.18694],
  cuajimalpa: [19.351945, -99.282701],
  iztapalapa: [19.361775, -99.072597],
  lerma: [19.290506, -99.498472],
  xochimilco: [19.30419, -99.102905],
};

export function consultaMeteo(unidad) {
  const [latitud, longitud] = CENTROS_UAM[unidad];
  const url = new URL(URL_METEO);
  url.search = new URLSearchParams({
    latitude: latitud,
    longitude: longitud,
    current: 'rain,showers,weather_code',
    timezone: 'America/Mexico_City',
    forecast_days: 1,
  });
  return url;
}

export function lluviaActual(current) {
  const {rain, showers, weather_code: codigo} = current ?? {};
  if (![rain, showers, codigo].every(Number.isFinite)) throw new Error('Datos meteorológicos incompletos');
  return rain + showers > 0 || (codigo >= 51 && codigo <= 67) || (codigo >= 80 && codigo <= 82) || [95, 96, 99].includes(codigo);
}

function crearCortina() {
  const posiciones = [], extremos = [];
  for (let i = 0; i < 2450; i++) {
    const semilla = [Math.random(), Math.random(), Math.random()];
    posiciones.push(...semilla, ...semilla);
    extremos.push(0, 1);
  }
  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.Float32BufferAttribute(posiciones, 3));
  geometria.setAttribute('extremo', new THREE.Float32BufferAttribute(extremos, 1));
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      segundos: {value: 0},
      alcance: {value: 220},
      centro: {value: new THREE.Vector2()},
      tono: {value: new THREE.Color()},
    },
    vertexShader: `
      attribute float extremo;
      uniform float segundos, alcance;
      uniform vec2 centro;
      varying float opacidad;
      void main() {
        float altura = alcance * .56;
        float fraccion = fract(position.y - segundos * (22. + position.x * 12.) / altura);
        vec2 suelo = (position.xz - .5) * alcance * 2. + centro;
        float largo = mix(.9, 6.3, alcance / 580.) * (.8 + position.z * .5);
        vec3 punto = vec3(suelo.x - fraccion * altura * .16, fraccion * altura, suelo.y);
        punto += extremo * vec3(-.16, 1., .06) * largo;
        opacidad = smoothstep(0., .06, fraccion) * (1. - smoothstep(.92, 1., fraccion));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(punto, 1.);
      }`,
    fragmentShader: `
      uniform vec3 tono;
      varying float opacidad;
      void main() {
        gl_FragColor = vec4(tono, opacidad * .58);
        #include <colorspace_fragment>
      }`,
  });
  const gotas = new THREE.LineSegments(geometria, material);
  gotas.name = 'Lluvia_del_visor';
  gotas.visible = false;
  gotas.frustumCulled = false;
  gotas.renderOrder = 4;
  return gotas;
}

export function crearLluvia({scene, unidad, getCamera, controls}) {
  const selector = document.getElementById('lluviaModo');
  const estado = document.getElementById('lluviaEstado');
  const atribucion = document.getElementById('lluviaFuente');
  const noche = document.getElementById('modoNoche');
  const movimientoReducido = matchMedia('(prefers-reduced-motion: reduce)');
  const gotas = crearCortina();
  const {uniforms} = gotas.material;
  scene.add(gotas);

  let llueve = false, peticion = null, ultimaConsulta = 0;
  async function actualizar() {
    if (selector.value !== 'real' || document.hidden || peticion || Date.now() - ultimaConsulta < CONSULTA_CADA) return;
    const solicitud = new AbortController();
    const limite = setTimeout(() => solicitud.abort(), 10000);
    peticion = solicitud;
    ultimaConsulta = Date.now();
    if (!estado.textContent) estado.textContent = 'Consultando el clima…';
    try {
      const respuesta = await fetch(consultaMeteo(unidad), {signal: solicitud.signal});
      if (!respuesta.ok) throw new Error('Clima no disponible');
      const {current} = await respuesta.json();
      if (peticion !== solicitud) return;
      llueve = lluviaActual(current);
      const hora = typeof current.time === 'string' ? current.time.slice(11, 16) : '';
      const pronostico = llueve ? 'Lluvia estimada' : 'Sin lluvia estimada';
      estado.textContent = hora ? `${pronostico} · ${hora}` : pronostico;
    } catch {
      if (peticion !== solicitud) return;
      llueve = false;
      estado.textContent = 'Clima no disponible. Puedes elegir la lluvia manualmente.';
    } finally {
      clearTimeout(limite);
      if (peticion === solicitud) peticion = null;
    }
  }

  selector.addEventListener('change', () => {
    peticion?.abort();
    peticion = null;
    ultimaConsulta = 0;
    llueve = selector.value === 'lluvia';
    atribucion.hidden = selector.value !== 'real';
    estado.textContent = '';
    actualizar();
  });
  setInterval(actualizar, 60000);
  document.addEventListener('visibilitychange', actualizar);
  setTimeout(actualizar, 0);

  return {
    actualizarVista(tiempo, visible = true) {
      gotas.visible = llueve && visible;
      if (!gotas.visible) return;
      const {target} = controls;
      const camara = getCamera();
      const distancia = camara.isOrthographicCamera ? (camara.right - camara.left) / camara.zoom : camara.position.distanceTo(target);
      uniforms.alcance.value = THREE.MathUtils.clamp(distancia * .72, 65, 580);
      uniforms.centro.value.set(target.x, target.z);
      if (tiempo !== undefined) uniforms.segundos.value = movimientoReducido.matches ? 0 : tiempo / 1000;
      uniforms.tono.value.set(noche.getAttribute('aria-pressed') === 'true' ? '#c1dafa' : '#466580');
    },
    sinLluvia(render) {
      const visible = gotas.visible;
      gotas.visible = false;
      try { return render(); }
      finally { gotas.visible = visible; }
    },
  };
}
