# Piezas flotantes · cinco unidades · 19 diciembre 2026

Segunda revisión pedida por Gabriel. Sin imagen aérea (Esri siguió bloqueado), así que se buscó lo que se puede probar dentro del propio modelo: piezas que quedan en el aire.

## Cómo se buscó

En el visor de cada unidad, con el modelo y su capa de vista cargados, una pieza cuenta como flotante si cumple las tres condiciones:

1. su base está a más de 5 cm del suelo;
2. un rayo hacia abajo desde cinco puntos de su base no toca nada a menos de 10 cm;
3. su caja, ampliada 8 cm, no toca la caja de otra pieza.

Después se miró de cerca cada caso señalado.

| Unidad | Piezas revisadas | Señaladas | Flotaban de verdad |
| --- | --- | --- | --- |
| Azcapotzalco | 26 120 | 106 | 2: el barandal de la rampa del pórtico de W (sin postes) y la tubería amarilla de P3 (24 cm sobre la cubierta del andador) |
| Lerma | 28 758 | 427 | 23: el panel de cada luminaria solar quedaba 11 cm sobre su poste |
| Cuajimalpa | 4 212 | 0 | 0 |
| Iztapalapa | 32 640 | 9 | 0 |
| Xochimilco | 46 496 | 41 | 0 |

Los demás casos señalados están pegados a un muro y no flotan: dinteles de Lerma, murales de Iztapalapa (B y E), fondos de corredor, losas y cristales de Xochimilco, celosía de HP, costillas del domo de F, gárgolas, equipos de azotea, canalización de G, asiento del gimnasio exterior, mochilas de las personas y piezas de los autos decorativos.

## Correcciones

- **Lerma.** `Soporte_panel_solar` de 8 × 11 × 8 cm entre el poste y el panel de cada luminaria solar (`architecture.js`, `solarLamp`). El panel no se movió.
- **Azcapotzalco, W.** Cuatro `W_poste_barandal_rampa` por lado, desde la rampa hasta el pasamanos (`app.js`).
- **Azcapotzalco, P3.** Dos `P3_soporte_tuberia` entre la cubierta del andador y la tubería (`app.js`).

No se movió ningún edificio ni ninguna huella. GLB con y sin marca y visores autónomos regenerados de Lerma y Azcapotzalco. Los planos 2D no cambian: las piezas nuevas no se ven desde arriba.

## Comprobación

- `campus/verificar.mjs` en verde.
- `verificar-copyright-campus.mjs`, `verificar-campus-unidades.mjs` y `verificar-campus-lerma.mjs` fallan igual en la rama base, antes de estos cambios (el primero compara contra un commit que no está en este clon; los otros dos esperan detalles que la base no tiene).
