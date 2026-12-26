# Salones UAM · referencia Flutter

Esta implementación docente parte de [HolaMundoFlutter](https://github.com/gabrielhuav/Flutter-Projects/tree/main/HolaMundoFlutter). Las aplicaciones de Google Play y App Store se construyen desde [app-kmp](../app-kmp/README.md).

## Probar en Android

Desde esta carpeta, con Flutter, Android Studio, el SDK y un emulador o dispositivo configurados, ejecuta lo siguiente.

```sh
flutter pub get
flutter analyze
flutter test
flutter build apk --debug
python3 ../verificar-apk-uam.py flutter build/app/outputs/flutter-apk/app-debug.apk
flutter run
```

Gradle copia los [recursos de cada sede](assets/campus/LEEME.md). En **Tema** selecciona la unidad. Abre **Ruta**, elige un origen y un destino y comprueba la línea del recorrido en el plano. El encuadre aprovecha el espacio entre la tarjeta y los botones. Puedes arrastrar el mapa y recuperar el centro de la unidad con **UAM**. En el emulador usa **Extended controls → Location** para ensayar la posición dentro y fuera del perímetro.

`lib/rutas.dart` lee las cinco redes y calcula metros, minutos y escaleras. Cuajimalpa, Iztapalapa, Lerma y Xochimilco indican que sus caminos son aproximados. El inicio desde fuera usa un acceso peatonal. [Recorridos y límites](../docs/AUDITORIA_RUTAS.md)

La ubicación se obtiene con `geolocator` y el mapa usa `flutter_map`. Revisa las condiciones del proveedor de mosaicos antes de aumentar el tráfico. Las pruebas de Flutter se encuentran en `test/`.
