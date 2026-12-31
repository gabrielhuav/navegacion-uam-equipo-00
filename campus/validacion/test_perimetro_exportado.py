"""Continuidad de los accesos y separación de las canchas en los dos GLB de AZC."""
import json
from pathlib import Path
import struct
import unittest

import numpy as np

from auditar_estacionamientos import local_matrix, mesh_bounds, top_triangles, triangle_polygon_area
from auditar_entorno_corpus import point_segment_distance


CAMPUS = Path(__file__).resolve().parents[1]
ARCHIVOS = ('UAM_Azcapotzalco.glb', 'UAM_Azcapotzalco_sin_marca.glb')


class PerimetroExportado(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        red = json.loads((CAMPUS / 'rutas.json').read_text(encoding='utf-8'))
        cls.nodos = {n['id']: np.array([n['x'], n['z']]) for n in red['nodos']}
        cls.aristas = [(cls.nodos[e['de']], cls.nodos[e['a']]) for e in red['aristas']]

    def cargar(self, archivo):
        raw = (CAMPUS / archivo).read_bytes()
        longitud = struct.unpack_from('<I', raw, 12)[0]
        self.glb = json.loads(raw[20:20 + longitud])
        self.binario = raw[28 + longitud:]
        self.piezas = {}

        def visitar(indice, matriz):
            nodo = self.glb['nodes'][indice]
            mundo = matriz @ local_matrix(nodo)
            self.piezas.setdefault(nodo.get('name'), []).append((nodo, mundo))
            for hijo in nodo.get('children', []):
                visitar(hijo, mundo)

        for raiz in self.glb['scenes'][self.glb.get('scene', 0)]['nodes']:
            visitar(raiz, np.eye(4))

    def unica(self, nombre):
        self.assertEqual(len(self.piezas.get(nombre, [])), 1, nombre)
        return self.piezas[nombre][0]

    def superficie(self, nombre):
        nodo, matriz = self.unica(nombre)
        altura = mesh_bounds(self.glb, nodo, matriz)[1][1]
        triangulos = top_triangles(self.glb, self.binario, nodo, matriz, altura)
        self.assertTrue(triangulos, nombre)
        return nodo, altura, triangulos

    def acabado(self, nodo):
        return [self.glb['materials'][p['material']]['pbrMetallicRoughness']
                for p in self.glb['meshes'][nodo['mesh']]['primitives']]

    def comprobar_franja(self, centro, eje, fondo, ancho, triangulos):
        normal = np.array([-eje[1], eje[0]])
        poligono = [centro + u * fondo / 2 * eje + v * ancho / 2 * normal
                    for u, v in [(-1, -1), (1, -1), (1, 1), (-1, 1)]]
        area = sum(triangle_polygon_area(t, poligono) for t in triangulos)
        self.assertAlmostEqual(area, fondo * ancho, delta=.0001)

    def test_accesos_peatonales_ligados_por_el_mismo_acabado(self):
        for archivo in ARCHIVOS:
            self.cargar(archivo)
            for puerta in ('V1', 'P1', 'P2', 'P3'):
                with self.subTest(archivo=archivo, puerta=puerta):
                    boca, y_boca, exterior = self.superficie('Boca_banqueta_' + puerta)
                    umbral, y_umbral, interior = self.superficie('Transicion_enrasada_del_acceso_' + puerta)
                    _, y_banqueta, banqueta = self.superficie('Banqueta_Puerta_' + puerta)
                    andador, y_andador, paso = self.superficie('Andador_Puerta_' + puerta)
                    self.assertEqual(self.acabado(boca), self.acabado(umbral))
                    self.assertAlmostEqual(y_boca, y_umbral, delta=.0001)
                    self.assertLessEqual(max(y_boca, y_banqueta, y_andador) - min(y_boca, y_banqueta, y_andador), .02)
                    self.assertIs(boca['extras']['fueraDelPredio'], True)
                    self.assertIs(umbral['extras']['fueraDelPredio'], False)
                    inicio, siguiente = map(self.nodos.get, andador['extras']['nodos'][:2])
                    eje = np.array([0., -1.] if puerta == 'P3' else [1., 0.])
                    avance = siguiente - inicio
                    avance /= np.linalg.norm(avance)
                    # Cada lado cubre media franja: evita que un solape oculte un hueco.
                    for signo, triangulos in [(-1, exterior), (1, interior)]:
                        self.assertGreaterEqual(np.min(signo * ((np.vstack(triangulos) - inicio) @ eje)), -.0001)
                        self.comprobar_franja(inicio + signo * .15 * eje, eje, .3, 1.8, triangulos)
                    self.comprobar_franja(inicio - .5 * eje, eje, .3, 1.8, banqueta)
                    self.comprobar_franja(inicio + .5 * avance, avance, .3, 1.8, paso)

    def test_puerta_7_conserva_el_vado_sin_andador(self):
        for archivo in ARCHIVOS:
            with self.subTest(archivo=archivo):
                self.cargar(archivo)
                cierre, _ = self.unica('Cierres_Maps_poniente')
                vano = next(v for v in cierre['extras']['vanos'] if v['id'] == 'V3')
                centro = np.mean(vano['extremosXZ'], axis=0)
                vado, _, triangulos = self.superficie('Continuidad_vehicular_Puerta_7')
                self.assertEqual(vado['extras']['modo'], 'vehicle')
                self.assertNotIn('Andador_Puerta_V3', self.piezas)
                self.assertEqual(len(self.piezas.get('Encuentro_lateral_enrasado_vado_V3', [])), 2)
                self.comprobar_franja(centro, np.array([0., 1.]), .6, 4., triangulos)

    def test_apoyos_del_cierre_no_ocupan_andadores_ni_canchas(self):
        for archivo in ARCHIVOS:
            with self.subTest(archivo=archivo):
                self.cargar(archivo)
                canchas = [self.superficie(nombre)[2] for nombre in ('Campo_futbol', 'Cancha_futbol_7_sintetica')]
                self.assertEqual(len(self.piezas.get('Pilastra_de_esquina_perimetral', [])), 8)
                # Dos postes por vano: P1, P2, P3, V1, V3 y, desde el 16 dic 2026, V2 (entrada vehicular de la Puerta 5).
                self.assertEqual(len(self.piezas.get('Poste_terminal_de_reja', [])), 12)
                self.assertTrue(self.piezas.get('Montante_de_transicion_perimetral'))
                for nombre in ('Pilastra_de_esquina_perimetral', 'Montante_de_transicion_perimetral', 'Poste_terminal_de_reja'):
                    for nodo, matriz in self.piezas[nombre]:
                        bajo, alto = mesh_bounds(self.glb, nodo, matriz)
                        self.assertLessEqual(bajo[1], .1 + .0001, nombre)
                        x0, z0 = bajo[[0, 2]]
                        x1, z1 = alto[[0, 2]]
                        centro = np.array([(x1 + x0) / 2, (z1 + z0) / 2])
                        radio = np.linalg.norm(alto[[0, 2]] - centro)
                        self.assertGreater(min(point_segment_distance(centro, a, b) for a, b in self.aristas),
                                           radio + .9, nombre)
                        huella = [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]
                        for cancha in canchas:
                            self.assertAlmostEqual(sum(triangle_polygon_area(t, huella) for t in cancha), 0., delta=1e-8)


if __name__ == '__main__':
    unittest.main()
