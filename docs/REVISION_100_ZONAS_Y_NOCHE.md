# Revisión de 1,300 zonas de la UAM y el IPN

Se revisaron 100 zonas por plantel. Cada registro permite volver a un edificio, patio, acceso, tramo de andador o recinto interior y consultar la fuente de la observación. Varias zonas pueden pertenecer al mismo edificio. En las cinco UAM se retomaron las primeras 50 y se amplió el recorrido a 100.

Las [comparativas antes y después](COMPARATIVA_DICIEMBRE.md) muestran los estacionamientos de Azcapotzalco, los cambios de las cinco UAM y los mapas del IPN.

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

## Las ocho escuelas del IPN

Desde una copia local del proyecto, abre el [selector de mapas del IPN](../mapas-ipn/index.html). ESCOM tiene un visor 3D y red de rutas. Las otras siete escuelas comparten el visor de planta y relieve, con 132 lugares seleccionables en conjunto. Sus inventarios de revisión también describen patios, partes de edificios y salas documentadas en los planos.

| Escuela y registro de zonas | Qué se contrastó o corrigió |
| --- | --- |
| [ESCOM](../campus-escom/CONTRASTE_MAPS_100_ZONAS.md) | El acceso de Laboratorios lleva el rótulo «ESCUELA SUPERIOR DE CÓMPUTO» que se ve en la foto de la sede del ICPC. Las siete láminas oficiales sirven de ancla para los recintos interiores. |
| [ESIME Azcapotzalco](../campus-esime-azcapotzalco/CONTRASTE_MAPS_100_ZONAS.md) | Se ampliaron las fichas de los edificios 1, 3, 6 y 10 y de Posgrado. El registro identifica dos pines públicos desplazados respecto al plantel. |
| [ESIME Culhuacán](../campus-esime-culhuacan/CONTRASTE_MAPS_100_ZONAS.md) | Se actualizaron seis fichas. Las de deportes indican la reubicación anunciada en 2026 y qué posiciones faltan por confirmar. |
| [ESIME Ticomán](../campus-esime-ticoman/CONTRASTE_MAPS_100_ZONAS.md) | Se corrigieron las fichas de biblioteca, hangar y Posgrado. El visor distingue la segunda flecha peatonal cuyo destino falta por confirmar. |
| [ESIME Zacatenco](../campus-esime-zacatenco/CONTRASTE_MAPS_100_ZONAS.md) | Se incorporaron cuatro pasos y dos jardines en los patios entre E2, E3 y E4. Se cotejaron las fichas de los edificios de aulas y laboratorios pesados. |
| [UPIBI](../campus-upibi/CONTRASTE_MAPS_100_ZONAS.md) | La planta baja de Gobierno reúne biblioteca, gestión escolar, consultorio y auditorio. Las aulas provisionales se distinguen por sus módulos 61 y 62. |
| [UPIICSA](../campus-upiicsa/CONTRASTE_MAPS_100_ZONAS.md) | El plano y el manual permiten identificar el auditorio A como Víctor Bravo Ahuja y el B como Generalísimo Morelos. También se precisaron niveles de servicio en tres edificios. |
| [UPIITA](../campus-upiita/CONTRASTE_MAPS_100_ZONAS.md) | Se cotejaron 32 sectores exteriores y 68 recintos en los planos por nivel. El visor precisa la distribución de servicios, incluida Gestión Escolar en Aulas 4. |

## Alcance de las fuentes

Cada inventario distingue las fotografías que se pudieron inspeccionar, los planos institucionales, la cartografía y las observaciones pendientes. Varias fichas actuales de Google Maps sólo entregaron un marcador o pidieron JavaScript para mostrar imágenes. En esos casos se dejó constancia del límite y se usaron las fotografías o los planos disponibles. Azcapotzalco conserva el contraste con galerías documentadas en noviembre. Lerma y Xochimilco también cuentan con capturas cartográficas publicadas. Los inventarios enlazan las referencias en sus sitios de origen.

## Comprobaciones reproducibles

- `node verificar-alumbrado-uam.mjs` comprueba las dos variantes de los modelos UAM, las posiciones exteriores y la conmutación diurna/nocturna. También cubre un editor que conserve una sola lámpara o haya retirado todas.
- `python verificar-revision-sedes.py` compara las seis maquetas 3D con su referencia histórica. Comprueba las dimensiones, la transparencia y los identificadores editables de las exportaciones.
- `node campus/validacion/verificar_contrato_actual.mjs campus` comprueba el contrato de AZC. Las pruebas geométricas del estacionamiento y los ejes peatonales se ejecutan en el trabajo de mapas del PR.

Cinco comprobadores históricos independientes arrojaron el mismo fallo en el punto de partida y en esta entrega. Dos comparan los saltos de línea de la georreferencia en Windows. Los otros tres esperan el nombre anterior del atrio de Cuajimalpa, 31 destinos en la red de AZC o datos de presentación de una versión anterior. La prueba del contrato vigente cuenta 109 destinos.
