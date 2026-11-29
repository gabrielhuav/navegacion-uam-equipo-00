/* Acabados contrastados con fotos. Se aplican sobre piezas existentes, no
   prolongan pavimentos, no añaden muebles y no alteran vanos ni recorridos. */
const piezas = (grupo, filtro) => {
  const lista = [];
  grupo?.traverse(n => { if (n.isMesh && filtro(n)) lista.push(n); });
  return lista;
};
const exactas = (grupo, nombre) => piezas(grupo, n => n.name === nombre);
const ruido = (i, j) => {
  const x = Math.sin(i * 47.63 + j * 78.11 + .412) * 37624.779;
  return x - Math.floor(x);
};

function acabado(c, padre, nombre, evidencia) {
  if (!padre || padre.getObjectByName(nombre)) return null;
  const grupo = new c.THREE.Group();
  grupo.name = nombre;
  grupo.userData = { approximate: true, reference: evidencia, visualFinishOnly: true };
  padre.add(grupo);
  return grupo;
}

// Cada paño es un único mesh sin texturas. La orientación de las caras se
// conserva con DoubleSide; las juntas forman parte de la superficie.
function superficie(c, padre, nombre, definir) {
  const { THREE } = c, xyz = [], rgb = [], colores = new Map();
  const rect = (a, b, d, e, tono) => {
    if (!colores.has(tono)) colores.set(tono, new THREE.Color(tono));
    const { r, g, b: azul } = colores.get(tono);
    xyz.push(...a, ...b, ...d, ...d, ...b, ...e);
    for (let i = 0; i < 6; i++) rgb.push(r, g, azul);
  };
  definir(rect);
  if (!xyz.length) return;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(rgb, 3));
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: .9, side: THREE.DoubleSide,
  }));
  m.name = nombre;
  m.receiveShadow = true;
  m.userData.disposeMaterial = true;
  padre.add(m);
}

// Cara de una caja sin giro, en el mismo sistema local que su soporte.
function cuadricula(c, padre, nombre, base, eje, lado, config) {
  const i = eje === 'x' ? 'z' : 'x', j = eje === 'y' ? 'z' : 'y';
  const { pasoU, pasoV, margen = .015, juntaU = 0, juntaV = 0, tono, cotaMin } = config;
  const vMin = cotaMin === undefined ? -Infinity : cotaMin - base.position.y;
  const uL = base.scale[i] - 2 * margen, vL = base.scale[j] - 2 * margen;
  if (uL <= 0 || vL <= 0) return;
  const nu = Math.max(1, Math.round(uL / pasoU)), nv = Math.max(1, Math.round(vL / pasoV));
  const p = (u, v) => {
    const salida = { x: base.position.x, y: base.position.y, z: base.position.z };
    salida[eje] += lado * (base.scale[eje] / 2 + .004);
    salida[i] += u - uL / 2;
    salida[j] += v - vL / 2;
    return [salida.x, salida.y, salida.z];
  };
  superficie(c, padre, nombre, rect => {
    for (let u = 0; u < nu; u++) for (let v = 0; v < nv; v++) {
      const u0 = u * uL / nu, u1 = (u + 1) * uL / nu;
      const v0 = v * vL / nv, v1 = (v + 1) * vL / nv;
      const a = u0 + (u ? juntaU / 2 : 0), b = u1 - (u + 1 < nu ? juntaU / 2 : 0);
      const d = Math.max(vMin + vL / 2, v0 + (v ? juntaV / 2 : 0));
      const e = v1 - (v + 1 < nv ? juntaV / 2 : 0);
      const q = tono(u, v, ruido(u, v));
      if (q && a < b && d < e) rect(p(a, d), p(b, d), p(a, e), p(b, e), q);
    }
  });
}

function plazaF(c) {
  const vol = c.buildingGroups.get('F')?.getObjectByName('F_volumen_0');
  const g = acabado(c, vol, 'Ronda2_F_frentes_de_antepecho_de_la_plaza', 'Corpus AZC 0025 y 0040');
  if (!g) return;
  // Las caras exteriores de los antepechos de los pisos se distinguen de
  // los cantos inferiores. Planta baja y galería ya recortada quedan intactas.
  for (const m of piezas(vol, n => /^Antepecho_balcon_nivel_[23]$/.test(n.name) && n.position.z < 0)) {
    const paleta = ['#d1d1cb', '#c2c4bf', '#c9cac2', '#ced0c8'];
    cuadricula(c, g, 'F_concreto_claro_de_antepecho', m, 'z', -1,
      { pasoU: 3.35, pasoV: .46, juntaU: .018, tono: (u,v,r) => v === 0 ? '#aeb2ad' :
        paleta[Math.floor(r * paleta.length)] });
  }
}

