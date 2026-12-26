# Lluvia y Metrobús en los visores UAM

En el visor principal de Pages, abre **Tráfico y Metrobús** para ajustar la simulación en Azcapotzalco. El botón **Ruta** abre el planificador en las cinco unidades. Sus trayectos se mantienen al cambiar de 2D a 3D. [Alcance por versión](publicacion/0.6.1/PUBLICACION.md)

Abre el `Visor_UAM_autonomo.html` de la unidad o el visor servido por el proyecto. En **Ambiente → Lluvia** puedes elegir **Tiempo real**, **Seco** o **Lluvia** y combinarlo con **Día**, **Noche** o el deslizador solar de la unidad.

**Tiempo real** consulta las condiciones meteorológicas modeladas cada 15 minutos mientras el visor está a la vista. La hora que aparece junto al estado corresponde a la estimación local de Open-Meteo. La consulta emplea las coordenadas fijas de la unidad, comparte el criterio de lluvia líquida con la app y funciona sin clave para el uso académico. Si falla, el panel muestra el error y siguen disponibles los dos modos manuales. [Documentación de Open-Meteo](https://open-meteo.com/en/docs) · [Condiciones de uso](https://open-meteo.com/en/terms).

## Azcapotzalco

En **Metrobús Línea 6** del visor web y de iOS se puede acercar la cámara a UAM Azcapotzalco o Ferrocarriles Nacionales y ver pasar un autobús. La simulación empieza con un paso alternado cada 30 segundos y ofrece un intervalo ajustable de 30 a 120 segundos. El visor completo conserva el modo con horario de referencia. Tocar un autobús abre la ficha sobre la futura integración en tiempo real y permite enviar sugerencias por correo.

El trazado utiliza dos carriles sobre el Eje 5 Norte de la maqueta, al exterior del predio, y representa los sentidos hacia El Rosario y Villa de Aragón. Las ventanas semanales proceden de las salidas publicadas de ambas cabeceras. La posición del vehículo, la frecuencia seleccionada y su recorrido de 58 segundos son parte de la simulación. Para planificar un viaje se debe consultar al operador, especialmente cuando hay festivos o modificaciones de servicio. [Rutas y horarios oficiales](https://metrobus.cdmx.gob.mx/dependencia/acerca-de/rutas) · [Ficha técnica de la Línea 6](https://metrobus.cdmx.gob.mx/dependencia/acerca-de/fichas-tecnicas).

La escena muestra los dos sentidos de Eje 5 Norte, los carriles exclusivos junto a los andenes, tráfico general y accesos peatonales esquemáticos. Las estaciones se colocan a partir de los puntos y andenes de OpenStreetMap. Street View se consultó para reconocer visualmente el aspecto de los vehículos, el andén, el cruce y el puente. Los modelos se construyeron con geometría propia. [UAM Azcapotzalco en OSM](https://www.openstreetmap.org/way/1490821375) · [Ferrocarriles Nacionales en OSM](https://www.openstreetmap.org/way/1490793012) · [Cruce de Eje 5 Norte en Street View](https://www.google.com/maps?cbll=19.5039372,-99.1832522&cbp=0,235,,,&layer=c) · [Ferrocarriles Nacionales en Street View](https://www.google.com/maps?cbll=19.5048222,-99.1884749&cbp=0,75,,,&layer=c).

### Tráfico de Azcapotzalco

El corredor incluye el entronque con Av. San Pablo, su acceso vehicular de Puerta 5 y el paso peatonal a la estación UAM Azcapotzalco. La ubicación de señales, las velocidades y las fases son parte de la simulación. En el iPhone, **Ajustes → Tráfico · 3D de Azcapotzalco** permite elegir **Apagado**, **Bajo**, **Medio** o **Alto** y controlar por separado las motos, las maniobras del estacionamiento, la visibilidad de los semáforos, los peatones y los vehículos estacionados. **Bajo** es el valor inicial. El visor web ofrece los mismos controles. El Metrobús arranca activado y conserva su propio intervalo. Con los semáforos ocultos, los cruces siguen respetando las fases de la simulación.

El cruce de San Pablo tiene cuatro brazos y combina trayectos rectos y giros. Cada vehículo elige entre sus salidas al iniciar otro recorrido. El vado V2 sigue la cadencia de una maniobra por cada 20 autos que pasan por su acceso, con espera cuando la ocupa un peatón. [Entronque en OpenStreetMap](https://www.openstreetmap.org/node/271524135)

Cada autobús simulado se detiene tres segundos junto al andén. Desde la estación UAM Azcapotzalco, quien va al campus llega por la Puerta 5 peatonal de San Pablo. Desde Ferrocarriles Nacionales, puede ir a la acera opuesta o a la Puerta 6 peatonal sobre Eje 5 Norte. Las rutas interiores toman tramos de la red existente y la escena reutiliza las figuras al terminar el recorrido. **Densidad peatonal** es independiente de **Nivel de tráfico**. [Accesos descritos por la UAM](https://revistatd.azc.uam.mx/index.php/rtd/article/download/65/158/261#page=9)

Las puertas peatonales 5 y 6 empiezan abiertas. En iOS se pueden cerrar en **Ajustes → Accesos · Simulación de Azcapotzalco** y encuadrar desde el menú **Metrobús L6**. La vista web ofrece los interruptores y **Ver acceso**. Al entrar, los pasajeros se detienen junto a vigilancia y muestran una credencial ficticia. Si se cierra una puerta ocupada, el peatón termina de cruzar. Un peatón que espera durante 18 segundos cambia su destino al exterior. **Puerta 7 · Ferrocarriles** encuadra la caseta y la pluma vehicular existentes en la maqueta. La simulación de accesos usa casetas y conexión peatonal de Puerta 6 esquemáticas. [Plano de Protección Civil de la UAM](https://www.azc.uam.mx/docs/proteccioncivil/PlanoPuntosReunionUAMA.pdf)

**Vigilancia** ofrece **Apagada**, **Automática (2 o 3)**, **2 por caseta** y **3 por caseta**. En automático se elige la cantidad de cada caseta al cargar la escena. Los vigilantes alternan caminata y pausas en su área. En San Pablo, un vigilante recorre ambos costados por detrás de la caseta. Si llega un visitante, el responsable vuelve al puesto, se gira hacia él y le atiende antes de retomar la ronda. Con vigilancia apagada, el visitante sigue sin la pausa de credencial. **Ajustes → Clima e iluminación** reúne los modos de lluvia y de día/noche del iPhone.

El visor completo, GitHub Pages y el iPhone generan los mismos 220 autos estacionados a partir de los cajones del modelo y comparten las posiciones de motos y autobuses estacionados. Su ocupación es ilustrativa.

## Capturas

Misma cámara en Azcapotzalco con tiempo seco y lluvia manual diurna. La última imagen muestra lluvia y alumbrado nocturno.

| Seco | Lluvia de día | Lluvia de noche |
| --- | --- | --- |
| ![Campus seco y de día](capturas/entorno-azc-seco.jpg) | ![Lluvia sobre el campus durante el día](capturas/entorno-azc-lluvia.jpg) | ![Lluvia sobre el campus con luminarias de noche](capturas/entorno-azc-noche-lluvia.jpg) |

Eje 5 Norte desde la cámara del visor, antes y durante la demostración hacia El Rosario.

| Antes del paso | Metrobús en circulación |
| --- | --- |
| ![Eje 5 Norte sin Metrobús](capturas/entorno-azc-eje5.jpg) | ![Metrobús pasando por el Eje 5 Norte](capturas/entorno-azc-metrobus.jpg) |

## Comprobaciones

- `node verificar-entorno-uam.mjs` valida la consulta de las cinco unidades, las condiciones de lluvia, las ventanas de servicio por día, el trazado exterior de ambos carriles y la capa de simulación.
- `node verificar-alumbrado-uam.mjs` verifica Día y Noche, las posiciones de alumbrado, los GLB y la vista diurna del plano.
- Se abrieron los cinco visores autónomos en Chromium y se comprobaron las capturas seco/lluvia, el cambio Día/Noche, la respuesta automática y el retorno a controles manuales cuando falla la consulta. Se comprobó la frecuencia predeterminada, el reloj fuera de horario y la demostración del Metrobús en Azcapotzalco.
- La lluvia y los vehículos animados se dibujan en la escena del visor. Se pueden capturar en una vista y se omiten al exportar el plano 2D y los GLB.

## Compilaciones de la app

La vista iOS de GitHub Pages comparte con la app el motor Three.js, los PNG y GLB de los cinco campus, sus georreferencias y los datos de entorno. El botón **Vista de iOS** de cada maqueta abre ese renderizador. En Android, Filament carga los GLB canónicos de las maquetas detalladas. Los tres visores toman como referencia el mismo recorrido simulado y la misma clasificación de lluvia líquida.

XCUITest comprobó en un iPhone 18 Pro simulado con iOS 27.0 que la Release carga los planos y modelos de las cinco sedes. En Azcapotzalco se eligieron **Seco** y **Lluvia** en 2D, después **Noche** y **Ver pasar un autobús** en 3D. [Lluvia en el plano](capturas/ios-azc-lluvia.jpg) · [Metrobús en modo Noche](capturas/ios-azc-noche-metrobus.jpg)

El APK Salones UAM Prueba compiló con `:shared:testAndroidHostTest` y se ejecutó en un Pixel 9 emulado con Android 16. Se recorrieron los cinco planos y modelos. En Azcapotzalco se alternaron seco y lluvia y se abrió la demostración del Metrobús en Noche. La prueba de aquella entrega conservó 109 destinos. La [nueva auditoría](AUDITORIA_RUTAS.md) incorpora cuatro destinos más en Azcapotzalco y actualiza el verificador.
