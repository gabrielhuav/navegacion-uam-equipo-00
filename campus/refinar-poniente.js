// Acabados y mobiliario del poniente, sobre las huellas existentes.
function grupo(ctx, padre, nombre, reference) {
  const revision = new ctx.THREE.Group();
  revision.name = nombre;
  revision.userData = { approximate: true, visualOnly: true, reference };
  padre.add(revision);
  return revision;
}

function mallas(padre, nombre) {
  const resultado = [];
  padre?.traverse(pieza => {
    if (pieza.isMesh && pieza.name === nombre) resultado.push(pieza);
  });
  return resultado;
}

function fachadaEnObra(ctx) {
  const edificio = ctx.buildingGroups.get('A');
  const paño = edificio?.getObjectByName('Cerca de obra');
  const acanalado = edificio?.getObjectByName('Tapial_A_lamina_acanalada');
  if (!paño || !acanalado) return;
  const detalle = grupo(ctx, acanalado, 'Refinar_poniente_tapial_CICTE',
    'Corpus propio 0050/0051. Tapial provisional registrado durante la obra, no fachada definitiva.');
  const { x, y, z } = paño.position;
  const { x: ancho, y: alto, z: espesor } = paño.scale;
  const cara = z - espesor / 2;
  const base = y - alto / 2 + .018, paso = (alto - .038) / 18;
  const colores = ['#838781', '#aeb3af', '#c4c8c2', '#939892']
    .map(tono => new ctx.THREE.Color(tono));
  const vertices = [], color = [];
  // Se conserva el apoyo del tapial y se sustituye el rayado por una sección
  // plegada continua. Las lamas llegan hasta las juntas verticales existentes.
  const perfil = [[0,.004],[.21,.028],[.68,.028],[.86,.007],[1,.004]];
  for (let fila = 0; fila < 18; fila++) {
    for (let i = 0; i < perfil.length - 1; i++) {
      const [a, va] = perfil[i], [b, vb] = perfil[i + 1];
      const izquierda = x - ancho / 2 + .025, derecha = x + ancho / 2 - .025;
      const bajo = base + (fila + a) * paso, arriba = base + (fila + b) * paso;
      vertices.push(izquierda,bajo,cara-va, izquierda,arriba,cara-vb, derecha,arriba,cara-vb,
        izquierda,bajo,cara-va, derecha,arriba,cara-vb, derecha,bajo,cara-va);
      for (let n = 0; n < 6; n++) color.push(colores[i].r, colores[i].g, colores[i].b);
    }
  }
  const geometria = new ctx.THREE.BufferGeometry();
  geometria.setAttribute('position', new ctx.THREE.Float32BufferAttribute(vertices, 3));
  geometria.setAttribute('color', new ctx.THREE.Float32BufferAttribute(color, 3));
  geometria.computeVertexNormals();
  const material = new ctx.THREE.MeshStandardMaterial({ vertexColors: true, roughness: .73 });
  const chapa = new ctx.THREE.Mesh(geometria, material);
  chapa.name = 'CICTE_lamina_de_perfil_plegado';
  chapa.receiveShadow = true;
  chapa.userData.disposeMaterial = true;
  detalle.add(chapa);
  for (const lama of mallas(acanalado, 'A_canal_horizontal_de_lamina')) lama.removeFromParent();
}

function jardinBD(ctx) {
  const jardin = ctx.world.getObjectByName('Jardin_B_D_mobiliario_y_canteros');
  const plataformas = mallas(jardin, 'Plataforma_circular_jardin_B_D');
  if (!plataformas.length) return;
  const detalle = grupo(ctx, jardin, 'Refinar_poniente_suelo_mesas_B_D',
    'Corpus propio 0017/0028. Tierra apisonada visible entre la banca de concreto, el tronco y el césped.');
  const tonos = ['#877963', '#93836c', '#8a7c62', '#7d7955', '#798851']
    .map(tono => new ctx.THREE.Color(tono));
  const segmentos = 44;
  const material = new ctx.THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  // Sólo cambia el encuentro tierra-césped, sin trasladar mesas ni árboles.
  // El terreno se funde en tres franjas sin inventar un borde construido.
  for (const [indice, mesa] of plataformas.entries()) {
    const giro = indice * 1.51, vertices = [], color = [];
    const anillos = [0, 1, 2, 3].map(franja => Array.from({ length: segmentos }, (_, i) => {
      const a = i * Math.PI * 2 / segmentos;
      const onda = .52 * Math.cos(a - giro) + .61 * Math.sin(2 * a + .9)
        + .24 * Math.sin(5 * a - 1.3) + .12 * Math.sin(11 * a);
      const r = [1.48, 2.28, 2.73, 3.25][franja] + onda * [0,.36,.63,1][franja];
      const c = tonos[franja === 0 ? 0 : franja === 1 ? i % 3 : franja + 1].clone();
      c.multiplyScalar(1 + .035 * Math.sin(i * 8.3 + franja));
      return { xyz: [mesa.position.x + r * Math.cos(a), .148, mesa.position.z + r * Math.sin(a)], c };
    }));
    for (let n = 0; n < anillos.length - 1; n++) {
      for (let i = 0; i < segmentos; i++) {
        const j = (i + 1) % segmentos;
        for (const p of [anillos[n][i],anillos[n][j],anillos[n + 1][j],
          anillos[n][i],anillos[n + 1][j],anillos[n + 1][i]]) {
          vertices.push(...p.xyz);
          color.push(p.c.r, p.c.g, p.c.b);
        }
      }
    }
    const geometria = new ctx.THREE.BufferGeometry();
    geometria.setAttribute('position', new ctx.THREE.Float32BufferAttribute(vertices, 3));
    geometria.setAttribute('color', new ctx.THREE.Float32BufferAttribute(color, 3));
    geometria.computeVertexNormals();
    const terreno = new ctx.THREE.Mesh(geometria, material);
    terreno.name = 'Jardin_B_D_transicion_irregular_tierra_y_cesped';
    terreno.receiveShadow = true;
    terreno.userData.disposeMaterial = true;
    detalle.add(terreno);
  }
}