function fachadaG(c) {
  const paños = c.buildingGroups.get('G')?.getObjectByName('G_despiece_de_chapa_azul_gris');
  const attrs = paños?.geometry.attributes;
  if (!attrs?.color || paños.userData.acabadoRonda2) return;
  const paneles = ['#6b7985', '#75848e', '#5a6974', '#7b8891', '#61717c']
    .map(color => new c.THREE.Color(color));
  for (let i = 0; i < attrs.position.count; i += 6) {
    const p = attrs.position, nivel = Math.floor(p.getY(i) * 4), tramo = Math.floor(p.getZ(i) * 3);
    const color = paneles[Math.floor(ruido(tramo, nivel) * paneles.length)];
    // No cambiar geometría, posición ni espesor del panelado de la cuarta pasada.
    for (let j = i; j < i + 6; j++) attrs.color.setXYZ(j, color.r, color.g, color.b);
  }
  attrs.color.needsUpdate = true;
  paños.userData.acabadoRonda2 = 'Corpus AZC 0066, 0080 y 0086: matices del panelado de chapa.';
}

function revestimientoHO(c) {
  const v = c.buildingGroups.get('HO')?.getObjectByName('HO_volumen_0');
  const g = acabado(c, v, 'Ronda2_HO_entrepaños_rojos_del_marco_curvo', 'Corpus AZC 0005, 0006 y 0007');
  if (!g) return;
  const paleta = ['#b45353', '#ab4c4c', '#ae5052', '#b95255', '#a84948'];
  for (const base of exactas(v, 'Remate_terracota')) {
    const tono = (u,v,r) => paleta[Math.floor(r * paleta.length)];
    cuadricula(c, g, 'HO_lamas_macizas_terracota_del_frente', base, 'z', 1,
      { pasoU: 4, pasoV: 1.06, juntaV: .029, cotaMin: 2.32, tono });
    cuadricula(c, g, 'HO_retorno_modulado_terracota', base, 'x', Math.sign(base.position.x),
      { pasoU: 5.5, pasoV: 1.06, juntaV: .029, cotaMin: 2.32, tono });
  }
}

function bibliotecaI(c) {
  const muro = c.world.getObjectByName('I_muro_macizo_oriente');
  const g = acabado(c, muro?.parent, 'Ronda2_I_concreto_del_testero_COSEI', 'Corpus AZC 0018, 0034 y 0042');
  if (!g) return;
  const tonalidad = (u,v,r) => (v === 0 ? ['#aea798', '#b0a895', '#b6ad9c'] :
    ['#bab3a2', '#c5bba7', '#bcb4a4', '#bdb5a6'])[Math.floor(r * (v === 0 ? 3 : 4))];
  cuadricula(c, g, 'I_paño_de_concreto_del_testero', muro, 'z', -1,
    { pasoU: 2.26, pasoV: .54, juntaU: .013, tono: tonalidad });
  const dintel = c.world.getObjectByName('I_dintel_concreto_fachada');
  if (dintel) cuadricula(c, g, 'I_tableros_claros_del_dintel', dintel, 'z', -1,
    { pasoU: 3.28, pasoV: .72, juntaU: .018, tono: (u,v,r) => v ? '#bbb6a8' :
      ['#bdb6a3','#c6beac','#c0b8a5'][Math.floor(3 * r)] });
}

function caracolJ(c) {
  const patio = c.world.getObjectByName('Plazuela_J_pavimento_y_delimitadores_corpus');
  const g = acabado(c, patio, 'Ronda2_J_desglose_y_contraste_del_adoquin',
    'Corpus AZC 0004, 0153 y 0155; Recorrido 360°, 7:29');
  if (!g) return;
  // Mantener los paños aprobados y dividirlos visualmente. En las franjas
  // transversales solo se cambia el material, sin mover o reemplazar mesetas.
  for (const m of exactas(patio, 'Paño_loseta_gris_plazuela_corpus')) {
    const claro = m.position.x < 0 ? ['#a9ada6','#a0a6a0','#b3b6ad','#a9aea5'] :
      ['#939d9d','#8a9597','#a2aaa7','#939d99'];
    cuadricula(c, g, 'J_adoquin_gris_de_medio_modulo', m, 'y', 1,
      { pasoU: .32, pasoV: .57, juntaU: .028, juntaV: .021,
        tono: (u,v,r) => claro[(Math.floor(4 * r) + Math.abs(Math.round(m.position.z / 1.2))) % 4] });
  }
  for (const m of exactas(patio, 'Franja_clara_plazuela_corpus')) {
    m.material = c.material('#777e79');
  }
}

