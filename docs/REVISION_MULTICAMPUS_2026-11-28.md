# Revisión 2D y 3D por sedes · UAM y ESCOM

Punto de partida común: `5d9c817`, rama del PR #23. La revisión trasladó el método de Azcapotzalco a Cuajimalpa, Iztapalapa, Lerma, Xochimilco y ESCOM sin reemplazar las maquetas de referencia.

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
| [ESCOM](../campus-escom/FUENTES.md#revisión-por-zonas--28-de-noviembre-de-2026) | 7 | Fachadas de LAB y Gobierno, explanada, galerías de las aulas 1–4, cafetería y barra de café. | 1220 × 1420 |

Cada registro distingue los cambios de las medidas, accesos e interiores pendientes. El [resumen visual](capturas/revision-multicampus-antes-despues.jpg) muestra un encuadre por sede. Los registros enlazan las 40 láminas y el [manifiesto de cámaras](capturas/encuadres-revision-sedes.json) conserva los encuadres de las cinco sedes adicionales.

## Reproducción y límites

El visor usa los módulos y datos locales de cada sede. La validación `python verificar-revision-sedes.py` compara cada par de exportaciones con la base y confirma que el RGB cambió sin mover la máscara alfa, la georreferencia ni la identidad de los elementos editables. Comprueba también que las dos variantes GLB son autónomas, conservan los edificios y mantienen la marca únicamente en la variante correspondiente. Requiere Pillow y una copia Git que incluya el commit base.

Los planos no son levantamientos topográficos ni certificados de accesibilidad. Las medidas no observables, los cambios recientes de pavimento y los interiores sin accesos confirmados quedan en el registro de cada sede. No se cambiaron las aplicaciones, sus catálogos, las redes de rutas ni Play Console.

## Comprobaciones de paso

La red de AZC sigue en 129 nodos, 136 tramos y 109 destinos. Puertas 2, 4, 5 y 6 conservan continuidad peatonal y la 7 vehicular. Los dos GLB no añaden contactos con la red ni los accesos a las alturas y el ancho ensayados. El Caracol sigue junto a Cafetería J y las dos canchas de fútbol quedan íntegramente dentro del predio modelado.

ESCOM conserva sus 173 nodos, 233 tramos y 19 destinos. El corte de su modelo no añade obstrucciones en las secciones del corredor de 1,80 m a las tres alturas comprobadas. Persisten intersecciones previas entre la red aproximada y el modelo. Las otras cuatro unidades no incorporan rutas sintéticas en esta entrega.

Se validaron los contratos de esta revisión. Algunos verificadores históricos se detienen ya en la base `5d9c817` por guardas de pasadas previas. Por ejemplo, la rampa anterior de Cuajimalpa, formatos LF/CRLF o la exigencia de que solo cambiara una sede. No se relajaron esas pruebas para aceptar la nueva entrega.
