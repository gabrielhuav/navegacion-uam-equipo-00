# Salones UAM

App para iOS y Android para orientarse en las cinco unidades de la UAM, con planos 2D, modelos 3D y rutas peatonales en Azcapotzalco.

Los mapas y datos del IPN se mantienen en [Salones IPN](https://github.com/gabrielhuav/Salones-IPN), un proyecto independiente. Las dos apps mantienen una [memoria común de funcionalidades y diseño](https://github.com/gabrielhuav/Salones-IPN/blob/main/MEMORIA_COMPARTIDA.md). Para los acuerdos que aplican aquí, consulta la [memoria local del campus](MEMORIA_COMPARTIDA_CAMPUS.md#separación-de-salones-uam-y-salones-ipn).

Para continuar con un asistente, usa el [README para IAs](README_PARA_IAS.md) como punto de entrada al contexto y a las comprobaciones.

## Publicación en Google Play

**Salones UAM 0.6.0 (código 11) se publicó en producción al 100 % en México el 21 de noviembre de 2026.** El [PR #23](https://github.com/gabrielhuav/navegacion-uam-equipo-00/pull/23) documenta el paso de la prueba cerrada al lanzamiento público. [Instalar Salones UAM desde Google Play](https://play.google.com/store/apps/details?id=ovh.gabrielhuav.salones&hl=es_MX&gl=MX)

La **0.5.0 (10)** se distribuyó en la prueba cerrada **Tarea 3 - Curso**. Tras aprobarse el acceso a producción, se promovió el mismo AAB firmado de la **0.6.0 (11)** que había pasado por esa pista. El registro conserva el paquete `ovh.gabrielhuav.salones`, el commit de compilación y la huella SHA-256 del AAB. [Registro de publicación](docs/publicacion/0.6.0/PUBLICACION.md)

## Qué incluye esta revisión de Salones UAM

- **Auditoría de las cinco unidades.** El atlas reúne 100 zonas por sede, con pares antes y después y fuentes. En Azcapotzalco se corrigieron el vado de Puerta 5 y la bahía de motos y se añadieron cinco luminarias esquemáticas. [Atlas público](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/auditoria/) · [Informe y reproducción](docs/AUDITORIA_500_ZONAS.md) · [Estacionamientos de Azcapotzalco](docs/REVISION_ESTACIONAMIENTOS_AZC.md)
- **Clima, noche y Metrobús.** Los cinco visores y la app KMP ofrecen lluvia manual o según las condiciones estimadas para la unidad. La Línea 6 se simula en el Eje 5 Norte de Azcapotzalco cada ocho minutos por sentido, con frecuencia configurable. Pages ofrece también la vista esquemática con los mismos recursos que iOS. [Visores](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/) · [Fuentes del clima y del transporte](docs/ENTORNO_UAM_WEB.md)

- **Mapa de Azcapotzalco publicado en la 0.6.0.** Incluye las plazas de ajedrez de HO y HP, la revisión de la cancha de Fútbol 7 y sus gradas, y 27 destinos adicionales con el piso documentado. Para esos destinos, la ruta llega al acceso del edificio. [Cambios del mapa publicado](campus/REVISION_POR_ZONAS_2026-11-21.md)
- **Reconocimiento experimental de edificios en Android.** La cámara permite elegir una galería en Azcapotzalco. **Actual (0.5.0)** es la opción predeterminada. **Maestro confirmado** y **Combinado experimental** permiten comparar resultados. [Resultados y alcance de la evaluación histórica](entrenamiento/comparacion_corpus/RESULTADOS.md)
- **Revisión de mapas en diciembre.** Después del lanzamiento, se revisaron 500 zonas en las cinco unidades UAM. Se integraron los estacionamientos de Azcapotzalco con los accesos y andadores y se añadió iluminación nocturna a los cinco visores web UAM. [Antes y después](docs/COMPARATIVA_DICIEMBRE.md) · [Inventarios y fuentes](docs/REVISION_100_ZONAS_Y_NOCHE.md)
- **APK para probar la revisión de diciembre.** La compilación de prueba lleva a Android los planos y modelos actualizados de las cinco UAM. Esta compilación no sustituye a la versión publicada en Google Play. [Cómo probar el APK](#probar-la-revisión-de-diciembre-en-android)

<a name="probar-salones-uam-en-android"></a>

## Probar la revisión de diciembre en Android

La aplicación Android se compila desde [`app-kmp/`](app-kmp/README.md). La revisión de diciembre se distribuye como **Salones UAM Prueba** y se instala junto a la versión de Google Play con el identificador `ovh.gabrielhuav.salones.prueba`.

Abre una ejecución exitosa de la rama que quieras probar, descarga **Salones-UAM-Prueba** desde *Artifacts*, descomprime el ZIP e instala el APK. Para comprobar que el APK contiene solo las cinco UAM, usa una ejecución posterior a la separación. [Ejecuciones de integración continua](https://github.com/gabrielhuav/navegacion-uam-equipo-00/actions/workflows/ci.yml)

Para compilarlo localmente, abre `app-kmp/` en Android Studio y ejecuta desde su terminal:

```powershell
.\gradlew.bat :androidApp:assembleDebug -PsalonesPrueba=true
```

El archivo generado queda en `app-kmp/androidApp/build/outputs/apk/debug/androidApp-debug.apk`. En el teléfono, elige el plantel en **Tema** y abre **2D** o **3D**. El modo **Noche** muestra los puntos de alumbrado de la misma maqueta. **Clima** permite probar lluvia o consultar el tiempo de la unidad.

## Mapas y visores

Cada unidad tiene una carpeta con su editor web (Three.js), su modelo 3D (`UAM_<Unidad>.glb`), su plano 2D (`plano_2d.png`) y su georreferencia (`georreferencia.json`). Gradle empaqueta las exportaciones de la maqueta en Android. iOS y su vista en Pages comparten la cartografía esquemática ODbL y el archivo de entorno de cada sede.

Los cinco visores UAM también están publicados en la web, con el aviso de copyright siempre visible. [Abrir los mapas](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/) · [Cómo se publican](sitio-web/README.md)

| Unidad | Carpeta |
|---|---|
| Azcapotzalco | [`campus/`](campus/README.md), con la red de caminos de las rutas (`rutas.json`) |
| Cuajimalpa | [`campus-cuajimalpa/`](campus-cuajimalpa/README.md) |
| Iztapalapa | [`campus-iztapalapa/`](campus-iztapalapa/README.md) |
| Lerma | [`campus-lerma/`](campus-lerma/README.md) |
| Xochimilco | [`campus-xochimilco/`](campus-xochimilco/README.md) |

El editor de cada unidad se abre desde su carpeta con `node server.mjs`. La terminal muestra la dirección. Los croquis y las redes de caminos son aproximados. Los datos derivados de OpenStreetMap están bajo ODbL. Consulta `FUENTES.md` en cada carpeta. Puedes comprobar el contrato de Azcapotzalco con `node campus/validacion/verificar_contrato_actual.mjs campus` y el alumbrado con `node verificar-alumbrado-uam.mjs`.

La [revisión de bardas, accesos y andadores](docs/REVISION_PERIMETROS_UAM_2026-11-28.md) permite comparar las cinco unidades con la misma cámara antes y después de los cambios. Los enlaces de pavimento fuera de Azcapotzalco son parte de la maqueta y no añaden rutas al buscador.

La [revisión de integración del suelo](docs/INTEGRACION_DEL_SUELO_UAM_2026-11-28.md) muestra cómo se unen las banquetas, los estacionamientos y los edificios, con ocho vistas de Azcapotzalco y comparativas de las otras cuatro unidades.

La primera pasada de diciembre documentó 50 zonas por unidad UAM. [Azcapotzalco](campus/REVISION_50_ZONAS_DICIEMBRE.md) · [Cuajimalpa](campus-cuajimalpa/REVISION_50_ZONAS_DICIEMBRE.md) · [Iztapalapa](campus-iztapalapa/REVISION_50_ZONAS_DICIEMBRE.md) · [Lerma](campus-lerma/REVISION_50_ZONAS_DICIEMBRE.md) · [Xochimilco](campus-xochimilco/REVISION_50_ZONAS_DICIEMBRE.md).

La [revisión de 100 zonas por plantel](docs/REVISION_100_ZONAS_Y_NOCHE.md) reúne 500 zonas de las cinco unidades UAM. Las [comparativas antes y después](docs/COMPARATIVA_DICIEMBRE.md) incluyen los estacionamientos de Azcapotzalco y los cambios en los demás planteles. En los cinco visores web UAM puedes seleccionar **Día** o **Noche**. Las [capturas del alumbrado](docs/capturas/alumbrado-uam.jpg) muestran cada unidad desde la misma cámara en ambos modos.

## Proyecto docente

| | |
|---|---|
| Equipo | 00 · repositorio de ejemplo del profesor (tu equipo escribe aquí integrantes y matrículas) |
| UEA | Administración de Proyectos de Software (1151055) · UAM Azcapotzalco |
| Profesor | M. en C. Gabriel Hurtado Avilés |
| Trimestre | 26-O |
| Prototipo de referencia | P4 · `v0.4.0` |

Un alumno de nuevo ingreso tiene su horario, pero no sabe dónde está el salón que dice. El objetivo del proyecto es que una persona que nunca ha estado en la UAM llegue sola a su salón, guiada con realidad aumentada, realidad virtual o ambas.

La app se construye por [prototipos](docs/prototipos.md).

| Prototipo | Qué hace | Versión |
|---|---|---|
| **P1 · ¿Dónde estoy?** | Da permiso de ubicación y el mapa se centra en donde estás. | `v0.1.0` |
| **P2 · El campus** | El campus de tu unidad sobre el mapa real, en 2D y en 3D; temas con el color de cada unidad, modo claro u oscuro, día o noche, y las cinco unidades. | `v0.2.0` |
| **P3 · Rutas** | En Azcapotzalco, de tu ubicación o de un lugar a otro, por el camino más corto. | `v0.3.0` |
| **P4 · ESCOM (histórico)** | La ESCOM del IPN como campus aparte, con Mapa, 2D, 3D y rutas. La implementación vigente está en Salones IPN. | `v0.4.0` |
| **Después · Guía** | Llegar sola o solo con AR, RV o ambas. Por definir. | |

Cada equipo elige una implementación de referencia.

| Carpeta | Tecnología | Basada en |
|---|---|---|
| [`app-flutter/`](app-flutter/) | Flutter (Dart): `geolocator`, `flutter_map` y `model_viewer_plus` (3D) | [HolaMundoFlutter](https://github.com/gabrielhuav/Flutter-Projects/tree/main/HolaMundoFlutter) |
| [`app-kmp/`](app-kmp/) | Kotlin Multiplatform con Compose; Filament para el 3D en Android | [HolaMundoKMP](https://github.com/gabrielhuav/HolaMundoKMP) y [Kotlin-Maps-Example](https://github.com/gabrielhuav/Kotlin-Maps-Example) |

## Cómo ejecutarlo desde un clon limpio

Requisitos: los de la Tarea 2 (Android Studio con su SDK y un emulador; Flutter si usas `app-flutter/`). Clona en una carpeta sin acentos, por ejemplo `C:\dev`: Gradle falla con rutas como `...\OneDrive\Imágenes\...`.

**Flutter**, desde una terminal:

```bash
cd app-flutter
flutter pub get
flutter test
flutter run
```

**KMP**: en Android Studio, **File → Open** y elige la carpeta `app-kmp/` (la que contiene `settings.gradle.kts`). Espera la sincronización de Gradle, elige `androidApp` y un emulador, y pulsa **Run**. Las pruebas: `./gradlew :shared:testAndroidHostTest` (en Windows, `gradlew.bat`).

En el emulador, la ubicación se cambia en **Extended controls (⋯) → Location**: busca «UAM Azcapotzalco» y pulsa **Set location**.

## Cómo se usa

- **Mapa / 2D / 3D**: el campus sobre el mapa real, sólo el plano, o el modelo 3D (un dedo gira e inclina, dos acercan).
- **Tema ▾**: claro u oscuro, el color de una de las cinco unidades (pregunta si quieres ir a su campus) y día o noche.
- **Ruta** (Azcapotzalco): elige el origen y el destino. La tarjeta indica metros y minutos a pie.
- **⚙ Ajustes**: el modo desarrollador permite quitar la marca de agua temporal «copyright @gabrielhuav».

## Estructura

```text
.github/            plantillas de issue y PR, y la integración continua (workflows/ci.yml)
app-flutter/        app en Flutter: lib/ (campus, tema, rutas y pantalla) y test/
app-kmp/            app en KMP: shared/src/commonMain (pantalla y lógica) y androidApp (ubicación)
campus*/            un editor, modelo, plano y georreferencia por unidad
docs/               plan de prototipos, ficha del Prototipo 1 y capturas
MEMORIA_COMPARTIDA_CAMPUS.md   decisiones, pruebas y pendientes del diseño común
```

## Trazabilidad

| Elemento | Dónde |
|---|---|
| Historias | Un issue por historia, con etiqueta `historia` |
| Milestones | Uno por prototipo, con su versión y su fecha |
| Commits | Conventional Commits: `feat`, `fix`, `docs`, `ci`, `chore` |
| Pull Request | Enlaza sus issues, con evidencia de pruebas y uso de IA. En tu equipo lo aprueba otro integrante |
| Integración continua | `.github/workflows/ci.yml`: Flutter (análisis, pruebas y APK) y KMP (pruebas y APK) |
| Versiones | Etiquetas y releases `v0.1.0` a `v0.4.0` |

## Riesgos registrados

- **AR en Flutter.** Los complementos de realidad aumentada para Flutter llevan años sin mantenimiento; en Kotlin están ARCore y ML Kit. Si el equipo elige Flutter con AR, el riesgo va a su matriz desde la Entrega 1.
- **Reconocer lugares en iPhone.** Para la guía se prefiere un modelo propio (por ejemplo YOLO) sobre ML Kit, porque las dos apps deben llegar a iOS.
- **Mapa público.** Los mosaicos de OpenStreetMap sirven para un prototipo, no para una app con muchos usuarios.
- **Croquis aproximados.** Las huellas, la georreferencia (error de varios metros) y la red de caminos se revisan en campo.

## Uso de inteligencia artificial

Repositorio de ejemplo preparado con apoyo de Claude (Anthropic), en las apps, pruebas y documentación, y de Codex (OpenAI), en los croquis, editores y la red de caminos. Las pruebas y la compilación de las dos apps se comprueban en la integración continua y en el emulador. Cada equipo declara aquí su propio uso de IA; lo no declarado se anula.

## Licencia

MIT. Ver [LICENSE](LICENSE). Los datos derivados de OpenStreetMap conservan la licencia ODbL y las bibliotecas, las suyas.

## Referencias

- Conventional Commits. (s. f.). *Conventional Commits 1.0.0*. https://www.conventionalcommits.org/es/v1.0.0/
- Dijkstra, E. W. (1959). A note on two problems in connexion with graphs. *Numerische Mathematik, 1*, 269–271.
- Hurtado Avilés, G. (2025). *Kotlin-Maps-Example* [Software]. GitHub. https://github.com/gabrielhuav/Kotlin-Maps-Example
- Hurtado Avilés, G. (2026a). *HolaMundoFlutter* [Software]. GitHub. https://github.com/gabrielhuav/Flutter-Projects/tree/main/HolaMundoFlutter
- Hurtado Avilés, G. (2026b). *HolaMundoKMP* [Software]. GitHub. https://github.com/gabrielhuav/HolaMundoKMP
- OpenStreetMap contributors. (s. f.). *OpenStreetMap*. https://www.openstreetmap.org/copyright
- Pressman, R. S. (2009). *Software engineering: A practitioner's approach* (7th ed.). McGraw-Hill.
- Preston-Werner, T. (s. f.). *Versionado semántico 2.0.0*. https://semver.org/lang/es/
- Universidad Autónoma Metropolitana. (2012). *Reglas para la Aplicación de los Elementos de Identidad Institucional*. https://www.comunicacionsocial.uam.mx/identidaduam/
