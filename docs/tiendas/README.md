# Salones UAM en las tiendas de México

[App Store](https://apps.apple.com/mx/app/salones-uam/id6851437845) · [Google Play](https://play.google.com/store/apps/details?id=ovh.gabrielhuav.salones&hl=es_MX&gl=MX) · [Volver al proyecto](../../README.md)

Consulta del **27 de diciembre de 2026**. La versión pública se comprueba en cada tienda. Los números de compilación proceden del [registro de entrega](../publicacion/0.6.1/PUBLICACION.md). Ambas fichas corresponden a `ovh.gabrielhuav.salones`.

| Plataforma | Disponible en México | Próxima entrega |
| --- | --- | --- |
| iPhone y iPad | 0.6.1 (21) · 26 dic | [0.6.2 (22) enviada a Apple con 24 capturas](../publicacion/0.6.2/PUBLICACION.md#capturas-enviadas) |
| Android | 0.6.1 (12) · 17 dic | [0.6.2 (14) · paquete y capturas de producción](../publicacion/0.6.2/ANDROID.md) · envío confirmado el 27 dic, a la espera del resultado |

## App Store · 0.6.1 publicada

La ficha muestra Azcapotzalco en plano, la maqueta 3D y una ruta a D-102. Las imágenes corresponden a la presentación pública que sirve Apple. Pueden diferir de la interfaz instalada. Los originales de la siguiente entrega se conservan [por separado](../publicacion/0.6.2/app-store/).

<p align="center">
  <a href="../publicacion/0.6.1/app-store/iPhone/01-plano-2d.jpg"><img src="../publicacion/0.6.1/app-store/iPhone/01-plano-2d.jpg" width="190" alt="Azcapotzalco en el plano 2D de la ficha pública"></a>
  <a href="../publicacion/0.6.1/app-store/iPhone/02-modelo-3d.jpg"><img src="../publicacion/0.6.1/app-store/iPhone/02-modelo-3d.jpg" width="190" alt="Maqueta 3D de la ficha pública"></a>
  <a href="../publicacion/0.6.1/app-store/iPhone/03-ruta-a-d-102.jpg"><img src="../publicacion/0.6.1/app-store/iPhone/03-ruta-a-d-102.jpg" width="190" alt="Ruta al salón D-102 de la ficha pública"></a>
</p>

[Las 3 vistas de iPhone](../publicacion/0.6.1/app-store/iPhone/) · [iPhone Pro Max](../publicacion/0.6.1/app-store/iPhone-Pro-Max/) · [iPad](../publicacion/0.6.1/app-store/iPad/) · [Descripción](../publicacion/0.6.1/app-store/ficha-es-MX.json) · [Orden, fuentes y huellas de las 9 imágenes](../publicacion/0.6.1/app-store/capturas-es-MX.csv)

## Google Play · 0.6.1 publicada

**La última consulta de la ficha pública de la 0.6.1 aún mostró ESCOM.** En la consulta mexicana, las dos capturas y la descripción aún se refieren al IPN. Las novedades ya indican la separación en [Salones IPN](https://github.com/gabrielhuav/Salones-IPN). La revisión de la 0.6.2 usa el idioma predeterminado español de Latinoamérica (`es-419`). [Texto de la ficha](../publicacion/0.6.2/google-play/ficha-es-MX.json) · [Teléfono](../publicacion/0.6.2/google-play/telefono/) · [Tablet de 7″](../publicacion/0.6.2/google-play/tablet-7/) · [Tablet de 10″](../publicacion/0.6.2/google-play/tablet-10/). Se conserva la referencia mexicana de la versión pública hasta comprobar el cambio en la tienda.

[Texto publicado y novedades](../publicacion/0.6.1/google-play/ficha-es-MX.json) · [Fuentes y huellas de las dos capturas](../publicacion/0.6.1/google-play/capturas-es-MX.csv) · [Propuesta de ficha con capturas de UAM](../publicacion/0.6.2/ANDROID.md)

<details>
<summary>Ver las dos capturas antiguas que aloja Google Play</summary>

<p align="center">
  <a href="https://play-lh.googleusercontent.com/joivLd-VR736zj5DZX4R-g-ZNTnmNeYpMGaVlEbW1ea0RRW7e-DRu9-W3tLo_WbGmtyftbD07TzZFanZxz2F1Q=w1080-h1920"><img src="https://play-lh.googleusercontent.com/joivLd-VR736zj5DZX4R-g-ZNTnmNeYpMGaVlEbW1ea0RRW7e-DRu9-W3tLo_WbGmtyftbD07TzZFanZxz2F1Q=w1080-h1920" width="210" alt="Primera captura antigua de Google Play, plano de ESCOM"></a>
  <a href="https://play-lh.googleusercontent.com/Ag32rlCF5Id7yVBuBLeksEKir0F9PNkUT1QW8l5bnbipSLYgHZ_cVb4OcTJqg5O-QVbjWt9X7OchxyaFYAY4uA=w1080-h1920"><img src="https://play-lh.googleusercontent.com/Ag32rlCF5Id7yVBuBLeksEKir0F9PNkUT1QW8l5bnbipSLYgHZ_cVb4OcTJqg5O-QVbjWt9X7OchxyaFYAY4uA=w1080-h1920" width="210" alt="Segunda captura antigua de Google Play, ESCOM sobre OpenStreetMap"></a>
</p>

Las imágenes se enlazan desde Google para mantener los recursos de IPN fuera de este repositorio. Es posible que esos enlaces caduquen cuando se actualice la ficha.

</details>

## Cómo mantener las fichas al día

Desde la raíz de esta rama, con Python 3.9 o posterior, ejecuta estas comprobaciones. En Windows puedes usar `py -3` en lugar de `python3`.

```sh
python3 docs/tiendas/verificar.py
python3 docs/tiendas/verificar.py --en-linea
```

La primera comprueba el inventario y las imágenes locales. La segunda también contrasta la versión, los textos y las referencias de las capturas con los catálogos públicos de México. Si la tienda cambia la estructura de su página, revisa la ficha manualmente. Ningún comando escribe en las tiendas.

1. **Al preparar una entrega**, guarda por versión y plataforma los textos, los PNG sin retoques y el inventario con orden, tamaño y SHA-256. Distingue las pruebas de los archivos enviados. Excluye llaves, firmas, capturas con datos personales y mensajes privados de revisión.
2. **Al enviarla**, anota el commit, el número de compilación y la fecha en `docs/publicacion/`. Mantén la versión pública anterior mientras siga apareciendo en la tienda.
3. **Al publicarse**, comprueba la ficha de México, incluidas las variantes por dispositivo. Añade la nueva referencia pública sin sobrescribir el historial, cambia las referencias del verificador y actualiza esta página y el [README principal](../../README.md) en el mismo commit. La compresión de la tienda puede cambiar los bytes de una captura.
