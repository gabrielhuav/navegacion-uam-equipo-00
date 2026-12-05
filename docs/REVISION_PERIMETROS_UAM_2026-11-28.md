# Bardas, accesos y andadores de las cinco unidades

Ronda de perímetros sobre el avance de 52 mejoras ya publicado en el PR #23 (`06f78e7`). La intervención completa la continuidad visual de la maqueta, no acredita el acceso real a las sedes. No incluye cambios en ESCOM.

[Resumen visual](capturas/perimetros-antes-despues.jpg) · [Encuadres reproducibles](capturas/encuadres-perimetros.json).

| Sede y fuentes | Intervención |
|---|---|
| [Azcapotzalco](../campus/PERIMETRO_Y_LLEGADAS_AZC.md) | Se ajustaron las uniones del cierre existente y los encuentros de banqueta, andador y vado en las cinco puertas. Se preservaron el Caracol, ambas canchas y la red existente. |
| [Cuajimalpa](../campus-cuajimalpa/PERIMETRO_Y_CONEXIONES_2026-11-28.md) | La portería de Vasco de Quiroga, sus apoyos de concreto, las rejas y taludes se leen en continuidad con las canchas, el costado y la plaza. Los accesos no verificados no se dieron de alta como rutas. |
| [Iztapalapa](../campus-iztapalapa/FUENTES.md) | La reja sigue el predio y conserva cuatro vanos modelados. Las llegadas peatonales enlazan con las explanadas y El Gallito se conserva separado como acceso vehicular. NAO no se marca como abierto al público. |
| [Lerma](../campus-lerma/INVESTIGACION.md) | La caseta y los dos pasos de Las Garzas enlazan con la calzada y los andadores. El cierre del sector académico es aproximado. En Los Capulines se dibuja una linde a ras de suelo, sin asumir que existe una barda. |
| [Xochimilco](../campus-xochimilco/FUENTES.md) | La barda y la reja dejan seis aperturas separadas. Los accesos de Calzada del Hueso y de las Bombas se enlazan visualmente con las plazas, los pasos y los estacionamientos. |

## Validación

- Se regeneraron cinco visores, diez GLB y diez PNG. El encuadre, la máscara alfa, la georreferencia, los IDs y los datos editables de cada unidad se conservan.
- Se comprobó la continuidad de los vanos y las llegadas del modelo. En AZC no se alteraron las rutas ni se detectaron nuevas intersecciones incluso al comprobar una franja de 1,8 m a alturas de 1,0, 1,8 y 2,2 m. Las dos canchas de fútbol siguen dentro del predio modelado.
- Fuera de AZC, los enlaces que no tienen una red validada se representan como pavimentos y transiciones de la maqueta, no como rutas del buscador. Las cotas, la accesibilidad y los materiales inciertos se registran por sede.
- Las láminas son renders originales del modelo. Las fotos, panorámicas y planos de terceros se usaron como referencia y no forman parte de los archivos entregados.

## Segunda pasada · empalmes y controles de regresión

Sobre el primer commit de perímetros (`0bafd82`) se revisó qué ocurre cuando una banqueta, un vano o un andador llega al siguiente elemento, no sólo si ambos aparecen en el visor. Las 30 láminas de abajo documentan la primera intervención.

| Unidad | Empalme comprobado | Verificador |
|---|---|---|
| Azcapotzalco | Los cuatro pasos peatonales conectan con la red. Puerta 7 conserva su vado vehicular. Los apoyos no ocupan los corredores ni las canchas. | [Pruebas sobre los dos GLB](../campus/validacion/test_perimetro_exportado.py) |
| Cuajimalpa | La portería se enlaza con las superficies de llegada, el arranque hacia canchas y el desembarco del lateral hacia la plaza. | [Pruebas de empalmes](../campus-cuajimalpa/verificar-empalmes.mjs) |
| Iztapalapa | Los pavimentos se solapan en los cuatro vanos y los enlaces peatonales se unen al eje de explanadas. El Gallito conserva su circulación separada. | [Pruebas de perímetro y bandas](../campus-iztapalapa/verificar-perimetro.mjs) |
| Lerma | Se comprobaron los dos vanos de Las Garzas y el enlace con la losa existente. Los Capulines conserva su linde a ras de suelo. | [Pruebas sobre los dos GLB](../campus-lerma/verificar-perimetro.mjs) |
| Xochimilco | Se ajustó el arranque del firme de servicio de Hacienda. El firme y su bordillo quedan fuera de la huella de U y el firme conserva el solape con el umbral. Los seis vanos no se movieron. | [Pruebas de perímetro](../campus-xochimilco/verificar-perimetro.mjs) |

En Hacienda, la intersección del firme con la huella de U pasó de 0,010 m² a cero y la del bordillo de 0,084 m² a cero. El solape del firme con el umbral pasó de 14,66 a 15,41 m². Son medidas de la maqueta, no de campo.

