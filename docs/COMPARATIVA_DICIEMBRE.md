# Antes y después de las maquetas UAM e IPN

Las capturas comparan el mismo espacio con la misma cámara. El estado final de cada par viene de `2355ddd`, con la revisión de 100 zonas por plantel del [PR #23](https://github.com/gabrielhuav/navegacion-uam-equipo-00/pull/23).

## UAM

| Lámina | Estado inicial | Qué cambió |
| --- | --- | --- |
| [Estacionamientos de Azcapotzalco](capturas/comparativa-diciembre/uam-azc-estacionamientos.jpg) | `2e01b12`, antes de integrar los pavimentos | El eje norte, H y HP, la llegada por Puerta 2 desde San Pablo y los paños del sur muestran cómo se unen firme, cajones, banquetas y accesos. |
| [Azcapotzalco, Cuajimalpa e Iztapalapa](capturas/comparativa-diciembre/uam-azc-cuajimalpa-iztapalapa.jpg) | `1b6ff90`, antes de las pasadas de diciembre | La galería B cierra su junta con la fachada, los macetones de Cuajimalpa se ensanchan hacia el borde y las diagonales de la biblioteca L siguen sus niveles. |
| [Lerma y Xochimilco](capturas/comparativa-diciembre/uam-lerma-xochimilco.jpg) | `1b6ff90` | Se ven las cubiertas y los tableros de Lerma y la armadura metálica de la velaria de Xochimilco. |
| [Las cinco unidades de día y de noche](capturas/alumbrado-uam.jpg) | Vista diurna de `2355ddd` | Los mismos cinco encuadres con el modo Noche de los visores web. |

Las primeras tres láminas se renderizaron desde los modelos GLB de Git. [Posiciones de las cámaras](capturas/comparativa-diciembre/camaras.json)

## IPN

| Lámina | Estado inicial | Qué cambió |
| --- | --- | --- |
| [ESCOM](capturas/comparativa-diciembre/escom-antes-despues.jpg) | `8eb9eb4`, antes del contraste de 100 zonas | Se añadió al edificio de Laboratorios el nombre de la escuela visible desde la explanada. |
| [ESIME Zacatenco y UPIICSA](capturas/comparativa-diciembre/zacatenco-upiicsa-antes-despues.jpg) | `8eb9eb4` | En Zacatenco se incorporaron cuatro pasos y dos jardines. En UPIICSA, la ficha de Culturales identifica los auditorios y la escalera de Informática. |
| [Siete croquis incorporados al visor web](capturas/comparativa-diciembre/ipn-siete-croquis-nuevos.jpg) | En `1b6ff90` sólo existía ESCOM | Las cuatro sedes de ESIME, UPIBI, UPIICSA y UPIITA suman 132 lugares seleccionables. La lámina muestra el estado final de las siete. |

ESCOM se renderizó desde ambos GLB sin marca, con cámara en `[-11, 9.3, -31]`, objetivo en `[-6.4, 6.5, -5.5]` y campo de visión de 52°. Las otras láminas son capturas del visor en Chrome. [Registros y fuentes de los 13 planteles](REVISION_100_ZONAS_Y_NOCHE.md)
