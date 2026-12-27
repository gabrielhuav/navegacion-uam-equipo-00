# Memoria compartida del campus · Web y app móvil

## Separación de Salones UAM y Salones IPN

Salones UAM mantiene sus cinco unidades, el paquete Android `ovh.gabrielhuav.salones` y la [trazabilidad de la versión 0.6.0 (11)](docs/publicacion/0.6.0/PUBLICACION.md). ESCOM y los siete croquis web del IPN tienen su fuente y distribución en [Salones IPN](https://github.com/gabrielhuav/Salones-IPN). Ambas apps compilan sus recursos locales y no dependen una de otra en tiempo de ejecución. La [memoria común de funcionalidades y diseño](https://github.com/gabrielhuav/Salones-IPN/blob/main/MEMORIA_COMPARTIDA.md) y el [plan de separación](https://github.com/gabrielhuav/Salones-IPN/blob/main/docs/SEPARACION_SALONES_UAM_IPN.md) están disponibles en el repositorio público de Salones IPN. El [README para IAs](README_PARA_IAS.md) reúne las entradas al contexto vigente de UAM.

- **Sede y vistas.** Se conservan las preferencias de sede y tema. Moverse por el mapa no cambia por sí solo la sede guardada. El mapa, el plano y el visor 3D usan el encuadre de referencia de la maqueta.
- **Día y noche.** Los visores distinguen el tema de la app y la iluminación del modelo. Documentar qué efectos existen en web y cuáles en móvil.
- **Rutas y reconocimiento.** Usar el grafo y las galerías de la sede activa. Distinguir el acceso al edificio del trayecto interior aproximado, permitir el rechazo de una predicción con poca confianza y ofrecer rutas solo a destinos existentes. En UAM, las rutas y el reconocimiento corresponden a Azcapotzalco.
- **Fuentes y entregas.** Conservar identificadores, georreferencias y encuadres. Cuando cambia un recurso, verificar las exportaciones y los archivos realmente empacados en cada app.

El resto de esta memoria conserva antecedentes de las dos apps anteriores a la separación. Los nombres de ramas, comandos y rutas locales de esos apartados describen su fecha de registro, no archivos vigentes. La [instantánea al integrar el PR #23](https://github.com/gabrielhuav/navegacion-uam-equipo-00/blob/be57da299208cd365de152937f0089ee619a7092/MEMORIA_COMPARTIDA_CAMPUS.md) preserva las referencias históricas. La [evolución de ESCOM](https://github.com/gabrielhuav/Salones-IPN/blob/main/docs/EVOLUCION_ESCOM.md) continúa en Salones IPN.

## COSEI: letras, palmeras y Caracol · 22 octubre 2026

Referencia: dos fotografías nuevas de Gabriel. Se añadieron letras volumétricas simplificadas SOY UAM sobre base roja, editables con ID `letters_SOY_UAM_COSEI`; Caracol con tres bancas curvas de concreto, pavimento y jardín central, ID `caracol_COSEI`. Campos `cosei.soyUam` y `cosei.caracol`. Se incorporaron tres palmeras a las tres existentes y el asta pasó a `[870,516]`, junto al borde de la plataforma/escaleras. Distribución, dimensiones y forma del Caracol aproximadas: pendientes de ajuste preciso del usuario. Las letras vistas desde atrás se leen invertidas, como en las fotos.

Checkpoint previo `checkpoint/antes-cosei-letras-caracol` sobre fd466fc. Se exportan GLB/PNG y JSON conjuntamente; encuadre, georreferencia, rutas y entrenamiento/P4 conservados. Se comprobó la vista COSEI y la presencia de letras y bancas en GLB. No se modificaron apps ni se hizo push.

## Escultura de vidrio en COSEI · 22 octubre 2026

Añadida en `feature/10-esculturas` sobre `edf8bac`, a partir de la fotografía aportada por Gabriel: pedestal rectangular de concreto con placa sin inscripción, zócalo y panel inferior opaco, cuatro paneles de vidrio con montantes y fijaciones, y dos cuerpos facetados claros en el interior. Nombre descriptivo provisional «Escultura de vidrio · COSEI»; no se atribuye autor ni título de obra. Altura y proporciones aproximadas (unos 4.3 m incluyendo base), posición inicial `[736,470]` cerca de G/E dentro de COSEI, pendiente de ajuste preciso por el usuario.

Estado: `vidrioCosei` en JSON/base; ID editable `sculpture_vidrio_COSEI`; grupo GLB `Escultura_vidrio_COSEI`. Botón «COSEI · Escultura de vidrio» para acercarse. Se puede mover, girar, deshacer y guardar mediante las herramientas existentes. La escultura anterior de G se conserva: son elementos distintos en la foto. Geometría ligera y vidrio con material estándar transparente, sin texturas externas.

Se exportaron ambos GLB y PNG desde Guardar cambios, se reconstruyó el HTML portátil y se verificaron: presencia del nuevo grupo y vidrio transparente en ambos GLB, cuatro paneles y dos poliedros, conservación exacta de todos los campos previos del JSON, posiciones de las tres esculturas del PR, dimensiones PNG 1560×640, georreferencia/rutas/apps intactas. Prueba visual, movimiento/giro con deshacer antes de exportar y consola sin errores. Evidencia: `docs/capturas/azc_vidrio_cosei_2026-10-22.png`. Se mantiene `showCopyright:false` del estado del equipo. Falta comprobar aspecto en el renderizador móvil al integrar con Claude.

Checkpoint anterior: tag local `checkpoint/antes-escultura-vidrio-cosei-2026-10-22` (`edf8bac`), más copia de campus y memoria en `_respaldos/2026-10-22_antes_escultura_vidrio_cosei` de la carpeta del curso. Prototipo 4 y entrenamiento siguen protegidos como se indica abajo; no se modificaron ni mezclaron sus ramas. Réplica de Descargas comprobada sin divergencias antes de sincronizar. No se hizo push.

## Actualización 22 octubre 2026 · HTML de esculturas y protección de P4

Rama de esta corrección: `feature/10-esculturas`, PR #11, sobre `8fdf9e1`. El PR ya incluía Habitaciones de Luz, Universitas y Casa abierta al tiempo en el código y GLB, pero el HTML autónomo y la base no se habían reconstruido. Además, la pestaña 8782 correspondía a ESCOM, en otro checkout.

Se reconstruyó el HTML, se añadieron tres cámaras de acercamiento y se corrigió build.mjs para incluir `campus_editado.json` en el portátil (sin perder los desplazamientos acomodados por el equipo). `campus_base.json` sigue derivándose de ORIGINAL. Vista actual AZC: http://127.0.0.1:8783/Visor_UAM_autonomo.html. El puerto es local y temporal; el inicio normal conserva su configuración.

Se conservaron sin cambios los GLB/PNG, el estado guardado y su `showCopyright:false`, model-data.js, georreferencia, rutas y las apps. Pruebas: verificar-esculturas.mjs valida código embebido, estado portátil, base, botones, presencia y posición de las tres esculturas en ambos GLB; verificar.mjs y comprobación sintáctica correctas. Las tres cámaras se comprobaron en el navegador, sin errores de consola. Evidencia: `docs/capturas/azc_esculturas_2026-10-22.png`.

**Prototipo 4 ya existe en otra rama:** `feature/p4-reconocer-escom`, commit `7b61ce2`, protegido con tag local `checkpoint/p4-entrenamiento-2026-10-22`. Incluye los assets de reconocimiento de ESCOM y su integración. No se mezcló en esta rama antigua del PR. Las notas históricas de abajo que hablan de P4 pendiente no describen el estado de esa rama.

Entrenamiento original: `C:/dev/entrenamiento-escom`, conservado intacto. Respaldo previo: `C:/Users/gabri/Downloads/1151055 Administracion/_respaldos/2026-10-22_antes_corregir_html_esculturas`, con campus, memoria, bundle Git de todas las ramas y copia de modelo/exportado, corridas, salidas y fuentes del modelo con manifiestos SHA256. El corpus y entorno originales permanecen en su ubicación; este respaldo adicional del entrenamiento no duplica todo el corpus ni .venv.

Para integrar con Claude: incorporar la corrección del visor sobre la rama de desarrollo que contiene P4; conservar sus assets y entrenamiento. No sustituir la app P4 por el estado de app-kmp/app-flutter de esta rama. El commit de la corrección es local hasta que se publique.


Actualizada: 20 de octubre de 2026. Última entrega al final: ESCOM, rama feature/campus-escom. Se conserva el historial de las cinco UAM y las integraciones de Claude. Este documento es el punto común para Claude y Codex; no sincroniza automáticamente los historiales de los chats.

## Fuente del diseño

La carpeta canónica es C:/dev/navegacion-uam-equipo-00/campus. La copia de Descargas, C:/Users/gabri/Downloads/1151055 Administracion/Proyecto/Modelo_3D_UAM, es una réplica de consulta/compatibilidad. Editar primero la carpeta canónica y actualizar la réplica con sincronizar-replica.mjs. No desarrollar dos diseños por separado.

Guardar cambios en el visor canónico produce campus_editado.json, UAM_Azcapotzalco.glb y plano_2d.png. El JSON es el estado editable; ORIGINAL/model-data.js es la base. build.mjs reconstruye el HTML y campus_base.json; no exporta por sí solo GLB/PNG. Mantener estables los IDs de edificios y objetos.

## Diseño confirmado con el usuario

- H, HO y HP: PB + 3 pisos, cuatro niveles. Nombres HO/HP en mayúsculas, fachadas curvas hacia estacionamiento. Uniones integradas en PB y pisos 1 y 2; parte superior translúcida con estructura amarilla aproximada.
- W y P: tres niveles. Pasillo integrado P–K–H–E–C en PB, 1 y 2.
- Plaza Roja rodeada por C/E/F/G, con jacarandas. G tiene refuerzos rojos en ambas fachadas; la escultura aproximada está del lado COSEI.
- Biblioteca = I. Plaza COSEI tiene asta, bandera, plataforma con desnivel y escalinata. Materiales, escultura y medidas arquitectónicas son aproximaciones.
- J = cafetería, junto a L; no colocar un edificio nuevo frente al H. Espacio posterior de H hacia el perímetro = estacionamiento conectado.
- A en construcción en el lugar marcado por el usuario. Mantener accesos peatonales/vehiculares; T no tiene salida hacia Eje 5 Norte.
- Conservar simplicidad: navegación normal y herramientas de edición opcionales. El usuario acomoda elementos, guarda y luego solicita checkpoint.

## Contrato técnico compartido

Modelo: suelo X/Z, altura Y; S=740/1670, X=(px-895)*S, Z=(py-390)*S. La relación base es aproximada.

Plano de exportación: xMin=-390, xMax=390, zMin=-150, zMax=170; 2 píxeles por unidad de modelo; imagen transparente de 1560×640. +X a la derecha y -Z hacia arriba en la imagen. No cambiar encuadre, recorte, dimensiones u orientación sin recalibrar georreferencia.json.

Georreferencia vigente: ajuste descrito por Claude con 10 edificios H/L/G/C/B/D/P1/P3/M/R sobre imagen Esri del 17 oct 2026; error típico declarado ~6 m. metrosPorUnidad=1.0895, que sustituye el 1.124 anterior. Se conserva el JSON con sus tres esquinas exactas. Esta precisión se documenta como estimación de la calibración de Claude; no se volvió a medir satelitalmente en esta revisión.

No multiplicar a ciegas todas las huellas/alturas por 1.0895: el modelo y la proyección geográfica son capas distintas. KMP coloca la imagen usando las esquinas del JSON. En Campus.kt, Georreferencia/leerGeorreferencia no consumen actualmente metrosPorUnidad. El campo es metadato de calibración, no una escala aplicada por ese lector.

La orientación del norte se obtiene de esas mismas esquinas, como norteEnModelo de Campus.kt. El visor web ahora usa la misma fórmula en Google Maps/Plano superior. La vista aprobada histórica se conserva. El límite web impide bajar de 12° sobre el horizonte; Android usa una relación vertical/horizontal de 0.2 (~11.3°), descrita por Claude como unos 12°.

## Estado real de la app

KMP Android: app-kmp/shared/src/androidMain/kotlin/ovh/gabrielhuav/salones. Mapa.android.kt coloca el PNG sobre teselas; Campus3D.android.kt carga el GLB con Filament. Los assets GLB/PNG/georreferencia se copian desde campus al compilar mediante copiarCampus en app-kmp/androidApp/build.gradle.kts. Guardar desde la web no actualiza una app ya instalada: hay que recompilar/reinstalar.

Android conserva TextureView, modelo reutilizado, dibujo tras interacción y currentBookmark; preservar estas decisiones para evitar los fallos previos descritos por Claude. El código incorpora giro e inclinación por arrastre y límite del suelo. No se hizo prueba en dispositivo durante esta revisión. Claude reportó compilación/pruebas correctas, pero emulador y teléfono se desconectaron en la última verificación de gestos.

Flutter (actualizado 18 oct): ya tiene Mapa, 2D y 3D y los temas; ver las secciones de abajo. iOS sigue sin 3D y sin el paso de copia de assets; no anunciar paridad completa en iOS.

Pendientes (18 oct): tocar edificio para centrar en 2D/3D; modo de interfaz simplificada; prueba física final; merge de feature/p2-campus y feature/p3-temas a main con sus versiones. Flutter y láminas ya hechos. No son tareas completadas por crear esta memoria.

## Acuerdo de trabajo

1. Leer esta memoria y campus/README.md antes de trabajar en el campus. Separar hechos verificados, estimaciones y pendientes.
2. Revisar git status; respetar cambios y capturas del usuario. No hacer push, merge ni instalaciones en dispositivos como parte de una simple sincronización local.
3. Antes de cambiar diseño guardar/checkpoint según la preferencia del usuario. Respaldo previo a esta alineación: Descargas/.../Modelo_3D_UAM/Checkpoint_v8_2026-10-18_antes_memoria_compartida; incluye Fuente_Claude_previa y hashes. El checkpoint v7 anterior se envió a la Papelera tras verificar v8.
4. Trabajar en campus canónico. Guardar/exportar GLB+PNG+JSON juntos. Comprobar georreferencia si cambian límites globales.
5. Reconstruir HTML con node build.mjs; actualizar la réplica con node sincronizar-replica.mjs. El sincronizador detecta modificaciones divergentes de la réplica y se detiene; resolverlas sin sobrescribirlas.
6. Actualizar aquí decisiones y pendientes al terminar. Guardar no crea checkpoints ni implica aprobación visual automática.
7. No guardar claves, tokens ni datos privados ajenos al diseño en esta memoria.

## Cambios de esta revisión

Codex leyó la sesión abierta mediante la interfaz de Claude, comparó el código y confirmó que JSON/GLB/huellas eran idénticos entre copias. Recuperó la exportación PNG y georreferencia que faltaban en Descargas. Añadió norte calibrado y límite de cámara al visor web; estableció réplica comprobada y esta memoria. No se modificó el código móvil, no se hizo merge/push ni se enviaron mensajes a Claude.

La exportación planoBlob oculta también los contornos de selección de objetos/edificios, para que no aparezcan en el PNG móvil, y restaura su visibilidad al terminar.

## Prototipo 3 · Temas (18 oct 2026, rama feature/p3-temas, desde el checkpoint 40fa193 de P2)

KMP Android: menú «Tema ▾» con modo Claro/Oscuro (empieza como el teléfono) y el color de una de las cinco unidades. Colores oficiales de las «Reglas para la Aplicación de los Elementos de Identidad Institucional» (UAM): Azcapotzalco #CD032E (Pantone 186 C), Cuajimalpa #F08200 (144 C), Iztapalapa #57A519 (369 C), Lerma #AD25A8 (253 C), Xochimilco #0072CE (285 C). El esquema de Material 3 sale del color de la unidad y cambia con el modo; el fondo del 2D y del 3D sigue al tema (el 3D convierte el color sRGB a lineal para Filament). Probado en el emulador; la elección no se guarda al cerrar la app. Las teselas del mapa no cambian con el modo oscuro. Pendiente: Flutter y persistir la elección.
## Flutter · Prototipo 2 (18 oct 2026, feature/p2-campus)

app-flutter tiene la misma pantalla que KMP: Mapa (teselas + plano con RotatedOverlayImage de flutter_map), 2D, 3D, «UAM», «Ubicarme» e «Inclinar». El 3D usa model_viewer_plus (`<model-viewer>` de Google en un WebView; no es el editor web): abre casi encima con el norte arriba (giro de norteEnModelo), limita la cámara a 78° (12° sobre el horizonte) e «Inclinar» cambia cameraOrbit por JavaScript sin recargar. Flutter no empaqueta assets fuera del proyecto: Gradle (android/app/build.gradle.kts, copiarCampus) copia GLB, PNG y georreferencia de ../campus a app-flutter/assets/campus/ al compilar; esa carpeta no se versiona salvo su LEEME. El manifiesto permite tráfico http local porque model_viewer_plus sirve el modelo desde 127.0.0.1. Probado en el emulador; iOS no tiene paso de copia todavía.

## Prototipo 3 · Día y noche y Flutter (18 oct 2026, feature/p3-temas)

Se unió feature/p2-campus en feature/p3-temas. «Tema ▾» ahora tiene también Iluminación: «Según la hora» (por defecto; de noche de 19:00 a 6:59, revisa la hora cada minuto), «Día» o «Noche». De noche el plano 2D (en Mapa y en 2D) se multiplica por #4A5680; el 3D baja la luz: KMP sol 8 000 lux azulado y ambiental 6 000 (de día 100 000 y 30 000); Flutter exposure 0.35 en model-viewer. Flutter ya tiene modo claro/oscuro y las cinco unidades (lib/tema.dart, mismos colores y mezclas que Tema.kt; ValueNotifier ajustesTema). Probado en el emulador en KMP y Flutter. Las elecciones se guardan al cerrar la app: KMP con Preferencias (SharedPreferences en Android, NSUserDefaults en iOS; MainActivity llama Preferencias.iniciar) y Flutter con shared_preferences (cargarAjustesTema en main). Claves: oscuro, unidad, iluminacion; la primera vez, claro u oscuro como el teléfono.

## Práctica 3 del curso y trabajo futuro (18 oct 2026)

- Láminas de P2 y P3 en la Unidad III (102–116), generadas por Guiones/u03_prototipos2y3.py en la carpeta del curso (Descargas). Para las láminas no usar docs/capturas/p2_kmp_01_mapa.png: es una captura del teléfono real con notificaciones; la del emulador está en Proyecto/Prototipo_2_3_capturas.
- Práctica 3 «Mi parte del campus» (entrega jueves 22 oct 2026): cada equipo elige zona o edificio y cada integrante un edificio, piso o fachada; issue con tarjeta de prioridad Alta, rama, PR revisado y plan de fotos. Los alumnos copian campus/ a su propio repositorio y lo editan ahí: el campus canónico de este repo no recibe sus cambios automáticamente. Alumnos de Cuajimalpa (4) e Iztapalapa (1) harán campus-cuajimalpa/ y campus-iztapalapa/: hoy no existe base para esas unidades.
- Fotos para reconocer lugares (RA/RV, futuro): ángulos, al menos dos teléfonos, mañana a noche, sol/nublado/lluvia, con y sin gente (sin rostros reconocibles). El docente prefiere YOLO sobre Google ML Kit porque el proyecto es KMP y Flutter y debe llegar a iPhone; no está decidido.
- Respaldo antes de este trabajo: Descargas/1151055 Administracion/_respaldos/2026-10-18_antes_practica_unificada (bundle de git con todas las ramas, réplica del campus, guiones).


## Croquis de otras unidades y marca temporal · 18 oct 2026

Trabajo de Codex en rama feature/campus-unidades, creada desde feature/p3-temas (5789edf), con Git limpio al comenzar.
Respaldo nuevo verificado: Descargas/1151055 Administracion/_respaldos/2026-10-18_antes_campus_unidades (bundle --all, campus previo, memoria y SHA256). Se conserva el respaldo completo anterior antes_practica_unificada.

- campus/ conserva nombre, ubicación, GLB y georreferencia de Azcapotzalco. Solo cambian el visor/exportador y plano_2d.png para © @gabrielhuav temporal.
- campus-cuajimalpa/: editor autónomo, JSON, UAM_Cuajimalpa.glb, PNG 1040×1000 y tres esquinas geográficas. Dos volúmenes: Torre III (conjunto integrado de ocho niveles de referencia UAM) y auxiliar norte de uso por confirmar. No confundir con cinco edificios de Azcapotzalco: tres controles adicionales son volúmenes vecinos EXTERNOS y no se incluyen como instalaciones UAM.
- campus-iztapalapa/: mismo contrato, UAM_Iztapalapa.glb, PNG 1920×2000, 17 volúmenes principales simplificados. Identificadores contrastados con el plano institucional.
- Coordenadas/perímetros de OSM, direcciones institucionales UAM y contraste sobre Esri World Imagery. Cada unidad incluye FUENTES.md (atribución ODbL para datos derivados), calibracion/puntos.json y un comprobador/recalculador afín reproducible con Node.
- Cuajimalpa: ocho puntos sobre cinco volúmenes observados, incluyendo entorno externo, RMS interno 2.5539 m y máximo 4.1354 m. Iztapalapa: diez controles en diez edificios, RMS 3.5765 m y máximo 5.4697 m. Parte del trazo/control procede de la misma imagen: NO son errores absolutos independientes. Sin GNSS; incertidumbre visual orientativa 5–15 m. Fecha de consulta 18 oct; no se afirma fecha de captura satelital.
- calibracion/comprobacion.html superpone huellas y residuos sobre imagen Esri en línea. No se redistribuyó raster satelital en Git.
- Marca temporal discreta en esquina de los tres visores y en PNG de Guardar cambios; capa de UI/canvas, sin geometría/textura de marca en los GLB. El PNG de Azcapotzalco mantiene 1560×640, encuadre y orientación; su georreferencia y GLB permanecen idénticos a feature/p3-temas.
- No se modificó app-kmp/ ni app-flutter/. Sus copiarCampus siguen apuntando a campus/; integrar unidades y marca de la app corresponde a Claude.
- Puertos: Azcapotzalco 8768, Cuajimalpa 8769, Iztapalapa 8770. Cada carpeta es portable para los equipos de la Práctica 3.
- Pruebas: edición de niveles + deshacer en Cuajimalpa, exportación GLB/PNG/JSON en los tres visores, inspección visual de marca web/PNG y contraste satelital; verificadores existentes Azcapotzalco y nuevo verificar-campus-unidades.mjs. Sin cambios de prueba persistidos.

Pendientes: alumnos deben confirmar nombres auxiliares, niveles, fachadas, plantas bajo terreno, accesos y límites; croquis sin topografía detallada. La incorporación en las apps y cualquier prueba física quedan fuera de esta rama. Claude integra los commits locales; no se hizo push ni merge.

Commit de los croquis: 4d37d4b. El siguiente commit de la misma rama incluye la marca de Azcapotzalco, verificadores y esta memoria.

## Cuajimalpa · corrección visual del conjunto integrado · 18 oct 2026

Gabriel señaló que el croquis no se parecía al edificio real y aportó tres fotos: gran celosía del acceso, fachada acristalada con corredores y vista desde portería. Se mantiene una sola Torre III principal, más el pequeño auxiliar norte provisional. La mejora en campus-cuajimalpa/app.js usa cuajimalpaFacades(): terracota, celosía geométrica oscura con pliegues claros, atrio central de vidrio, bandas por nivel, lucernarios y plaza/rampa esquemáticas con rótulo. Todos los detalles son hijos de Edificio_TORRE_III y siguen sus desplazamientos y niveles editables. Dos cámaras cercanas permiten reconocer las fachadas; el contexto completo sigue disponible.

No se deducen medidas exactas ni orientación comprobada de estas fotos: la asignación de los frentes y la rampa es interpretativa y queda pendiente de campo. No se modificaron polígonos, calibración, tres esquinas geográficas ni dimensiones/orientación del plano 1040×1000. JSON/base incluyen metadatos architecture; app.js genera los detalles, que ya están incluidos en el GLB y el PNG exportados. Se mantiene la marca temporal. No se tocó Iztapalapa, Azcapotzalco ni las apps.

Checkpoint previo: Descargas/1151055 Administracion/_respaldos/2026-10-18_cuajimalpa_antes_fachadas (carpeta Cuajimalpa completa, memoria previa, commit y manifiesto SHA256). No se eliminaron respaldos completos del curso.

Verificación: inspección de ambos frentes en el visor, exportación mediante Guardar cambios y verificar-campus-unidades.mjs. El verificador comprueba detalles reconocibles dentro del GLB, un único nodo principal, huellas y georreferencia idénticas al commit 6dbf995, contrato y PNG del tamaño original. Pendiente la validación de semejanza por Gabriel y orientación/proporciones en campo. Rama feature/campus-unidades; integración móvil sigue a cargo de Claude.

## Cuajimalpa · referencia aérea y portería · 18 oct 2026

Dos referencias adicionales de Gabriel: primer plano de la torre de entrada con marquesina suspendida/tirantes y portones, y vista aérea de casi todo el edificio. Se actualizaron ventanas laterales a módulos separados, cubierta roja, dos cubiertas longitudinales elevadas con apoyos y jardineras circulares. La función de las estructuras de cubierta no está confirmada; no asumir que son lucernarios o paneles solares. Se conserva su nomenclatura técnica previa donde la usa el verificador. No se reprodujo el logotipo sobreimpreso de la fotografía como arquitectura.

Nueva portería simplificada como grupo independiente editable `porteria_cuajimalpa`: torre terracota y alas grises, rótulo vertical, marquesina, tirantes, cubierta peatonal, portones y caseta. Botón «Portería» y filtro específico en herramientas. Se mueve/gira con el editor existente y se guarda en elementEdits/GLB/PNG; no es otro edificio académico. Anclaje provisional local [-20,82] en CU_FRAME, sin amarre geográfico: confirmar su ubicación y orientación con imagen cenital/campo. No se presenta como medición. No se modifican huellas principales ni georreferencia, encuadre o tamaño de PNG.

Checkpoint antes de esta revisión: Descargas/1151055 Administracion/_respaldos/2026-10-18_cuajimalpa_antes_porteria, versión fa0c5b6 completa con memoria y SHA256. Se conservan respaldos del curso y el anterior de fachadas hasta validar la nueva interpretación.

Pruebas: selección y desplazamiento de portería, deshacer (vuelve a «Sin cambios pendientes»), inspección de cámara cercana, exportación GLB/PNG/JSON; verificador ampliado para portería y detalle aéreo, huellas/georreferencia invariantes. Sigue pendiente la validación visual de Gabriel y precisar terreno, alturas y posición de acceso. Apps, Azcapotzalco e Iztapalapa sin cambios.

## Iztapalapa · biblioteca L · 18 oct 2026

Referencia nueva de Gabriel: fachada de biblioteca con ventanal alto, huecos superiores pequeños, pórtico abierto y mural sobre el dintel, plaza con juntas y setos. Se añade generador específico libraryDetails() en campus-iztapalapa/app.js, recortando el cuerpo inferior para que el pórtico sea abierto; la cubierta conserva el contorno original. Retícula de concreto/vidrio, plaza, jardineras y bancas esquemáticas. Botón «Biblioteca · detalle» para acercar la cámara. Mantiene ID L, sus cuatro niveles aproximados y desplazamientos editables; detalles hijos del mismo edificio.

El mural es una alusión cromática propia hecha en canvas y embebida en el GLB: `notOriginalArtwork=true`, NO reproducción fiel del original. No se copiaron los textos superpuestos a la foto. Pendiente imagen frontal del mural si se solicita mayor fidelidad. Orientación de fachada y medidas siguen aproximadas; no se modificaron edificios/datos de huellas ni georreferencia ni tamaño/encuadre/orientación del PNG 1920×2000. Los demás edificios de Iztapalapa permanecen básicos. No cambia Cuajimalpa, Azcapotzalco ni las apps.

Checkpoint previo: Descargas/1151055 Administracion/_respaldos/2026-10-18_iztapalapa_antes_biblioteca (carpeta completa, memoria, commit 450744a y SHA256). Se conserva hasta validar el resultado. JSON/base documentan architecture; GLB y PNG exportados con Guardar cambios. Pruebas: revisión visual de cámara cercana, exportación, verificador ampliado con presencia de detalles y conservación de todos los edificios y georreferencia respecto a 450744a. Rama feature/campus-unidades; Claude integra el nuevo commit.

## Cuajimalpa · corrección del extremo de entrada · 18 oct 2026

Gabriel corrigió la portería: está del lado de Vasco de Quiroga, al otro lado de todo el sector de canchas respecto al edificio. Aportó captura Maps y vista aérea con ángulos distintos. La ubicación anterior [-20,82] era errónea y se sustituye por [-23,-173] en CU_FRAME, con giro adicional PI hacia la calle. Se conserva el diseño y el ID editable porteria_cuajimalpa. El orden relativo queda documentado en architecture.accessOrder: calle → portería → sector de canchas → sede principal. El punto exacto sigue aproximado: las imágenes no aportan controles suficientes para una nueva medición de portería.

Andador esquemático lateral junto a canchas, sin atravesar superficies de juego; el primer tramo se adapta a la posición/giro editables de la portería. Nueva cámara «Acceso y canchas», rótulos de orientación y «Fachada · celosía» para distinguirla de la entrada al predio. Se mantienen huellas de edificios/canchas, orientación general, tres esquinas y tamaño/encuadre del PNG 1040×1000. El GLB y PNG se exportaron de nuevo. Iztapalapa, Azcapotzalco y apps sin cambios.

Checkpoint previo: Descargas/1151055 Administracion/_respaldos/2026-10-18_cuajimalpa_antes_reubicar_acceso (Cuajimalpa completo, memoria, commit ec7b755 y SHA256). Las notas anteriores de portería se conservan como historial; esta sección prevalece sobre su ubicación anterior. Pruebas: inspección general, exportación y verificar-campus-unidades.mjs; se comprueba que la portería quede más allá de todas las canchas y que la traslación real del GLB coincida con JSON, además de los contratos e invariantes existentes.

## Iztapalapa · edificio T faltante · 18 oct 2026

Gabriel señaló correctamente que se había omitido T: el croquis tenía AT, pero no el edificio principal de CBI. Se incorpora ID T, «T · Carlos Graef · CBI», PB + 3 pisos aproximados, con retícula clara de concreto y ventanales según su foto. Plano CSE y directorio oficial contrastados: T y AT son distintos. No se renombra ni desplaza AT. Nueva cámara «T · CBI». Iztapalapa pasa de 17 a 18 volúmenes.

Huella T simplificada trazada visualmente sobre el raster Esri ya utilizado. `campus-iztapalapa/calibracion/trazo-T.json` conserva puntos píxel, extensión y polígono en coordenadas del modelo obtenido por inversión de la matriz afín existente. No es una medición independiente y no cambia el RMS; incertidumbre visual orientativa 5–15 m, detalles y dimensiones por validar. Sin cambios a georreferencia ni tamaño/encuadre/orientación del PNG 1920×2000. Se exportaron GLB/PNG/JSON. Los otros 17 edificios y las demás unidades/apps conservan sus datos.

Checkpoint: Descargas/1151055 Administracion/_respaldos/2026-10-18_iztapalapa_antes_edificio_T (carpeta completa y memoria en d4d4358, SHA256). Pruebas: cámara cercana y exportación, verificar-campus-unidades.mjs ampliado para exigir T y AT distintos, cuatro niveles de T y conservación de los otros 17 edificios. Rama feature/campus-unidades; Claude integra este nuevo commit.

## Marca visible en AZC, IZT y CUAJ · 18 oct 2026

Gabriel aclaró que desea el texto literal «copyright @gabrielhuav» en los tres mapas. Sustituye la marca anterior «© @gabrielhuav» en los tres visores y exportadores de PNG. Capa fija respecto al viewport, por encima del HUD, con fondo claro y texto de mayor contraste; se mantiene visible al girar, acercar, cambiar cámara o ampliar. Se reexportan los tres planos 2D con la marca nueva, sin alterar dimensiones, encuadre ni georreferencia. Guardar imagen de esta vista también la incorpora.

La marca es de presentación en visor/imagen, no geometría GLB. Las apps siguen a cargo de Claude y aquí no se modifican: para que aparezca siempre al desplazar el mapa o girar el GLB en móvil, Claude debe conservar una capa fija con este mismo texto en AZC, IZT y CUAJ. Los créditos OSM/ODbL siguen presentes.

Checkpoint previo: Descargas/1151055 Administracion/_respaldos/2026-10-18_antes_copyright_tres_unidades (tres carpetas completas y memoria en 90e9e82). Pruebas: inspección de los tres visores, exportación de tres PNG, comprobación visual en vista ampliada y contratos/georreferencias/modelos sin cambios. Esta sección prevalece sobre las notas históricas del texto de la marca.

## Copyright dentro de la maqueta y bandera · 18 oct 2026

Nueva petición de Gabriel: marca más invasiva, dentro del modelo y con bandera para quitarla, en AZC/IZT/CUAJ. Se añade grupo 3D `Marca_copyright_modelo` con tres franjas grandes de texto «copyright @gabrielhuav», textura transparente y opacidad 0.62 sobre el campus. Son planos horizontales en coordenadas del modelo, sobre la altura máxima de los edificios. Viajan en GLB y se renderizan en PNG. Esta sección sustituye la decisión anterior de no incluir marca en GLB; la nueva petición lo autoriza.

Bandera JSON `showCopyright` (booleano, true por defecto y en las bases actuales). Casilla «Copyright en la maqueta» en Capas de los tres visores; cambia la visibilidad 3D y el rótulo de esquina, y usa el historial de deshacer/rehacer. Al guardar con false, se omite el grupo del GLB (onlyVisible) y no se dibuja la marca en PNG/captura. La casilla se bloquea durante exportación para no producir archivos discordantes. Cambiar solo el JSON no altera un GLB existente: regenerar con el visor y Guardar cambios. Para ocultarlo dentro de una app que ya cargó el GLB, Claude puede controlar el nodo del grupo o sustituir el asset por exportación sin marca. Apps sin cambios aquí.

Checkpoint previo: Descargas/1151055 Administracion/_respaldos/2026-10-18_antes_copyright_integrado, tres carpetas y memoria en 340f744. Pruebas: casilla false y guardado real en Cuajimalpa, JSON false y GLB sin nodo de marca verificados; reactivada después. Exportaciones finales activas en las tres unidades; comprobación de tres planos por GLB y de huellas/datos/georreferencia conservados. Se mantienen dimensiones/encuadre de PNG; cambia intencionalmente el GLB de Azcapotzalco para incluir la marca, por eso el verificador deja de exigir igualdad binaria con feature/p3-temas.

## CHECKPOINT acordado con Gabriel · entrega a Claude · 18 oct 2026

Gabriel pide conservar este estado como checkpoint y vuelve con Claude al desarrollo móvil. Este es el estado vigente; las decisiones de este apartado y del anterior prevalecen sobre notas históricas contradictorias. No se piden más cambios de diseño en este paso.

- Repositorio canónico: `C:\dev\navegacion-uam-equipo-00`. Rama de entrega: `feature/campus-unidades`, desde `feature/p3-temas` (5789edf). Último commit de implementación: `ea5dcb2`; integrar también el commit posterior de esta memoria. Integrar la rama completa, no únicamente el último commit, para incluir las nuevas unidades y correcciones.
- Etiqueta del checkpoint: `checkpoint/campus-unidades-2026-10-18-copyright-integrado`. Respaldo de este estado: `C:\Users\gabri\Downloads\1151055 Administracion\_respaldos\2026-10-18_checkpoint_campus_para_claude`, con las tres carpetas, memoria, bundle Git y manifiesto SHA256. Se conservan respaldos previos del curso.
- AZC: `campus/`, `UAM_Azcapotzalco.glb`, PNG 1560×640. No mover ni renombrar esta carpeta.
- CUAJ: `campus-cuajimalpa/`, `UAM_Cuajimalpa.glb`, PNG 1040×1000. Conjunto principal integrado, detalle de fachadas y portería al extremo de Vasco de Quiroga; canchas entre entrada y sede. Ubicaciones/detalles aproximados pendientes de afinar.
- IZT: `campus-iztapalapa/`, `UAM_Iztapalapa.glb`, PNG 1920×2000. Ahora 18 volúmenes: biblioteca L detallada y T «Carlos Graef» independiente del AT, con cuatro niveles aproximados. Mural de biblioteca interpretativo; no reproducción fiel.
- En cada carpeta, usar conjuntamente `campus_editado.json`, GLB, `plano_2d.png` y `georreferencia.json`. Las tres esquinas y el encuadre del PNG son un contrato: no recortar, rotar ni redimensionar el asset sin recalibrar. Los editores y generadores completos están en esas mismas carpetas. Puertos web AZC 8768, CUAJ 8769, IZT 8770.
- Marca actual: «copyright @gabrielhuav» grande y semitransparente dentro de las tres maquetas/GLB/PNG, más rótulo de esquina web. `showCopyright: true` en los JSON actuales; `false` la elimina al regenerar y guardar. Nodo del GLB: `Marca_copyright_modelo`. El JSON no conmuta automáticamente un GLB ni un PNG ya exportados. Si Claude añade una bandera móvil, debe controlar el grupo 3D y resolver también la versión del PNG: ocultar solo un rótulo de la app no quita las franjas horneadas en la imagen. La bandera de las apps y los mecanismos de carga quedan a cargo de Claude.
- `app-kmp/` y `app-flutter/` no fueron modificadas en esta rama. Sus tareas `copiarCampus` aún apuntan a AZC (`campus/`); revisar la integración de CUAJ/IZT y la selección de unidad en móvil. No se afirma que las nuevas unidades hayan sido probadas en móvil.
- Pruebas ya realizadas: `node verificar-campus-unidades.mjs`, sintaxis de generadores, exportaciones de las tres unidades, inspecciones visuales; prueba real de exportación sin marca y reactivación en CUAJ. JSON de diseño idénticos al respaldo previo salvo `showCopyright`; georreferencias intactas y PNG con dimensiones originales. Solo se actualiza la documentación en este checkpoint; no se repiten exportaciones.

Pendientes para Claude/alumnado: integración y prueba móvil KMP/Flutter; afinar huellas, orientación de fachadas, niveles y accesos con evidencia adicional. Las calibraciones siguen siendo aproximadas y sus RMS internos no equivalen a exactitud absoluta. Actualizar esta memoria con las decisiones móviles para conservar el diseño común. No se hizo push ni merge en esta entrega; los commits están disponibles localmente.

## AZC · mejora fotográfica del edificio T posterior al checkpoint · 18 oct 2026

Gabriel retoma Azcapotzalco y aporta dos fotos del T: escalera exterior, muro lateral inclinado terracota, barandales rojos, galería, marquesina y concreto claro. Generador específico `azcBuildingT()` en campus/app.js, sin aplicar el diseño del T de Iztapalapa. Nuevo botón «T · Escalera exterior». Se conserva ID T, rectángulo de referencia, dos niveles del croquis y `noStreetExit: true`. Fotos parciales: dimensiones y orientación exacta de fachada quedan pendientes de campo, no se infiere altura total nueva.

Escalera de 18 peldaños hacia el patio interior (-Z), situada en el tramo de T libre junto al L, sin atravesar L ni abrir salida a Eje 5 Norte. Muro inclinado, barandales, PB retranqueada, galería y rótulo rojo, con explanada esquemática. La zona inmediata se excluye de vegetación aleatoria. Detalles hijos de Edificio_T, siguen altura/desplazamiento. Metadata en buildings[T].facadeReference, también en base. Se libera la textura del rótulo y la de copyright al regenerar para evitar acumular recursos.

Checkpoint previo preservado: Descargas/1151055 Administracion/_respaldos/2026-10-18_azc_antes_detalle_T (campus completo, memoria, commit 0acee64 y SHA256). El checkpoint etiquetado anterior sigue intacto. Se reexportaron GLB/PNG/JSON de AZC con copyright activo; se ocultó temporalmente solo para revisión/captura de fachada y se reactivó antes de guardar. Georreferencia, encuadre/tamaño de PNG y los otros edificios conservados. CUAJ/IZT/apps sin cambios. Pruebas: sintaxis, verificadores del campus y contrato de tres unidades, presencia de escalera/muro/barandales y 18 peldaños en GLB. Claude debe incluir este commit posterior al checkpoint si desea la nueva fachada en móvil.

## App · cinco unidades (Claude, 19 oct 2026, rama feature/app-unidades desde feature/campus-unidades)

- KMP y Flutter copian al compilar campus/, campus-cuajimalpa/ y campus-iztapalapa/ a assets campus/<azcapotzalco|cuajimalpa|iztapalapa>/ con modelo.glb (renombrado), plano_2d.png y georreferencia.json. No se tocaron las carpetas campus*.
- En «Tema ▾», elegir otra unidad pregunta «¿Ir a la UAM X?»: «Ir» cambia la sede (Mapa, 2D y 3D de esa unidad); «Sólo el color» no. La sede se guarda (clave `sede`). Un 3D por unidad visitada, cargado una vez y nunca liberado (lección del crash de Filament).
- Lerma (19.291425, -99.499548, OSM) y Xochimilco (19.3025, -99.1035, aprox. entre OSM y el mapa de la UAMX) no tienen croquis: cuadro de 240 m de su color con «En desarrollo…» sobre el mapa, y cuadro equivalente en 3D. Centros de CUAJ/IZT = centro de su plano.
- Marca de agua temporal «© @gabrielhuav» en la esquina inferior izquierda de la app, además de la horneada en GLB/PNG.
- Probado en el emulador en KMP y Flutter (capturas docs/capturas/p4_*).
- Para Codex: en el 3D de Azcapotzalco visto desde arriba con el norte hacia arriba, el texto «copyright @gabrielhuav» del GLB se ve en espejo; en CUAJ e IZT se lee bien. Probablemente la cara del texto apunta hacia abajo o la cámara la ve por detrás.
- Las apps empaquetan lo que haya en campus/ al compilar: el APK de prueba incluyó los cambios de Azcapotzalco que Codex tenía sin commit en ese momento.

## AZC · T terminado y Serpentina II · 18 oct 2026

Se cerró el trabajo del T en commit `974aa33`. Mientras Codex trabajaba, Claude completó la integración móvil y dejó el repositorio en `feature/app-unidades` (commits ae6ab86 y ba3a0c2); el commit del T quedó en esa rama. Se conserva esa rama y los avances de Claude; este trabajo no modifica apps. Las notas anteriores de entrega que decían que aún no se copiaban CUAJ/IZT son históricas: prevalece la sección de Claude de Prototipo 4. El asunto del texto AZC en espejo comunicado por Claude sigue pendiente de diagnóstico y no se da por resuelto aquí.

Gabriel pidió después Serpentina II frente a H por el estacionamiento, no por COSEI, con foto cercana y captura Maps. Se añade `data.serpentina` con posición inicial [824,265], escala 1 y side estacionamiento. Punto y dimensiones aproximados. Generador `serpentinaH()`: base/plazoleta circular con anillos claros, ejes metálicos en Y y nueve cintas helicoidales rojas, claras y oscuras. Grupo GLB `Serpentina_II_frente_H_estacionamiento`; elemento editable `sculpture_serpentina_H`. No se sustituye la escultura G / COSEI ni se cambian edificios, estacionamientos o georreferencia. Cada brazo y cinta es geometría ligera; no se incrustan fotos.

Nueva cámara «Serpentina II · H», con rótulos lejanos filtrados solo en esa vista. Herramientas → Escultura permiten mover/girar y guardar el conjunto completo. Ajustes persistidos en elementEdits. GLB/PNG/JSON de AZC reexportados con copyright activo, PNG 1560×640 y encuadre conservados. CUAJ/IZT sin cambios.

Checkpoint previo a la escultura: Descargas/1151055 Administracion/_respaldos/2026-10-18_azc_antes_serpentina (campus y memoria en 974aa33, SHA256). Pruebas: mover escultura y deshacer, cámara cercana, exportación, verificadores del editor/campus y contrato de unidades (exige nueve cintas, ID editable y lado norte del H). Se retira del verificador de modelos la antigua restricción de comparar apps con feature/p3-temas, incompatible con la integración legítima de Claude; las pruebas de apps son independientes. Persisten los pendientes de medir posición/dimensiones y validar la semejanza visual con Gabriel.

## Xochimilco · primer croquis editable · 18 oct 2026

Gabriel solicita incorporar UAM X y aporta `Descargas/MAPA.pdf`, de Servicios Médicos UAM Xochimilco: https://serviciosmedicos.xoc.uam.mx/archivos/MAPA.pdf. Se inspeccionó la página completa y su nomenclatura de 59 entradas. Es una ilustración en perspectiva: se utiliza para identificar conjuntos, no para medir. Se contrastó dirección oficial Calzada del Hueso 1100, Villa Quietud, Coyoacán, y predio OSM way 317456019. El embed del sitio oficial apunta a otra sede y se descartó como control geográfico.

Nueva carpeta canónica `campus-xochimilco/`, puerto **8771**, sin mover `campus/` ni alterar AZC/CUAJ/IZT o apps. Contrato: `Visor_UAM_autonomo.html`, `campus_editado.json`, `campus_base.json`, `UAM_Xochimilco.glb`, `plano_2d.png`, `georreferencia.json`. 37 volúmenes simples: 33 huellas OSM y cuatro trazos visuales (A, M y anexos AC/AB). Patios Edén/Zapata, canchas, estacionamientos y velaria básica. Niveles OSM cuando disponibles y estimaciones en los demás; fachadas genéricas sin interiores ni topografía. Se mantienen edición de niveles/posición, árboles/estacionamientos, dibujo de estacionamientos, deshacer/rehacer y guardado. No es una reconstrucción arquitectónica detallada.

Modelo en metros, coordenadas locales Este/+X y Sur/+Z; la representación de datos conserva el origen heredado `(px-895,py-390)`. Encuadre nuevo fijo **X [-200,200], Z [-530,530], 2 px/m**, PNG **800×2120**, transparente. La cámara inicial oblicua permite ver el predio alargado completo; «Vista norte» y «Plano superior» calculan el norte a partir de las esquinas geográficas. Ajuste de cámara con ocho esquinas para evitar recortar extremos. No cambiar dimensiones, recorte u orientación del PNG sin recalibrar.

Calibración afín reproducible con **11 controles en 11 edificios**, observados contra Esri World Imagery (extensión/tamaño/URL en JSON): RMS interno **2,1812 m**, máximo **4,4085 m**. NO representa exactitud absoluta: control visual no independiente, paralaje y posibles diferencias temporales OSM/raster. Incertidumbre orientativa 5–15 m pendiente de GNSS/campo. Tres esquinas lat/lon calculadas por el ajuste, no supuestas. `calibracion/puntos.json`, `huellas-osm.geojson`, `trazos-satelital.json`, `recalcular.mjs` y `comprobacion.html` documentan el método. El raster no se distribuye en Git; la comprobación permite solicitarlo a Esri.

Ambigüedades conservadas explícitamente: PDF duplica AC (9/15), BA/BB sin separar, discrepancia de etiqueta biblioteca entre OSM y PDF (A frente a J), ubicaciones interpretativas de W/WBIS/U/Cómputo y anexos AC/AB. `osmName`, `identificationPending`, `architecture` y FUENTES.md registran estos límites. Selector marca «por confirmar» cuando corresponde. Las entradas exactas y rutas accesibles aún no se modelan; no usar para navegación de seguridad.

Copyright con el mismo contrato: `showCopyright:true`, tres franjas `copyright @gabrielhuav` dentro de `Marca_copyright_modelo`, GLB/PNG y rótulo web. Prueba real false → Guardar cambios: GLB sin grupo y JSON false; se reactivó y reexportó para entrega. Edición T 4→5 niveles y deshacer vuelve a estado sin cambios pendientes. `verificar-campus-xochimilco.mjs` valida contrato, todos los IDs, encuadre, cabeceras, calibración reproducible y marca. `verificar-campus-unidades.mjs` también pasa para las otras tres unidades.

Checkpoint previo: `Descargas/1151055 Administracion/_respaldos/2026-10-18_antes_xochimilco`, bundle Git de todas las referencias y memoria en a299b34. Entrega en **feature/app-unidades**, etiqueta **checkpoint/xochimilco-2026-10-18-inicial**; no push ni merge. Respaldo final en `Descargas/1151055 Administracion/_respaldos/2026-10-18_checkpoint_xochimilco`.

**Para Claude:** Xochimilco ya tiene assets reales iniciales. Sustituir su placeholder de 240 m e incorporar `campus-xochimilco/` a `copiarCampus` en KMP/Flutter, copiando GLB como `modelo.glb`, PNG y georreferencia como las otras unidades. Usar la georreferencia entregada para el encuadre completo, no el antiguo centro aproximado del placeholder. Regenerar APK y probar 2D, norte y 3D. Esta integración móvil está pendiente y Codex NO modificó `app-kmp/` ni `app-flutter/`. Lerma sigue pendiente. El texto en espejo del GLB de AZC comunicado por Claude continúa pendiente y este trabajo no lo resuelve.

## Lerma · investigación y croquis 2D/3D · 18 oct 2026

Gabriel solicita completar Lerma con investigación profunda y numerosas referencias. Se contrastaron mapa oficial publicado en septiembre de 2026, plano de servicios 2024, Directorio de Espacios actual, noticias UAM sobre O/P, CIFE y renovación de canchas, foto aérea oficial de 2021, galería institucional, huellas OSM y raster Esri del predio completo. **13 imágenes revisadas visualmente**, con tablero remoto `campus-lerma/investigacion/referencias.html` y registro JSON de fuentes/observaciones. Investigación y decisiones desarrolladas en `INVESTIGACION.md`; URLs en `FUENTES.md`. No se incorporan fotografías ni raster como texturas.

Hallazgo clave: cambió la nomenclatura. O→F, P→G; antiguos módulos A–G pasan a A1–A7 y H–N a B1–B7. Se aplica el mapa/directorio 2026 conservando `legacyId` y `osmName`. Biblioteca dentro de B2 (antes M); su huella OSM extra se registra como evidencia, sin duplicar un volumen sobre B2. Se descarta una foto de celosía de Cuajimalpa que aparecía bajo resultados de Lerma, y no se construye el plan maestro futuro como si ya existiera.

Nueva carpeta **`campus-lerma/`**, puerto **8772**. Contrato completo: `Visor_UAM_autonomo.html`, `campus_editado.json`, `campus_base.json`, `UAM_Lerma.glb`, `plano_2d.png`, `georreferencia.json`. **20 volúmenes**: 17 huellas OSM y tres trazos de cubierta C/D/E (CIFE). A1–A7/B1–B7 de una planta; G cuatro niveles según fotos y Rectoría en nivel 3; F tres con retorno frontal bajo; C/D/E tres niveles estimados, habilitación por confirmar. La ocupación total del CIFE y acabados actuales no se dan por comprobados.

`architecture.js` genera fachadas propias: módulos bajos claros y ventanas con marcos verdes; F/G con ventanas individuales, pilares/dinteles de concreto, PB retranqueada lila, núcleos verticales de vidrio, cubiertas terracota y alas de altura menor. Posición y reparto de elementos son aproximados. La cubierta curva de canchas se interpreta de Esri, distinguiéndola de la malla histórica de las fotos; líneas/canastas y campo de fútbol contiguo. Circuito interior, andador, estacionamientos, lámparas solares y rótulo SOY uam esquemáticos. No se copia arte mural ni logotipo.

Se conserva el **predio en L** de OSM way 374595630, incluyendo la prolongación sureste natural Los Capulines. No se toma el campo al sur de la franja occidental como si todo el rectángulo fuera universidad. Vegetación irregular representativa, sin inventario individual; sendero interpretativo esquemático. Observatorio, espacio lúdico, kiosco y producción agrícola son referencias de posición aproximada del plano oficial: no se inventa su arquitectura ni se convierten en rutas navegables. El marcador de producción agrícola queda dentro del predio; no se modela una cubierta externa como si estuviera medida.

GLB en metros, Y vertical. Marco nuevo fijo **X [-450,450], Z [-310,310], 2 px/m**, PNG transparente **1800×1240**. Transformación de datos heredada `(px-895,py-390)`; GLB y controles en metros. Tres esquinas lat/lon calculadas de ajuste afín con **11 esquinas en 10 edificios**, RMS interno **1,4046 m**, máximo **3,0725 m**. NO precisión absoluta ni GNSS; incertidumbre visual orientativa 5–15 m. Controles concentrados al norte en zona de edificios: el extremo natural sur no tiene validación independiente. C/D/E trazados contra el mismo raster; paralaje y fecha de captura desconocidos. Puntos, IDs OSM, trazos, extensión/URL del raster y recálculo en `calibracion/`.

Cámaras de detalle «Conjunto F y G», «Aulas y biblioteca», «Los Capulines», más vista completa y superior. Se heredan edición de edificios, árboles/estacionamientos, dibujo, historial y guardado conjunto. Nueva categoría «Hitos y referencias»: permite mover/girar el rótulo y los puntos esquemáticos. Prueba real de mover SOY uam +2 m, aplicar, deshacer y volver al estado base antes de exportar.

Copyright activo por defecto con `showCopyright`. Tres paneles integrados ajustados a la forma de L mediante `copyrightPanels`, de modo que las marcas queden dentro del predio, no sobre el vacío occidental. Mismo nodo `Marca_copyright_modelo` y rótulo de esquina. Prueba real false→guardar: JSON false, GLB sin nodo; después true y reexportación final. GLB final ~1,17 MB. `verificar-campus-lerma.mjs` comprueba contrato, IDs/alias, biblioteca sin duplicación, alturas físicas exportadas, arco, geometría incrustada, marca dentro del predio, controles y marco. Pasan también verificadores de Xochimilco y las otras tres unidades.

Checkpoint previo: `Descargas/1151055 Administracion/_respaldos/2026-10-18_antes_lerma`, memoria y bundle Git en f2d3065. Entrega en **feature/app-unidades**, etiqueta **checkpoint/lerma-2026-10-18-investigado**. Respaldo final `Descargas/1151055 Administracion/_respaldos/2026-10-18_checkpoint_lerma`, carpeta Lerma, memoria, bundle, manifiesto, capturas y copias de los dos PDF consultados. Sin push/merge; se preservan los checkpoints anteriores y respaldos del curso.

**Para Claude:** ya existen assets web para las cinco unidades. Incorporar también `campus-lerma/` a las tareas `copiarCampus` de KMP/Flutter, renombrando GLB a modelo.glb y copiando PNG/georreferencia; sustituir placeholder Lerma y usar el marco completo entregado, no su cuadro anterior de 240 m. Integrar también Xochimilco del commit f2d3065 si sigue pendiente. Codex no modifica apps. Probar en móvil 2D/3D/norte y cambio de sede; la integración de estos dos campus sigue pendiente de Claude. Persisten la revisión visual/medición de detalles, la portada actual de Lerma y el asunto de texto AZC en espejo comunicado anteriormente.

## Checkpoint · Xochimilco, fachadas azules y referencia aérea · 18 octubre 2026

Gabriel aporta dos fotografías desde ángulos distintos: `codex-clipboard-e9c62a76-7e83-43dc-aace-ab1ac70d445a.png` (concreto, ventanas con azul y torre gráfica) y `codex-clipboard-f0624919-165e-4c97-bdac-40640a3acd5b.png` (campus aéreo, cubiertas rojas y jacarandas). Se usan para aspecto arquitectónico; no para girar la geometría geográfica ni recalibrar el plano.

Nuevo `campus-xochimilco/architecture.js`, incorporado también al HTML autónomo: fachada de concreto gris, aletas y alfeizares, ventanas segmentadas y marcos azules. Conserva las cubiertas rojas, ahora con tono más próximo a la referencia. El volumen central A recibe un lucernario curvo de vidrio y costillas claras, de medidas estimadas. **No se identifica ni se trasplanta la torre con gráfica azul de la foto cercana a un edificio por suposición**; su identidad y diseño exacto quedan pendientes. Se añaden 21 jacarandas editables aproximadas junto a estacionamientos y se colorea parte del arbolado existente en floración; no es inventario de campo.

Nuevo botón «Fachadas azules · detalle», enfocado a un tramo de G desde el jardín Edén. La escala visual se adapta al punto observado y al acercamiento. Conserva los 37 IDs, niveles, huellas, desplazamientos, patios, estacionamientos y orientación anteriores. PNG transparente **800×2120**, mismo marco métrico y **georreferencia idéntica byte a byte** al commit 5897829; mismos 11 controles y error declarado (RMS interno 2,18 m, máximo 4,41 m, sin exactitud absoluta independiente). No se recalibra por las fotografías.

Guardar cambios reexportó JSON, PNG y GLB con copyright activo y bandera `showCopyright` conservada. GLB **3,14 MB** con materiales/forma locales, sin texturas fotográficas ni dependencias remotas. Pasan `node --check` y `node verificar-campus-xochimilco.mjs`: contrato, GLB, PNG, lucernario, marcos y jacarandas exportados; regresión contra 5897829 que comprueba huellas, niveles, estacionamientos, predio, marco y georreferencia sin alteración. Revisión visual real en visor de detalle, vista norte y plano PNG; sin cambios pendientes al terminar. Los detalles son interpretativos, no réplica medida.

Respaldo previo completo de Xochimilco y memoria, HEAD y bundle: `Descargas/1151055 Administracion/_respaldos/2026-10-18_xochimilco_antes_fachadas_azules`. Entrega en **feature/app-unidades**, etiqueta **checkpoint/xochimilco-2026-10-18-fachadas-azules**. Respaldo final: `Descargas/1151055 Administracion/_respaldos/2026-10-18_checkpoint_xochimilco_fachadas_azules`, con fuentes, assets, memoria, verificador, capturas, bundle y manifiesto. Sin push/merge; no se eliminan respaldos del curso ni se modifican las otras unidades.

**Para Claude:** al integrar Xochimilco, usar el GLB y PNG actualizados de esta carpeta, manteniendo la misma georreferencia. No reconstruir el estilo por separado en móvil ni cambiar el encuadre. No se tocaron `app-kmp/` ni `app-flutter/`; siguen pendientes su copia/integración y prueba visual en dispositivo. Las discrepancias de nomenclatura y alturas ya declaradas en FUENTES.md siguen pendientes de verificación del alumnado.

## Checkpoint de relevo a Claude · Lerma, remates lila y SOY uam · 18 octubre 2026

Gabriel aporta cuatro fotografías nuevas de Lerma, registradas en `campus-lerma/FUENTES.md` y `architecture.photoReference` del JSON. Complementan las trece referencias web ya revisadas. F/G se ajustan a concreto gris claro, ventanas superiores estrechas, columnatas bajas y núcleos acristalados. Se añaden **tres remates superiores lila desaturado** (uno F, dos G), discretos, mediante `buildings[F/G].architecture.roofAccents`; no se pintan fachadas completas de morado. Posiciones y dimensiones de esos detalles aproximadas, sin afirmar un inventario medido de azoteas.

Se conserva «SOY uam» blanco sobre base morada, con la capitalización de la foto y el ID editable **landmark_soy_uam**, en la misma posición. Continúa como texto ligero en plano transparente, no letras 3D extruidas. Se refuerza su contorno para lectura. Nuevo botón **«SOY uam · detalle»**, que sigue la posición editada del hito. Escala visual adaptada al acercamiento y al punto observado.

Se conservan **20 edificios**, IDs y alias, huellas, niveles, desplazamientos, estacionamientos, hitos, orientación y marco. `georreferencia.json` idéntico byte a byte al commit 6a6c342. PNG transparente **1800×1240**, X [-450,450], Z [-310,310], 2 px/m. Mismos 11 controles en diez edificios, RMS interno 1,4046 m y máximo 3,0725 m, sin validación absoluta independiente. Las fotografías no recalibran el mapa ni corrigen por sí solas sus aproximaciones.

Guardar cambios reexportó `campus_editado.json`, `UAM_Lerma.glb` (**1,18 MB**) y `plano_2d.png`. `campus_base.json` y HTML autónomo reconstruidos. **Copyright activo en el estado final** (`showCopyright: true`), con sus tres paneles y casilla para ocultarlo. Se ocultó temporalmente para inspeccionar el rótulo y se restauró; captura sin marca sólo para inspección. Estado final del editor sin cambios pendientes.

Pruebas: `node --check` en app y arquitectura; `node verificar-campus-lerma.mjs` pasa contrato, geometría exportada, alturas F/G, rótulo, remates lila, marco, georreferencia y ajuste reproducible. La regresión contra 6a6c342 verifica que este cambio de aspecto no mueve edificios/hitos ni cambia niveles o encuadre. Revisión visual del conjunto F/G y del rótulo. Sin cambios en otras unidades ni en las apps.

Respaldo previo: `Descargas/1151055 Administracion/_respaldos/2026-10-18_lerma_antes_remates_morados`, carpeta Lerma, memoria, HEAD y bundle. Entrega en **feature/app-unidades**, etiqueta **checkpoint/lerma-2026-10-18-remates-morados**. Respaldo final: `Descargas/1151055 Administracion/_respaldos/2026-10-18_checkpoint_lerma_remates_morados`, fuentes/exports de Lerma, memoria, verificador, bundle, manifiesto y capturas. Se mantienen respaldos anteriores; sin push ni merge.

**Relevo para Claude / aplicación móvil:** tomar este checkpoint de Lerma y el de Xochimilco (**6a6c342**). Los assets canónicos están en `C:/dev/navegacion-uam-equipo-00/campus-lerma/` y `campus-xochimilco/`; copiar GLB, PNG y georreferencia juntos. Mantener las dimensiones y las esquinas entregadas, sin el cuadro provisional de 240 m. Los materiales y detalles ya viajan en el GLB; no recrearlos de forma independiente en móvil. Integración y prueba en KMP/Flutter pendientes de Claude; Codex no modificó `app-kmp/` ni `app-flutter/`. Verificar cambio entre las cinco sedes, vistas 2D/3D/norte y presentación del copyright (incluido el asunto previo de AZC en espejo). Persisten los pendientes de campo y nomenclatura descritos en cada campus.

## Checkpoint final de relevo · copyright repetido y colores por unidad · 18 octubre 2026

Gabriel pide una marca más invasiva en **las cinco maquetas**, con más repeticiones y color representativo de cada unidad. Se conserva el texto **copyright @gabrielhuav**, integrado en el modelo, y la casilla `showCopyright`. Este checkpoint sustituye las marcas anteriores; conserva todos los detalles de arquitectura aprobados, incluidos F/G y SOY uam de Lerma y las fachadas de Xochimilco.

Se mantienen las tres bandas grandes para lectura a distancia y se añade un mosaico de repeticiones de hasta 160 m de ancho, cada 32 m, ajustado al contorno del predio. Lerma conserva sus tres bandas grandes dentro de la forma en L. Opacidad aumentada de 0,62 a **0,84**; material sin iluminación, sin atenuación por niebla ni tone mapping en la web, contorno claro. Marca de esquina y PNG también con color de sede. Todas las copias comparten textura/material por maqueta; no hay imágenes remotas ni nuevas dependencias de ejecución.

Colores RGB verificados contra la página oficial [Colores distintivos UAM](https://www.comunicacionsocial.uam.mx/identidaduam/html/lineamientos/6-0-colores.html): **AZC rojo #CD032E (33 planos)**; **CUAJ naranja #F08200 (10)**; **IZT verde #57A519 (55)**; **XOC azul #0072CE (57)**; **LER morado #AD25A8 (48)**. La cantidad varía con la extensión del predio, no representa edificios. La atribución OSM se conserva.

Nuevo `copyrightStyle` en JSON: version 2, color, opacity, layout tiled-site, rowSpacing, maxWidth y largePanels. `copyright-layout.js` es el mismo helper local en las cinco carpetas, incluido en los cinco HTML autónomos. Los JSON antiguos sin copyrightStyle usan el estilo base. Ya no se depende del campo antiguo copyrightPanels de Lerma: esas tres bandas pasan a `copyrightStyle.largePanels`. Mismo grupo GLB **Marca_copyright_modelo**, bandera **showCopyright**, hijos **Copyright_integrado_<índice>**; los índices tienen también dos cifras. Extras del grupo: color, pattern y panelCount. Instrucciones completas en **COPYRIGHT_CAMPUS.md**.

Reexportados **los cinco GLB, los cinco PNG y JSON**, bases y visores. Estado final: showCopyright true en las cinco sedes, sin cambios pendientes. Se conservan datos de edificios, hitos, niveles, huellas, orientación, recorte y dimensiones PNG, puntos y georreferencias anteriores. No se tocaron `app-kmp/` ni `app-flutter/`.

Pruebas: sintaxis de las cinco apps; `verificar-copyright-campus.mjs` compara el diseño con **360e0ba**, verifica colores, cantidades y opacidad del GLB y tamaños PNG; pasan también verificadores de unidades, Xochimilco y Lerma. Prueba real en Cuajimalpa false → guardar → JSON false y GLB sin grupo, después true → guardar → diez marcas exportadas. Revisión visual de las cinco sedes y capturas de evidencia; ajuste de niebla añadido tras detectar pérdida de intensidad a distancia.

Respaldo previo recuperable en `Descargas/1151055 Administracion/_respaldos/2026-10-18_antes_copyright_repetido` con bundle completo y memoria en 360e0ba. Rama **feature/app-unidades**, etiqueta **checkpoint/copyright-cinco-unidades-2026-10-18**. Respaldo final `Descargas/1151055 Administracion/_respaldos/2026-10-18_checkpoint_copyright_cinco_unidades`: cinco carpetas, documentación/memoria, verificadores, capturas, bundle y manifiesto. Sin push/merge ni borrado de respaldos anteriores.

**Para Claude:** integrar este último checkpoint para **las cinco unidades**, no sólo los dos últimos campus. Copiar GLB + plano_2d.png + georreferencia.json de las carpetas canónicas. La marca de color y las repeticiones ya están incrustadas en GLB/PNG, sin reconstruirlas en móvil ni duplicarlas accidentalmente. Si la app necesita ocultarlas dinámicamente, ocultar el grupo Marca_copyright_modelo completo en 3D; para 2D se necesita un PNG sin marca regenerado desde el editor (el PNG activo está rasterizado). Conservar su preferencia/flag según la implementación de Claude. Probar 2D/3D, cambio de sede y vista norte. Sigue pendiente la cuestión de AZC en espejo y la integración/verificación móvil; las aproximaciones geográficas/arquitectónicas previas no se dan por resueltas por este cambio.

## App · las cinco unidades con croquis (Claude, 19 oct 2026, feature/app-unidades)

- KMP y Flutter copian al compilar las cinco carpetas canónicas (campus/ y campus-cuajimalpa, -iztapalapa, -lerma, -xochimilco) a assets campus/<unidad>/ con modelo.glb, plano_2d.png y georreferencia.json, tal como los entregó Codex (checkpoint/copyright-cinco-unidades-2026-10-18). La marca con color por unidad viaja en el GLB/PNG; la app no la recrea. Sigue el rótulo pequeño «© @gabrielhuav» de la app.
- Lerma y Xochimilco ya no usan el cuadro provisional: centro = centro de su plano (LER 19.290506, -99.498472; XOC 19.30419, -99.102905), radio 350 y 450 m. El código de «En desarrollo…» queda sólo para una unidad futura sin carpeta.
- Corrección Flutter: si se elige otra sede estando en 3D, el mapa se centra en ella al volver a Mapa o 2D (onMapReady), porque el MapController conserva la posición anterior.
- Probado en el emulador: las cinco unidades en Mapa, 2D y 3D en KMP y Flutter, sin fallos (capturas docs/capturas/p5_*).
- **AZC «en espejo», diagnóstico:** el PNG de AZC se lee bien, pero el plano de Azcapotzalco va casi de cabeza respecto al norte (giro ≈ -170° en georreferencia). Al mostrarlo con el norte arriba (Mapa, 2D y 3D), el texto queda **de cabeza**. En las otras cuatro el plano ya viene con el norte arriba. Arreglo propuesto para Codex: en AZC, orientar el texto de la marca con el norte calibrado (norteEnModelo / campusNorth), es decir girarlo ~180° en el modelo; no cambiar el encuadre ni el tamaño del PNG.

## App · Ajustes y modo desarrollador sin marca de agua (Claude, 19 oct 2026, feature/app-unidades)

- Botón «⚙ Ajustes» en KMP y Flutter: «Modo desarrollador» y, dentro, «Marca de agua». Fuera del modo desarrollador la marca siempre se ve. Claves guardadas: `desarrollador`, `marca`.
- Sin marca: 2D usa `plano_2d_sin_marca.png`; 3D en KMP oculta las entidades `Copyright_integrado_*` con la capa de visibilidad de Filament (no se libera el modelo); 3D en Flutter carga `modelo_sin_marca.glb` (se recrea `<model-viewer>`); desaparece el rótulo de la esquina.
- **Archivos nuevos en las cinco carpetas canónicas:** `UAM_<Unidad>_sin_marca.glb` y `plano_2d_sin_marca.png`. Se generaron con el propio editor de cada unidad, en una copia temporal (puertos 8868–8872, para no tocar los visores abiertos en 8768–8772), con `showCopyright=false` y Guardar cambios. Verificado: cero nodos de copyright, el resto de nodos idéntico al GLB con marca y el PNG del mismo tamaño. No se modificó ningún archivo existente de Codex.
- **Para Codex:** cuando vuelvas a exportar una unidad, exporta también su versión sin marca con esos mismos nombres (o avisa para regenerarla); si no, la versión sin marca quedará atrasada respecto al diseño.

## Prototipo 6 · rutas en Azcapotzalco, lado app (Claude, 19 oct 2026, feature/app-unidades)

- KMP (`Rutas.kt`, `ElegirRuta.kt`) y Flutter (`lib/rutas.dart`) leen `campus/rutas.json` con el contrato acordado (nodos id/lat/lon/x/z/nivel/tipo, aristas de/a/metros/tipo/accesible, destinos id/nombre/nodo). Botón «Ruta» (sólo con la sede Azcapotzalco): origen = mi ubicación (se ajusta al nodo más cercano; a más de 150 m empieza en el acceso más cercano) o un destino; destino = un destino. Dijkstra no dirigido sobre `metros`; se dibuja en Mapa y 2D; la tarjeta dice metros y minutos (1.2 m/s). En 3D todavía no se dibuja.
- **`campus/rutas.json` actual es PROVISIONAL** (`"provisional": true`), generado por `app-kmp/herramientas/red_provisional.py` desde `paths`, `gates` y el centro de cada edificio de `campus_editado.json`: 67 nodos, 72 aristas, 29 destinos, un componente. Sus tramos son rectos y pueden cruzar jardines o edificios. **Codex: reemplázalo completo** con la red del visor (mismos nombres de claves); la app no necesita cambios. Si cambian los IDs de destino, no pasa nada: la app sólo muestra `nombre`.
- Probado en el emulador (KMP y Flutter): mi ubicación → Edificio L 120 m · 2 min; Acceso P1 → HP ≈ 567 m · 8 min. Capturas docs/capturas/p7_*.

## Numeración de prototipos vigente (decidida por Gabriel, 19 oct 2026)

Son **cuatro** prototipos; esta numeración sustituye la que aparece en mensajes de commit y secciones anteriores de esta memoria («Prototipo 4», «5» y «6»):
- **P1 · ¿Dónde estoy?** — ubicación en el mapa. `v0.1.0`, hecho.
- **P2 · El campus** — Mapa, 2D y 3D; temas, día y noche; las cinco unidades con su croquis; Ajustes y modo desarrollador sin marca. `v0.2.0`, hecho.
- **P3 · Rutas** — de un punto a otro en Azcapotzalco (red provisional hasta que Codex entregue la suya). `v0.3.0`, hecho; versión actual de las apps 0.3.0.
- **P4 · Guía** — llegar solo con AR, RV o ambas. `v1.0.0`, Entrega 3 (26 nov). **No se ha empezado.**
Los commits ya publicados no se reescriben; las láminas de la Unidad III ya usan esta numeración.

## Entrega Codex · red del visor para P3 Rutas AZC · 18 octubre 2026

Trabajo solicitado como «Prototipo 6 · rutas», conservando la numeración vigente de cuatro prototipos de la sección anterior (corresponde a P3 Rutas; no se renumeran las apps). Rama nueva **feature/rutas-azc**, creada desde **feature/app-unidades en cefdd81** tras revisar estado limpio. Respaldo previo completo de campus, memoria y bundle en `Descargas/1151055 Administracion/_respaldos/2026-10-18_antes_rutas_azc`. **Sólo Azcapotzalco; no se tocaron app-kmp/ ni app-flutter/ ni otras unidades.**

**campus/rutas.json sustituye completa la red provisional de Claude**. Contrato versión 1, unidad azcapotzalco, sin bandera provisional. **115 nodos, 120 aristas no dirigidas, 31 destinos, un componente**. Un destino para cada uno de los 26 edificios presentes en el croquis, incluidos HO/HP y P1–P4, más COSEI, Plaza Roja y las tres entradas peatonales. IDs `ACCESO_P1/P2/P3` distinguen las puertas de los edificios P1/P2/P3. I: biblioteca; J: cafetería; A termina fuera de la zona de obra, sin invitar a entrar. No se inventan letras de edificios ausentes ni salida de T hacia Eje 5 Norte.

Trazado inicial en `campus/generar-rutas.mjs`, a partir del croquis canónico y sus caminos, plazas y galerías; no usa centros de edificios ni copia la red provisional. Divide las intersecciones en nodos compartidos. Por defecto comprueba sin escribir; **--write sustituye los ajustes por el trazado inicial**. Red editable autoritativa: rutas.json. `build.mjs` incorpora la red y georreferencia actuales en `route-data.js` y el HTML autónomo. Fuentes, uso, coordenadas y límites en **campus/RUTAS.md**.

Todos los nodos son de **PB (nivel 0)**. En E/K/P y la galería sur de H, el obstáculo excluye sólo la franja abierta que YA representa el modelo, con el mismo ancho `min(2.8 m,32% del fondo)`. Las rutas pueden verse bajo sus techos en 2D, pero no atraviesan los cuerpos cerrados. Los demás cuerpos se respetan, incluidos el giro de HO/HP y desplazamientos; no hay una exención genérica por llamar «pasillo» a una arista. La biblioteca I se alcanza por la escalera representada en COSEI, no accesible; no se inventa rampa/elevador. Los tramos de PB restantes sin barrera modelada tienen accesibilidad estimada, pendiente de comprobar anchos/suelo/puertas. La red aún puede dar rodeos por cuerpos que el croquis muestra cerrados: no garantiza el camino real más corto ni una ruta accesible certificada. No se dibujan pisos superiores ni rutas de otras sedes.

Lat/lon deriva exactamente de las tres esquinas y el encuadre existente, por interpolación afín de X/Z: u=(x+390)/780, v=(z+150)/320. **No se aplica otra rotación.** X/Z en metros del modelo. `metros` usa distancia horizontal geográfica local entre extremos calibrados, coherente con la escala próxima a 1,09 de AZC, no la distancia X/Z sin calibrar. No incluye medición 3D de pendientes/peldaños. Se conserva la incertidumbre geográfica previa; los decimales no son exactitud de campo.

Visor: «Ver nodos y caminos» y «Editar red de caminos». Selección por clic/listas; X/Z o clic para mover; añadir sobre un tramo lo divide; unir nodos; cambiar tipo/accesibilidad; reasignar destino; quitar tramos/nodos; historial propio deshacer/rehacer; importar rutas.json y comprobar red. Marcadores de tamaño legible a cualquier zoom. Modificaciones inválidas se revierten. **Guardar cambios rechaza una red desconectada o que corte cuerpos cerrados antes de escribir**, guarda rutas.json junto con los demás assets, y el servidor vuelve a validar el POST. Nuevos módulos locales `route-space.js`, `route-editor.js`, `route-data.js`; HTML portátil con nueve módulos incrustados. La red es capa visual de edición y **no se hornea en GLB ni PNG**.

Servidor actualizado con `/guardar/rutas`, `/guardar/glb-sin-marca`, `/guardar/plano-sin-marca`. **La sesión de revisión está en http://127.0.0.1:8780/Visor_UAM_autonomo.html**, sirviendo la carpeta canónica. El servidor anterior en 8768 se dejó abierto; hay que reiniciarlo para que admita los nuevos endpoints. Un inicio nuevo conserva 8768 por defecto. Guardar cambios ahora actualiza tanto `UAM_Azcapotzalco.glb`/plano_2d.png como **UAM_Azcapotzalco_sin_marca.glb / plano_2d_sin_marca.png**, sin alterar la preferencia de marca del JSON.

**Pendiente del copyright AZC resuelto en los assets web:** sus 33 planos se orientan con campusNorth/georreferencia, giro local del texto **-170,6746°** aproximadamente. Sólo se giran las letras, no la maqueta, el PNG ni su georreferencia. El grupo añade extras northAligned y textAngle. Conserva color oficial rojo, opacidad, cantidad, posiciones y bandera showCopyright. La marca se lee derecha en la vista con norte arriba. Falta confirmación en móvil de Claude.

**Pruebas:** `node verificar-rutas.mjs`: IDs/referencias, conectividad, 31 destinos válidos y próximos a su edificio/plaza/acceso, geometría sin corte de cuerpos cerrados, cruces con nodo común, coordenadas/distancias, negativos (duplicados, nodos inexistentes, metros/lat alterados, desconexión, destino faltante y un «pasillo» falso que corta L), todos los pares de destinos alcanzables. Ejemplos Dijkstra desde ACCESO_P1: H≈590,0 m, HP≈628,1 m, I≈624,5 m, L≈667,4 m; valores de esta red, no tiempos medidos en campo. Comprueba además orientación real de los 33 paneles, GLB sin marca y ausencia de la red horneada.

Prueba real en visor: mover n2 +1 m recalcula n1↔n2 de 9,16 a 10,25 m; deshacer/rehacer y volver a original. Moverlo dentro de L se rechaza y revierte. Añadir sobre un tramo da 116 nodos/121 tramos, deshacer restaura 115/120. Quitar la conexión de un acceso desconecta la red y Guardar cambios la bloquea; deshacer recupera el trazado válido. POST inválido al servidor devuelve 400 y no cambia rutas.json. Guardado final exitoso y sin cambios pendientes. Pasan sintaxis, verificar-rutas, campus/verificar-editor y verificar-copyright-campus. El verificador antiguo campus/verificar se actualizó de cinco imports fijos a los nueve módulos incrustados actuales; pasa las comprobaciones de arquitectura existentes.

Se conservan sin cambios **campus_editado.json, campus_base.json, model-data.js y georreferencia.json**, edificios/niveles/huellas, marco X[-390,390], Z[-150,170] y PNG **1560×640**. Se reexportaron los dos GLB y los dos PNG. Comparación del PNG sin marca con el respaldo previo: **idéntico píxel a píxel**; sólo difieren bytes de codificación. En el marcado cambia la orientación del texto. Etiqueta de checkpoint **checkpoint/rutas-azc-2026-10-18** y respaldo final `Descargas/1151055 Administracion/_respaldos/2026-10-18_checkpoint_rutas_azc`, con carpeta, memoria, verificadores, capturas, bundle y manifiesto; sin push/merge.

**Para Claude:** integrar feature/rutas-azc; copiar el rutas.json entregado y **no regenerarlo con red_provisional.py**. Los nombres de claves no cambiaron y las aristas siguen no dirigidas; no hacen falta cambios por el contrato. Copiar también assets AZC con/sin marca para recibir la corrección del copyright; no recalibrar el PNG ni aplicar una segunda rotación a rutas. Probar en KMP/Flutter origen GPS/destino, las tres entradas, I por escalera y H/HO/HP, selección de P1–P4 sin confundir puertas, lectura de marca con norte arriba y modo desarrollador sin marca. Sigue pendiente la validación de campo de entradas, recorridos y accesibilidad. La app 3D/AR y las otras unidades no reciben rutas nuevas en esta entrega.

## P3 · rutas con la red de Codex, integradas en la app (Claude, 19 oct 2026)

- `feature/rutas-azc` (d5b1322) se integró por avance rápido en `feature/app-unidades`: la app usa la red real (115 nodos, 120 tramos, 31 destinos); la red provisional de Claude queda sustituida. No hubo que cambiar código: el contrato coincide. `node verificar-rutas.mjs` pasa.
- Probado en el emulador con la red real (KMP y Flutter): mi ubicación → Edificio L 82 m · 2 min; Acceso P1 → Edificio HP 628 m · 9 min, por los andadores. El copyright de AZC ya se lee con el norte arriba en 2D y 3D. Capturas docs/capturas/p8_*.
- Láminas de la Unidad III (130): lámina «Del Prototipo 1 al 4» con capturas reales (P4 por empezar) y P3 con la red real.
- Práctica 3 (alumnado) ya apunta a las cinco carpetas `campus*` y, en Azcapotzalco, a revisar la red de caminos de su parte.

## Cierre de P2 y P3 en GitHub (Claude, 19 oct 2026)

- Milestones: #2 renombrado «Prototipo 2 · El campus (v0.2.0)»; nuevos #3 «Prototipo 3 · Rutas (v0.3.0)» (5 nov) y #4 «Prototipo 4 · Guía (v1.0.0)» (26 nov, Unidad IV, por empezar).
- Issues: #5 [HU06] campus en Mapa/2D/3D (P2); #6 [HU02] ruta más corta y #7 [HU05] aviso sin ruta (P3); #1 [HU01] buscar el salón pasó al P4 con comentario.
- PR #8 `feature/app-unidades` → `main` (Closes #5 #6 #7). Al integrar: releases `v0.2.0` (estado del P2, commit 42605d0) y `v0.3.0` (merge del P3).
- README y docs/prototipos.md describen P1–P3 hechos y P4 por empezar. La Unidad III llega hasta el P3 (130 láminas); el P4 irá en la Unidad IV.

## Checkpoint · ESCOM · Codex · 20 octubre 2026

**Solicitud de Gabriel:** implementar la maqueta de ESCOM investigando croquis/planos, con el mismo funcionamiento que las unidades UAM. Rama nueva **feature/campus-escom**, desde **main 53967de**, que ya integra P1–P3. Estado inicial limpio. Respaldo anterior: `C:/Users/gabri/Downloads/1151055 Administracion/_respaldos/2026-10-20_antes_escom` (bundle Git completo, HEAD y memoria). Tag de entrega: **checkpoint/escom-2026-10-20**. Respaldo final: `_respaldos/2026-10-20_checkpoint_escom`. No push/merge ni instalaciones en móvil.

### Nueva carpeta y archivos para Claude

Entrega aislada en **C:/dev/navegacion-uam-escom/campus-escom/**. Al integrar la rama, el destino será `C:/dev/navegacion-uam-equipo-00/campus-escom/`, independiente de las cinco UAM. Slug estable **escom**, nombre **ESCOM · IPN**, puerto **8782**. Abrir `Abrir_visor.cmd` o http://127.0.0.1:8782/Visor_UAM_autonomo.html. Editor con controles y herramientas habituales; HTML portátil con dependencias/datos incorporados. Canonical JSON editable: `campus_editado.json`; base: `model-data.js` / `campus_base.json`.

Assets ya exportados: **ESCOM_IPN.glb**, **ESCOM_IPN_sin_marca.glb**, **plano_2d.png**, **plano_2d_sin_marca.png**, **georreferencia.json** y **rutas.json**. Plano transparente **1220×1420**, X=[−150,155], Z=[−185,170], 4 px/m. Coordenadas de modelo: x=px−895, z=py−390, Y altura. Mantener límites y resolución al integrar; no reutilizar la georreferencia de una UAM. `Guardar cambios` valida la red y regenera las variantes con/sin marca. La marca azul repetida tiene 35 paneles, texto **copyright @gabrielhuav**, bandera `showCopyright`, grupo **Marca_copyright_modelo**, hijos **Copyright_integrado_***. Azul `#006699` es aproximación digital de identidad ESCOM, no color oficial de unidad UAM.

**Apps pendientes a cargo de Claude:** registrar `escom` en selectores/modelos de campus, copiar estos assets con los nombres que use cada app, cargar su propia georreferencia y, si procede, su red. Se preservó la estructura web/API que ya usa el proyecto; el servidor guarda ESCOM con su propio nombre GLB. No se tocaron **app-kmp/** ni **app-flutter/**, ni las carpetas/assets de ninguna UAM. Añadir la carpeta por sí solo no integra ESCOM en una app ya instalada.

### Evidencia y decisiones de diseño

Se revisaron croquis general ICPC México 2026, los **siete planos ESCOM 2022** enlazados mediante QR (1,2,3,4,5,LAB,Gobierno), plano Protección Civil 2025-1, croquis histórico 2019, láminas fotográficas de accesos/cafetería/escaleras del plan oficial 2020 y directorio/biblioteca actuales. También se contrastaron huellas OSM con teselas Esri z19. Fuentes, enlaces, discrepancias y límites en **campus-escom/FUENTES.md**; galería consultable en **referencias.html**; controles métricos en **calibracion/puntos.json**, huellas en **huellas.json**. Las fotos/teselas no se incorporaron como texturas distribuidas; se genera geometría propia. Atribución OSM/ODbL conservada.

**Diez cuerpos:** 1–5 y LAB con **PB+P1+P2 documentados**; Gobierno con **PB/P1** y patio abierto, biblioteca integrada; Auditorio, Cafetería y Barra de café. Filas 1/3 al poniente y 2/4 al oriente, LAB y 5 centrales, Gobierno al norte, dos patios longitudinales, cubiertas rojizas, bandas claras y ventanas oscuras; áreas de estudio con mesas/palapas, tres canchas, estacionamientos y jardines. OSM agrega filas enteras como 1/2 y asigna 3/4 a partes del cuerpo central sur: se corrigen esas etiquetas con los croquis oficiales, no se copian literalmente.

Ocho correspondencias de esquinas, ajuste afín guardado, **RMS interno 0,816 m**, máximo **1,4674 m**. No es validación GPS independiente: controles tomados de las mismas referencias, paralaje/antigüedad del mosaico y trazado manual. Incertidumbre absoluta **orientativa 5–12 m**, por confirmar en campo. `node campus-escom/calibracion/recalcular.mjs` recalcula residuos sin modificar archivos. Entrepisos de 3,4 m y detalles de fachadas/puentes/mobiliario interpretados; no se afirman cotas arquitectónicas medidas.

### Red y herramientas

`rutas.json`: **126 nodos, 135 tramos no dirigidos, 19 destinos**, un componente, lat/lon con la misma georreferencia. Cubre edificios, patios/explanada, tres accesos y servicios de Gobierno. Biblioteca/Gestión/Servicios de Salud comparten el acceso exterior de Gobierno, no una ruta interior simulada. **Borrador exterior**, sin recorrido de campo: todas las aristas tienen `accesible:false` hasta revisión. No confundirlo con un plano de evacuación. El generador evita huellas cerradas y divide intersecciones; sigue referencias exteriores aproximadas, no certifica pavimento, rampas ni apertura actual. Principal/Gobierno contrastados; acceso de Cafetería documentado históricamente, apertura actual pendiente.

Editor de caminos con selección, alta/movimiento de nodos, unión/división de tramos, destinos, atributos, importación, deshacer/rehacer y validación. La capa no se hornea en GLB/PNG. También son editables árboles, asta, rótulo y estacionamientos, incluidos los dos existentes; se pueden dibujar estacionamientos adicionales. El enlace del edificio abre su plano oficial. `generar-rutas.mjs --write` **reemplaza** la red base: no ejecutarlo sobre cambios guardados por Gabriel sin conservarlos.

### Pruebas de esta entrega y pendientes

`node verificar-campus-escom.mjs`: correcto. Comprueba contrato y niveles, base/estado/exportaciones coherentes, dimensiones/transparencia PNG, esquinas/matriz/residuos, red conectada sin cortes de cuerpos cerrados, destinos, IDs, longitudes, versiones GLB embebidas con/sin marca y ausencia de cambios en cinco UAM/apps respecto a 53967de. Casos inválidos probados: ID duplicado, nodo inexistente, longitud falsa, destino ausente, red desconectada, lat/lon discordante y nodo dentro de edificio.

Pruebas reales en navegador: carga de maqueta, vista superior y de detalle, comprobar red, mover nodo y deshacer, mover estacionamiento y deshacer, estado «Sin cambios pendientes», cambio/restauración de copyright y **Guardar cambios con reexportación de todos los assets**. Servidor rechazó rutas inválidas con HTTP 400 y conservó el hash del archivo. Consola sin errores capturados. Captura: **docs/capturas/escom_checkpoint_2026-10-20.png**.

Pendiente: revisión presencial de puertas, límites, apertura de accesos y accesibilidad; confirmar usos/servicios después de 2022; interiores transitables/rutas por piso no modelados. Sótano del 5/estacionamiento subterráneo está documentado pero no se inventó una geometría sin cotas. Integración móvil sigue con Claude. Esta entrega es una maqueta métrica aproximada respaldada por fuentes, no un levantamiento ni un BIM completo.

**Incidencia recuperada al cerrar:** GitHub Desktop cambió de feature/campus-escom a main y guardó los archivos en stash `b6a7f6ee4ec76701d8afa31aa44372c7dd45ed63` durante el trabajo. Se recuperó ese estado en un worktree aislado **C:/dev/navegacion-uam-escom**, conservando el stash y dejando main limpio. La rama de entrega sigue siendo feature/campus-escom; el visor activo pasó a **8782** para no interferir con el servidor anterior. No trabajar en la carpeta campus-escom vacía de main antes de integrar la rama. La memoria actualizada para Claude es la de este worktree.

### Entrega a Claude confirmada por Gabriel · 20 octubre 2026

Implementación y assets guardados en **commit c463add**, rama local **feature/campus-escom**; checkpoint **checkpoint/escom-2026-10-20**. Respaldo completo final verificado en `C:/Users/gabri/Downloads/1151055 Administracion/_respaldos/2026-10-20_checkpoint_escom/` con bundle Git, copia de campus-escom, memoria, verificador, captura y hashes SHA-256. No se hizo push ni merge.

Claude debe leer primero **C:/dev/navegacion-uam-escom/MEMORIA_COMPARTIDA_CAMPUS.md** y **campus-escom/README.md** de ese worktree. La memoria que se ve en main del checkout habitual todavía no contiene esta entrega hasta integrar la rama. Revisar el estado de su checkout y preservar trabajo propio antes de integrar feature/campus-escom; el commit c463add contiene la maqueta y esta rama añade la nota documental de entrega. Evitar aplicar el stash antiguo sobre estos archivos ya recuperados.

Siguiente trabajo móvil: incorporar ESCOM como campus independiente de IPN, conservando las cinco UAM; registrar slug `escom`, empaquetar assets con/sin marca, respetar su georreferencia/encuadre y conservar las preferencias existentes de copyright. La red exterior puede integrarse como borrador, sin presentar `accesible:false` como accesibilidad verificada. Validar Mapa/2D/3D y actualizar esta memoria con decisiones, pruebas y pendientes de las apps. El trabajo de Codex en esta entrega no modificó ninguna app.

## ESCOM en las apps (Claude, 20 oct 2026, rama `feature/p2-p3-escom`)

Rama creada desde `main` (53967de) con avance rápido de `feature/campus-escom` (c463add, 80c79f3); no se usó ningún stash. `campus-escom/` no se modificó.

- **Sede `ESCOM`** (`Unidad.ESCOM` en Tema.kt, `Unidad.escom` en tema.dart), carpeta `escom`, institución «IPN», color #006699 (el de la maqueta; no es color UAM), centro 19.504703, -99.146719 (origen de la calibración), radio 250 m. Los mensajes dicen «Estás en la ESCOM (IPN).» y «¿Ir a la ESCOM (IPN)?»; las UAM siguen con «la UAM …» (propiedad `titulo`).
- **Assets**: KMP copia `ESCOM_IPN.glb`/`_sin_marca.glb`, los dos PNG, `georreferencia.json` y `rutas.json` a `campus/escom/`; Flutter igual a `assets/campus/escom/` (patrones `(UAM|ESCOM)_*.glb`; `LEEME.md` versionado para `flutter analyze`). Georreferencia y plano 1220×1420 se usan tal cual. `campus_editado.json` no se empaqueta: la app no lo usa.
- **Rutas por campus**: las apps cargan `campus/<carpeta>/rutas.json` de cada sede que lo tenga (hoy Azcapotzalco y ESCOM); el botón «Ruta» aparece sólo si la sede tiene red; al cambiar de sede se borra la ruta; el título del diálogo dice el campus. La app no muestra ni usa `accesible`, así que el borrador no se presenta como accesible.
- **Pruebas**: KMP `:shared:testAndroidHostTest` y `assembleDebug` OK (SedesTest con ESCOM); Flutter `analyze` sin observaciones, 18 pruebas, APK OK; los dos APK contienen `campus/escom/*`.
- **Emulador** (ubicación fija en el centro de ESCOM): KMP y Flutter muestran ESCOM en Mapa (plano sobre Av. Juan de Dios Bátiz y el Corredor Computacional IPN), 2D, 3D e inclinado; «Estás en la ESCOM (IPN).»; ruta de mi ubicación → Auditorio 294 m · 5 min (KMP); modo desarrollador sin marca quita la marca del 3D y de la app (Flutter).

Pendientes: el botón «UAM» y el título «Campus UAM» siguen diciendo UAM también en ESCOM (decidir el texto); revisión presencial de la red ESCOM; iOS sin probar. Decidido por Gabriel (20 oct): ESCOM es el **Prototipo 4 · `v0.4.0`** (versionCode 9); la guía AR/RV queda para después, empezando por reconocer 4 edificios de la ESCOM con fotos.

### Contexto reutilizable para nuevas conversaciones · 20 octubre 2026

A petición de Gabriel se preparó **contexto-compartido/campus/**, con entrada **LEER_PRIMERO.md**, método completo en **METODO_CONSTRUCCION.md** y ficha **DATOS_DEL_NUEVO_CAMPUS.md**. Ruta de esta entrega: **C:/dev/navegacion-uam-escom/contexto-compartido/campus/**; viaja con feature/campus-escom al integrar la rama. Permite iniciar otro campus leyendo el contexto, la memoria vigente y el código real de ESCOM, sin depender del historial del chat. Distingue método general y detalles particulares; no reutilizar coordenadas, medidas, error o etiquetas de ESCOM para un plantel nuevo. Incluye investigación/QR, orientación, huellas/patios, calibración, contratos de assets, edición/red, exportaciones, comprobaciones, UTF-8 y trabajo aislado ante cambios de rama. No se cambiaron geometrías ni apps al preparar esta documentación.

## P4 · reconocer edificio (experimento) y rutas en 3D (Claude, 21 oct 2026, rama feature/p4-reconocer-escom)

- **Reconocer edificio**, sólo en la ESCOM y sólo en Android: `ReconocerActivity` (CameraX + LiteRT 1.4.2) analiza ~3 cuadros/s, recorte central 224×224, vota 7 cuadros y aplica `umbral_no_se` (0,80). Si reconoce, abre «Ruta» con ese destino ya elegido; el usuario confirma y la ruta parte de su GPS. La fachada no mueve el punto azul.
- Modelo y galería en `app-kmp/androidApp/src/main/assets/reconocimiento/`, de la corrida `20261021_130004_letras_escom` (fuera del repo, en `C:\dev\entrenamiento-escom\`). Sin fotos ni nombres. Clases: edificio_1–4, gobierno (con biblioteca) y laboratorios. Experimental: noche 61 %, día sin evidencia.
- Lógica compartida en `Reconocimiento.kt` (puntajes y votación); iOS no tiene cámara todavía.
- **Rutas en 3D**: `Campus3D` recibe la ruta y la dibuja encima del modelo con los X/Z de `rutas.json` (misma transformación que `transformToUnitCube`). No se oculta tras los edificios. Probado en AZC: coincide con 2D.
- Probado en emulator-5554 (HolaMundo_Phone): el reconocedor carga y responde «no sé» ante la sala virtual; la prueba positiva queda para un teléfono en la ESCOM. El APK de depuración pesa 79 MB por las librerías nativas de LiteRT para 4 arquitecturas; el AAB las separa.
- **Burro blanco en AR (laboratorios)**: si el voto estable es «laboratorios», `ReconocerActivity` dibuja `assets/reconocimiento/burrito.png` sobre la cámara. Con brújula (TYPE_ROTATION_VECTOR, corregida al norte verdadero) y GPS lo desplaza hacia el edificio (unos 60° de campo de visión) o indica «Gira a la izquierda/derecha». También dice desde qué lado se ve el edificio y cuántas fotos de referencia hay de ese lado (`escom_angulos.json`, calculado del GPS EXIF con `entrenamiento-escom/modelo/angulos_laboratorios.py`).
- Umbral propio de laboratorios: 0,71 (precisión 0,92, dejando fuera a cada alumno); las demás clases siguen en 0,80. La similitud no es un porcentaje de certeza; la pantalla ya lo dice.
- Demo sólo en la app de depuración: `adb shell am start -n ovh.gabrielhuav.salones/.MainActivity --ez demo_reconocer true`.
- Pendiente: la galería en JSON (5,4 MB) tarda unos 15 s en cargar en el emulador; conviene pasarla a binario.

## ESCOM · revisión de la red peatonal (Codex, 21 oct 2026)

- Visor local `campus-escom/Visor_UAM_autonomo.html`, plano superior y «Comprobar red»: 166 nodos, 221 tramos, 19 destinos, un componente. Se conservan IDs de destino y nodos n1–n126, además de X/Z en todos los nodos (reconocedor y rutas 3D).
- Se conectaron explanada, aulas 1–5, LAB, patios laterales y aproximación de cafetería. Los cruces se dividieron en nodos comunes. Acceso principal n5 → Edificio 5 n119: 353,56 m antes → 169,24 m después en el JSON respaldado. No se reprodujeron los 443 m de la app para ese par concreto; una instalación anterior no incorpora automáticamente el JSON nuevo.
- Entradas exteriores según `buildings[].entry`; si cae en la huella simplificada se proyecta al borde y se separa 35 cm al exterior. No se afirma exactitud de puerta levantada en campo. Biblioteca/Gestión/Salud comparten Gobierno.
- Tres franjas PB estrechas en `route-space.js` corrigen pasos tapados por las huellas simplificadas: acceso principal–explanada (2), junta LAB–5 y paso junto a LAB al oriente. Sólo aristas `pasillo` pueden usarlas; el validador revisa intervalos dentro de la huella. No habilita interiores completos. Puentes P1/P2 sólo visuales: la app no distingue pisos y no se falsearon como PB. Accesibilidad sigue sin verificar.
- Regenerados route-data.js y HTML, sin cambiar geometría/GLB/PNG/georreferencia. Verificador actualizado con regresiones de pasos cortos/IDs/puertas y pruebas negativas de interiores. Se sustituyó la comparación histórica de apps con 53967de (obsoleta tras integrar ESCOM) por un manifiesto SHA-256 opcional de archivos previos; se conserva la comparación histórica de los cinco UAM.
- Respaldo y evidencia: `C:\Users\gabri\Downloads\1151055 Administracion\Proyecto\respaldo_rutas_escom_20261021\`. Se observaron cambios simultáneos AJENOS en MainActivity.kt y ReconocerActivity.kt; se conservaron, documentados en ediciones_concurrentes.json. Los otros 282 archivos protegidos coincidieron con el manifiesto anterior. No se editó código móvil ni se publicó nada en esta revisión.
- Detalle y límites en campus-escom/RUTAS.md. No regenerar la red inicial con `generar-rutas.mjs --write` sobre esta edición. El visor queda abierto con la red validada y sin cambios pendientes.
### Ampliación: interior de LAB entre 3 y 4 (21 oct 2026)

Gabriel confirma que se puede atravesar Laboratorios para conectar 3 y 4. Añadido `interior_lab_3_4` como franja PB limitada al pasillo (ancho y eje aproximados), con accesos n167/n169 y nodo interior n168. Red actual: 173 nodos, 233 tramos, mismos 19 destinos y X/Z. Ruta 3→4: 74,53→56,44 m, usa el nodo interior; se prueba que bloquearlo obliga a volver a una ruta mayor. Principal→5: 169,25 m (redondeo al subdividir). Se conserva LAB en n118 y no se habilitan otros interiores. `route-data.js` y visor regenerados; respaldo incremental en Proyecto/respaldo_rutas_escom_interior_20261021. No se cambian geometría, apps ni georreferencia.

## Cuajimalpa · entrada, caminos y canchas del equipo de Práctica 3 · 22 octubre 2026

Propuesto en el issue #12. Trabajo del equipo de Cuajimalpa (maxitodev/proyectos-integradores-uam_a, sus issues #35 entrada y caminos, de Bryan Tonatiuh Ochoa De La Cruz, y #38 canchas y realismo del visor, de Max Sánchez), copiado de este repositorio el 21 oct (sobre 53967de, sin diferencias) y trasladado aquí con sus 39 commits y su autoría. Sólo cambian `campus-cuajimalpa/`, `docs/plan-de-fotos/` y `docs/practica-3/`; no se tocaron las otras unidades ni las apps.

- **Diseño:** portería, andador y caminos vehiculares corregidos; tres canchas medidas (fútbol 31.4×51.5 m, fútbol rápido 22.8×49.9 m, básquetbol en losa de 16.4×29.5 m), camino de en medio, calle frente a la sede, carpas, techumbre y el montecito oriente con sus escaleras. Vista «Canchas». Medidas sobre Esri World Imagery y fotos del equipo: interpretativas, por confirmar en campo con los planes de fotos. Visor con cielo, hora del día, texturas CC0 de ambientCG, efectos opcionales (GTAO, brillo, SMAA) y vegetación, autos y personas (add-ons de three r160, MIT, en `vendor/`; detalle en `FUENTES.md` y `texturas/LICENCIA.txt`). El GLB crece de 542 420 a 892 440 bytes.
- **Contrato conservado (comprobado por hash o comparación):** IDs `TORRE_III` y `AUX_N`, sus huellas, `georreferencia.json`, `calibracion/puntos.json`, `campus_base.json`, `model-data.js`, `copyright-layout.js`, `server.mjs` y el PNG 1040×1000.
- **Dónde vive el diseño nuevo:** sólo en `campus_editado.json` (`architecture.sportsFields`, `walkways`, `planters`, `canopies`, `shelters`, `terrain`, `roads`; `courts` queda vacío; `elementEdits` guarda la portería y un árbol movidos con el editor). `model-data.js` y `campus_base.json` siguen siendo el croquis original, así que el JSON editado ya no es igual a `ORIGINAL`.
- **Marca de copyright:** las regeneraciones del equipo se habían guardado con `showCopyright` en false (sin marca en GLB y PNG). Se reexportó con el visor y la casilla activada: `showCopyright` true, grupo `Marca_copyright_modelo` con 10 paneles #F08200 al 0.84 (los 1528 nodos previos intactos) y marca en el PNG. Se regeneraron también `UAM_Cuajimalpa_sin_marca.glb` y `plano_2d_sin_marca.png` con el diseño nuevo (cero nodos de copyright, mismos nodos que el modelo con marca), que las apps usan en el modo desarrollador.
- **Pruebas:** comprobaciones de contrato sobre Cuajimalpa adaptadas de `verificar-campus-unidades.mjs` y `verificar-copyright-campus.mjs`, comparando contra `main` en lugar de los commits locales; visor abierto y guardado en Chromium sin cabeza sin errores propios (sólo el 404 de `favicon.ico`, que ya ocurría en `main`); exportar sin cambios reproduce el JSON byte a byte y el GLB con la misma estructura (ruido de coma flotante); `node build.mjs` reproduce `campus_base.json`, y el `Visor_UAM_autonomo.html` del equipo sólo difiere en saltos de línea CRLF dentro de los módulos incrustados.
- **Pendientes:** los dos verificadores del profe no se pueden ejecutar tal cual con el repositorio publicado (piden los commits 6dbf995 y 360e0ba, que sí están publicados en `feature/p2-p3-unidades-rutas`, y la rama `feature/p3-temas`, que no lo está) y, para Cuajimalpa, esperan `elementEdits` vacío (`verificar-campus-unidades.mjs`) y el JSON igual a `ORIGINAL` (`verificar-copyright-campus.mjs`): hay que decidir si se actualizan o si `model-data.js` adopta el diseño nuevo. Sin probar en dispositivo ni emulador (KMP y Flutter); el CI compila ambas apps con estos assets. Falta confirmar en campo medidas, alturas y la posición de la portería. `campus-cuajimalpa/Vista_actual.png` (captura temporal del visor) no está en el `.gitignore` de este repositorio.

## Cuajimalpa · Ágora y parte de atrás del equipo de Práctica 3 · 25 octubre 2026

Parte de Daniela Nava Martínez (maxitodev/proyectos-integradores-uam_a#37), fusionada en el repositorio del equipo con su PR #45 (7c12b28); su primera versión del Ágora la hizo ella con apoyo de Claude, según declaró en el issue, y Claude Code la reconstruyó a petición de Max Sánchez con cinco fotos de campo del equipo (23 oct; no se redistribuyen) y Esri World Imagery z19 rectificada con `georreferencia.json`. Aquí se trae sobre `main` (63c2dad). Sólo cambian `campus-cuajimalpa/`, `docs/practica-3/` y esta memoria.

- **Qué entra:** `agora.js` (Ágora en el lugar medido: membrana de 654 m², centro local (−15.7, 57), arcos de armadura, mástiles con luminaria de anillo, bocinas, pantallas, foro, gradas, terraza y mesas; editable `agora_cuajimalpa`), `plaza_trasera.js` (plaza del remetimiento, franja del costado y letras «soy uam» en 3D, editable `letrero_soy_uam`), `geometria.js` (combina piezas en una sola malla) y cambios en `cuajimalpaFacades()`: celosía en el remetimiento trasero hasta el piso, cara +u con ventanas verticales, vidrio y parasoles, torres de escaleras con balcones; además andador lateral, talud de pasto con arboleda, cámara «Ágora» y filtro «Portería, Ágora y letras». Anclas en `architecture.agora` y `architecture.letrero` del marco `CU_FRAME`.
- **Decisiones:**
  - Se conserva el visor sin Node.js de Gabriel (0025c8f: texturas y datos incrustados, «Usar la carpeta del campus»); no se trae la variante del equipo (`incrustar.js`).
  - `showCopyright` true: GLB y PNG con la marca; las variantes `_sin_marca` se exportaron con la casilla apagada.
  - El issue del equipo pedía cuatro mesas naranjas; el modelo lleva seis, en las posiciones medidas en la ortofoto.
  - Las referencias «issue #37, PR #45» de `agora.js`, `app.js` (también el extra `autoria` del GLB) y `campus_editado.json` son del repositorio del equipo. Se dejaron igual para que esos archivos y las variantes `_sin_marca` coincidan byte a byte con los del equipo.
  - Salen del costado la plaza, la rampa y el rótulo esquemáticos, porque las fotos muestran andador, talud y torres de escaleras: ya no existen los nodos `Rampa_acceso_aproximada`, `Pretil_rampa`, `Plaza_acceso`, `Portico_acceso`, `Pavimento_naranja`, `Jardinera_circular_acceso`, `Macizo_terracota_acceso`, `Rotulo_SOY_UAM_interpretativo`, `Base_rotulo_SOY_UAM`, `Perforacion_circulacion`, `Parteluz_patio` ni `Ventana_modular_patio_nivel_0..7`.
- **Evidencia:** IDs `TORRE_III` y `AUX_N` con sus huellas, `georreferencia.json`, `calibracion/puntos.json`, `campus_base.json` y `model-data.js` idénticos a `main`; PNG de 1040×1000 y caja del GLB igual al encuadre. `Marca_copyright_modelo` con 10 paneles #F08200 al 0.84 en `UAM_Cuajimalpa.glb` (1 372 288 B, 1737 nodos); cero nodos de marca en `UAM_Cuajimalpa_sin_marca.glb` (1 292 372 B), byte a byte igual al GLB del equipo. Visor por `file://` sin errores, con el Ágora y las texturas incrustadas, y 0 píxeles distintos frente a `server.mjs`; «Usar la carpeta del campus» y el servidor guardan GLB, PNG y JSON idénticos. Ninguna pieza del Ágora queda dentro del edificio. `node build.mjs` reproduce byte a byte el visor autónomo, `campus_base.json` y `vendor/GLTFExporter.js`; frente a maxitodev/proyectos-integradores-uam_a@7c12b28 son idénticos `agora.js`, `plaza_trasera.js`, `geometria.js` y las capturas de `docs/practica-3/`, y `app.js` e `index.html` sólo difieren en el código sin Node.js de Gabriel. La revisión del equipo corrigió antes la cámara del Ágora (el edificio tapaba el 42 %), piezas dentro del muro, la membrana que tapaba el arco trasero, la base de la celosía, los balcones de la torre E y el arbolado del talud.
- **Pendientes:**
  - `verificar-campus-unidades.mjs:26` exige `Rampa_acceso_aproximada`: decidir si se cambia por un detalle actual (p. ej. `Agora_Cuajimalpa` o `Celosia_pliegues_claros`). Siguen los fallos que ya había por `elementEdits` (líneas 33 y 53). Con un clon completo (6dbf995 y 360e0ba están en `feature/p2-p3-unidades-rutas`) pasan las huellas y la georreferencia de Cuajimalpa; el script se corta después, en Azcapotzalco, porque falta `feature/p3-temas`.
  - El plan de fotos del Ágora es entregable de Daniela. Alturas de arcos, mástiles y talud, posición exacta de las letras y la escalera de la esquina sur, por confirmar en campo.
  - Sin probar en dispositivo (KMP y Flutter).
  - Ya estaban desfasadas en `campus-cuajimalpa/README.md` las notas del GLB «sin marca», de las descargas sin servidor y del peso ≈0.65 MB (contrato de archivos y sección de gráficos); `campus-cuajimalpa/Vista_actual.png` sigue fuera del `.gitignore`.

## UAM · reconocer el Edificio T y UAMito (Claude, 31 oct 2026, rama feature/corpus-escom, PR #23)

- El reconocedor ya no es sólo de la ESCOM: `reconocedorDe(sede)` decide galería y edificio objetivo por campus, y `mascotaDe(sede)` la mascota. ESCOM sigue igual (laboratorios y burro blanco). Azcapotzalco reconoce el Edificio T y muestra a UAMito, pantera negra con la playera de su unidad. Ya están las cinco playeras con los colores de la app.
- `escom_angulos.json` pasó a `escom_extras.json`, con el mismo formato que `uam_azcapotzalco_extras.json`.
- **La galería de la UAM es provisional:** usa etiquetas sin confirmar, de confianza alta. Con el umbral de 0,74, en la evaluación dejando fuera a cada grupo, acierta 93 % cuando dice T y encuentra 52 %. No se ha probado frente al edificio.

## Corpus documentado sin fotos (Claude, 31 oct 2026, rama feature/corpus-escom)

- `entrenamiento/` trae el código, la ficha del corpus, un listado anónimo y las instrucciones de la siguiente toma. **Las fotos no entran al repositorio:** es público y tienen nombres, caras y ubicación de alumnos. Se quedan en el equipo del profesor.
- Los seudónimos salen de una clave que tampoco está en el repositorio. Al agregar algo a esa carpeta, revisar que no traiga nombres, rutas de fotos ni GPS.
- Pendientes: confirmar el origen de las 7 fotos adicionales y decidir si la galería de la app se rehace sin fotos con personas.
- Tablero de la clase: Project público [Demo docente · Navegación UAM · 26-O](https://github.com/users/gabrielhuav/projects/1), enlazado al repositorio.

## Salones UAM · candidata 0.5.0 (10) para revisión · Codex, 15 noviembre 2026

Preparación autorizada por Gabriel para prueba cerrada. **Gabriel aprueba e integra los PR y sube personalmente a Play Console. No se hizo push, merge, carga, envío ni publicación.** #23 seguía abierto en `e30ead77b8693eb4342b2c439a63c4044519ff5e`; se trabajó en un worktree aislado, `C:/Users/gabri/.codex/worktrees/salones-uam-050/navegacion-uam-equipo-00`, rama local `codex/preparar-salones-0.5.0`, preservando las ramas de Claude y del corpus. La rama definitiva `release/0.5.0` desde `main`, su PR y tarjeta del Project #1 quedan pendientes de la aprobación/integración de #23 por Gabriel.

**Esta sección sustituye el estado «galería provisional / etiquetas sin confirmar» de la nota de 31 octubre.** La ficha y JSON actuales del PR contienen etiquetas confirmadas: 118 fotos únicas de exteriores, 22 grupos, 354 vectores, seis clases (T/I/G/W/P2/otro). T usa 0,74: precisión 90 % y recuperación 76 % en evaluación por grupo, no prueba de campo. Se incorpora la galería y umbral generados sobre la MobileNetV3 congelada; no se reentrenaron pesos ni regeneraron archivos. Modelo `escom_embeddings.tflite` SHA-256 `d01e31483ac10fc887e5b4e7d47ee0e7a93cc196c56286312329401e219474bd`, coincidente con lo declarado en ambas galerías. Los once assets de reconocimiento del AAB coinciden byte a byte con #23. No se leyeron ni copiaron fotos del corpus ni se incluyeron secretos en la entrega.

Se consultó Play Console sólo en lectura, usando el navegador integrado tras fallar la activación del navegador de escritorio. «Todos los paquetes de aplicación» mostraba únicamente 0.4.0 (9), sin página siguiente; se eligió 0.5.0 (10), paquete KMP `ovh.gabrielhuav.salones`, mínimo 24 y destino 36. No se alteraron ficha, listas, pistas, países ni publicación administrada.

Además de la versión y documentación, se corrigió un error fatal detectado por lint: `Context.mainExecutor` exige API 28 pese al mínimo 24. `ReconocerActivity` usa ahora `ContextCompat.getMainExecutor(this)`, sin cambiar el mínimo ni silenciar el error. Se completaron 21 pruebas compartidas sin fallos (caché de Gradle), assembleDebug, bundleRelease y lintRelease (0 errores, 6 advertencias). AAB validado por bundletool y firma de carga comprobada contra la huella histórica de Salones. Las 14 bibliotecas ELF de 64 bits pasan alineación LOAD y comprobación RELRO; empaquetado PAGE_ALIGNMENT_16K y zipalign de los splits de 64 bits correctos. El emulador disponible es API 36 con páginas de 4 KB; no se afirma ejecución en API 24–27 ni en páginas de 16 KB.

Entrega local: `C:/Users/gabri/Downloads/1151055 Administracion/Publicacion Salones UAM/Actualizacion 0.5.0 2026-11-15/Salones-UAM-0.5.0-10-CANDIDATA.aab`, 57 076 314 bytes, SHA-256 `7D6B44B73C95B67F2CEAB91C2A7E2E381AA5D6B845B745356F31C05649724CB4`. Descarga estimada por dispositivo 29,56–31,30 MiB. Es una candidata sobre el PR abierto, no la entrega definitiva reconstruida desde `main` aprobado. Detalles, notas es-419 (271 caracteres), pruebas, lista de Console y borrador de PR en `docs/publicacion/0.5.0/`; evidencias privadas en la carpeta de entrega. Cámara analizada localmente sin guardar/enviar cuadros; los mapas externos conservan su tratamiento de datos, por lo que no se afirma ausencia de transferencias de toda la app.

No cambian las seis carpetas de diseño de campus, IDs, GLB, PNG, georreferencias ni rutas; tampoco se sincronizó la réplica de Descargas ni se tocaron DOCX/PPTX. En emulator-5554 se comprobó la candidata 0.5.0 (10): demo AZC con UAMito rojo, diálogo de ruta con T preseleccionado, demo ESCOM con Laboratorios/burro blanco e Iztapalapa con UAMito verde. El modo normal no identificó la escena virtual (T 0,24 < 0,74), con ruta deshabilitada. La demo no valida la precisión frente al edificio y la ubicación predeterminada del emulador no sirve para medir distancias de campo. El informe del emulador distingue las pruebas iniciales del APK 0.4.0 de las repetidas con la candidata.

Pendientes: aprobación/integración de #23, PR definitivo de versión y tarjeta, reconstrucción y registro de huella desde código aprobado, revisión del uso de mascotas, validación real frente al Edificio T de día/noche y comprobaciones vigentes de Console a cargo de Gabriel. El aviso de cámara denegada se verificó en la compilación inicial del PR (0.4.0); la repetición en 0.5.0 quedó inconclusa por lentitud de arranque del emulador y debe repetirse en la entrega definitiva. Las pruebas concluidas de 0.5.0 no mostraron excepciones fatales ni ANR en el log de su proceso. Conservar la galería confirmada aunque la descripción histórica de #23 aún diga confirmar/regenerar. Ninguna preparación local equivale a aprobación ni publicación.
## UAM · corpus con sólo caras pixeladas para PR #23 · 15 noviembre 2026

- El propietario autorizó commit y push de la variante corregida al mismo PR #23. La aprobación y fusión del PR y las subidas a Play Console quedan a su cargo. Esta autorización incorpora únicamente copias derivadas: los originales y sus correspondencias privadas permanecen fuera del repositorio.
- `entrenamiento/corpus/uam/solo_caras/` contiene 157 PNG con nombres neutros y sin metadatos originales, etiquetas confirmadas, 158 regiones faciales en 51 imágenes, visor local, láminas y comparación. Fuera de las caras los píxeles preparados coinciden exactamente; cambia el 0,0321 % del conjunto. No se publica la variante anterior con bloques grises. `.gitignore` permite sólo estos PNG derivados y sus láminas.
- La galería actual ya usa las etiquetas confirmadas (e30ead7); esto actualiza la nota provisional del 31 de octubre. Se mantienen 118 exteriores únicos y 22 grupos completos. Al umbral 0,74: 38 TP, 4 FP y 12 FN, precisión 90,48 % y recuperación 76 %, iguales con la candidata de sólo caras. Todas las decisiones T coinciden; la clasificación forzada en seis clases pasa de 64/118 a 63/118. No es una prueba de campo ni del voto temporal.
- La candidata se conserva en `evaluacion/`, fuera de los assets. No se cambian modelo, galería activa, extras, código móvil, campus, IDs, rutas, PNG ni georreferencias. La preparación local de 0.5.0 y sus originales se conserva aparte; no se incorpora el commit de release a esta rama.
- Evidencia y límites: SHA256SUMS, auditorías de metadatos/píxeles, manifiesto y predicciones en la nueva carpeta. Las consultas originales de la comparación principal son privadas. El pixelado no garantiza anonimato ni detecta todas las caras; se conserva la revisión visual pendiente y sólo se publican cantidades de texto candidato, sin OCR ni correspondencias privadas.

## UAM · correcciones de reproducción y envío de 0.5.0 antes de la fusión · 15 noviembre 2026

- `anonimizar_corpus.py` lee primero `escom_extras.json` y las claves de objetivo actuales, valida Laboratorios y mantiene compatibilidad con el archivo antiguo sólo si falta el nuevo. La ficha y el CSV se comprobaron con siete casos ficticios, sin datos ni claves reales.
- `pagina_etiquetar.py` conserva al exportar las filas y columnas previas, notas e indicadores de interior, e incorpora un control de interior. Tres escenarios ficticios comprobaron el HTML/JavaScript y la lectura posterior; no se reescribieron las etiquetas originales ni se regeneró la galería.
- El propietario autorizó preparar y enviar Salones UAM 0.5.0 a revisión en la prueba cerrada con los cambios de #23 antes de integrar el PR. Mantiene a su cargo su aprobación y fusión posterior. No se aprueba ni fusiona el PR durante la preparación/envío.
- Los cambios de esta revisión son herramientas y memoria: no modifican modelo, assets móviles, corpus derivado, mapa, IDs, georreferencias ni límites del PNG. La versión y la corrección de compatibilidad de cámara permanecen en la preparación aislada de 0.5.0.

## Galerías de maestro y corpus combinado con selector Android · 16 noviembre 2026

El propietario autorizó actualizar el PR abierto #23 con entrenamiento y selector, sin crear otro PR, aprobarlo, integrarlo ni enviar otra versión a Play. Se incorporaron localmente los commits existentes de la rama del PR y se conservaron los cambios previos; esa sincronización local no integra el PR en main. Se mantiene el título del PR en inglés.

- Android permite elegir Actual (0.5.0), Maestro confirmado o Combinado experimental por campus AZC/ESCOM. Actual es la opción inicial; la elección se recuerda por campus. Cambiar o reintentar limpia votos/resultados y descarta respuestas pendientes; un fallo restaura explícitamente Actual. Las nuevas galerías no reutilizan conteos GPS de las referencias anteriores.
- El maestro utiliza sólo 217 fotos humanas únicas confirmadas: 143 AZC y 74 ESCOM, con clases nativas. No se publican sus fotos, nombres, rutas privadas, EXIF/GPS ni correspondencias. Las cuatro galerías nuevas contienen referencias numéricas y tokens aleatorios locales para agrupar vistas; no se afirma anonimización matemática. La copia de 157 fotos pixeladas autorizada anteriormente permanece como estaba.
- Comparación anidada retrospectiva de 29 recetas, 39 grupos y 217 consultas por variante, con maestro fijo fuera de la búsqueda. El grupo final queda fuera de referencias, calibración y elección interna. Todas las fuentes/alias se agrupan; las etiquetas nativas, Edificio 5 y clases sin soporte permanecen visibles. No es una prueba externa ciega, ni validación de cámara o voto temporal en campo.
- Resultado nativo ESCOM: aciertos brutos Actual/Maestro/Combinada 30/40/45 sobre 74; aceptadas correctas 18/14/19 e incorrectas 5/3/4. En AZC no hay mejora global; T histórico único pasa de 38TP/4FP a 38TP/5FP con maestro y 36TP/5FP con combinada. Se conserva Actual como predeterminada y se informa la regresión. No se promete superioridad por añadir fotos.
- Ajuste final por la misma regla interna, sin seleccionar a partir del resultado final: maestro 143/74 referencias; combinada AZC 299 fotos/26 clases con fotoTop1 y sólo T calibrada; ESCOM 138/18 con fotoTop2 centrado y sólo Laboratorios calibrado. Las cifras anidadas evalúan el procedimiento, no un ensayo independiente de ese único ajuste final.
- Código reproducible, protocolo, recibos, resultados agregados, permisos y limitaciones en entrenamiento/comparacion_corpus/. Veinte pruebas numéricas públicas y treinta compartidas satisfactorias; assembleDebug y lintDebug con 0 errores/9 advertencias. Paridad Kotlin/Python en 75 puntajes y cuatro consultas, error máximo 6.557e-7; cuatro assets nuevos verificados dentro del APK. Falta revisión visual del selector/cámara y evaluación con grupos exteriores nuevos en campus.
- Dieciocho archivos protegidos idénticos, incluidos los once assets originales y ambos AAB firmados 0.5.0. No se modifican mapas, IDs, GLB, PNG, límites ni georreferencias. No se instala el APK ni se reconstruye/envía un AAB. Créditos no sustituyen licencias o permisos; el maestro original y los intermedios privados se conservan fuera de Git.

## Mapa AZC: revisión geométrica y ampliación desde fotografías · 17 noviembre 2026

Se incorporó la base detallada de Gemini conservando sus niveles, fachadas y ediciones guardadas. `campus/` es la fuente canónica. Se respaldaron las versiones anteriores antes de la integración; la réplica ligada a otro checkout no se sobrescribió.

- Estacionamientos: exclusión de huellas completas y triángulos, recorte de bordes/carriles, respeto de giros y escalas, sin asignar cajones accesibles sin confirmar su ubicación.
- Accesos modelados: nueve aproximaciones de la red existente despejadas en B/C/D/E/F/G/W/T, preservando piezas superiores y la pilastra íntegra de G. No cambia el grafo ni los destinos.
- Corpus: juntas de paneles de W y cerámica azul de P1; cubierta traslúcida con cerchas rojas, mesas con bancos y exhibidor amarillo de perfiles abiertos en P4; invernadero con techo a dos aguas junto a P2; mobiliario, pavimento, delimitadores y rejilla de plazas. Las referencias están enlazadas en las guías de arquitectura/entorno. Los interiores de G/H no se usan como evidencia de exteriores y se respetan las imágenes retiradas.
- Ubicación: se corrigen la banca de J que invadía una reserva peatonal y el invernadero oculto dentro de O. Son ajustes esquemáticos del modelo; las fotos no aportan medidas ni coordenadas de campo.
- Se conservan 26 edificios y sus límites, siete estacionamientos, seis accesos, PNG 1560×640, georreferencia, 115 nodos/120 tramos/31 destinos y las tres ediciones de esculturas. Los dos GLB y PNG se exportan juntos desde el visor y se reconstruye el HTML portátil.

Revisión visual, evidencia y límites: `campus/REVISION_MAPA_2026-11-17.html` y `.md`; comprobaciones independientes y hashes en `campus/validacion/INFORME_AUDITORIA_2026-11-17.json`. El CI comprueba contrato, fuentes/portátil, transformaciones, aparcamiento, ejes a tres alturas y mobiliario del corpus frente al corredor completo. Las comparaciones históricas del editor/esculturas/rutas tienen snapshots anteriores a Gemini; no se borran sus aserciones. Los sondeos laterales heredados requieren comprobación en campo: no se certifica accesibilidad.

El usuario autorizó commit y push al PR #23 existente; no autorizó aprobación o integración automática ni una nueva entrega de Play en esta revisión. El corpus maestro original, las galerías entrenadas y los AAB firmados de 0.5.0 permanecen conservados. Pendientes antes de otra versión: confirmar posiciones/dimensiones de detalles en campo, revisar recorridos y rendimiento/visualización en teléfono e integrar conjuntamente los assets al preparar esa actualización.

## 2026-11-22 · quinta pasada AZC

- Base `8c876f5` del PR #23. [Registro de 20 zonas](campus/QUINTA_PASADA_20_ZONAS_AZC_2026-11-22.md) y cinco láminas de comparación a cámara fija. Se priorizaron el encuentro exterior J–K, los jardines B–D y H, los bordes de G y COSEI y el andador deportivo con su despiece rectangular.
- Se conservaron el cierre en los cuatro lados, el enlace peatonal desde Puertas 2, 4, 5 y 6 y el vado vehicular de Puerta 7. El tramo por los estacionamientos de Puerta 2 sigue aproximado. Se comprobó la escena exportada con 129 nodos, 136 tramos, 109 destinos y cero cortes de los ejes a 1, 1.8 y 2.2 m.
- El 360° a 1440s60 muestra el solado junto a K-001. La ruta de J–K sigue por el exterior hasta confirmar acceso por ambos extremos. Street View de Ferrocarriles, las referencias de la CSU y el plano sitúan el sector de Q. Sigue pendiente un encuadre que muestre juntos el vano y el rótulo de pesas. D conserva el corte de Posgrados de la cuarta pasada.
- Se regeneraron el visor, ambas variantes GLB y ambos planos RGBA de 1560 × 640. Las operaciones de exportación y las comparativas se ejecutaron fuera del navegador. El visor interactivo y la app en teléfono quedan pendientes de prueba visual. Se preservaron las notas locales preexistentes, los corpus y la georreferencia.

## 2026-11-22 · recorrido AZC de 50 zonas

- Base `c1608ac` del PR #23. El [registro por zona](campus/REVISION_50_ZONAS_AZC_2026-11-22.md) vincula el plano numerado, las comparativas y las fuentes. El visor permite abrir 50 encuadres desde **Recorrido de 50 zonas**.
- Se cotejaron panoramas de San Pablo Xalpa y Eje 5 Norte de enero de 2025 y tomas de Ferrocarriles y Hanoi de julio de 2024. Se modelaron acabados de portones, banquetas y macetas laterales de Puerta 6. La foto de Hanoi muestra el muro y la malla, mientras que la posición de Puerta 7 proviene del plano institucional.
- El alcance incluye los 26 edificios, jardines, patios, andadores y recintos exteriores. Las fotos apoyan la interpretación de materiales y acabados. Cotas, modulación y estado actual de las entradas requieren revisión en sitio. El tramo entre estacionamientos de Puerta 2 conserva su trazado aproximado. J–K conserva el itinerario exterior y Q la llegada aproximada a n115.
- Se conservan los cuatro vanos peatonales, el vado de Puerta 7, las coordenadas y los PNG RGBA de 1560 × 640. Las piezas de banqueta marcadas como exteriores se excluyen del PNG. Los originales de referencia permanecen en su ubicación. Las comparativas se generaron con la misma cámara y un rasterizador local.
- Verificación local. Las 50 vistas comparadas muestran cambios. Los PNG conservan el marco y la máscara alfa de la base. La red sigue en 129 nodos, 136 aristas y 109 destinos conectados. La auditoría de ambos GLB revisó 999 instancias nuevas o desplazadas por variante y detectó cero intersecciones con la red y los cinco accesos a las alturas comprobadas. Pasaron 16 pruebas unitarias y las auditorías del modelo.

## 2026-11-22 · Caracol junto a la cafetería y Fútbol 7

- Sobre `2261a13`, el Caracol se unificó con las bancas curvas de la plazuela junto a Cafetería J. La indicación de Gabriel y las fotos 0004 y 0155 del corpus respaldan ese lugar. El ancla de croquis [894,462] sigue siendo aproximada. El ID editable `caracol_COSEI` y el grupo `Plazuela_bancas_curvas_J` se conservan. Los remates de la zona 29 siguen la altura y el desplazamiento real de cada banca. La revisión de triángulos dejó libre el corredor n76–n77. [Comparativa del Caracol](docs/capturas/azc-caracol-antes-despues.jpg).
- El plano de Protección Civil y la ortofoto sitúan ambas canchas dentro de la Unidad. En la maqueta anterior, el 13,9 % de la superficie sintética quedaba fuera del relleno recto del predio. El terreno visual ahora sigue el cierre existente, y el tramo ilustrativo de Eje 5 discurre por fuera de la franja arbolada, según Esri nivel 19. Se preservaron la posición y las dimensiones de ambas canchas y de las gradas, los datos de la red y el límite GPS. Los dos GLB pasaron la comprobación exacta de que las dos superficies de juego quedan íntegramente sobre el terreno del predio y tienen cero área de intersección con la vía. [Plano de Protección Civil](https://www.azc.uam.mx/docs/proteccioncivil/PlanoPuntosReunionUAMA.pdf) · [Ortofoto Esri](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/233172/117687) · [Comparativa de Fútbol 7](docs/capturas/azc-futbol7-antes-despues.jpg).
- Visor, dos GLB y dos PNG de 1560 × 640 regenerados. Cambió la transparencia únicamente en 58 píxeles entre la línea del muro y la cancha sintética. El encuadre, la georreferencia y la extensión de los PNG se conservan. Pasaron las verificaciones locales, incluidas las 16 pruebas geométricas y la red de 129 nodos, 136 aristas y 109 destinos.

## 2026-11-22 · recorrido 360° en Edge

- Base `8ddad1a`, PR #23. Muestreo visual desde Incalli hasta el atrio de W y los créditos de los 11:45, con 1440s60 como máxima calidad seleccionada. El [registro de la revisión](campus/RECORRIDO_360_AZC_2026-11-22.md) enlaza los minutos observados, ocho comparativas con cámara fija y dos cortes nuevos. Se conservaron el Caracol junto a Cafetería J y las dos canchas dentro del cierre.
- Nuevos cortes de reconocimiento para la escalera y galería alta de C y para el paso alto de G hacia H. Se detallaron además los tiradores de Incalli, los globos de Plaza Roja, el plafón de H, la rejilla y los paños bajos de J, el guardapolvo de las ventanillas de T, las instalaciones altas de K y los acabados y conducciones de L y W.
- Queda pendiente situar con precisión las puertas de Lenguas Extranjeras y Rectoría dentro de C y el pavimento circular de piedra cercano a G. Las medidas y las crujías de los cortes se estimaron mediante el video. Permanecen pendientes ambas bocas del cruce J–K, la puerta rotulada de pesas en Q y el tramo entre estacionamientos de Puerta 2.
- Se regeneraron el visor autónomo, ambos GLB y ambos PNG de 1560 × 640. Los planos conservan el marco y toda la máscara alfa. La mayoría de los cambios se leen a nivel de los pasillos o en los cortes. La red conserva 129 nodos, 136 aristas y 109 destinos. Las láminas son renders del modelo.
- Pasaron 16 pruebas geométricas. En ambos GLB, las 219 mallas nuevas o desplazadas registraron cero contactos con la red y sus accesos a las alturas auditadas. El selector abrió los cinco cortes nuevos o ajustados en la prueba local.

## 2026-11-28 · refinamiento de diez detalles por sectores de AZC

- Base del PR #23 `5d9c817`. El [registro de esta pasada](campus/REVISION_POR_SECTORES_AZC_2026-11-28.md) reúne diez comparativas antes/después a cámara fija y distingue evidencia, aproximaciones y pendientes por zona.
- Poniente. Tapial corrugado de CICTE, transición de tierra y césped en las mesas del jardín B–D y papeleras inclinadas en Plaza Roja. Centro. Palma histórica en el patio de H, franjas terracota en la plaza de ajedrez de HP y riostras rojas de T. Oriente. Tabique de P3, coloración del campo natural y las multicanchas, armazón trasero de las gradas de Fútbol 7.
- Se mantuvieron la georreferencia, los ID, las dos canchas dentro del predio y el Caracol junto a Cafetería J. Puertas 2, 4, 5 y 6 continúan peatonales y Puerta 7 vehicular. Siguen pendientes la precisión del tramo de Puerta 2 entre estacionamientos, la confirmación de ambos extremos J–K y una foto donde coincidan el rótulo de pesas y la puerta de Q.
- Visor autónomo, dos PNG de 1560 × 640 y dos GLB regenerados. Máscara alfa invariable. Se auditaron las dos variantes 3D con cero nuevos contactos sobre rutas y accesos para las alturas y el ancho comprobados. La red conserva 129 nodos, 136 tramos y 109 destinos. No hubo revisión nueva de Street View ni reproducción nueva del 360° en esta pasada.

## 2026-11-28 · método de revisión por zonas en seis sedes

- El [registro multicampus original](https://github.com/gabrielhuav/navegacion-uam-equipo-00/blob/be57da299208cd365de152937f0089ee619a7092/docs/REVISION_MULTICAMPUS_2026-11-28.md) enlaza la evidencia, los pendientes y 40 comparativas a cámara fija. Incluye 10 zonas de AZC, 6 de Cuajimalpa, 10 de Iztapalapa, 6 de Lerma, 6 de Xochimilco y 7 de ESCOM. El directorio A2 de Lerma es una aclaración de identificación, no una ruta nueva.
- En Cuajimalpa se detallaron portería, andador, básquet, muro de contención y Torre III. Iztapalapa usa el plano CSE y el informe PRUI para distinguir G, M/M_CAF, edificios de aulas y biblioteca. Se representó el patio de F sin afirmar circulación interior verificable.
- Lerma distinguió la plaza de G, SOY uam, canchas y el manchón del hábitat de Los Capulines. Xochimilco partió de las tomas del recorrido virtual para recuperar la velaria abierta, los espacios deportivos, Edén, CyAD y el hito de F. ESCOM contrastó fotos de ambos corpus y planos del IPN para mejorar LAB, Gobierno, explanada, galerías y los dos servicios de comida.
- Los seis visores, doce GLB y doce PNG se reconstruyeron. Se preservaron IDs, huellas de referencia, georreferencias, tamaños y máscaras alfa. `verificar-revision-sedes.py` comprobaba las seis sedes contra `5d9c817`. Tras la separación, se limita a las cinco UAM. Se conservaron exactamente las redes AZC y ESCOM. Las pruebas de corredor no certifican accesibilidad. Se quedaron fuera del commit los corpus y las imágenes de terceros.

## 2026-11-28 · bardas y continuidad de las cinco unidades UAM

- El PR #23 guarda la ronda de perímetros en `0bafd82`, sobre `06f78e7`. El [informe de perímetros](docs/REVISION_PERIMETROS_UAM_2026-11-28.md) conserva 30 comparativas de cámara fija y enlaza fuentes, decisiones y pendientes de cada unidad. ESCOM no forma parte de esta intervención.
- Se priorizó la continuidad de paños y postes y la llegada de aceras, vanos y andadores a las plazas o distribuidores existentes. Se conservaron los datos editables, sus IDs, las georreferencias y las máscaras alfa de los planos. La red AZC sigue en 129 nodos, 136 aristas y 109 destinos.
- La segunda pasada dejó controles automáticos de empalmes en las cinco unidades. Sólo requirió retocar la geometría de Xochimilco. El firme y el bordillo de Hacienda ya no intersectan la huella de U y siguen unidos al umbral de servicio. Los seis vanos permanecen en su lugar.
- Los pavimentos nuevos de otras unidades son conexiones visuales de la maqueta. Sin comprobación en campo no se afirma que un acceso esté habilitado, que un lindero tenga determinada barda ni que una llegada cumpla requisitos de accesibilidad.

## 2026-11-28 · integración del suelo y los estacionamientos

- La [revisión del suelo de las cinco unidades](docs/INTEGRACION_DEL_SUELO_UAM_2026-11-28.md) parte de `2e01b12`. Se corrigieron discontinuidades que las pruebas anteriores de vanos no veían, como capas de rodadura superpuestas, aceras sin remate y explanadas aisladas del suelo inmediato.
- En AZC se unificó el pavimento de los estacionamientos y sus colectores, se despejaron las reservas de los andadores y jardines, y se suprimieron las cebras genéricas sin desembarco peatonal. Se conservaron las llegadas modeladas y las dos canchas. El visor tiene ocho cámaras del conjunto y sus encuentros.
- En Cuajimalpa el trabajo principal enlaza el patio norte, los taludes y la Torre III. Iztapalapa enlaza sus vanos con el eje de explanadas. Lerma une las llegadas de Las Garzas con la caseta y la secuencia F–G, sin bardear Los Capulines. Xochimilco une las llegadas de Hueso y Bombas con las plazas y estacionamientos, sin cambiar el acceso de servicio de Hacienda.
- La revisión visual compara cada encuadre con la misma cámara. Las cinco unidades conservan sus datos, georreferencias, encuadres del plano y máscaras alfa. No cambia la red de AZC ni se registra una red nueva en las demás unidades.
## Revisión de 250 zonas UAM · diciembre de 2026

Las cinco unidades cuentan con inventarios de 50 zonas con anclas verificables, enlazados en el [README](README.md). La base de comparación es `1b6ff90`. Se regeneraron las dos variantes del modelo y el visor de cada unidad. Los planos mantienen su georreferencia y transparencia. El de Iztapalapa también conserva los colores del anterior, según la comparación de ambas proyecciones.

| Unidad | Cambio comprobado en la maqueta |
|---|---|
| Azcapotzalco | Se ajustaron los encuentros entre guarniciones de estacionamiento y los remates en H y el andador H–HP. El escenario canónico conserva 418 cajones modelados. |
| Cuajimalpa | Los pavimentos alcanzan la cota del predio y los 129 postes principales del cerco oriental apoyan en la ladera. Los dos GLB pesan menos que sus predecesores. |
| Iztapalapa | Se asentaron las canchas y los edificios. El vado de El Gallito sigue tres franjas de pendiente para enlazar con la banqueta en todo el ancho comprobado. |
| Lerma | La solera enlaza A2 con la plataforma y el cruce A–B deja libre un ancho de 5,253 m. En Los Capulines una cinta continua conserva los siete giros del trazado interpretativo. |
| Xochimilco | Dos ensanches dan continuidad a los encuentros del andador deportivo y la biblioteca. Se conservaron los seis vanos y la entrada de servicio de Hacienda. Diez identificaciones de edificios siguen siendo provisionales. |

En conjunto, los 25 archivos distribuidos de la UAM (dos GLB, dos planos y un visor por unidad) pasan de 99 552 569 a 97 845 497 bytes de Git. El exportador de Xochimilco comparte las secuencias idénticas de índices y atributos que se repiten en las rejas y en las juntas. Cada vista de esos datos conserva sus bytes, longitud y alineación originales. Las medidas de paso, altura y ubicación de esta revisión proceden del modelo.

El [selector de mapas del IPN](https://github.com/gabrielhuav/Salones-IPN/tree/main/mapas-ipn) y los registros de sus ocho planteles continúan en Salones IPN.

## 4 de diciembre de 2026 — 100 zonas por campus y alumbrado en la UAM

La [revisión de 500 zonas UAM](docs/REVISION_100_ZONAS_Y_NOCHE.md) identifica las fuentes por plantel y distingue fotos, pines, planos interiores y datos pendientes. Las cinco UAM cuentan con selector Día/Noche. Se reutilizaron las luminarias en AZC, CUA y LER y se añadieron faroles de posición aproximada en IZT y XOC. Los efectos de noche pertenecen al visor. La conmutación y el plano diurno se comprueban con `node verificar-alumbrado-uam.mjs`.

La base de esta pasada es `8eb9eb4`. Los 25 archivos de distribución de las UAM crecen en conjunto 363,953 bytes. Los cinco registros UAM detallan 100 zonas de revisión por unidad, con sectores y recintos que pueden compartir el mismo edificio seleccionable.

## 27 de diciembre de 2026 · Fichas de Salones UAM y traspaso a Windows

- La [comparación de las fichas de México](docs/tiendas/README.md) conserva la 0.6.1 publicada y separa las 24 capturas enviadas para iOS 0.6.2 (22) de las pruebas de Android. Las imágenes antiguas de ESCOM se enlazan desde Google Play. Sustituirlas junto con el texto de la ficha al preparar la siguiente versión de Android.
- La prueba de Android usó una copia limpia de `d95ce96` de `fix/ios-campus-0.6.1-15`. Pasaron 37 pruebas y coincidieron los 35 recursos de campus del APK y el AAB sin firmar. Este cambio en el PR #24 conserva el código, los identificadores, los modelos, los planos y la georreferencia.
- En Iztapalapa se detectó la [separación entre el trazo de Caseta 4 a Cafetería y el andador en 2D](docs/publicacion/0.6.2/ANDROID.md#corrección-del-plano-de-iztapalapa). La medición de 181 m del emulador coincide con iOS. Queda por verificar la geometría y recorrer el acceso en campo.

## 27 de diciembre de 2026 · Plano 2D de Iztapalapa

- Se integraron en Android KMP la [red peatonal](campus-iztapalapa/RUTAS.md), el encuadre de la ruta y la proyección afín por tres esquinas. Se conservan los IDs, los límites del PNG, la georreferencia y los modelos. Pasaron las 37 pruebas y la verificación de los 27 recursos del APK del PR.
- El prototipo Flutter también copia la red de Iztapalapa al compilar. El verificador del PR exige el mismo archivo en ambos APK. Pasaron el análisis estático, 23 pruebas de Flutter y la comparación de 27 recursos de cada paquete contra las fuentes. La prueba visual de Android corresponde a KMP.
- La [comparación del recorrido de Caseta 4 a M · Cafetería](docs/iztapalapa-2d/README.md) registra 181 m y 3 minutos en Android emulado, iPhone 15 y Pages. Las cinco redes, iOS y la fuente web se prueban desde [`a3a1f3b`](https://github.com/gabrielhuav/navegacion-uam-equipo-00/commit/a3a1f3b643ac3663f462d48d0a3680c5329676c5). La actualización de Pages es `db53aca`. La entrega de iOS 0.6.2 (22) a Apple es anterior.
- Queda verificar el recorrido en campo e investigar el cierre de Filament al forzar un cambio de densidad en el emulador Android y reabrir 3D.

## 27 de diciembre de 2026 · Recreación del visor 3D en Android

Se reprodujo tres veces el cierre de Filament en Iztapalapa con `a3a1f3b`. En Android KMP cada `ModelViewer` crea su propio motor. Cambiar de sede libera el anterior y ocultar el visor cancela el dibujo. Se conservan los modelos, el plano, la georreferencia, los IDs y la red. El cambio se limita a Salones UAM y deja intacto el repositorio de Salones IPN.

La [prueba del visor](app-kmp/PRUEBA_3D_ANDROID.md) detalla cómo reproducir el caso y comparar ambas ramas. Cada APK recorrió las cinco sedes sin cambiar de proceso. La versión completa [`b30699d`](https://github.com/gabrielhuav/navegacion-uam-equipo-00/commit/b30699df1494a43818ae2cedc5a28360fc390d9a) pasó además el cambio de densidad y la reapertura por sede. Queda probar el rendimiento del paquete firmado en Android físico antes de publicar.
