import org.jetbrains.kotlin.gradle.dsl.JvmTarget
import java.util.Properties

plugins {
    // AGP 9 trae Kotlin integrado: NO se aplica `org.jetbrains.kotlin.android`.
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.compose)
}

// Configuración local: las contraseñas y la llave nunca se versionan.
val keystorePropertiesFile = rootProject.file("keystore.properties")
val keystoreProperties = Properties().apply {
    if (keystorePropertiesFile.isFile) {
        keystorePropertiesFile.inputStream().use { load(it) }
    }
}
val salonesPrueba = providers.gradleProperty("salonesPrueba").map(String::toBoolean).getOrElse(false)

android {
    namespace = "ovh.gabrielhuav.salones"
    compileSdk = libs.versions.android.compileSdk.get().toInt()

    defaultConfig {
        applicationId = "ovh.gabrielhuav.salones"
        minSdk = libs.versions.android.minSdk.get().toInt()
        targetSdk = libs.versions.android.targetSdk.get().toInt()
        versionCode = 15
        versionName = "0.6.3"
        manifestPlaceholders["appLabel"] = "Salones UAM"
    }

    buildTypes.getByName("debug") {
        if (salonesPrueba) {
            applicationIdSuffix = ".prueba"
            versionNameSuffix = "-prueba"
            manifestPlaceholders["appLabel"] = "Salones UAM Prueba"
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_11
        targetCompatibility = JavaVersion.VERSION_11
    }

    buildFeatures {
        compose = true
    }

    if (keystorePropertiesFile.isFile) {
        signingConfigs {
            create("release") {
                fun required(name: String): String =
                    keystoreProperties.getProperty(name)?.takeIf { it.isNotBlank() }
                        ?: error("Falta $name en keystore.properties")
                storeFile = file(required("storeFile"))
                storePassword = required("storePassword")
                keyAlias = required("keyAlias")
                keyPassword = required("keyPassword")
            }
        }
        buildTypes.getByName("release") {
            signingConfig = signingConfigs.getByName("release")
        }
    }
}

kotlin {
    compilerOptions {
        jvmTarget.set(JvmTarget.JVM_11)
    }
}

// campus/ alimenta la vista nativa. visores/ contiene la simulación sin conexión de cada unidad.
abstract class CopiarCampus : DefaultTask() {
    @get:InputFiles
    abstract val archivos: ConfigurableFileCollection

    @get:OutputDirectory
    abstract val destino: DirectoryProperty

    @TaskAction
    fun copiar() {
        val raiz = destino.get().asFile.resolve("campus")
        val visores = destino.get().asFile.resolve("visores")
        raiz.deleteRecursively()
        visores.deleteRecursively()
        archivos.forEach { f ->
            val carpeta = f.parentFile.name.removePrefix("campus-").let { if (it == "campus") "azcapotzalco" else it }
            val visor = visores.resolve(carpeta)
            if (f.name == "Visor_UAM_autonomo.html") {
                // Mismo bloqueo que publicarVisor en sitio-web/construir.mjs, sin navegación a Pages.
                val html = f.readText().replace("\r\n", "\n")
                    .replace("<option value=\"real\">Tiempo real</option>", "")
                    // La vista móvil no exporta capturas. Evita reservar buffers de escritorio.
                    .replace("antialias:true,preserveDrawingBuffer:true", "antialias:false,preserveDrawingBuffer:false")
                    .replace("Math.min(devicePixelRatio,2)", "Math.min(devicePixelRatio,1)")
                    .replace("mapSize.set(4096,4096)", "mapSize.set(1024,1024)")
                    .replace("mapSize.set(2048,2048)", "mapSize.set(1024,1024)")
                    .replace("value=\"automatica\" selected", "value=\"automatica\"")
                    .replace("value=\"ligera\">Ligera", "value=\"ligera\" selected>Ligera")
                    .replace("<html lang=\"es\">", "<html lang=\"es\" data-copyright=\"fijo\">")
                    .replace(Regex("""<label class="toggle"><input id="copyrightToggle"[^>]*>[^<]*</label>"""), "")
                check(listOf("data-copyright=\"fijo\"", "function copyrightLocked()",
                    "<div id=\"watermark\">copyright @gabrielhuav</div>", "id=\"nivelTrafico\"")
                    .all { it in html } && "id=\"copyrightToggle\"" !in html) { "Revisar visor de $carpeta" }
                visor.mkdirs()
                visor.resolve("index.html").writeText(html)
                return@forEach
            }
            if (f.name == "rutas.json" || f.name == "georreferencia.json") {
                f.copyTo(visor.resolve(f.name))
            }
            val nombre = when {
                f.name.endsWith("_sin_marca.glb") -> "modelo_sin_marca.glb"
                f.name.startsWith("UAM_") && f.extension == "glb" -> "modelo.glb"
                else -> f.name
            }
            f.copyTo(raiz.resolve("$carpeta/$nombre").also { it.parentFile.mkdirs() })
        }
    }
}

val copiarCampus = tasks.register<CopiarCampus>("copiarCampus") {
    archivos.from(rootProject.file("../campus/recorrido-azc.json"), rootProject.file("../campus/interiores-azc.glb"))
    listOf(
        "campus" to "UAM_Azcapotzalco.glb",
        "campus-cuajimalpa" to "UAM_Cuajimalpa.glb",
        "campus-iztapalapa" to "UAM_Iztapalapa.glb",
        "campus-lerma" to "UAM_Lerma.glb",
        "campus-xochimilco" to "UAM_Xochimilco.glb",
    ).forEach { (carpeta, glb) ->
        // Con y sin marca de agua: la segunda la usa el modo desarrollador.
        val sinMarca = glb.removeSuffix(".glb") + "_sin_marca.glb"
        archivos.from(
            listOf(glb, sinMarca, "plano_2d.png", "plano_2d_sin_marca.png", "georreferencia.json",
                "rutas.json", "entorno-movil.json", "Visor_UAM_autonomo.html")
                .map { rootProject.file("../$carpeta/$it") },
        )
    }
}

androidComponents {
    onVariants { variante ->
        variante.sources.assets?.addGeneratedSourceDirectory(copiarCampus, CopiarCampus::destino)
    }
}

dependencies {
    implementation(project(":shared"))
    implementation(libs.androidx.activity.compose)
    // Location trae Fragment 1.1.0 de forma transitiva; Activity Result requiere >= 1.3.0.
    implementation(libs.androidx.fragment)
    implementation(libs.play.services.location)
    // Prototipo 4 · experimento: cámara (CameraX) y modelo de reconocimiento (LiteRT, antes TFLite).
    implementation(libs.compose.foundation)
    implementation(libs.compose.material3)
    implementation(libs.camera.camera2)
    implementation(libs.camera.lifecycle)
    implementation(libs.camera.view)
    implementation(libs.litert)
}
