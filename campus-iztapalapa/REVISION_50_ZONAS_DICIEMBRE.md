# Iztapalapa · revisión de 50 zonas, 4 de diciembre de 2026

Las anclas se consultan en [el modelo](model-data.js), [los trazos del perímetro](perimetro.js) y [los detalles fotográficos](arquitectura-fotografica.js). Las distancias y cotas corresponden al modelo. [Fuentes del campus](FUENTES.md).

Para ver la zona 25, abre `Abrir_visor.cmd` y, en **Cámara → Acercar a una zona**, elige **Perímetro · acceso vehicular El Gallito**. Desde la calzada de San Rafael Atlixco se ve el vado que cruza la banqueta y llega al distribuidor de la caseta 5. El selector ofrece 23 encuadres que cubren varias de las 50 zonas del inventario.

| Nº | Zona | Ancla local | Observación |
|---:|---|---|---|
| 1 | D · Aulas | `buildings[id=D].polygons[0]` | Galería sobre planta oblicua. |
| 2 | C · Aulas | `buildings[id=C].polygons[0]` | El cuerpo llega al terreno bajo la cubierta existente. |
| 3 | B · Aulas | `buildings[id=B].polygons[0]` | La escalera exterior y la galería dan frente a las aulas. |
| 4 | L · Biblioteca | `buildings[id=L].polygons[0]` | Los dos cuerpos inferiores llegan al suelo bajo el dintel. |
| 5 | M · Cafetería | `buildings[id=M_CAF].polygons[0]` | El comedor conserva su terraza y cubierta. |
| 6 | M · Servicios | `buildings[id=M].polygons[0]` | El cuerpo de servicios apoya en el terreno bajo la fachada norte. |
| 7 | G · Sala Cuicacalli | `buildings[id=G].polygons[0]` | El pórtico enlaza con la senda de la plaza. |
| 8 | T · Carlos Graef · CBI | `buildings[id=T].polygons[0]` | La retícula de fachada conserva su relación con el jardín. |
| 9 | AT · Anexo CBI | `buildings[id=AT].polygons[0]` | El zócalo del volumen sigue la huella del anexo. |
| 10 | AS · Anexo CBS | `buildings[id=AS].polygons[0]` | El encuentro inferior respeta el perímetro del anexo. |
| 11 | W · Laboratorios | `buildings[id=W].polygons[0]` | Se prolongó al terreno el cuerpo de laboratorios. |
| 12 | I · Laboratorio central | `buildings[id=I].polygons[0]` | La base del volumen central conserva su contorno. |
| 13 | P · Posgrado | `buildings[id=P].polygons[0]` | La fachada de posgrado llega a la superficie del predio. |
| 14 | A · Rectoría | `buildings[id=A].polygons[0]` | La base toca el terreno bajo el frente de Rectoría. |
| 15 | H · CSH (huella simplificada) | `buildings[id=H].polygons[0]` | La huella simplificada se conserva al completar su apoyo. |
| 16 | R · CBS/CBI | `buildings[id=R].polygons[0]` | El cuerpo CBS/CBI baja hasta el terreno. |
| 17 | E · Aulas | `buildings[id=E].polygons[0]` | Se conserva la escalera exterior de las aulas. |
| 18 | F · CSH | `buildings[id=F].polygons[0]` | El patio permanece dentro de la huella de CSH. |
| 19 | Campo norte | `courts[0]` | Se enrasó el campo y se desplazó su marcaje la misma distancia. |
| 20 | Recinto deportivo intermedio | `courts[1]` | La superficie queda a 12 mm del terreno del modelo. |
| 21 | Recinto deportivo sur del conjunto | `courts[2]` | Se enrasó el cuadrilátero conservando los cuatro vértices. |
| 22 | Acceso Michoacán | `caseta_4` | Vano peatonal de 6.4 m en el modelo. |
| 23 | Acceso de La Purísima | `nao` | Contacto de la banqueta con el umbral peatonal. |
| 24 | Acceso San Rafael Atlixco | `caseta_6` | Solera interior junto al borde de la banqueta. |
| 25 | Vado de El Gallito | `caseta_5` | La guarnición termina en cada ala del vado. El asfalto enlaza la calzada y la solera del acceso vehicular. |
| 26 | Andador desde Michoacán | `caseta_4_a_campus` | El tramo entre [945,256] y [931,271] conduce al cruce interior. |
| 27 | Andador desde NAO | `nao_a_explanada` | Paso por [979,473] hacia la biblioteca. |
| 28 | Andador de caseta 6 | `caseta_6_a_explanada` | Paso por [766,482] antes de la explanada. |
| 29 | Distribuidor vehicular | `caseta_5_distribuidor_vehicular` | Llega a [789,178] dentro del predio. |
| 30 | Eje de explanadas | `eje_de_explanadas` | Paso central por [882,438]. |
| 31 | Llegada a F | `umbral_F` | El ramal pasa por [845,395]. |
| 32 | Llegada a G | `portico_Cuicacalli` | El extremo llega a [866.15,411.83]. |
| 33 | Llegada a biblioteca | `portico_Biblioteca` | El extremo alcanza [840.5,491.9]. |
| 34 | Plaza anterior de F | `Atrio_F` | Superficie achaflanada entre los andadores. |
| 35 | Plaza de Cuicacalli | `Atrio_Cuicacalli` | Paño compartido por el ramal y el eje principal. |
| 36 | Distribuidor noreste de L | `Atrio_noreste_de_L` | Encuentro entre la llegada desde NAO y el eje. |
| 37 | Explanada sur de L | `Atrio_explanada_de_L` | Reúne las llegadas desde caseta 6 y el pórtico. |
| 38 | Cabecera norte | `cabecera_norte` | Frente de reja entre vértices 0 y 7. |
| 39 | Reja de Michoacán | `michoacan` | Cierre entre vértices 7 y 10. |
| 40 | Reja de La Purísima | `purisima` | Cierre entre vértices 10 y 22. |
| 41 | Lindero sur | `lindero_sur` | Quiebres del predio entre vértices 22 y 35. |
| 42 | Reja San Rafael Atlixco | `san_rafael_atlixco` | Cierre entre vértices 35 y 55. |
| 43 | Calzada de Michoacán | `Calzada_Michoacan` | Banda exterior que llega a la esquina con La Purísima. |
| 44 | Calzada de La Purísima | `Calzada_La_Purisima` | Franja fuera de la acera en el frente oriental. |
| 45 | Calzada de San Rafael Atlixco | `Calzada_San_Rafael_Atlixco` | Superficie exterior en el vado de El Gallito. |
| 46 | Teatro del Fuego Nuevo | `teatro-fuego-nuevo` | Acceso identificado en el frente del edificio B. |
| 47 | Frente mural poniente | `mural-poniente-e` | Paño mural de E con encuadre propio. |
| 48 | Jardín frente a T | `jardin-t` | El encuadre permite revisar la transición entre jardín y fachada. |
| 49 | Plataforma de las letras | `letras-explanada-l` | Zócalo de las letras SOY UAM junto a L. |
| 50 | Plazuela de la escultura naranja | `escultura-plaza-g` | Hito frente a la sala Cuicacalli. |

Desde la raíz del repositorio, `node campus-iztapalapa/verificar-perimetro.mjs` comprueba los dos GLB. En El Gallito mide el encuentro del asfalto con la calzada y el borde de la banqueta en nueve puntos transversales, separados un metro. También comprueba que la guarnición deja libre el paso en esos puntos.
