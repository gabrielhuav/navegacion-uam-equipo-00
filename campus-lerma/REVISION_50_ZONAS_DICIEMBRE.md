# Revisión de 50 zonas de UAM Lerma

4 de diciembre de 2026. Las 50 coordenadas (x, z) coinciden con sus anclas en el croquis local, redondeadas a una décima. Para edificios y canchas se usa el primer vértice de la huella. Para plataformas y estacionamientos se usa la primera esquina del rectángulo, antes de girarlo. Los puntos `site` pertenecen al lindero de referencia y el cierre modelado discurre 1,65 m hacia el interior. La nomenclatura corresponde al mapa UAML de septiembre de 2026. [Datos del modelo](model-data.js) · [Fuentes y alcance](FUENTES.md).

Los dos GLB conservan los 20 identificadores de edificio y sus 31 plantas modeladas respecto de la versión `1b6ff90`. En cada exportación se comprobó la continuidad de la solera de A2 con 505 sondeos y la apertura del canto norte del cruce A–B con 303. En Los Capulines, siete piezas rectas dejaban huecos en el borde exterior de los siete giros. La cinta cerrada cubre esos huecos y conserva el interior del circuito abierto. Por archivo se comprobaron 1.019 puntos del eje y 21 secciones de 2,20 m de ancho. El trazado del sendero es aproximado y su transitabilidad sigue pendiente de comprobación en campo.

