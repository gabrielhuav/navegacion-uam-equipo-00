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
