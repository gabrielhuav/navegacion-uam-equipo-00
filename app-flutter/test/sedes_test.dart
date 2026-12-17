import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:salones_uam/tema.dart';
import 'package:salones_uam/ubicacion.dart';

/// Las cinco unidades: cuáles tienen croquis y qué dice el mensaje en cada una (igual que SedesTest.kt).
void main() {
  test('las cinco unidades tienen croquis', () {
    expect(Unidad.values.map((u) => u.carpeta).toList(), [
      'azcapotzalco',
      'cuajimalpa',
      'iztapalapa',
      'lerma',
      'xochimilco',
    ]);
  });

  test('en el centro de cada unidad dice que estás ahí', () {
    for (final u in Unidad.values) {
      expect(describir(u.centro, u), 'Estás en ${u.titulo}.');
    }
  });

  test('desde Azcapotzalco, Cuajimalpa queda lejos', () {
    final texto = describir(uamAzcapotzalco, Unidad.cuajimalpa);
    expect(texto, startsWith('Estás a '));
    expect(texto, endsWith(' km de la UAM Cuajimalpa.'));
  });

  test('un plantel retirado vuelve a Azcapotzalco y conserva el tema guardado', () async {
    TestWidgetsFlutterBinding.ensureInitialized();
    SharedPreferences.setMockInitialValues({
      'sede': 'escom',
      'unidad': 'lerma',
      'oscuro': true,
      'iluminacion': 'noche',
    });
    await cargarAjustesTema();
    expect(ajustesTema.value.sede, Unidad.azcapotzalco);
    expect(ajustesTema.value.unidad, Unidad.lerma);
    expect(ajustesTema.value.oscuro, isTrue);
    expect(ajustesTema.value.iluminacion, Iluminacion.noche);
  });
}