| Nº | Zona | Ancla | x, z | Observación |
|---:|---|---|---|---|
| 1 | A1 · Aulas y espacios colaborativos | OSM 374595634 | 508.3, 255.8 | Una planta: OSM + galería oficial; altura aproximada |
| 2 | A7 · Salón de usos múltiples | OSM 374595642 | 601.9, 255.1 | Una planta: OSM + galería oficial; altura aproximada |
| 3 | A4 · Laboratorios CBS | OSM 449480557 | 553.9, 254.3 | Una planta: OSM + galería oficial; altura aproximada |
| 4 | A6 · Laboratorios y servicios | OSM 449480559 | 592.7, 256.8 | Una planta: OSM + galería oficial; altura aproximada |
| 5 | A3 · Aulas de tecnología | OSM 449480561 | 529.1, 255.3 | Una planta: OSM + galería oficial; altura aproximada |
| 6 | CASETA · Vigilancia del acceso | OSM 449480562 | 514.7, 219.0 | Se conserva el umbral hacia el paso peatonal occidental. |
| 7 | B6 · Comedor | OSM 1287820350 | 715.4, 246.7 | Una planta: OSM + galería oficial; altura aproximada |
| 8 | B5 · Laboratorios y Servicio Médico | OSM 1287820351 | 691.7, 245.9 | Una planta: OSM + galería oficial; altura aproximada |
| 9 | B4 · Servicios Auxiliares y laboratorios | OSM 1287820352 | 667.2, 245.7 | Una planta: OSM + galería oficial; altura aproximada |
| 10 | B3 · Centro de Cómputo | OSM 1287820353 | 642.5, 245.6 | Una planta: OSM + galería oficial; altura aproximada |
| 11 | B1 · Laboratorios CBI | OSM 1287820354 | 626.8, 245.7 | Una planta: OSM + galería oficial; altura aproximada |
| 12 | B2 · Biblioteca, laboratorios y cultura | OSM 1287820355 | 628.4, 288.9 | La huella llega al lado norte de la plataforma sur. |
| 13 | B7 · Deportes y vestidores | OSM 1287820356 | 716.2, 296.4 | La huella se superpone parcialmente con el extremo oriental de la plataforma sur. |
| 14 | F · Cuerpos bajos · antes O | OSM 1287820360 | 955.9, 155.4 | El andador gira junto al retorno del cuerpo bajo. |
| 15 | G · Aulas y Rectoría · antes P | OSM 1287820361 | 1058.8, 155.9 | El pórtico da a la explanada del letrero. |
| 16 | A5 · Laboratorios de docencia | OSM 1288125402 | 574.7, 255.3 | Una planta: OSM + galería oficial; altura aproximada |
| 17 | A2 · Laboratorios, bioterio y medios | OSM 1288125403 | 503.4, 289.2 | La solera cubre la junta de 0,96 a 1,93 m a lo largo de los 79,24 m de la pared sur. Su cara superior queda a la cota de la plataforma. |
| 18 | C · CIFE CBS · habilitación por confirmar | buildings / C | 771.0, 151.3 | Estimación volumétrica, pendiente de sección/plano de obra y campo |
| 19 | D · CIFE CSH · habilitación por confirmar | buildings / D | 827.8, 166.0 | Estimación volumétrica, pendiente de sección/plano de obra y campo |
| 20 | E · CIFE CBI · habilitación por confirmar | buildings / E | 883.4, 181.7 | Estimación volumétrica, pendiente de sección/plano de obra y campo |
| 21 | Plataforma norte de aulas | paths[0] | 501.5, 238.5 | Losa longitudinal frente a los frentes B. |
| 22 | Plataforma sur de aulas | paths[1] | 501.0, 301.5 | El borde norte recibe el nuevo encuentro con A2. |
| 23 | Cruce transversal A-B | paths[2] | 623.9, 243.7 | El canto de la plataforma norte termina a ambos lados del cruce. El pavimento continúa a la misma cota en los 5,253 m de la abertura. |
| 24 | Estacionamiento occidental | parking[0] | 577.7, 225.3 | Se conserva su superficie y orientación registrada. |
| 25 | Estacionamiento frente a F | parking[1] | 986.9, 192.8 | La esquina identifica el rectángulo de origen. El pavimento exportado gira 45° alrededor de su centro. |
| 26 | Estacionamiento oriental | parking[2] | 1192.3, 205.4 | Se conserva su superficie y orientación registrada. |
| 27 | Cancha occidental | courts[0] | 716.4, 261.1 | El borde oeste de la cancha sobresale 1,58 m de la proyección de la cubierta curva en el modelo. |
| 28 | Cancha oriental bajo cubierta | courts[1] | 736.9, 261.1 | La huella se mantiene dentro del conjunto deportivo cubierto. |
| 29 | Campo contiguo a vestidores | courts[2] | 761.6, 241.6 | Polígono mayor al este de las dos canchas contiguas. |
| 30 | SOY uam · explanada G | soy_uam | 1128.8, 190.7 | Galería oficial AJG_1470, posición aproximada en explanada. |
| 31 | Observatorio de aves · aprox. | aves | 1205.0, 600.4 | Mapa 2026, posición esquemática; pabellón/altura sin modelar. |
| 32 | Espacio lúdico · aprox. | ludico | 1157.7, 401.9 | Mapa 2026, posición esquemática. |
| 33 | Kiosco · aprox. | kiosco | 600.3, 237.4 | Mapa 2026, posición esquemática. |
| 34 | Producción agrícola · aprox. | huerto | 837.2, 261.6 | Referencia esquemática del mapa 2026; no huella de invernadero medida. |
| 35 | Llegada vehicular de Las Garzas | circuito_interior.points[0] | 497.8, 234.3 | El ancla identifica el inicio del eje de referencia. La calzada exportada arranca en el centro del vano vehicular, a z = 231,94 m. |
| 36 | Curva del circuito al sur de E | circuito_interior.points[4] | 910.2, 230.1 | El eje cambia de dirección hacia el conjunto F–G. |
| 37 | Terminal oriental del circuito | circuito_interior.points[7] | 1230.7, 229.0 | El eje termina junto al estacionamiento oriental. |
| 38 | Codo de la vialidad norte | vialidad_norte.points[1] | 932.3, 138.1 | La calzada gira a z = 143,0 m, 4,86 m al sur del codo de referencia, a la misma coordenada x. |
| 39 | Quiebre del andador frente a F | andador_F_G.points[2] | 984.3, 188.1 | Giro desde el tramo diagonal hasta el frente de G. |
| 40 | Extremo del andador frente a G | andador_F_G.points[3] | 1180.3, 186.5 | Eje peatonal existente próximo a la explanada. |
| 41 | Esquina noroeste del predio | site[0] | 498.6, 131.6 | Encuentro del cierre occidental con el norte. |
| 42 | Esquina suroeste del sector académico | site[3] | 495.2, 329.2 | Cambio del lindero occidental al tramo sur de aulas. |
| 43 | Inicio de la linde natural | site[6] | 992.2, 336.5 | El cierre académico cede paso al límite representado a ras de suelo. |
| 44 | Esquina suroeste de Los Capulines | site[10] | 988.4, 648.5 | Quiebre hacia la linde sur de la reserva. |
| 45 | Esquina sureste de Los Capulines | site[11] | 1277.8, 645.7 | Encuentro de los linderos sur y este. |
| 46 | Curva nororiental del predio | site[13] | 1271.1, 146.3 | Remate de la recta oriental antes del arco al norte. |
| 47 | Cierre del sendero interpretativo | nature.trail[0] | 1079.4, 251.1 | El primer vértice coincide con el último. La cinta une el retorno norte con el tramo occidental y cubre la cuña que quedaba en el cierre. |
| 48 | Giro suroccidental del sendero | nature.trail[2] | 1086.2, 615.7 | La cinta enlaza el tramo occidental con la recta sur. El borde exterior queda cubierto en el giro. |
| 49 | Curva suroriental del sendero | nature.trail[3] | 1219.7, 615.7 | El pavimento continúa desde la recta sur hasta el tramo diagonal hacia el noreste, incluida la esquina exterior. |
| 50 | Retorno nororiental del sendero | nature.trail[5] | 1248.6, 286.8 | La cinta cubre la junta del tramo oriental con el retorno hacia el noroeste. |