function papelerasPlaza(ctx) {
  const plaza = ctx.world.getObjectByName('Plaza_Roja_restaurada');
  const papeleras = mallas(ctx.world, 'Bote_doble_Plaza_Roja');
  if (!plaza || !papeleras.length) return;
  const detalle = grupo(ctx, plaza, 'Refinar_poniente_papeleras_Plaza_Roja',
    'Corpus propio 0025/0040. Pares rojo/blanco con tapa inclinada, boca oscura y placa de contraste.');
  const superficies = plaza.children.filter(pieza => pieza.isMesh && /^(Panos_loseta|Banda_concreto|Franja_cesped|Jardines_discontinuos|Alcorques)_/.test(pieza.name));
  const sonda = new ctx.THREE.Raycaster(new ctx.THREE.Vector3(), new ctx.THREE.Vector3(0,-1,0));
  plaza.updateWorldMatrix(true, true);
  for (const [indice, anterior] of papeleras.entries()) {
    const posicion = anterior.getWorldPosition(new ctx.THREE.Vector3());
    sonda.ray.origin.set(posicion.x,2,posicion.z);
    posicion.y = sonda.intersectObjects(superficies, false)[0]?.point.y ?? .362;
    detalle.worldToLocal(posicion);
    const cuerpo = new ctx.THREE.Group();
    cuerpo.position.copy(posicion);
    cuerpo.rotation.y = posicion.z > ctx.Z(490) ? Math.PI : 0;
    detalle.add(cuerpo);
    const rojo = indice % 2 === 0;
    const color = rojo ? '#a42436' : '#e9e8de';
    const w = anterior.scale.x, d = anterior.scale.z;
    const caja = (nombre, x, y, z, ancho, alto, fondo, tono) =>
      ctx.box(cuerpo, nombre, x, y, z, ancho, alto, fondo, tono);
    caja('Plaza_Roja_cuerpo_papelera',0,.30,0,w-.018,.60,d-.014,color);
    caja('Plaza_Roja_junta_de_tapa',0,.594,0,w,.025,d,rojo ? '#751d29' : '#c3c2b7');
    const seccion = new ctx.THREE.Shape();
    seccion.moveTo(-d/2,.607);
    seccion.lineTo(d/2,.607);
    seccion.lineTo(d/2,.658);
    seccion.lineTo(d*.284,.765);
    seccion.quadraticCurveTo(d*.20,.81,0,.81);
    seccion.quadraticCurveTo(-d/2,.81,-d/2,.679);
    seccion.closePath();
    const tapa = new ctx.THREE.Mesh(
      new ctx.THREE.ExtrudeGeometry(seccion, { depth: w, bevelEnabled: false, curveSegments: 5 }), ctx.material(color));
    tapa.userData={approximate:true,reference:'https://www.youtube.com/watch?v=eQDEis3RD5E&t=423s'};
    tapa.name = 'Plaza_Roja_tapa_inclinada_papelera';
    tapa.rotation.y = -Math.PI/2;
    tapa.position.x = w/2;
    tapa.receiveShadow = true;
    cuerpo.add(tapa);
    // La boca es un panel oscuro sobre la pendiente, no una tapa plana pintada.
    const borde = caja('Plaza_Roja_marco_de_boca',0,.7115,d*.405,w*.78,.095,.016,rojo ? '#7f1a2b' : '#bdbdb8');
    borde.rotation.x = -.66;
    const boca = caja('Plaza_Roja_boca_de_papelera',0,.718,d*.427,w*.71,.077,.013,'#272625');
    boca.rotation.x = -.66;
    caja('Plaza_Roja_placa_contrastada_papelera',0,.365,(d-.014)/2+.005,
      w*.36,.258,.010,rojo ? '#d9cdc3' : '#ad4e55');
    anterior.removeFromParent();
  }
}

export function refinarPoniente(contextoRevision) {
  fachadaEnObra(contextoRevision);
  jardinBD(contextoRevision);
  papelerasPlaza(contextoRevision);
}
