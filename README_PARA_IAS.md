# Salones UAM · contexto para IAs

Este es el punto de entrada para continuar el proyecto desde un clon limpio. Comprueba la rama y los cambios locales con `git status --short --branch` antes de editar. Consulta el [README general](README.md) para el alcance docente y las instrucciones de ejecución.

## Estado de referencia

- El [PR #24](https://github.com/gabrielhuav/navegacion-uam-equipo-00/pull/24), en `chore/separar-salones-ipn`, separa los recursos de las dos instituciones. El [PR #23](https://github.com/gabrielhuav/navegacion-uam-equipo-00/pull/23) conserva el contexto previo a la separación.
- Salones UAM abarca Azcapotzalco, Cuajimalpa, Iztapalapa, Lerma y Xochimilco. Las rutas peatonales y el reconocimiento experimental de edificios se mantienen en Azcapotzalco. El extractor `escom_embeddings.tflite` conserva su nombre histórico y todavía se usa en Azcapotzalco.
- El paquete de producción UAM es `ovh.gabrielhuav.salones`. La versión 0.6.0 (11) está documentada en el [registro de publicación](docs/publicacion/0.6.0/PUBLICACION.md). El APK de prueba usa `ovh.gabrielhuav.salones.prueba`, se genera con `-PsalonesPrueba=true` y se publica como artefacto **Salones-UAM-Prueba** en el [CI](https://github.com/gabrielhuav/navegacion-uam-equipo-00/actions/workflows/ci.yml).
- ESCOM y los siete croquis web del IPN tienen su fuente en el [repositorio público de Salones IPN](https://github.com/gabrielhuav/Salones-IPN). Consulta la [memoria común](https://github.com/gabrielhuav/Salones-IPN/blob/main/MEMORIA_COMPARTIDA.md) cuando un cambio afecte a ambas apps.

## Dónde leer y editar

| Si la tarea trata de… | Empieza aquí |
| --- | --- |
| Reglas y decisiones vigentes | [AGENTS.md](AGENTS.md) y [memoria local de campus](MEMORIA_COMPARTIDA_CAMPUS.md#separación-de-salones-uam-y-salones-ipn) |
| Mapas, modelos y rutas | [Azcapotzalco](campus/README.md), [Cuajimalpa](campus-cuajimalpa/README.md), [Iztapalapa](campus-iztapalapa/README.md), [Lerma](campus-lerma/README.md) y [Xochimilco](campus-xochimilco/README.md) |
| Método de modelado y exportación | [Contexto reutilizable de campus](contexto-compartido/campus/LEER_PRIMERO.md) |
| App, referencia Flutter y reconocimiento | [Kotlin Multiplatform](app-kmp/README.md), [Flutter](app-flutter/README.md) y [entrenamiento](entrenamiento/README.md) |

Edita los datos canónicos en la carpeta del plantel. Conserva los identificadores, el encuadre y la georreferencia. Cuando cambie el mapa, exporta el PNG y el GLB juntos y comprueba la integración móvil. En Azcapotzalco, revisa también `campus/rutas.json`. La documentación histórica puede mencionar rutas locales y ramas de entregas anteriores. Verifícalas con Git antes de reutilizarlas.

## Comprobaciones según el cambio

- **Cartografía**. Desde la raíz, ejecuta `node campus/validacion/verificar_contrato_actual.mjs campus` y `node verificar-alumbrado-uam.mjs` cuando el cambio afecte al plano de Azcapotzalco o al alumbrado. Consulta los comprobadores de cada unidad en la [configuración del CI](.github/workflows/ci.yml).
- **Kotlin Multiplatform**. Desde `app-kmp/`, ejecuta `.\gradlew.bat :shared:testAndroidHostTest :androidApp:assembleDebug -PsalonesPrueba=true` en Windows. [Instrucciones de compilación](app-kmp/README.md).
- **Flutter y reconocimiento**. Desde `app-flutter/`, ejecuta `flutter analyze` y `flutter test`. Las comprobaciones numéricas del reconocimiento están en [entrenamiento](entrenamiento/README.md).

Al terminar, registra el alcance, las pruebas realizadas y los pendientes que afecten a la siguiente sesión en la memoria correspondiente.
