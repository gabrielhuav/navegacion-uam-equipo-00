function acabado(ctx, padre, nombre, referencia) {
  const grupo = new ctx.THREE.Group();
  grupo.name = 'Refinar_' + nombre;
  grupo.userData = {approximate: true, reference: referencia};
  padre.add(grupo);
  return grupo;
}

function piezas(raiz, nombre) {
  const coincidencias = [];
  raiz?.traverse(objeto => {
    if (objeto.name === nombre) coincidencias.push(objeto);
  });
  return coincidencias;
}

function anexoP3(ctx) {
  const p3 = ctx.buildingGroups.get('P3')?.getObjectByName('P3_volumen_0');
  const muro = p3?.getObjectByName('P3_anexo_dos_aguas');
  if (!muro) return;
  const grupo = acabado(ctx, p3, 'P3_anexo_de_tabique',
    'Corpus AZC 0015, 0022, 0027 y 0035: frente rojo bajo los vanos oscuros y pie claro');
  const {x, z} = muro.position;
  const frente = z + muro.scale.z / 2;
  const izquierda = x - muro.scale.x / 2 + .035;
  const derecha = x + muro.scale.x / 2 - .035;
  const tonos = ['#a95a45', '#b3624d', '#b76853', '#ad5d49', '#b05a46', '#be725a'];
  // El aparejo se detiene debajo del alféizar y en las esquinas del volumen existente.
  ctx.box(grupo, 'P3_fondo_de_junta_rojiza', x, 1.16, frente + .013,
    derecha - izquierda, 1.43, .018, '#97604b');
  const paso = .38;
  for (let hilada = 0; hilada < 9; hilada++) {
    const y = .503 + hilada * .158;
    for (let i = 0, inicio = izquierda - (hilada % 2) * paso / 2; inicio < derecha; inicio += paso, i++) {
      const a = Math.max(inicio, izquierda) + .009;
      const b = Math.min(inicio + paso, derecha) - .009;
      if (b - a <= .02) continue;
      ctx.box(grupo, 'P3_tabique_a_soga', (a + b) / 2, y, frente + .028,
        b - a, .143, .018, tonos[(i * 7 + hilada * 11 + (i * hilada) % 3) % tonos.length]);
    }
  }
  ctx.box(grupo, 'P3_desplante_claro_del_anexo', x, .369, frente + .016,
    derecha - izquierda, .142, .019, '#b7a88f');
}

// Malla horizontal con color por vértice para que el acabado no dependa de una textura externa.
// Se registra sobre la caja de la superficie existente y no modifica su contorno.
function pañoCromatico(ctx, padre, nombre, base, altura, columnas, filas, muestra) {
  const {THREE} = ctx;
  const vertices = [], tonos = [], caras = [];
  const margen = .025;
  for (let j = 0; j <= filas; j++) {
    for (let i = 0; i <= columnas; i++) {
      const u = i / columnas, v = j / filas;
      const x = base.position.x + (u - .5) * (base.scale.x - 2 * margen);
      const z = base.position.z + (v - .5) * (base.scale.z - 2 * margen);
      vertices.push(x, altura, z);
      const color = muestra(u, v);
      tonos.push(color.r, color.g, color.b);
      if (i === columnas || j === filas) continue;
      const a = j * (columnas + 1) + i, b = a + columnas + 1;
      caras.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometria.setAttribute('color', new THREE.Float32BufferAttribute(tonos, 3));
  geometria.setIndex(caras);
  geometria.computeVertexNormals();
  const superficie = new THREE.Mesh(geometria, new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: .95
  }));
  superficie.name = nombre;
  superficie.receiveShadow = true;
  superficie.userData.disposeMaterial = true;
  padre.add(superficie);
}

