const fotoPatioH = 'https://sandrocohen.blogspot.com/2007/09/';
const fotoAjedrezHP = 'https://bertely.wordpress.com/wp-content/uploads/2009/05/plazas-del-ajedrez-noche-01.jpg';

function anexar(c, padre, nombre, reference) {
  if (!padre || padre.getObjectByName(nombre)) return null;
  const grupo = new c.THREE.Group();
  grupo.name = nombre;
  grupo.userData = { approximate: true, reference };
  padre.add(grupo);
  return grupo;
}

function palmaPatioH(c) {
  const { THREE } = c;
  const patio = c.world.getObjectByName('H_patio_central_ajardinado');
  if (!patio) return;
  const copa = patio.children.find(pieza => pieza.name === 'H_copa_del_patio');
  const tronco = patio.children.find(pieza => pieza.name === 'H_tronco_de_patio' &&
    pieza.position.x === copa?.position.x && pieza.position.z === copa?.position.z);
  if (!copa || !tronco) return;
  const grupo = anexar(c, patio, 'H_palmera_del_arriate_mayor', fotoPatioH);
  if (!grupo) return;

  // La foto histórica distingue una palma entre copas redondas. Se conserva el
  // alcorque y el eje del árbol preexistente. La copa no rebasa la anterior.
  const { x, y, z } = copa.position;
  const base = tronco.position.y - tronco.geometry.parameters.height / 2;
  const altura = y + .33 - base;
  const poste = new THREE.Mesh(new THREE.CylinderGeometry(.15, .22, altura, 10), c.material('#78624b'));
  poste.name = 'H_estipite_de_la_palmera';
  poste.position.set(x, base + altura / 2, z);
  poste.castShadow = true;
  grupo.add(poste);

  // SV736, patio de H (noviembre de 2016). La palmera tiene su propio
  // alcorque bajo. Se conserva el anillo independiente del otro árbol.
  // El diámetro y el bisel son ilustrativos, con el eje del tronco original.
  const pie = new THREE.Group();
  pie.name = 'H_alcorque_de_la_palmera';
  pie.position.set(x, base, z);
  pie.userData = { approximate: true, reference: 'AZC-267 · SV733 y SV736' };
  const perfil = [[.91, 0], [.91, .058], [.89, .078], [.765, .078],
    [.74, .058], [.74, 0]].map(([r, h]) => new THREE.Vector2(r, h));
  const borde = new THREE.Mesh(new THREE.LatheGeometry(perfil, 36), c.material('#a49385'));
  borde.name = 'H_aro_biselado_al_pie_de_la_palmera';
  borde.castShadow = true;
  const tierra = new THREE.Mesh(new THREE.CircleGeometry(.745, 36), c.material('#765845'));
  tierra.name = 'H_tierra_al_pie_de_la_palmera';
  tierra.rotation.x = -Math.PI / 2;
  tierra.position.y = .012;
  pie.add(borde, tierra);
  grupo.add(pie);

  const corona = new THREE.Mesh(new THREE.CylinderGeometry(.27, .16, .53, 10), c.material('#857758'));
  corona.name = 'H_corona_de_pencas_secas';
  corona.position.set(x, y + .14, z);
  corona.castShadow = true;
  grupo.add(corona);

  const vertices = [];
  const colores = [];
  const tonos = ['#5b753d', '#6c844a', '#425d33', '#7c8c49'].map(tono => new THREE.Color(tono));
  const tira = (giro, largo, subida, ancho, i) => {
    const d = Math.cos(giro), e = Math.sin(giro);
    const punto = (t, lado) => {
      const ala = ancho * Math.sin(t * Math.PI) * lado;
      const nivel = y + .47 + subida * Math.sin(t * 2.54) - .63 * t * t;
      return [x + d * (.17 + t * largo) - e * ala, nivel - Math.abs(ala) * .36,
        z + e * (.17 + t * largo) + d * ala];
    };
    for (let paso = 0; paso < 8; paso++) {
      const t = paso / 8, s = (paso + 1) / 8;
      for (const ala of [-1, 1]) {
        const a = punto(t, 0), b = punto(t, ala), u = punto(s, 0), v = punto(s, ala);
        vertices.push(...a, ...b, ...u, ...b, ...v, ...u);
        const { r, g, b: azul } = tonos[(i + (ala === 1 ? 1 : 0)) % tonos.length];
        for (let k = 0; k < 6; k++) colores.push(r, g, azul);
      }
    }
  };
  for (let i = 0; i < 12; i++) tira(i * Math.PI / 6, 1.83 + .13 * (i % 3), .59 + .1 * (i % 2), .22, i);
  for (let i = 0; i < 7; i++) tira((i + .44) * 2 * Math.PI / 7, 1.05 + .12 * (i % 3), .92, .14, i + 1);
  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometria.setAttribute('color', new THREE.Float32BufferAttribute(colores, 3));
  geometria.computeVertexNormals();
  const hojas = new THREE.Mesh(geometria,
    new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .87 }));
  hojas.name = 'H_pencas_abiertas_y_arqueadas';
  hojas.castShadow = true;
  hojas.userData.disposeMaterial = true;
  grupo.add(hojas);

  // Retirar solo la representación genérica, no el jardín ni sus bordes.
  for (const original of [copa, tronco]) {
    original.traverse(objeto => {
      objeto.geometry?.dispose();
      if (objeto.userData.disposeMaterial) objeto.material.dispose();
    });
    patio.remove(original);
  }
}