function escaleraT(c) {
  const padre = c.buildingGroups.get('T')?.getObjectByName('T_AZC_fachada_y_escalera');
  const muro = padre?.getObjectByName('T_muro_inclinado_terracota');
  const g = acabado(c, padre, 'Ronda2_T_escalera_exterior_de_loseta_y_remate',
    'Corpus AZC 0008, 0046, 0071 y 0138');
  if (!g || !muro) return;
  // Una franja gris sigue el segmento superior de la pieza original.
  const limites = muro.geometry.parameters.shapes.getPoints().slice(2, 4);
  const f = new c.THREE.Group();
  f.position.copy(muro.position);
  f.rotation.copy(muro.rotation);
  g.add(f);
  superficie(c, f, 'T_remate_gris_sobre_muro_inclinado', rect => {
    const [a, b] = limites;
    if (!a || !b) return;
    const arriba = p => p.y - .012;
    for (const [z, distancia] of [[.405, .20], [-.005, .16]]) {
      rect([a.x, arriba(a), z], [b.x, arriba(b), z],
        [a.x, arriba(a) - distancia, z], [b.x, arriba(b) - distancia, z], '#727474');
    }
    rect([a.x, a.y + .004, 0], [b.x, b.y + .004, 0],
      [a.x, a.y + .004, .4], [b.x, b.y + .004, .4], '#8f8e86');
  });
  for (const m of exactas(padre, 'T_peldano_exterior')) {
    cuadricula(c, g, 'T_huella_terracota_del_peldaño', m, 'y', 1,
      { margen: .006, pasoU: .34, pasoV: .8, juntaU: .009,
        tono: (u,v,r) => ['#86554f','#9b6458','#9f675b','#a46c60'][Math.floor(4 * r)] });
    const borde = { position: m.position.clone(), scale: m.scale.clone() };
    borde.position.y = m.position.y + m.scale.y / 2 - .073;
    borde.scale.y = .131;
    cuadricula(c, g, 'T_contrahuella_terracota_del_peldaño', borde, 'z', -1,
      { margen: .006, pasoU: .34, pasoV: .8, juntaU: .009, tono: () => '#85594e' });
  }
}

// Aros aplicados por facetas para que coincidan con el polígono existente.
function vestirArco(c, g, mesh, nombre, pauta) {
  const { radiusTop: radio, radialSegments: n, height, thetaStart = 0, thetaLength = Math.PI * 2 } = mesh.geometry.parameters;
  const p = (i, f, offset) => {
    const a = thetaStart + thetaLength * i / n;
    return [mesh.position.x + (radio + offset) * Math.sin(a),
      mesh.position.y + (f - .5) * height, mesh.position.z + (radio + offset) * Math.cos(a)];
  };
  superficie(c, g, nombre, rect => {
    for (const [f0, f1, offset, tonos] of pauta)
      for (let i = 0; i < n; i++) {
        rect(p(i, f0, offset), p(i+1, f0, offset), p(i, f1, offset), p(i+1, f1, offset),
          tonos[Math.floor(ruido(i, 3) * tonos.length)]);
      }
  });
}

function jardinT(c) {
  const paisaje = c.world.getObjectByName('Andador_y_jardines_K_J_L_T');
  const g = acabado(c, paisaje, 'Ronda2_T_patina_de_las_jardineras_del_patio', 'Corpus AZC 0044, 0045, 0067 y 0116');
  if (!g) return;
  for (const m of piezas(paisaje, n => n.name.startsWith('T_borde_jardinera_circular_'))) {
    vestirArco(c, g, m, 'T_cara_exterior_clara_y_huella_de_humedad', [
      [0, .29, .005, ['#747b5b','#808262','#7e7d60','#73765e']],
      [.29, .83, .006, ['#9d9c85','#a3a08a','#aaa591','#a8ab93']],
      [.83, .996, .007, ['#c3c0ac','#bdbba8','#c0bea8']],
    ]);
  }
}