function campoNatural(ctx, canchas) {
  const base = canchas?.getObjectByName('Campo_futbol');
  if (!base) return;
  const grupo = acabado(ctx, canchas, 'Campo_natural_mezcla_de_hierba_y_tierra',
    'Corpus AZC 0074 y 0075: terreno de hierba rala con suelo pardo y borde irregular junto al andador');
  const verde = new ctx.THREE.Color('#859154');
  const seco = new ctx.THREE.Color('#a99a65');
  const tierra = new ctx.THREE.Color('#877758');
  const matiz = (u, v) => {
    const rasgo = Math.sin(u * 12.1 + v * 15.3) * Math.cos(v * 11.5 - u * 4);
    const irregular = Math.sin(u * 29.7 - v * 17.9) * Math.sin(v * 31.1 + u * 9.4);
    const veta = Math.cos(v * 40.4 + u * 11.2 + 1.3 * Math.sin(u * 12.2));
    const bordeSeco = 1 - Math.min(1, u * (4.3 + .85 * Math.sin(v * 15)));
    const mezcla = Math.min(1, Math.max(0, .50 + rasgo * .36 + irregular * .18 + veta * .07 + bordeSeco * .18));
    return verde.clone().lerp(seco, mezcla).lerp(tierra, Math.max(0, bordeSeco * (.29 + irregular * .18)));
  };
  // Sobre las bandas poligonales anteriores, debajo de las líneas del juego.
  pañoCromatico(ctx, grupo, 'Campo_transicion_difusa_de_tonos', base, .380, 29, 45, matiz);
}

function multicanchas(ctx, canchas) {
  const paños = piezas(canchas, 'Paño_celeste_baloncesto');
  const base = canchas?.getObjectByName('Cancha_borde_terracota');
  if (!paños.length || !base) return;
  const grupo = acabado(ctx, canchas, 'Multicanchas_pintura_azul_y_terracota',
    'Corpus AZC 0096: pista azul claro, llaves terracota y plataforma rojiza; Esri para las tres franjas');
  const colorLuz = new ctx.THREE.Color('#64b1c3');
  const colorSombra = new ctx.THREE.Color('#4998b0');
  const falda = new ctx.THREE.Color('#9e5042');
  const desgaste = new ctx.THREE.Color('#b86a54');
  pañoCromatico(ctx, grupo, 'Multicanchas_acabado_rojo_del_pañuelo', base, .338, 25, 10, (u, v) =>
    falda.clone().lerp(desgaste, .46 + .23 * Math.sin(u * 16.7 - v * 7.2) + .12 * Math.cos(u * 35.2 + v * 16.6)));
  paños.forEach((paño, i) => {
    pañoCromatico(ctx, grupo, 'Multicanchas_pintura_azul_mate', paño, .3548, 10, 14, (u, v) =>
      colorSombra.clone().lerp(colorLuz, .50 + .23 * Math.sin(u * 5.1 + v * 8.3 + .74 * i)
        + .12 * Math.cos(u * 13.4 - v * 10.6)));
  });
}

function gradasDeportivas(ctx) {
  const grada = ctx.world.getObjectByName('Gradas_deportivas_Q');
  const techo = grada?.getObjectByName('Cubierta_gradas_canchas');
  if (!techo) return;
  const grupo = acabado(ctx, grada, 'Futbol7_armazon_blanco_posterior',
    'Corpus AZC 0072 y 0073: estructura blanca abierta, travesaños y soporte de la cubierta sobre las escaleras');
  // Refuerzos aéreos en la estructura existente. No se cruzan los accesos a la escalera.
  for (const [a, b] of [[-7.13, -.90], [.90, 7.13]]) {
    for (const y of [3.29, 4.04]) {
      ctx.box(grupo, 'Futbol7_travesaño_posterior_blanco', 1.97, y, (a + b) / 2,
        .055, .063, b - a, '#e3e9e6');
    }
  }
  for (const desplazamiento of [-.82, 0, .82]) {
    const x = techo.position.x + desplazamiento;
    const y = techo.position.y + desplazamiento * Math.tan(techo.rotation.z) - techo.scale.y / 2 - .049;
    const larguero = ctx.box(grupo, 'Futbol7_correa_blanca_bajo_lamina', x, y, techo.position.z,
      .083, .093, techo.scale.z - .22, '#dbe3e0');
    larguero.rotation.z = techo.rotation.z;
  }
}

export function refinarOriente(contextoRevision) {
  const canchas = contextoRevision.world.getObjectByName('Canchas_deportivas_AZC');
  anexoP3(contextoRevision);
  campoNatural(contextoRevision, canchas);
  multicanchas(contextoRevision, canchas);
  gradasDeportivas(contextoRevision);
}