Los controles se ejecutan en la integración continua. Comprueban el modelo, no si un acceso funciona en campo ni si cumple criterios de accesibilidad.

## 30 comparativas con cámara fija

### Azcapotzalco

- [Puerta 2 · Banqueta y paso al estacionamiento](capturas/perimetros-azc-perimetro-puerta-2-antes-despues.jpg)
- [Puerta 4 · Retornos y umbral](capturas/perimetros-azc-perimetro-puerta-4-antes-despues.jpg)
- [Puerta 5 · Encuentro con la banqueta](capturas/perimetros-azc-perimetro-puerta-5-antes-despues.jpg)
- [Puerta 6 · Banqueta y llegada del Sendero 4](capturas/perimetros-azc-perimetro-puerta-6-antes-despues.jpg)
- [Puerta 7 · Vado y continuidad vehicular](capturas/perimetros-azc-perimetro-puerta-7-antes-despues.jpg)
- [CICTE · Encuentro de travesaños con la reja](capturas/perimetros-azc-perimetro-cicte-antes-despues.jpg)
- [Fútbol 7 · Vuelta del cierre exterior](capturas/perimetros-azc-perimetro-futbol-7-antes-despues.jpg)
- [San Pablo y Eje 5 · Cambio de frente](capturas/perimetros-azc-perimetro-esquina-san-pablo-antes-despues.jpg)

### Cuajimalpa

- [Cuajimalpa · Perímetro general](capturas/perimetros-cuajimalpa-cuaj_perimetro_general-antes-despues.jpg)
- [Cuajimalpa · Portería y acceso vehicular de Vasco de Quiroga](capturas/perimetros-cuajimalpa-cuaj_porteria_vasco-antes-despues.jpg)
- [Cuajimalpa · Talud, andador y canchas](capturas/perimetros-cuajimalpa-cuaj_talud_canchas-antes-despues.jpg)
- [Cuajimalpa · Encuentro del andador lateral con la plaza y el Ágora](capturas/perimetros-cuajimalpa-cuaj_plaza_trasera-antes-despues.jpg)

### Iztapalapa

- [Perímetro · conjunto de Iztapalapa](capturas/perimetros-iztapalapa-perimetro-izt-conjunto-antes-despues.jpg)
- [Perímetro · Michoacán y caseta 4](capturas/perimetros-iztapalapa-perimetro-izt-michoacan-antes-despues.jpg)
- [Perímetro · La Purísima y NAO](capturas/perimetros-iztapalapa-perimetro-izt-purisima-antes-despues.jpg)
- [Perímetro · San Rafael Atlixco y caseta 6](capturas/perimetros-iztapalapa-perimetro-izt-san-rafael-antes-despues.jpg)
- [Perímetro · acceso vehicular El Gallito](capturas/perimetros-iztapalapa-perimetro-izt-gallito-antes-despues.jpg)
- [Andadores · explanadas de F, G y L](capturas/perimetros-iztapalapa-perimetro-izt-plazas-antes-despues.jpg)
- [Perímetro · quiebres del lindero sur](capturas/perimetros-iztapalapa-perimetro-izt-lindero-sur-antes-despues.jpg)

### Lerma

- [UAM Lerma · Pasos y caseta de Las Garzas](capturas/perimetros-lerma-garzas-antes-despues.jpg)
- [UAM Lerma · Borde académico y llegada](capturas/perimetros-lerma-academico-antes-despues.jpg)
- [UAM Lerma · Linde de Los Capulines](capturas/perimetros-lerma-capulines-antes-despues.jpg)

### Xochimilco

- [Calzada de las Bombas · acceso peatonal](capturas/perimetros-xochimilco-Acceso_Bombas_peatonal-antes-despues.jpg)
- [Calzada de las Bombas · acceso vehicular](capturas/perimetros-xochimilco-Acceso_Bombas_vehicular-antes-despues.jpg)
- [Calzada del Hueso · salida vehicular](capturas/perimetros-xochimilco-Acceso_Hueso_salida-antes-despues.jpg)
- [Calzada del Hueso · ingreso vehicular](capturas/perimetros-xochimilco-Acceso_Hueso_vehicular-antes-despues.jpg)
- [Calzada del Hueso · acceso peatonal](capturas/perimetros-xochimilco-Acceso_Hueso_peatonal-antes-despues.jpg)
- [Hacienda de los Morales · acceso de servicio](capturas/perimetros-xochimilco-Acceso_Hacienda_servicio-antes-despues.jpg)
- [Borde deportivo · reja, jardín y continuidad](capturas/perimetros-xochimilco-Borde_deportivo_Bombas-antes-despues.jpg)
- [Conexiones de circulación y estacionamientos](capturas/perimetros-xochimilco-Eje_Oriente_Xochimilco-antes-despues.jpg)
