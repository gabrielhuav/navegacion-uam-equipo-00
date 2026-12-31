# Salones UAM · continuidad del trabajo

## Estado de los PR y reparto del trabajo

**Actualizado el 31 de diciembre de 2026.** Queda un solo PR abierto, el [28](https://github.com/gabrielhuav/navegacion-uam-equipo-00/pull/28), en la rama `revision/xyz-cuatro-unidades` y hacia `main`. **Gabriel decidió dejarlo abierto y al día: no lo fusiones sin que lo pida.** Contiene todo `main`, la app 0.6.2 (14) y las cinco unidades. De esa rama sale la única versión publicada en Pages.

| PR | Estado | Motivo |
| --- | --- | --- |
| [28](https://github.com/gabrielhuav/navegacion-uam-equipo-00/pull/28) | Abierto | Es la rama de trabajo de todo el proyecto. |
| [25](https://github.com/gabrielhuav/navegacion-uam-equipo-00/pull/25) | Cerrado sin fusionar | Sus arreglos se pasaron a mano al 28, como se explica abajo. |
| [24](https://github.com/gabrielhuav/navegacion-uam-equipo-00/pull/24) | Cerrado sin fusionar | El 28 ya trae la separación del IPN, la red de Iztapalapa y los arreglos de Android en una versión posterior (`b30699d`, `84a7c48`, `d468011`). Sólo diferían textos de las tiendas. |
| [27](https://github.com/gabrielhuav/navegacion-uam-equipo-00/pull/27) | Cerrado sin fusionar | Sus textos describían la 0.6.1. El 28 tiene la versión posterior. |

### Qué se pasó del PR 25

- **Árboles y canchas:** ningún tronco observado queda sobre una cancha en las cinco unidades, y salieron los que atravesaban las cubiertas de Xochimilco (`vedado` en `vida.plantar()`). Quedan dos por revisar en Azcapotzalco, junto a la marquesina de P1 y la azotea de P2. Aquí el árbol junto a una cancha no se quita: su copa se hace más chica o el tronco se aparta hasta 1.5 m. Por eso se conservan casi todos: Azcapotzalco 992 → 970, Cuajimalpa 53, Iztapalapa 2,152 → 2,151, Lerma 1,590 → 1,588 y Xochimilco 1,829 → 1,812.
- **Cámaras de Azcapotzalco:** se quitan 14 árboles cuya copa tapaba por completo una vista fija.
- **Tonos de azotea:** `tonoAzotea()` en `campus/acabado-vista.js`.
- **Aviso de copyright** de Gabriel también en las vistas de detalle de Azcapotzalco. En el recorrido a pie sigue sólo el rótulo de la esquina.
- **Piezas sin apoyo:** postes del barandal de la rampa de W, soportes de la tubería de P3 y soporte del panel de las luminarias de Lerma.
- **Informes:** están en [docs/revision-zonas-2](../docs/revision-zonas-2/).

Quedaron fuera dos cosas que cambian archivos de la app:

- Los GLB `UAM_*.glb` del repositorio no incluyen todavía los postes y soportes nuevos. Expórtalos desde el visor en un navegador cuando la app lleve el mapa nuevo.
- Tres árboles de `campus-cuajimalpa/campus_editado.json` que el PR 25 movía de 2 a 3 m: (−10.3, −125.3) a (−7.3, −125.3), (−10.6, −103.5) a (−8.6, −103.5) y (−15.5, −83.8) a (−17.5, −83.8). En el visor casi no se nota y obligaría a cambiar el plano 2D.

### Si algún día se fusiona el PR 28

1. `main` exige la aprobación de otra persona, también cuando el PR es del dueño, y sólo admite *squash*: todos los commits quedan como uno.
2. Al entrar a `main`, `.github/workflows/pages.yml` publica `mapas/` en `gh-pages`.
3. La única prueba en rojo es la [ruta de G a A](#para-la-app-prueba-de-la-ruta-g-a-a), que se corrige en la app.

### Quién trabaja en qué

Las dos ramas salen de `revision/xyz-cuatro-unidades` y regresan a ella.

| Rama | Quién | Carpetas |
| --- | --- | --- |
| `trabajo/app` | Gabriel, desde su computadora | `app-kmp/`, `app-flutter/` y las fichas de App Store y Google Play |
| `trabajo/carros` | Claude | `carros/`, y el tráfico en `campus/` y `campus-<unidad>/` |

### Ramas que ya se pueden borrar

El 30 de diciembre de 2026 se comprobó una por una que su contenido está en `main`, en `gh-pages` o en el PR 28. Gabriel pidió borrarlas, pero GitHub rechazó el borrado desde la sesión de Claude (error 403). Este comando las borra desde su computadora:

```bash
git push origin --delete feature/azc-realismo feature/p1-ubicacion feature/uam-revision-campus feature/web-github-pages release/0.6.1 fix/ios-campus-0.6.1-15 trabajo/android-0.6.2 trabajo/revision-2500-zonas feature/p2-campus feature/p2-temas feature/p2-p3-unidades-rutas feature/10-esculturas feature/p2-p3-escom feature/p4-reconocer-escom claude/peaceful-brahmagupta-glqwpo deploy/uam-500-zonas chore/separar-salones-ipn docs/tiendas-y-rutas-uam feature/revision-zonas-2
```

Para recuperar una: `git fetch origin <commit>` y `git branch <nombre> <commit>`.

| Rama | Último commit | Dónde quedó |
| --- | --- | --- |
| `feature/azc-realismo` | `c6d6e77894138c8a647020f88ba7d99a897266c3` | PR 28 |
| `feature/p1-ubicacion` | `92419f7b3aa2c8c4788deeb076c1889feb4062ba` | PR 28 |
| `feature/uam-revision-campus` | `c7addcab7520a506089d67b7b995d624d80a7f3e` | PR 28 |
| `feature/web-github-pages` | `bcfe4e08bdf6299ace5bfc6c27a2dbdce959d2bd` | PR 28 |
| `release/0.6.1` | `5f1a996669e010e9392a09a0d332b365009838d9` | PR 28 |
| `fix/ios-campus-0.6.1-15` | `49b030d48c3054dd788e819d9f6f8b8c2d3e61ff` | PR 28 |
| `trabajo/android-0.6.2` | `49b030d48c3054dd788e819d9f6f8b8c2d3e61ff` | PR 28 |
| `trabajo/revision-2500-zonas` | `4229e9feb0718861f8211f6046d413f829e8f566` | PR 28 |
| `feature/p2-campus` | `09ba11eab9ddd5cfbf0b303e83608ffe5cb88899` | `main`, PR 8 |
| `feature/p2-temas` | `5789edff54836c2d75ad6896d14707db1ea69e06` | `main`, PR 8 |
| `feature/p2-p3-unidades-rutas` | `6c24b2d5a5b01f9c91ebc4ad2e501ecd8875cc27` | `main`, PR 8 |
| `feature/10-esculturas` | `357b586e30d70f770dac1899ed94483407980912` | `main`, PR 11 |
| `feature/p2-p3-escom` | `9975b38bf0c0f20732f7a4671591527821ba6233` | `main`, PR 19 |
| `feature/p4-reconocer-escom` | `63fef73c4bbc7cd44cce71d690cc58ac024d33d8` | `main`, PR 19 |
| `claude/peaceful-brahmagupta-glqwpo` | `6c3365a69acbd008d218e880a7518692a41fb7fb` | `main`, PR 13 y 21 |
| `deploy/uam-500-zonas` | `6cb0696546d4378cea89a028c9f81ab739c351d5` | `gh-pages`, PR 26 |
| `chore/separar-salones-ipn` | `121240358c06f981c13d20d7ce37b737d9681d38` | PR 28, en versión posterior (PR 24) |
| `docs/tiendas-y-rutas-uam` | `ca4468e7e9954183652cf23d58611594d9b4ffb6` | PR 28, en versión posterior (PR 27) |
| `feature/revision-zonas-2` | `2fae40474cd53dd1f4ea8b60e50942398ae64ce2` | PR 28, pasado a mano (PR 25) |

Se quedan `main`, `gh-pages`, `revision/xyz-cuatro-unidades`, `trabajo/carros` (su contenido ya está en la del PR 28; ahí sigue lo que se haga de los carros), `Edificio-T` (trabajo de un compañero) y `feature/p4-buscar-salon-borrador`, que nunca se fusionó.

### Dónde está el código de los carros

Gabriel quiere llevarlo a otros proyectos, así que desde el 31 de diciembre de 2026 vive en su propia carpeta: [`carros/`](../carros/README.md). No depende de ningún campus y **es la misma carpeta en Salones UAM y en Salones IPN**: se cambia en uno, se copia completa al otro y `node carros/verificar.mjs ../otro-repo/carros` avisa si dejaron de ser iguales.

Hay **1359 diseños** (1141 autos y camionetas, 64 trolebuses, autobuses y micros, 61 motos, 49 camiones y 20 tráileres, más 24 patrullas, ambulancias y camionetas de servicio), además de 24 taxis y peseras de varias épocas y 5 patrullas con los colores de otra corporación, que son variantes y no se cuentan. Los de servicio ([`carros/autos-servicio.js`](../carros/autos-servicio.js)) siguen los colores de la policía de la Ciudad de México, la del Estado de México, CUSAEM, Guardia Nacional, bomberos, Cruz Roja, IMSS, CFE, Ángeles Verdes y Protección Civil, sin escudos, letreros ni números; salen poco y los pesados sólo pasan por la avenida grande. Cada uno parte de un vehículo real distinto. **Fase 10 de 10**: las listas de Gabriel con los 400 autos más vistos en México van en 399 de 399 renglones (el lugar 100 no venía); la tabla de qué diseño cubre cada lugar está en [`carros/AUTOS_DE_REFERENCIA.md`](../carros/AUTOS_DE_REFERENCIA.md#los-más-vistos-en-méxico-qué-diseño-cubre-cada-lugar-399-de-399) y ese orden manda en el tráfico: sólo circulan los autos de las listas y mientras más arriba, más salen (la regla está en [`carros/README.md`](../carros/README.md#qué-tan-seguido-sale-cada-auto)). Los que no están en ellas se conservan sin circular. 560 diseños se hicieron mirando fotos reales, que sólo se miran: no se calcan ni se guardan aquí. Se quitaron 34 clásicos casi iguales a otro. El vehículo original (marca, modelo, versión y años) va como comentario en cada renglón, en [`carros/AUTOS_DE_REFERENCIA.md`](../carros/AUTOS_DE_REFERENCIA.md) y en las láminas, **nunca en el mapa**. Lo que no se pudo confirmar dice «probable». La prueba falla si falta una referencia, si dos diseños son casi iguales, si cambia sin querer alguno de los primeros o si aparece una marca fuera de los comentarios.

Cada visita usa un grupo de unos 180 diseños y sólo ésos se dibujan. Por eso más de mil no pesan más que 250. Para agregar uno, sigue los pasos de [`carros/README.md`](../carros/README.md).

**Para la app móvil** (la cambia Gabriel): nada de esto toca `app-kmp`, `app-flutter` ni `mapas/ios`. Si la app copiaba `campus/catalogo-carros.js`, `campus/catalogo-vehiculos.js`, `campus/carros-dibujo.js` o `campus/vehiculos-dibujo.js`, ahora están en `carros/`.

| Parte | Archivos | ¿Sirve en otro proyecto? |
| --- | --- | --- |
| Catálogo y dibujo de todos los diseños | `carros/` completa | Sí, sólo necesita `three` |
| Carriles y vueltas | `campus/red-vial-base.js` | Sí, sin dependencias externas |
| Simulación y su dibujo | `campus/trafico-azc.js`, `campus/trafico-azc-visor.js`, `campus/flota-azc.js` | Con cambios: esperan un módulo `red-vial` con los carriles del lugar |
| Datos de cada unidad | `campus/red-vial-azc.js`, `campus-<unidad>/red-vial.js`, `campus-<unidad>/cotas-trafico.js` | No, cada lugar traza los suyos |

- Autos genéricos: el 31 de diciembre de 2026 Gabriel pidió quitarlos de todos los campus. Los cuatro modelos sencillos `u01` a `u04` (tres autos y una moto) salían en las cinco unidades, porque todas usan `campus/flota-azc.js`; ya no existen y sus claves no se reutilizan. Hoy todo sale de `carros/`. Los autobuses estacionados de Azcapotzalco siguen siendo dibujos sencillos de la maqueta.

## Revisar las 500 zonas de Azcapotzalco en Edge

**Cotejo del 30 de diciembre de 2026.** Google Maps en Edge, primero Mapa y después Satélite, con el norte arriba y zoom máximo 21. Los [112 encuadres observados](../docs/revision-2500/azc/encuadres-xyz.csv) abarcan las [500 zonas en ambas capas](../docs/revision-2500/azc/zonas-xyz.csv). En cada fila de zona figuran las vistas que la cubren y la de mayor superficie en cada capa. Lee las notas de las vistas antes de concluir qué se distingue bajo árboles o cubiertas. La cuenta de Street View se mantiene aparte.

**Cambios que debes conservar.** En [San Pablo](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=95d01a4&sector=paso-san-pablo), el pasillo de Puerta 4 y la lámina están alineados con B. El ramal hacia Puerta 5 parte del cruce junto a B. La línea amarilla de A separa autos y motos hasta la barda. La [caseta frente a E y H](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=95d01a4&sector=caseta-eh) se encuentra en el extremo de las plumas junto a la banqueta. Las cinco isletas de H y HP quedan entre la calzada de doble sentido del personal y la línea amarilla. La caseta de vigilancia entre las filas de D es independiente.

**Referencias a pie.** En el selector **Sectores del campus** abre **Villa Miau y camino a Plaza Roja**. Compara [ida](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=95d01a4&sector=pasillo-e) y [vuelta](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=95d01a4&sector=regreso-e) de día y de noche. Mirando al estacionamiento la franja amarilla queda a la derecha y el bote a la izquierda. [Bajo E](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=95d01a4&sector=bajo-e) cambia el pavimento y quedan a la vista el tablero y la escalera. Revisa [HO desde H](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=95d01a4&sector=ho-desde-h) y el letrero de [Villa Miau](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=95d01a4&sector=villa-miau). Las fotografías de Gabriel quedan fuera del repositorio.

**Puerta 2 y edificios A a E.** Empieza en **Sectores del campus → Puerta 2 · Llegada desde San Pablo**. La banqueta sigue recta hacia D y E. El portón desemboca en dos carriles. Comprueba los dos cruces frente a A, las cuatro isletas añadidas y la fila sin pintura junto a la barda. Las dos casetas se recorrieron una isleta hacia San Pablo. El tramo de profesores entre el control y la siguiente batería queda libre de autos en cordón. Usa el [procedimiento con XYZ](#cómo-situar-una-zona-de-azcapotzalco-con-xyz) antes de modificar el croquis.

**Maqueta publicada el 30 de diciembre de 2026.** Abre [Azcapotzalco en Pages](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=95d01a4) y pulsa **Recorrido virtual**. Son 31 paradas en 4 min 50 s. Para caminar, toca una fachada o su etiqueta y entra. También puedes pulsar **Caminar** desde una parada interior. [Prueba directa en Incalli](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=95d01a4&explorar=interior-incalli). Pulsa el contador para elegir una toma o entra directamente al [puente E–H](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=95d01a4&parada=interior-refuerzos-g), la [sala de lectura](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=95d01a4&parada=interior-biblioteca) o el [comedor](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=95d01a4&parada=interior-cafeteria). En el [visor compartido con iOS](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/ios/azcapotzalco/?v=95d01a4) selecciona **3D → Recorrido**. La fuente es `82b0a9d` y la salida de `gh-pages` es `95d01a4`. Esta revisión no se ha enviado a las tiendas.

**Antecedentes de B, C, D y E previos al último croquis.** Coteja los dos recortes. El segundo agrega el rectángulo azul junto a la salida a Av. San Pablo. Ahí va la lámina terracota que se quitó de la azotea de B. El rosa indica una caseta de vigilancia independiente de la de administrativos, trasladada con la guarnición amarilla y las dos plumas. Sigue el [video desde 0:36 hasta 1:22](https://www.youtube.com/watch?v=rU-4eFuBX2g&t=36s). Desde C, el sendero de concreto con faroles rojos y setos llega al vestíbulo de D. La escuadra de tabique toma el material de Plaza Roja. El otro camino rojo pasa por debajo de E y sale por un claro de la fila en cordón. [Evidencia, medidas y pruebas](../MEMORIA_COMPARTIDA_CAMPUS.md#30-de-diciembre-de-2026--andadores-de-c-d-y-e-lámina-de-san-pablo-y-casetas). Gabriel confirmó el acabado de tabique de E y el recorrido por debajo de B. La nueva red une Puerta 2 con Plaza Roja por el paso bajo E. Queda por confirmar si hay otra hilera central y qué otros espacios se usan sin pintura.

**Puerta 6, 30 de diciembre.** La llegada desde Ferrocarriles Nacionales corresponde al acceso peatonal P3 del croquis. El camino principal continúa frente a M y entre T y L, hasta el andador de J y T. El ramal angosto conecta con K. Conserva la distinción entre Plaza COSEI, visible a la izquierda del recorte, y Plaza Roja, fuera del encuadre. Queda por confirmar la continuación antes de ajustar las rutas. [Detalle de los andadores](../campus/llegada-puerta6.js).

**Qué revisar primero.** El modelo de interiores usa 13 grupos separados del campus y 95 tramos de paseo. C da acceso a la escalera, Incalli, la librería y la Galería del Tiempo. D, E, F, G, I, J, L, R y W tienen una entrada cada uno. En D solo está documentado el acceso a D-102. Comprueba tanto el toque en la geometría como el de la etiqueta y el regreso a la cámara o a la parada en pausa. Nunca traslades sus posiciones locales al grafo. Revisa el rótulo de H al fondo del puente, la vuelta a exteriores y la restauración de la cámara al salir. En el [atlas](../docs/revision-2500/azcapotzalco.md) cambiaron 29 zonas exteriores frente a `5916347`. Los PNG y los resultados de calle permanecen intactos. Se procesaron los 132 853 cuadros de los cuatro videos. La inspección visual abarcó 746 muestras más ampliaciones puntuales. [La bitácora](../campus/RECORRIDO_VIRTUAL_AZC.md) recoge minutos, huellas y límites. Conserva el ID histórico del puente. La puerta E-112 y la señal del primer piso corrigen su origen a E. La [metodología](../campus/METODOLOGIA_MEJORA_IA.md) distingue el análisis automático de la inspección visual y de la visita de campo.

**Cómo contrastar los videos.** Sigue la [tabla de tiempos y referencias](../campus/RECORRIDO_VIRTUAL_AZC.md). Registra qué se ve, el minuto, el elemento fijo que permite ubicarlo y qué parte de la geometría es aproximada. Compara la escena en pausa y en movimiento. Una cámara libre de colisiones aún puede mirar a una azotea o pasar tras un tronco. En J y T fue necesario cambiar el punto de vista. Mantén las observaciones de video separadas de las consultas satelitales y de Street View.

**Jardín junto a la barda.** Gabriel confirmó un jardín angosto con pocos árboles separados. Se conservan los cajones y la calzada. Los cuatro ejemplares son ilustrativos, pendientes de conteo en campo. Usa la parada 2 para el conjunto y **Sectores del campus** para las comprobaciones siguientes.

- **D · Fila junto a la barda en turquesa** permite a Gabriel identificar la propuesta del lado opuesto al andador. Solo en esta vista se resaltan 23 autos en 34 cajones en cordón. Otra cámara devuelve los colores normales. Conserva la calzada de doble sentido, los 23 cajones junto al andador tras liberar el paso de E y la franja de profesores, y los 152 oblicuos del centro. El número de autos es ilustrativo. [Comparación de D y W](../docs/revision-2500/azc/estacionamientos-comparados.png).
- **W · Dos filas y separación amarilla** muestra 13 cajones del lado de la calzada y siete frente a ellos, junto a la fachada. Gabriel confirmó que la segunda línea amarilla va entre la calzada y los cajones de W. Conserva el acceso desde R y la guarnición de administrativos.
- **H · palmera en el arriate del patio** muestra un aro con tierra al pie de la palmera. En la [esfera de noviembre de 2016](../docs/revision-2500/maps-azc.md#patio-de-h-en-noviembre-de-2016) se distinguen dos alcorques. Se mantuvieron los ejes existentes. Verificar en campo su separación y el estado actual de la torre antes de desplazar piezas o cambiar la fachada.

**Resultado de calle.** En las [500 fichas](../docs/revision-2500/index.html?vista=calle#AZC-267) hay 28 zonas con un rasgo visible, 136 parciales, 25 sin vista útil y 311 sin trazo azul ni panorama asociado. El registro reúne 229 encuadres de 115 panoramas. La segunda búsqueda cubrió en pantalla las 335 zonas de SV900 mediante [107 encuadres de Google Maps en Edge](../docs/revision-2500/azc/streetview-barrido.csv) a zoom 21. Se revisaron 30 ángulos de siete esferas, incluida una nueva en H. De las 335, 24 tienen ahora una observación específica. En una se ve el rasgo, en 22 se ve parte y en una la vista no sirve para confirmarlo. [Alcance y fechas](../docs/revision-2500/maps-azc.md#barrido-de-street-view-del-29-de-diciembre).

**Método actualizado el 30 de diciembre de 2026.** Esta ronda cubre solo UAM Azcapotzalco. De la [guía de Salones IPN](https://github.com/gabrielhuav/Salones-IPN/blob/ef76985bef5f62a53ded6183b8b1131829ea923a/README%20for%20IAS/README.md) tomamos la revisión por elemento, las vistas de detalle y el registro separado de satélite y calle. Usa la [guía de entrada](../README_PARA_IAS.md) para elegir la rama y la [metodología de campus](../campus/METODOLOGIA_MEJORA_IA.md) para preparar y comprobar los cambios.

1. Identifica primero la zona en la capa Mapa y registra los [puntos de control en XYZ](#cómo-situar-una-zona-de-azcapotzalco-con-xyz). Abre en Microsoft Edge la copia local del [atlas en Puerta 7](../docs/revision-2500/index.html#AZC-439). Usa **Ampliar zona** y **Cotejo ↑ N**. Ubica el mismo objeto en Google Maps con dos referencias, por ejemplo la esquina de R y el giro de la barda. El [cotejo satelital del 28 de diciembre](../docs/revision-2500/maps-azc.md) reúne 135 encuadres para 500 zonas. Hay 310 rasgos visibles, 164 parciales y 26 ubicaciones por revisar. Estas cifras solo describen el satélite.
2. Cambia a **Street View** en el atlas. Recorre las 500 zonas por sectores contiguos. En Maps activa la cobertura y abre las panorámicas disponibles de cada sector, incluidas las esferas interiores. Si una barda oculta el objeto, busca una toma desde el otro lado. Amplía entradas, cruces, plazas y fachadas sin cambiar los ID. Completa con fotos identificables y planos de la UAM.
3. Anota cada [encuadre de calle](../docs/revision-2500/azc/streetview-vistas.csv) con fuente, enlace, rumbo, fechas de consulta y captura, rasgo y límite. Vincula solo las zonas que puedas identificar. En las [fichas por zona](../docs/revision-2500/azc/streetview.csv) distingue **Rasgo visible**, **Parcial**, **Sin vista útil**, **Sin trazo azul** en la franja examinada y **Pendiente** si falta comprobar. Usa **Descargar notas** antes de cerrar el atlas. Las notas del navegador no actualizan los CSV.
4. Vuelve a la capa Satélite para comprobar el trazado completo. Compara el plano anterior y el nuevo a igual escala y orientación. En un estacionamiento, revisa el contorno, el eje de cada hilera, las isletas y los pasillos antes de añadir pintura, faroles o vegetación. Mira luego el GLB con autos desde la misma posición que la foto de referencia. Comprueba la dirección de las carrocerías, los topes y las rayas, el paso libre y las conexiones por ambos extremos. La primera pasada en D había dejado sin modelar las hileras centrales y la segunda aún tenía la fila lateral girada.
5. Compara la llegada y el regreso en el plano y el GLB. Indica qué probaste en móvil y en Pages y qué falta verificar en campo. En [Puerta 7](../docs/revision-2500/azc/puerta-7.png), por ejemplo, la señal del paso central se ve desde Hanói. Sigue pendiente verificar su conexión interior antes de habilitar una ruta peatonal por V3.

**Para retomar la revisión**, ejecuta `py -3.12 -X utf8 -B docs/revision-2500/azc/streetview.py` desde la raíz en Windows. En **Mostrar → Zoom 21 · Selección inicial** deben aparecer las 335 zonas originales. **Con panoramas** da 24 y **Por completar** da cero. Este último filtro solo mide el área de pantalla pendiente. Para repetir el barrido, activa la capa de Street View a máximo aumento, oculta el panel, recorre franjas solapadas y comprueba los huecos entre encuadres. Abre los círculos aislados, gira la cámara, verifica dos referencias y distingue el punto de captura de lo que se ve desde allí. Conserva SV900 aunque se reclasifiquen zonas. [Método y comprobaciones](../campus/METODOLOGIA_MEJORA_IA.md#cierre-de-la-revisión).

Prioriza las 25 zonas sin vista útil y las 136 parciales. Revisa las 311 restantes si aparecen círculos o fotos nuevas y vuelve a comprobar SV006–010. La ausencia de una línea en pantalla no descarta una esfera.

Conserva enlaces y descripciones propias. No guardes capturas de Maps en el repositorio ni uses sus fotos para medir, calcar, texturizar o entrenar. Documenta las decisiones en la [memoria de campus](../MEMORIA_COMPARTIDA_CAMPUS.md).

## Cómo situar una zona de Azcapotzalco con XYZ

**Actualizado el 30 de diciembre de 2026.** Usa primero la vista **Mapa** en Edge. Identifica los carriles, el orden de los ramales y dónde da vuelta cada uno. Selecciona con el botón derecho un punto reconocible al nivel del suelo y anota la primera línea del menú. Las coordenadas de la URL corresponden al centro de la pantalla. En el estacionamiento de A, por ejemplo, anota por separado el acceso, los dos cruces y los retornos.

Desde la raíz del repositorio, el primer comando convierte una referencia de la llegada a E y el segundo verifica la conversión sobre todos los nodos.

```powershell
node campus/ubicar-azc.mjs 19.502238 -99.186021 20 0.362
node campus/verificar-ubicacion-azc.mjs
```

| Resultado | Cómo leerlo en este ejemplo |
| --- | --- |
| Google Maps | Latitud 19.502238, longitud −99.186021. El zoom 20 identifica la escala de consulta. |
| Tesela XYZ | X 235387, Y 466353, Z 20. Es la referencia de cuadrícula Web Mercator, calculada sin descargar imágenes. |
| Modelo 3D | X −138,09 m, Y 0,362 m, Z −72,05 m. X y Z ubican el suelo. Y es la altura local que indicaste. Si la omites vale 0. |
| Croquis de edición | (583,36, 227,39) en píxeles del croquis. La escala es `metersPerPixel` de [campus_editado.json](../campus/campus_editado.json). |
| Plano de la app | (503,82, 155,89) en el PNG de 1560 × 640. El origen está arriba a la izquierda. Comprueba `png.dentro` antes de dibujar. |

### Cómo repetir las dos pasadas completas

1. Usa la malla AZC-001 a AZC-500. Recorta cada celda por el límite de `campus_editado.json`. El centroide de la parte interior sirve para localizarla. Una sola vista puede incluir varias celdas y una celda puede requerir varias vistas.
2. En Edge, cierra la ficha lateral y pon el norte arriba, sin inclinación. En Mapa, amplía hasta que **Acercar** esté desactivado. Recorre franjas solapadas de este a oeste alternando el sentido. Cuando termine de dibujarse cada vista, registra centro, zoom efectivo, dimensiones CSS, márgenes y una observación propia en [encuadres-xyz.csv](../docs/revision-2500/azc/encuadres-xyz.csv). Si la ventana cambia de tamaño, mídela de nuevo. Descarta las vistas borrosas o tapadas por fichas y repite el tramo.
3. Ejecuta `py -3.12 -X utf8 -B docs/revision-2500/azc/cotejo_xyz.py --avance`. El verificador resta la superficie de cada vista al polígono pendiente y devuelve las coordenadas de los huecos. Repite las vistas necesarias antes de cambiar de capa. El centro de una zona por sí solo deja sin comprobar las esquinas.
4. Vuelve por las mismas franjas en Satélite. Verifica la escala y que **Acercar** siga desactivado. En esta sesión la URL cambió de `21z` a `61m` con escala gráfica de 5 m. Registra el centro real aunque varíe. Compara accesos, hileras, separadores y vegetación con la primera pasada. Reserva para fotos a pie los rasgos ocultos y las diferencias de altura.
5. Repite `--avance` y guarda el cruce con `--escribir`. Verifica el resultado sin opciones. Para dar por completa la cobertura, cada capa debe informar 500 completas, 0 parciales y 0 pendientes. Si falta una región, conserva los faltantes. El cálculo sin conexión reproduce el área encuadrada a partir de los datos registrados. La visibilidad de un detalle se justifica con la observación y su fuente.

Ejemplo de lectura en **AZC-166**. Su centroide local está en X −54,34 m y Z −100,54 m. La tesela del centro es (470770, 932708, 21). M28 y S29 son las dos vistas principales. Las copas ocultan el refugio. El croquis girado de Gabriel sitúa Villa Miau en la franja de jardín de X −44,31 m y Z −103,69 m. Conserva por separado el centroide de la celda, el centro de cámara y la posición estimada del objeto.

### De la referencia al cambio en la maqueta

1. Registra unidad, zona del atlas, elemento, fecha, capa, zoom, coordenadas del punto, altura usada y procedencia de esa altura. En Street View añade fecha de la toma y rumbo. La posición de la cámara solo sitúa al observador. Comprueba por separado el objeto que está mirando.
2. Contrasta tres puntos fijos repartidos por el sector y reserva otro para comprobar el ajuste. Evita alinear con copas, coches o el borde aparente de una azotea. Los [ejes del modelo](../campus/route-space.js) están girados respecto al norte. La [georreferencia](../campus/georreferencia.json) declara unos 6 m de error típico. El error de ida y vuelta del comando solo cuantifica el redondeo del cálculo.
3. Para cada referencia calcula la separación horizontal en metros con `hypot(X_proyectada − X_modelo, Z_proyectada − Z_modelo)`. Si la diferencia supera el ancho del paso, los puntos cambian de orden o el desfase varía entre extremos, vuelve a identificar el lugar. Conserva las puertas, los IDs y el marco del PNG. Registra la discrepancia y utiliza el croquis confirmado para los detalles que la imagen oculta.
4. En un recorte de la maqueta, recupera desplazamiento, resolución, escala y giro antes de leer un píxel. Para la anotación de **3319 × 1865** de San Pablo, suma (146, 78) al píxel marcado (u, v) para volver a la vista de 3465 × 2115. En esa vista concreta, `X = (u + 146)/9 − 390` y `Z = (v + 78)/9 − 150`. Luego `px = 895 + X/s` y `py = 390 + Z/s`, donde `s = 740/1670`. El resultado en otra captura requiere su propio encuadre.
5. Coteja al final con **Satélite** al mayor acercamiento útil. Comprueba isletas, cruces, jardín, sentido de los autos y llegada del sendero. Separa lo visible, lo confirmado por Gabriel y lo inferido. Si la vegetación o una cubierta oculta un tramo, déjalo registrado. El zoom o la distancia de cámara que indica Maps no proporcionan una altura de construcción.
6. Repite el encuadre 2D con y sin árboles y recorre el eje en ambos sentidos a altura de peatón. Comprueba los dos GLB, las rutas y los archivos servidos por Pages. Anota aparte los pasos que requieren verificación física. [Controles y resultados de San Pablo](../campus/RUTAS.md#san-pablo-y-paso-bajo-e--30-de-diciembre-de-2026).

### Leer las marcas de la planta de H y San Pablo

En la vista de 3915 × 2115 a 9 px/m, el recorte de 3898 × 2061 pierde 17 píxeles a la izquierda y 54 arriba. Comprueba las esquinas de D, B y H antes de aplicar el desfase. Para un punto del recorte (u, v) se obtiene X = (u + 17) / 9 − 390 y Z = (v + 54) / 9 − 150, en metros. La altura Y se obtiene de la superficie del modelo. El origen y el sentido de Z son los de la planta local. Calcula otro desfase si cambia el recorte.

1. Alterna la planta con copas y sin ellas. En [H y HP](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=95d01a4&sector=integracion-h-hp), el primer trazo verde identifica tres baterías diagonales, el piso de COSEI y la explanada alrededor de Serpentina II. El recorte azul posterior amplía el espacio de las baterías hasta HP. Cada línea marca la forma y la ubicación. El color definitivo se toma del elemento de referencia.
2. Comprueba la franja de pasto de extremo a extremo, la unión con la acera y el costado de HP. En el giro entre H y HP debe haber asfalto sin guarniciones ni troncos. Verifica ambas variantes con `node campus/validacion/verificar_contrato_actual.mjs campus` y las reservas con `node campus/verificar-estacionamientos-runtime.mjs`.
3. Al retirar un andador comprueba por separado su losa, el recorte en el estacionamiento y las conexiones de ruta. Sigue [Puerta 4 hasta B](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=95d01a4&sector=paso-san-pablo) por el eje 482 del croquis. La banqueta de Puerta 2 continúa hacia D. No vuelvas a conectar estos recorridos atravesando el estacionamiento de A. Para acortarlos hace falta identificar el cruce real y sus dos extremos.

### Comprobar el pasillo de B y las dos secuencias de isletas

Las dos fotos nocturnas miran desde C hacia San Pablo, en dirección −X. En [B desde C](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=95d01a4&sector=b-desde-c) comprueba el rótulo guinda y la línea de plafones. En la vista [hacia San Pablo](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=95d01a4&sector=b-salida) verifica que las vitrinas permanezcan a la izquierda y el seto a la derecha. La [cubierta de Puerta 4](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=95d01a4&sector=b-cubierta) empieza fuera del edificio. El ancho del paso bajo la lámina y el vano del portón se comprueban por separado. Alterna día y noche, también con pantalla vertical.

| Dónde empezar | Referencia en el croquis del campus | Comprobación en planta sin copas |
| --- | --- | --- |
| [Puerta 2](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=95d01a4&sector=integracion-puerta-2) | El carril ocupa las columnas 224 a 246. El eje de la cuarta isleta está en 208. | Cuenta desde San Pablo. Hay nueve plazas por lado en la cuarta y diez por lado en la quinta. Comprueba que ningún bordillo atraviese la boca y que al bajar la ocupación también se retiren autos de estas dos isletas. |
| [De la caseta de E a H](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=95d01a4&sector=caseta-eh) | En `parking_1`, la divisoria se sitúa en la columna 594,55. Las tres islas siguientes están en 635,18, 675,80 y 716,42. | Cuenta cinco por lado en la divisoria y cuatro por lado en las tres siguientes. Excluye del conteo el cordón exterior junto a la barda. |
| [H y HP](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=95d01a4&sector=integracion-h-hp) | Los ejes están en 764, 804,6, 845,2, 884,4 y 925. La quinta isleta pertenece a `parking_2` y las otras a `parking_6`. | Comprueba por separado los cuatro topes y los cuatro autos a cada lado de cada isla. Deben verse 40 coches con la ocupación inicial del 68 %. Verifica que el control de ocupación siga funcionando. |

Para verificar la fila completa oculta las copas y recorre la franja desde E hasta HP. En las cinco islas de H y HP, los cajones a 22° tienen 2,30 m de ancho perpendicular. Mide la pendiente de la guarnición en ambos extremos de cada hilera. Usa el extremo que más se acerca a los autos. Así caben cuatro plazas incluso donde la pendiente cambia de signo junto a Villa Miau. En cada GLB relaciona cada carrocería simulada con un solo tope, a una distancia de 2 a 2,50 m sobre el eje del vehículo. Repite la prueba en el visor con todas las plazas ocupadas y comprueba que queden libres las puntas amarillas, los carriles y las aceras.

En un nuevo recorte vuelve a medir la escala con dos esquinas conocidas y confirma la posición con una tercera. El rectángulo azul señala dónde corregir la calzada. Sus lados no son los bordes del pavimento. Conserva la altura Y del firme y mide el ancho perpendicular al eje. Ejecuta `node campus/verificar-estacionamientos-runtime.mjs`, `py -3.12 -B docs/revision-2500/azc/revisar.py` y `py -3.12 -B docs/revision-2500/azc/comprobar-calzada.py`. Las medidas proceden de la maqueta y quedan por verificar en campo.

<a id="estacionamiento-de-k-y-salida-hacia-w"></a>

### Estacionamiento de K y salida hacia H

En [la perspectiva desde W](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=95d01a4&sector=estacionamiento-k) fija primero las esquinas de las jardineras y las dos cebras de K. Las copas y los techos quedan por encima del asfalto y desplazan la proyección. Usa puntos del suelo a ambos lados del dibujo y reserva una esquina para medir el error. El asfalto está en Y = 0,306 m. Para un punto (u, v) del croquis, X = (u − 895) × 74/167 y Z = (v − 390) × 74/167 en metros locales. Los píxeles de la captura en perspectiva requieren proyectar primero sobre el suelo.

| Trazo de Gabriel | Referencia de la maqueta | Comprobación |
| --- | --- | --- |
| Islas cortas del croquis anterior | Las islas cortas siguen las columnas 966, 1005, 1044, 1083, 1122 y 1161. Las dos últimas ocupan las zonas AZC-290 y AZC-291. | Cuenta cuatro cajones por cara en las primeras cinco islas y dos orientados hacia K en la última. Conserva los 22° y el paso n31–n48 entre las dos nuevas. |
| [Cierre amarillo junto a W](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=95d01a4&sector=cierre-k-w) | El borde en la columna 1168 se une a la pintura de W arriba y al bordillo gris en la fila 267. | Verifica la continuidad del relieve. La línea pintada junto a W por sí sola permite el paso de un vehículo. |
| Amarillo | Sigue el carril de 3,50 m desde (1159, 252) hacia (943, 222,4). | Las flechas a ambos lados del cruce a nivel n30–n31 apuntan a H, hacia X decreciente. A partir de la quinta isleta de H vuelve a haber doble sentido. La carretera de la barda conserva sus dos sentidos. |
| Azul · HP | El borde de los 15 lugares se acercó 0,93 m a HP, de la columna 965,2 a la 963,1. La banqueta original va de 957,5 a 962,5. | Recorre n30–n42–n43. Revisa el borde de los cajones y la huella de los troncos junto al andador. |
| Rojo · Cuatro islas largas | Los centros de los cinco pasillos son 981,1 + 43,4 × i, con i de 0 a 4. Cada jardinera se centra entre dos pasillos. | Revisa de HP a W las diez hileras de 15, 15, 14, 14, 14, 14, 13, 13, 12 y 11 plazas. Cada jardín tiene cinco árboles y un borde amarillo cerrado. |
| Rosa · K | El centro del cordón está en la columna 1067,9. Separa los lugares 6,10 m en X. Reserva las posiciones a ±18,30 m del centro para los cruces de AZC-298 y AZC-306. | Cuenta 4, 5 y 4 autos paralelos a K. Cada cruce desemboca en el andador a través de una abertura de 2,20 m sin topes, troncos ni bordillos. |
| Morado · [Muro de W](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=95d01a4&sector=muro-w) | La fila continua comienza después del cierre amarillo y ocupa la columna 1172,7 entre las filas 270 y 346. El andador va de 1174 a 1177,05. | Comprueba los 11 lugares en diagonal. A pie, la puerta en z = 276,24 y la rampa en z = 309,68 se conectan detrás de los autos. Las baterías hacia Hanói pertenecen a otro estacionamiento. |

**Prueba del acceso por E.** Ejecuta `py -3.12 -B docs/revision-2500/azc/comprobar-calzada.py`. Con las plumas cerradas y el estacionamiento vacío, comprueba que un disco de 60 cm de diámetro no encuentre paso desde la vía exterior ni desde W. Con las plumas levantadas y la ocupación del visor, comprueba que una franja de 1,88 m pase por la [caseta de E](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=95d01a4&sector=caseta-eh) y que haya continuidad hasta H y K. Mantén los dos cruces peatonales n31–n32 y n48–n49. La prueba mide espacio libre en planta y no calcula giros o desniveles.

Gabriel confirmó las cuatro islas, las filas continuas a ambos lados y el espacio para caminar. La orientación paralela a K interpreta el rectángulo rosa de su planta. Las dimensiones y el aforo son estimaciones. Guarda por separado los rasgos históricos de Street View. Al ajustar el trazado, cambia los cinco ejes en [paisaje-h-hp.js](../campus/paisaje-h-hp.js) para mantener centrados juntos los jardines, los cajones y las reservas de circulación.

**Pruebas del estacionamiento.** Compara la ocupación inicial con la completa mediante `node campus/verificar-estacionamientos-runtime.mjs`. Comprueba en cada pasillo una franja continua de 4,60 m a lo largo del tramo común entre z = 270 y 346. Tras exportar, ejecuta `py -3.12 -B docs/revision-2500/azc/verificar_detalles_sv.py --hp` para comprobar ambos GLB. Incluye los troncos que proceden de las hileras fijas y los que coloca la máscara automática. Revisa las dos bajadas hasta el andador con los árboles visibles. Regenera el [inventario de estacionamientos](../docs/revision-2500/azc/estacionamientos.csv) con `py -3.12 -B docs/revision-2500/azc/revisar.py --csv --svg`.

### Puntos de control de San Pablo

Lecturas manuales de [Google Maps en Edge](https://www.google.com/maps/@19.5020119,-99.1844674,20z). Cada par X/Z indica la **proyección inicial** en metros. Las posiciones que eligió el modelo se documentan en la [memoria del campus](../MEMORIA_COMPARTIDA_CAMPUS.md#30-de-diciembre-de-2026--san-pablo-y-coordenadas-xyz).

| Referencia | Latitud | Longitud | Zoom | X | Z |
| --- | ---: | ---: | ---: | ---: | ---: |
| Entorno del portón, calzada | 19.501822 | −99.183912 | 20 | −345,41 | −81,08 |
| Primer ramal hacia A | 19.501855 | −99.184097 | 20 | −327,28 | −80,64 |
| Segundo ramal hacia A | 19.501884 | −99.184264 | 20 | −310,93 | −80,33 |
| Enlace al extremo de D | 19.501939 | −99.184557 | 20 | −282,18 | −79,35 |
| Retorno hacia A | 19.502265 | −99.184487 | 20 | −283,43 | −45,39 |
| Retorno hacia San Pablo | 19.502146 | −99.183855 | 20 | −345,46 | −47,53 |
| Andador de E junto al estacionamiento | 19.502238 | −99.186021 | 20 | −138,09 | −72,05 |
| Extremo de B junto a la salida | 19.502967 | −99.184057 | 21 | −312,67 | 32,10 |

El primer par de ramales queda a 16,35 m entre sí al proyectarlo. El modelo deja 21,27 m entre sus ejes para respetar el andador intermedio. El punto del portón difiere unos 22,7 m del eje de V1 y el de E unos 10,9 m de la boca modelada. Son referencias para comprobar el orden y la continuidad. La alineación fina de la entrada queda pendiente de medición en campo.

## XYZ en Cuajimalpa, Iztapalapa, Lerma y Xochimilco

El mismo método, con un solo programa para las cuatro unidades. Lee `campus_editado.json` y la georreferencia de cada una, así que el giro del modelo (0,38° en Cuajimalpa, 2,0° en Iztapalapa, 0,01° en Lerma y −0,47° en Xochimilco) ya va incluido.

```sh
python3 docs/revision-2500/xyz_unidades.py plan xochimilco
python3 docs/revision-2500/xyz_unidades.py punto lerma 19.29142 -99.49820
python3 docs/revision-2500/xyz_unidades.py cotejo iztapalapa --escribir
```

1. Recorre Mapa y luego Satélite. Anota cada vista en `docs/revision-2500/xyz/<unidad>/encuadres-xyz.csv` y repite `cotejo`: dice qué zonas quedan sin ver.
2. Lleva el cambio a `campus-<unidad>/referencia-xyz.js`: `HILERAS` y `ARBOLES` (copas), `CLAROS` y `SIN_ARBOLES`, `SETOS`, `SUELOS`, `FILAS` (cajones con autos), `CANCHAS` y `OCULTAR` (piezas del modelo que la vista reemplaza).
3. Ese archivo es sólo capa de vista. El plano y los GLB guardados no cambian y los elementos ocultos regresan al exportar. Un edificio corrido se reporta con su medida; moverlo lo decide Gabriel.
4. El techo de un edificio alto sale desplazado en el satélite. Mide siempre al nivel del suelo o en la capa Mapa.

Estas pasadas se hicieron a zoom 18 a 20, menos cerca que el 21 de Azcapotzalco.

## Tráfico y carros de Azcapotzalco

Los diseños salen de la carpeta [`carros/`](../carros/README.md); el vehículo real en que se inspira cada uno está en `carros/AUTOS_DE_REFERENCIA.md` y en el código, nunca en el mapa. No pongas marcas ni logotipos. Los carriles están en `campus/red-vial-azc.js`: si mueves una isla, una pluma o una fila de cajones, revisa el carril que pasa por ahí y ejecuta `node campus/verificar-trafico-azc.mjs 240 1,5`. Para comparar imagen y costo con otra versión usa `campus/capturar-nodo.mjs` con `UAM_APP`.

## Tráfico en Cuajimalpa, Iztapalapa, Lerma y Xochimilco

Los carriles de cada unidad están en `campus-<unidad>/red-vial.js`. Si mueves un pavimento, una puerta o una fila de `FILAS`:

```sh
NODO_GL=/ruta UAM_APP=$PWD/campus-lerma xvfb-run -a node campus/capturar-nodo.mjs cotas   # alturas y cajones de la prueba
node campus/verificar-trafico-unidad.mjs lerma 420 1,5 medio                              # sin roces ni atorones
node campus-lerma/build.mjs
```

Los cajones que estorban a un carril se quitan solos del visor. Los sentidos de los pasillos y las calles Vasco de Quiroga y de las Garzas son aproximados: cámbialos sólo con una referencia o con la palabra de Gabriel. Para la app hacen falta los mismos módulos que en Azcapotzalco más `red-vial-base.js`, `red-vial.js` y `cotas-trafico.js` de cada unidad.

## Para la app: prueba de la ruta G a A

Gabriel lleva la app; esta nota es para cuando pase allá el mapa nuevo. No cambies el número sin leerla.

- **Prueba:** `app-kmp/shared/src/androidHostTest/kotlin/ovh/gabrielhuav/salones/RedesCampusTest.kt`, línea 27, `lasCincoRutasDeReferenciaConservanDistanciaYTiempo`. Espera **430 m y 6 min** de `G` a `A` en Azcapotzalco.
- **Ahora da:** **337 m y 5 min**, con `campus/rutas.json`. Las otras cuatro rutas de esa prueba no cambian.
- **Qué lo cambió:** `3c89042` agregó el ramal `n4`–`n136`, que une el andador de Puerta 5 con la llegada a B; ya no hay que salir hasta la reja (`n8`, `n2`, `n3`) y bajó a 355 m. `efeba2e` pasó la llegada de `A` al lado del jardín (`n25`–`n26`) y quitó el atajo por el estacionamiento; quedó en 337 m.
- **¿Es correcta?** Sí, según la maqueta: el ramal está dibujado (`B_andador_hacia_Puerta_5`) sobre la marca morada de Gabriel, los tramos `n9`–`n136`, `n4`–`n134` y `n25`–`n26` van por andador dibujado y ninguno cruza edificios ni cajones. El tramo entre F y su estacionamiento (`n11`–`n14`, 105 m) va por una franja de pasto sin andador dibujado; ya estaba en la ruta de 430 m. Gabriel confirmó el 30 de diciembre que esa franja sí se camina; la ruta se queda como está.
- **Cambio que toca en la app:** en esa línea, `430, 6` por `337, 5`. También citan 430 m el `README.md` (línea 39) y la captura 02 de Google Play: son de la compilación 14 y se cambian cuando la app lleve el mapa nuevo.

## Historial privado de Salones UAM

En Windows, `Salones-UAM.zip` y `Salones-UAM.sha256` están en esta carpeta y se excluyen de Git. Comprueba el archivo local con `Get-FileHash -Algorithm SHA256 '.\Salones-UAM.zip'` y compara el resultado con el archivo de control. El ZIP contiene el inventario con huellas SHA-256, las dos conversaciones en JSONL y 109 sesiones auxiliares vinculadas. En cada línea, `timestamp` indica la fecha e `item.content` contiene el mensaje completo. Tres auxiliares interrumpidas sin respuesta propia tienen un registro de actividad. Se recuperó el adjunto de imagen disponible.

El inventario cubre 112 segmentos de Codex, con 115 mensajes de usuario y 801 mensajes de asistentes. Incluye los cambios de archivos registrados. Se conservan los mensajes de la conversación y se excluyen la caché de ejecución, los registros internos y las salidas temporales de herramientas. No incluye la conversación actual ni hilos de otros proyectos. Los tres chats antiguos de ChatGPT ya no estaban disponibles. Consulta los acuerdos vigentes en la [guía para IAs](../README_PARA_IAS.md).
