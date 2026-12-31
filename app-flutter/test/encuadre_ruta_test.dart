import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:salones_uam/main.dart';
import 'package:salones_uam/rutas.dart';
import 'package:salones_uam/tema.dart';

void main() {
  for (final (sede, desde, hasta) in [
    (Unidad.lerma, 'ACCESO_PEATONAL_LAS_GARZAS', 'G'),
    (Unidad.lerma, 'ACCESO_PEATONAL_LAS_GARZAS', 'A2'),
    (Unidad.xochimilco, 'ACCESO_PEATONAL_BOMBAS', 'ACCESO_PEATONAL_HUESO'),
  ]) {
    testWidgets('Ruta de ${sede.nombre} a $hasta en Mapa y 2D, incluso al volver del 3D', (tester) async {
      final original = ajustesTema.value;
      ajustesTema.value = original.copyWith(sede: sede, unidad: sede);
      addTearDown(() => ajustesTema.value = original);
      tester.view.devicePixelRatio = 1;
      tester.view.physicalSize = const Size(390, 844);
      tester.view.padding = const FakeViewPadding(top: 32, bottom: 24);
      addTearDown(tester.view.reset);

      // Cargamos la red real desde el repositorio sin depender de la copia de Gradle,
      // el GPS, el WebView ni los modelos 3D del dispositivo.
      final datos = File('../campus-${sede.carpeta}/rutas.json').readAsStringSync();
      final bytes = utf8.encode(jsonEncode(jsonDecode(datos)));
      final red = leerRed(datos);
      final messenger = tester.binding.defaultBinaryMessenger;
      rootBundle.clear();
      addTearDown(rootBundle.clear);
      messenger.setMockMethodCallHandler(const MethodChannel('flutter.baseflow.com/geolocator'), (_) async => false);
      final sinModelo = Completer<ByteData?>();
      messenger.setMockMessageHandler('flutter/assets', (mensaje) async {
        final clave = utf8.decode(mensaje!.buffer.asUint8List());
        if (clave == 'assets/campus/${sede.carpeta}/rutas.json') return ByteData.sublistView(bytes);
        if (clave.endsWith('/georreferencia.json')) return sinModelo.future;
        return null;
      });

      await tester.pumpWidget(const SalonesApp());
      await tester.pumpAndSettle();
      final mapa = find.byType(FlutterMap);
      MapCamera camara() => tester.widget<FlutterMap>(mapa).mapController!.camera;
      Destino destino(String id) => red.destinos.singleWhere((d) => d.id == id);
      await tester.tap(find.text('Ruta'));
      await tester.pumpAndSettle();
      Navigator.of(tester.element(find.byType(AlertDialog))).pop((destino(desde), destino(hasta)));
      await tester.pumpAndSettle();

      void comprobarEncuadre() {
        final puntos = tester.widget<PolylineLayer>(find.byType(PolylineLayer)).polylines.single.points;
        expect(puntos.length, greaterThan(2));
        final tarjeta = tester.getRect(find.byType(Card)).inflate(10);
        final botones = find
            .byType(FloatingActionButton)
            .evaluate()
            .map((el) => tester.getRect(find.byWidget(el.widget)).inflate(10))
            .toList();
        final visible = tester.getRect(mapa).deflate(10);
        for (final p in puntos) {
          final centro = camara().latLngToScreenOffset(p);
          expect(visible.contains(centro), isTrue, reason: 'Fuera de pantalla $centro');
          expect(tarjeta.contains(centro), isFalse, reason: 'Bajo la tarjeta $centro');
          expect(botones.any((b) => b.contains(centro)), isFalse, reason: 'Bajo los controles $centro');
        }
      }

      comprobarEncuadre();
      await tester.tap(find.text('2D'));
      await tester.pumpAndSettle();
      comprobarEncuadre();
      for (final tamano in [const Size(844, 390), const Size(360, 640)]) {
        tester.view.physicalSize = tamano;
        await tester.pumpAndSettle();
        comprobarEncuadre();
      }
      final centroAnterior = camara().center;
      await tester.dragFrom(const Offset(100, 400), const Offset(45, 0));
      await tester.pumpAndSettle();
      final desplazado = camara().center;
      expect(desplazado, isNot(centroAnterior));
      await tester.tap(find.text('Mapa'));
      await tester.pumpAndSettle();
      expect(camara().center, desplazado);
      await tester.tap(find.text('UAM'));
      await tester.pumpAndSettle();
      expect(camara().center, sede.centro);
      expect(camara().zoom, 17);
      await tester.tap(find.text('3D'));
      await tester.pumpAndSettle();
      expect(mapa, findsNothing);
      await tester.tap(find.text('2D'));
      await tester.pumpAndSettle();
      comprobarEncuadre();
      await tester.pumpWidget(const SizedBox.shrink());
    });
  }
}
