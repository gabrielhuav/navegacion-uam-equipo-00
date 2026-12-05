# Cuajimalpa · 50 zonas revisadas en diciembre de 2026

Lectura del modelo local desde Vasco de Quiroga hasta el ágora. Las medidas pertenecen a la maqueta. Las fuentes fotográficas y sus límites constan en [la primera revisión](REVISION_POR_ZONAS.md), [la segunda revisión](SEGUNDA_REVISION_POR_ZONAS_2026-11-28.md) y [el estudio del perímetro](PERIMETRO_Y_CONEXIONES_2026-11-28.md).

| Nº | Zona | Ancla en la fuente | Observación |
|---:|---|---|---|
| 1 | Aproximación de la avenida | [app.js](app.js) · `Aproximacion_exterior_Vasco` | El firme exterior llega al umbral con el mismo ancho de 6.1 m. |
| 2 | Umbral rodado de Vasco | [app.js](app.js) · `Umbral_vehicular_Vasco_de_Quiroga` | El canto del umbral baja hasta el predio. |
| 3 | Reja del frente | [perimetro.js](perimetro.js) · `Reja_frente_Vasco_de_Quiroga` | El anillo reserva el hueco de la portería. |
| 4 | Aleta de acceso | [perimetro.js](perimetro.js) · `Aletas_exteriores_porteria_Vasco` | Su generación depende de la posición de la portería editable. |
| 5 | Plataforma de portería | [app.js](app.js) · `Explanada_porteria` | La losa de acceso mide 32 por 13 m en el modelo. |
| 6 | Tótem | [app.js](app.js) · `Torre_porteria_terracota` | El fuste queda entre las alas grises. |
| 7 | Filtro peatonal | [app.js](app.js) · `Cubierta_filtro_peatonal` | La cubierta se apoya sobre la alineación de columnas. |
| 8 | Caseta | [app.js](app.js) · `Caseta_porteria` | El volumen de control se sitúa a un lado del filtro. |
| 9 | Andador de llegada a canchas | [app.js](app.js) · `Andador_peatonal_aproximado` | El canto llega al suelo a lo largo de los quiebres. |
| 10 | Ramal del auxiliar | [app.js](app.js) · `Union_interior_porteria_camino_en_medio` | La banda roja enlaza el andador con la franja central. |
| 11 | Vialidad poniente | [app.js](app.js) · `camino_poniente` | La cara de rodadura queda a .31 m y sus flancos penetran el suelo. |
| 12 | Muro de contención poniente | [perimetro.js](perimetro.js) · `Muro_poniente_de_contencion_aproximado` | La altura cambia con la posición longitudinal del tramo. |
| 13 | Patio de autos norte | [app.js](app.js) · `Patio_norte_concreto` | La superficie alcanza .317 m bajo la fila de autos. |
| 14 | Encuentro patio-calzada | [app.js](app.js) · `Junta_de_calzada_y_patio_norte` | Un paño de seis vértices resuelve el cambio de superficie. |
| 15 | Paño este del patio | [app.js](app.js) · `Pano_norte_este` | El borde sur llega a la coordenada local −151.97. |
| 16 | Pie sur del auxiliar | [app.js](app.js) · `Pano_norte_sur_auxiliar` | La franja oblicua sigue la cara del volumen. |
| 17 | Fútbol rápido | [app.js](app.js) · `Muro_tableros` | El muro segmentado acompaña las esquinas redondeadas. |
| 18 | Franja entre canchas | [app.js](app.js) · `camino_en_medio` | El andador conserva su ancho editable y gana apoyo continuo. |
| 19 | Fútbol grande, cabecera de fondo | [app.js](app.js) · `Red_fondo` | La red de fondo se coloca según el extremo configurado. |
| 20 | Fútbol grande, cabecera de explanada | [app.js](app.js) · `Malla_cabecera_junto_explanada` | El cierre bajo queda dentro del margen de césped. |
| 21 | Cancha de básquetbol | [app.js](app.js) · `Losa_concreto_cancha` | La losa queda debajo del tablero y los postes. |
| 22 | Frontón | [app.js](app.js) · `Pretil_y_zocalos_fronton` | El pretil distingue la cubierta junto a la cancha grande. |
| 23 | Banda de cabecera deportiva | [app.js](app.js) · `Pavimento_rojo_cabecera` | El paño rojo ocupa un extremo de la explanada. |
| 24 | Paño de reunión | [app.js](app.js) · `Punto_de_reunion` | El símbolo agrupa las flechas sobre pavimento. |
| 25 | Paño reticulado claro | [app.js](app.js) · `Juntas_menudas_explanada` | Las juntas se dibujan por encima del acabado base. |
| 26 | Encuentro explanada–vialidad | [app.js](app.js) · `Remate_a_ras_explanada_y_vialidad` | El relleno conserva la transición de .35 a .31 m. |
| 27 | Hombro del retorno | [app.js](app.js) · `Hombro_mineral_del_retorno` | La grava ocupa el borde exterior de la curva. |
| 28 | Pie del montecito | [app.js](app.js) · `Pie_ajardinado_entre_retorno_y_montecito` | La franja vegetal recibe el hombro mineral. |
| 29 | Descanso bajo de la escalera | [app.js](app.js) · `Descanso_inferior_escalera_montecito` | El remate depende de la distancia al borde de la cancha. |
| 30 | Descanso alto de la escalera | [app.js](app.js) · `Descanso_superior_escalera_montecito` | El enlace toma la altura del sendero superior. |
| 31 | Andador de la meseta | [app.js](app.js) · `Andador_montecito` | El trazado sigue el relieve y conserva su espesor local. |
| 32 | Límite oriental | [perimetro.js](perimetro.js) · `Cerco_sobre_borde_del_talud` | Los 129 postes principales penetran de 5,28 a 7,09 cm en la superficie del terreno en ambos GLB. Los barrotes siguen el relieve y los travesaños cambian de pendiente con él. |
| 33 | Banqueta de Torre III | [app.js](app.js) · `banqueta_frente_sede` | La extrusión del andador alcanza ahora el predio. |
| 34 | Atrio exterior | [app.js](app.js) · `Atrio_exterior_Torre_III` | La losa reproduce el quiebre de la fachada. |
| 35 | Pie de la cancelería | [app.js](app.js) · `Faldon_al_pie_de_la_canceleria` | El acabado junto al vidrio se recorta sobre el frente. |
| 36 | Galerías bajas del frente | [app.js](app.js) · `Pasamanos_rojos_galerias_frente` | Los pasamanos marcan las galerías por encima de la llegada. |
| 37 | Frente superior acristalado | [app.js](app.js) · `Vidrio_modulado_superior` | Los módulos separan las bandas del edificio. |
| 38 | Costado poniente de Torre III | [app.js](app.js) · `Vanos_y_galerias_costado_poniente` | Los huecos siguen la dirección oblicua del costado. |
| 39 | Azotea de Torre III | [app.js](app.js) · `Lucernario_vidrio` | Los lucernarios longitudinales quedan sobre el zócalo de cubierta. |
| 40 | Andador lateral de la sede | [app.js](app.js) · `andador_lateral` | La extrusión a inglete cierra los cambios de rumbo hasta el suelo. |
| 41 | Llegada lateral a la plaza | [app.js](app.js) · `Union_andador_lateral_plaza_trasera` | El ramal termina junto a la plaza ajustando el desplazamiento de la sede. |
| 42 | Celosía de la plaza | [app.js](app.js) · `Marco_celosia` | El bastidor y el vidrio se escalonan detrás del marco. |
| 43 | Plaza de las letras | [plaza_trasera.js](plaza_trasera.js) · `Letras_soy_uam` | Las letras ocupan una base propia junto al pavimento. |
| 44 | Zona de jardineras circulares | [plaza_trasera.js](plaza_trasera.js) · `Jardinera_banca_circular` | Las bancas se apoyan en la cota de la plaza. |
| 45 | Andador sur de la plaza | [plaza_trasera.js](plaza_trasera.js) · `Andador_sur` | El contorno propio separa el andador del paño principal. |
| 46 | Costado de setos y mesas | [plaza_trasera.js](plaza_trasera.js) · `Costado_setos_y_mesas` | La malla del costado limita el conjunto. |
| 47 | Foro del ágora | [agora.js](agora.js) · `Foro_piso` | El piso reúne la superficie del foro y su banda roja. |
| 48 | Gradas del ágora | [agora.js](agora.js) · `Gradas_concreto` | Los cantos de los escalones se distinguen del concreto. |
| 49 | Terraza del ágora | [agora.js](agora.js) · `Terraza_pasto` | La superficie superior comparte malla con su talud. |
| 50 | Escalera lateral del ágora | [agora.js](agora.js) · `Escalera_lateral_agora_y_andadores` | Los peldaños y el sendero se integran en una malla. |

Los tramos sobre suelo plano usan ahora la misma base de .095 m que el patio norte. La cara del predio está a .10 m. Antes, la base de los andadores editables quedaba a .15 m, cinco centímetros por encima del predio, y los ramales de enlace tenían .12 m de espesor. El ajuste mueve vértices inferiores de las caras existentes. En el montecito se conserva el espesor local porque el sendero sigue el relieve.
