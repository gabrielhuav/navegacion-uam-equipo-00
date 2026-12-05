# Revisión 2D y 3D de las cinco unidades UAM

Punto de partida común: `5d9c817`, rama del PR #23. La revisión trasladó el método de Azcapotzalco a Cuajimalpa, Iztapalapa, Lerma y Xochimilco sin reemplazar las maquetas de referencia.

## Método

1. Se revisó el modelo previo y se separó cada sede en áreas que sirven para orientarse, como accesos, fachadas, patios, cubiertas y zonas deportivas.
2. Se contrastaron las fotos con los elementos vecinos, el plano y los recorridos accesibles de cada sede. Se distinguió la evidencia directa de una inferencia de escala o materiales.
3. Los ajustes se anclaron a la geometría existente. No se movieron IDs, georreferencias, encuadres ni destinos por detalles que una toma no permitía ubicar.
4. Se revisaron los cambios a cámara fija contra el mismo punto de partida. Las imágenes distribuidas son renders del modelo, no fotos de terceros.

## Alcance y comparativas

| Sede y registro de evidencia | Zonas con cambios | Qué destaca | Tamaño de cada PNG |
|---|---:|---|---:|
| [Azcapotzalco](../campus/REVISION_POR_SECTORES_AZC_2026-11-28.md) | 10 | Tapial de CICTE, jardín B–D, Plaza Roja, patio de H, losetas de HP, cubierta de T y acabados del oriente y de deportivas. | 1560 × 640 |
| [Cuajimalpa](../campus-cuajimalpa/REVISION_POR_ZONAS.md) | 6 | Portería, pavimento entre canchas, canastas, muro, galerías y cubierta de la Torre III. | 1040 × 1000 |
| [Iztapalapa](../campus-iztapalapa/FUENTES.md#revisión-visual-del-28-de-noviembre-de-2026) | 10 | Pórtico de Cuicacalli, cafetería, galerías B/D, escalera y murales interpretativos de E, patio y portada de F, dos costados de Biblioteca, Servicios M y jardín de T. | 1920 × 2000 |
| [Lerma](../campus-lerma/INVESTIGACION.md#revisión-por-zonas-del-28-de-noviembre-de-2026) | 6 | Atrios de G, letras SOY uam y plaza, cancha cubierta, campo, Los Capulines y nota del directorio de A2. | 1800 × 1240 |
| [Xochimilco](../campus-xochimilco/FUENTES.md#hitos-para-orientarse--28-de-noviembre-de-2026) | 6 | Velaria, básquet, pista, Jardín Edén, claustro de CyAD y Árbol de peces. | 800 × 2120 |

Cada registro distingue los cambios de las medidas, accesos e interiores pendientes. Los registros enlazan las láminas por unidad. El [manifiesto de cámaras](capturas/encuadres-revision-sedes.json) conserva los encuadres de las cuatro unidades adicionales a AZC. El [resumen visual original de seis sedes](https://github.com/gabrielhuav/navegacion-uam-equipo-00/blob/be57da299208cd365de152937f0089ee619a7092/docs/capturas/revision-multicampus-antes-despues.jpg) permanece en el historial del PR #23.

## Reproducción y límites

El visor usa los módulos y datos locales de cada sede. `python verificar-revision-sedes.py` comprueba que se conservan las exportaciones de las cinco unidades UAM frente a `be57da2`, base de la separación. Para reproducir la comparación histórica de esta revisión, ejecuta `python verificar-revision-sedes.py --revision-historica --base 5d9c81728e9de985b33e37c630b4e8d2c18875ed` con Pillow y una copia Git que incluya ese commit de la rama del PR #23. Ese modo comprueba que el RGB cambió sin mover la máscara alfa, la georreferencia ni la identidad de los elementos editables y que ambas variantes GLB conservan los edificios y su tratamiento de la marca.

Los planos no son levantamientos topográficos ni certificados de accesibilidad. Las medidas no observables, los cambios recientes de pavimento y los interiores sin accesos confirmados quedan en el registro de cada sede. La revisión original del 28 de noviembre no cambió las aplicaciones, sus catálogos, las redes de rutas ni Play Console.

## Comprobaciones de paso

La red de AZC sigue en 129 nodos, 136 tramos y 109 destinos. Puertas 2, 4, 5 y 6 conservan continuidad peatonal y la 7 vehicular. Los dos GLB no añaden contactos con la red ni los accesos a las alturas y el ancho ensayados. El Caracol sigue junto a Cafetería J y las dos canchas de fútbol quedan íntegramente dentro del predio modelado.

Las otras cuatro unidades UAM no incorporan rutas sintéticas en esta entrega. La documentación de las rutas y la revisión de ESCOM está en [Salones IPN](https://github.com/gabrielhuav/Salones-IPN/blob/main/docs/EVOLUCION_ESCOM.md) (requiere acceso).

Se validaron los contratos de esta revisión. Algunos verificadores históricos se detienen ya en la base `5d9c817` por guardas de pasadas previas. Por ejemplo, la rampa anterior de Cuajimalpa, formatos LF/CRLF o la exigencia de que solo cambiara una sede. No se relajaron esas pruebas para aceptar la nueva entrega.
