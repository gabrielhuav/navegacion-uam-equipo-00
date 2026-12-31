# Estacionamientos y Puerta 5 · Azcapotzalco

La revisión parte de `df8e0e8` y de la [corrección de campo registrada el 16 de diciembre](../MEMORIA_COMPARTIDA_CAMPUS.md). Se comprobó la geometría exportada de los siete paños editables, sus colectores y el sector de la Puerta 5. Las medidas citadas corresponden a la maqueta.

| Sector | Antes | Después |
| --- | --- | --- |
| Puerta 5 vehicular (`V2`) | La superficie de la avenida llegaba a la cota 0,070 m y la calzada interna empezaba en 0,306 m. El borde entre ambas formaba un escalón de 23,6 cm. | El vado salva el desnivel en 6,20 m, con una pendiente de 3,8 % en el modelo y una calzada enrasada antes de las plumas. El vano y su portón conservan su ubicación. |
| Bahía de motos frente a A | De 93 marcas, 23 estaban por completo fuera del asfalto. | La cuarta fila se desplaza 2,90 m hacia el interior del firme, con el mismo ancho, largo y separación. Las 93 marcas de las cuatro filas apoyan en el asfalto. |
| Colectores y cajones | La inspección contaba 321 topes de auto y calzadas recortadas al pasar junto a huellas, jardines y andadores. | Se conservan los 321 topes. El generador verifica también que las marcas de colector y de las bahías especiales tengan firme bajo su huella. |
| Márgenes de la vialidad | Diez luminarias en los camellones. | Cinco postes adicionales, junto a la llegada vehicular de Puerta 5, los dos paños del sur y el colector del oriente. Sus posiciones son esquemáticas y se eligieron fuera de las reservas de circulación y de las copas inspeccionadas. El visor los incorpora al modo Noche. |

![Antes y después del perfil vehicular de Puerta 5 y de la bahía de motos, trazados a partir de los GLB](capturas/azc-puerta-5-y-motos-antes-despues.jpg)

![Capturas con la misma cámara de Puerta 5, la bahía de motos y el colector sur en modo Noche](capturas/azc-estacionamientos-visor-antes-despues.jpg)

## Cruces y continuidad

El cruce peatonal de Puerta 5 (`P2`) y la boca vehicular (`V2`) conservan referencias distintas. Se conservan los cruces y los desembarcos existentes documentados en la [integración de pavimentos](INTEGRACION_DEL_SUELO_UAM_2026-11-28.md). La auditoría de pasajes comprueba los ejes de la red a 1,0, 1,8 y 2,2 m de altura. La garganta de conexión `parking_5` y el paño `parking_4` conservan sus usos dibujados y permanecen sin cajones de auto. El número y la colocación de plazas reservadas, las cebras adicionales y el funcionamiento actual de las plumas siguen pendientes de comprobación en campo.

## Verificación

- `node campus/verificar-estacionamientos-runtime.mjs` comprueba 1.182 piezas de demarcación y topes apoyados en el firme, el perfil del vado, los cinco postes y las reservas geométricas. La prueba incluye una escena con estacionamientos desplazados, girados y redimensionados.
- `python3 campus/validacion/auditar_estacionamientos.py campus --strict` comprueba el GLB contra las huellas de los edificios. `node campus/validacion/verificar_contrato_actual.mjs campus <campus-de-df8e0e8>` comprueba las exportaciones contra los datos de partida.
- Se exportaron desde el visor las dos variantes GLB y PNG. El plano conserva 1560 × 640 píxeles y el encuadre original. La georreferencia, los datos editables y la red de 129 nodos, 136 tramos y 109 destinos coinciden byte a byte con la base.
- Se exportaron la base y esta revisión en el mismo Chromium de macOS. En el PNG sin marca cambiaron 231 de 998.400 píxeles, 208 de ellos por un solo nivel de color. El canal alfa coincide píxel a píxel.