function pisoAjedrezHP(c) {
  const plaza = c.world.getObjectByName('Plaza_de_ajedrez_HP');
  const paños = plaza?.getObjectByName('HP_losas_modeladas_dentro_de_cenefas');
  if (!paños || paños.userData.terracotaAjedrez) return;
  paños.userData.terracotaAjedrez = fotoAjedrezHP;
  const tonos = ['#ac7965', '#b3836e', '#ad806f', '#b68a75'].map(tono => new c.THREE.Color(tono));

  // Colorear dos filas en el despiece existente. Se conserva la cota exacta,
  // la junta central, el borde de cenefa y sus ranuras de drenaje.
  for (const paño of paños.children.filter(n => n.name === 'HP_losas_grises_del_patio')) {
    const { position, color } = paño.geometry.attributes;
    for (let i = 0; i < position.count; i += 6) {
      const z = (position.getZ(i) + position.getZ(i + 1)) / 2;
      if (!((-1.25 < z && z < -.72) || (1.15 < z && z < 1.68))) continue;
      const tono = tonos[Math.floor(i / 6) % tonos.length];
      for (let j = i; j < i + 6; j++) color.setXYZ(j, tono.r, tono.g, tono.b);
    }
    color.needsUpdate = true;
  }
}

function riostrasCubiertaT(c) {
  const { THREE, box, buildingGroups } = c;
  const fachada = buildingGroups.get('T')?.getObjectByName('T_AZC_fachada_y_escalera');
  const techo = fachada?.getObjectByName('T_cubierta_curva_galeria');
  if (!techo) return;
  const apoyos = fachada.children.filter(pieza => pieza.name === 'T_arco_rojo_cubierta')
    .map(pieza => pieza.position.x).sort((a, b) => a - b);
  if (apoyos.length < 2) return;
  const grupo = anexar(c, fachada, 'T_arriostramiento_rojo_de_cubierta_elevada',
    'Corpus AZC imagen_0063, imagen_0107 e imagen_0140. Diagonales rojas de la galería alta.');
  if (!grupo) return;

  const z = techo.position.z - .86;
  const y = techo.position.y - .08;
  const color = '#a33436';
  const barra = (nombre, x0, y0, x1, y1, espesor) => {
    const inclinacion = new THREE.Vector3(x1 - x0, y1 - y0, 0);
    const perfil = box(grupo, nombre, (x0 + x1) / 2, (y0 + y1) / 2, z,
      espesor, inclinacion.length(), espesor, color);
    perfil.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), inclinacion.normalize());
  };
  const inicio = apoyos[0], fin = apoyos[apoyos.length - 1];
  for (const alto of [y, y + .65]) barra('T_cordon_longitudinal_rojo', inicio, alto, fin, alto, .076);
  for (let n = 1; n < apoyos.length; n++) {
    const x0 = apoyos[n - 1], x1 = apoyos[n], medio = (x0 + x1) / 2;
    for (const [a, b] of [[x0, medio], [medio, x1]]) {
      barra('T_diagonal_roja_ascendente', a, y, b, y + .65, .049);
      barra('T_diagonal_roja_descendente', a, y + .65, b, y, .049);
    }
  }
}

export function refinarCentro(contextoRevision) {
  palmaPatioH(contextoRevision);
  pisoAjedrezHP(contextoRevision);
  riostrasCubiertaT(contextoRevision);
}