function remateM(c) {
  const fachada = c.buildingGroups.get('M')?.getObjectByName('M_fachada_esquina_gimnasio_exterior');
  const g = acabado(c, fachada, 'Ronda2_M_modulacion_terracota_en_la_esquina', 'Corpus AZC 0077 y 0078');
  if (!g) return;
  for (const [nombre,eje] of [['M_pretil_terracota_largo','z'],['M_pretil_terracota_corto','x']]) {
    for (const base of exactas(fachada,nombre)) {
      const paleta = ['#aa5545','#ac5242','#ae5a47','#a55646','#af5644'];
      cuadricula(c, g, 'M_paños_rojos_del_remate', base, eje, Math.sign(base.position[eje]),
        { pasoU: 3.35, pasoV: 1.25, juntaU: .032, tono: (u,v,r) =>
          v === 0 ? paleta[Math.floor(r * paleta.length)] : paleta[(Math.floor(r * 5) + 1) % 5] });
    }
  }
}

function descansosW(c) {
  const escalera = c.buildingGroups.get('W')?.getObjectByName('Revision_16_W_escalera_de_dos_tramos');
  const g = acabado(c, escalera, 'Ronda2_W_acabado_tableros_de_descansos_curvos', 'Corpus AZC 0102 y 0103');
  if (!g) return;
  for (const m of exactas(escalera,'W_antepecho_curvo_de_concreto')) {
    vestirArco(c, g, m, 'W_desglose_del_peto_curvo_de_concreto', [
      [0, .12, .006, ['#8c8d84','#8f9087','#8b8c83']],
      [.12, .93, .005, ['#c4c3b5','#b9b9af','#bcbbb0','#c1bfb4']],
      [.93, .999, .006, ['#d7d5ca','#d4d1c5','#d6d4c8']],
    ]);
  }
}

function persianaP2(c) {
  const taller = c.buildingGroups.get('P2')?.getObjectByName('P2_AZC_talleres_2P');
  const persiana = taller?.getObjectByName('P2_porton_persiana_roja');
  const g = acabado(c, taller, 'Ronda2_P2_persiana_corrugada_del_anexo', 'Corpus AZC 0059, 0065 y 0088');
  if (!g || !persiana) return;
  cuadricula(c, g, 'P2_lamas_horizontales_de_persiana', persiana, 'z', 1,
    { margen: .035, pasoU: 4, pasoV: .052, juntaV: .012,
      tono: (u,v) => ['#a73637','#a83c3a','#b14440','#a73736'][v % 4] });
}

function accesoP4(c) {
  const volumen = c.buildingGroups.get('P4')?.getObjectByName('P4_volumen_0');
  const cancel = volumen?.getObjectByName('P4_cancel_del_patio');
  const g = acabado(c, volumen, 'Ronda2_P4_perfiles_y_vidrios_del_acceso_de_estudio', 'Corpus AZC 0016 y 0032');
  if (!g || !cancel) return;
  cuadricula(c, g, 'P4_vidrios_gris_verdoso_en_los_modulos', cancel, 'x', -1,
    { pasoU: cancel.scale.z / 6, pasoV: cancel.scale.y / 2, juntaU: .03, tono: (u,v) =>
      (v ? ['#5e6864','#576661','#687773','#566663','#67746e','#697775'] :
        ['#4f5c55','#384942','#43534d','#45564f','#45544a','#505b52'])[u % 6] });
  const paño = { position: cancel.position.clone(), scale: cancel.scale.clone() };
  paño.position.x -= .041;
  paño.position.y -= cancel.scale.y * .115;
  paño.scale.y = .045;
  cuadricula(c, g, 'P4_perfil_horizontal_intermedio', paño, 'x', -1,
    { margen: .006, pasoU: 8, pasoV: 1, tono: () => '#d8d8c9' });
}

function muroR(c) {
  const fachada = c.buildingGroups.get('R')?.getObjectByName('R_fachadas_y_subestacion');
  const cuerpo = fachada?.getObjectByName('Cuerpo de concreto');
  const g = acabado(c, fachada, 'Ronda2_R_marcas_de_cimbra_en_el_testero', 'Corpus AZC 0060');
  if (!g || !cuerpo) return;
  const tonos = ['#b1b4b1','#a9afad','#afb3b4','#b6b8b5','#a5abaa','#b1b4b6'];
  cuadricula(c, g, 'R_concreto_gris_de_cimbra_vertical', cuerpo, 'x', -1,
    { margen: .15, pasoU: 1.8, pasoV: 1.36, juntaU: .021,
      tono: (u,v,r) => tonos[Math.floor(r * tonos.length)] });
}

export function ampliarRevisionAZC(contexto) {
  for (const zona of [plazaF, fachadaG, revestimientoHO, bibliotecaI, caracolJ,
    escaleraT, jardinT, remateM, descansosW, persianaP2, accesoP4, muroR]) zona(contexto);
}
