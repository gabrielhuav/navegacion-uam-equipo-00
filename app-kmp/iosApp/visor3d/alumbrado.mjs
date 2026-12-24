import {
  BoxGeometry, Color, Group, InstancedMesh, MeshBasicMaterial, MeshStandardMaterial,
  Object3D, PlaneGeometry, ShaderMaterial,
} from './vendor/three.module.js';

const postes = new BoxGeometry(0.16, 1, 0.16);
const luces = new BoxGeometry(0.45, 0.18, 0.7);
const suelo = new PlaneGeometry(15, 15).rotateX(-Math.PI / 2);
const materialPoste = new MeshStandardMaterial({ color: 0x52616a, roughness: 0.9 });
const materialApagado = new MeshStandardMaterial({ color: 0xd9d1b9, roughness: 0.8 });
const materialEncendido = new MeshBasicMaterial({ color: 0xffe4ab });
const materialSuelo = new ShaderMaterial({
  transparent: true, depthWrite: false,
  uniforms: { colorLuz: { value: new Color(0xffc379) } },
  vertexShader: `varying vec2 uvLuz;
    void main() { uvLuz = uv; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
  fragmentShader: `varying vec2 uvLuz; uniform vec3 colorLuz;
    void main() {
      float r = length((uvLuz - 0.5) * 2.0);
      gl_FragColor = vec4(colorLuz, 0.56 * pow(max(1.0 - r, 0.0), 1.7));
      #include <colorspace_fragment>
    }`,
});

export function crearAlumbradoEsquematico(escena) {
  const grupo = new Group();
  grupo.name = 'Faroles_de_la_maqueta';
  escena.add(grupo);
  let focos, halos;
  const matriz = new Object3D();

  return {
    cambiarPosiciones(posiciones) {
      grupo.children.forEach(instancias => instancias.dispose());
      grupo.clear();
      const pilares = new InstancedMesh(postes, materialPoste, posiciones.length);
      focos = new InstancedMesh(luces, materialApagado, posiciones.length);
      halos = new InstancedMesh(suelo, materialSuelo, posiciones.length);
      for (const [indice, [x, y, z]] of posiciones.entries()) {
        const altura = Math.max(y, 1);
        matriz.position.set(x, altura / 2, z);
        matriz.scale.set(1, altura, 1);
        matriz.updateMatrix();
        pilares.setMatrixAt(indice, matriz.matrix);
        matriz.position.y = altura;
        matriz.scale.setScalar(1);
        matriz.updateMatrix();
        focos.setMatrixAt(indice, matriz.matrix);
        matriz.position.y = 0.32;
        matriz.updateMatrix();
        halos.setMatrixAt(indice, matriz.matrix);
      }
      grupo.add(pilares, focos, halos);
    },
    mostrar(noche) {
      if (!focos || !halos) return;
      focos.material = noche ? materialEncendido : materialApagado;
      halos.visible = noche;
    },
  };
}
