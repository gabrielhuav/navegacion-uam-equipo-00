# Revisión de 500 zonas de la UAM

> Este informe conserva la evidencia de su fecha. La [auditoría de rutas del 26 de diciembre](AUDITORIA_RUTAS.md) vuelve a contrastar las 500 referencias UAM y añade una cuadrícula por plano.

Se revisaron 100 zonas por plantel. Cada registro permite volver a un edificio, patio, acceso, tramo de andador o recinto interior y consultar la fuente de la observación. Varias zonas pueden pertenecer al mismo edificio. En las cinco UAM se retomaron las primeras 50 y se amplió el recorrido a 100.

Las [comparativas antes y después](COMPARATIVA_DICIEMBRE.md) muestran los estacionamientos de Azcapotzalco y los cambios de las cinco UAM.

## Las cinco unidades UAM

Abre `Visor_UAM_autonomo.html` en la carpeta de una unidad. En el panel del visor, elige **Noche** y acércate a un andador o una plaza para ver el alcance de las lámparas. **Día** recupera la vista anterior. En Cuajimalpa también se recupera la hora solar que estaba seleccionada. La iluminación se calcula en el visor y los planos se exportan con luz diurna.

| Unidad y registro de zonas | Cambio visible | Alumbrado del modelo |
| --- | --- | --- |
| [Azcapotzalco](../campus/CONTRASTE_MAPS_100_ZONAS.md) | El piso del corredor superior de B llega al antepecho y a la fachada remetida. Se comprobaron los siete estacionamientos y los cruces de los ejes peatonales. | 28 posiciones exteriores en el modelo existente, entre ellas las de la Plaza Roja. |
| [Cuajimalpa](../campus-cuajimalpa/CONTRASTE_MAPS_100_ZONAS.md) | Cuatro macetones de la plaza trasera se ensanchan hacia el borde superior, como en las fotografías. | 21 posiciones exteriores. Desde la cámara del Ágora se aprecia la luz bajo la velaria. |
| [Iztapalapa](../campus-iztapalapa/CONTRASTE_MAPS_100_ZONAS.md) | Las diagonales de la biblioteca L siguen los niveles de su fachada norte. El acceso lateral del Teatro del Fuego Nuevo tiene marquesina plana. | 14 faroles nuevos junto a los andadores, con bases fuera del paso. |
| [Lerma](../campus-lerma/CONTRASTE_MAPS_100_ZONAS.md) | Diez techos a dos aguas siguen la orientación de sus huellas. Los tableros de las canchas tienen paño transparente y marco de tiro. | 23 posiciones exteriores. La vista de los módulos muestra la continuidad del andador de noche. |
| [Xochimilco](../campus-xochimilco/CONTRASTE_MAPS_100_ZONAS.md) | La velaria incorpora la doble armadura metálica reconocible en las fotografías de la UAM. | 17 faroles nuevos en los recorridos, incluidos los próximos a los accesos. |

Los faroles añadidos en Iztapalapa y Xochimilco tienen posición aproximada. El visor usa una proyección común sobre las superficies y hasta dos luces cercanas a la cámara. Así se pueden encender todos los andadores sin incorporar otra maqueta ni descargar texturas nocturnas.

![Capturas de los visores de Azcapotzalco, Cuajimalpa, Iztapalapa, Lerma y Xochimilco, con una vista diurna y nocturna por unidad](capturas/alumbrado-uam.jpg)

Las capturas se tomaron en Chrome con la misma cámara antes y después de pulsar **Noche**. También se probó el regreso a **Día** en los cinco visores autónomos. Los 25 archivos de distribución UAM (dos modelos, dos planos y un visor por unidad) pasan de 97.85 a 98.21 MB frente a `8eb9eb4`. El incremento es de 0.36 MB en total. Los modelos y las imágenes de los planos conservan su encuadre y georreferencia.

Los registros de las ocho escuelas del IPN continúan en [Salones IPN](https://github.com/gabrielhuav/Salones-IPN). El [informe original del PR #23](https://github.com/gabrielhuav/navegacion-uam-equipo-00/blob/be57da299208cd365de152937f0089ee619a7092/docs/REVISION_100_ZONAS_Y_NOCHE.md) conserva el inventario conjunto.

## Alcance de las fuentes

Cada inventario distingue las fotografías que se pudieron inspeccionar, los planos institucionales, la cartografía y las observaciones pendientes. Varias fichas actuales de Google Maps sólo entregaron un marcador o pidieron JavaScript para mostrar imágenes. En esos casos se dejó constancia del límite y se usaron las fotografías o los planos disponibles. Azcapotzalco conserva el contraste con galerías documentadas en noviembre. Lerma y Xochimilco también cuentan con capturas cartográficas publicadas. Los inventarios enlazan las referencias en sus sitios de origen.

## Comprobaciones reproducibles

- `node verificar-alumbrado-uam.mjs` comprueba las dos variantes de los modelos UAM, las posiciones exteriores y la conmutación diurna/nocturna. También cubre un editor que conserve una sola lámpara o haya retirado todas.
- `python verificar-revision-sedes.py` comprueba que las exportaciones y los datos editables de las cinco unidades UAM se conservan frente a la base de la separación. El [modo de revisión histórica](REVISION_MULTICAMPUS_2026-11-28.md#reproducción-y-límites) permite repetir la comparación visual con la base del PR #23.
- `node campus/validacion/verificar_contrato_actual.mjs campus` comprueba el contrato de AZC. Las pruebas geométricas del estacionamiento y los ejes peatonales se ejecutan en el trabajo de mapas del PR.

Cinco comprobadores históricos independientes arrojaron el mismo fallo en el punto de partida y en esta entrega. Dos comparan los saltos de línea de la georreferencia en Windows. Los otros tres esperan el nombre anterior del atrio de Cuajimalpa, 31 destinos en la red de AZC o datos de presentación de una versión anterior. La prueba del contrato vigente cuenta 109 destinos.
