import org.jetbrains.kotlin.gradle.dsl.JvmTarget

plugins {
    alias(libs.plugins.kotlin.multiplatform)
    alias(libs.plugins.android.kmp.library)
    alias(libs.plugins.compose.multiplatform)
    alias(libs.plugins.kotlin.compose)
}

kotlin {
    android {
        namespace = "ovh.gabrielhuav.salones.shared"
        compileSdk = libs.versions.android.compileSdk.get().toInt()
        minSdk = libs.versions.android.minSdk.get().toInt()

        // Pruebas que corren en la JVM de la computadora (sin emulador).
        // Tarea de Gradle: :shared:testAndroidHostTest
        withHostTestBuilder {}

        compilerOptions {
            jvmTarget.set(JvmTarget.JVM_11)
        }
    }

    // Solo Apple Silicon: `iosX64` (simulador en Mac Intel) ya no lo publica Compose 1.11.
    listOf(
        iosArm64(),          // iPhone real
        iosSimulatorArm64(), // simulador en Mac con Apple Silicon
    ).forEach { target ->
        target.binaries.framework {
            // En Swift se importa como `import Shared`.
            baseName = "Shared"
            isStatic = true
        }
    }

    sourceSets {
        commonMain.dependencies {
            implementation(libs.compose.runtime)
            implementation(libs.compose.foundation)
            implementation(libs.compose.ui)
            implementation(libs.compose.material3)
        }
        // Solo Android: el modelo 3D (Campus3D.android.kt).
        androidMain.dependencies {
            implementation(libs.androidx.activity.compose)
            implementation(libs.filament.android)
            implementation(libs.filament.gltfio)
            implementation(libs.filament.utils)
        }
        // Pruebas de la lógica compartida (Ubicacion.kt): las mismas para Android e iOS.
        commonTest.dependencies {
            implementation(kotlin("test"))
        }
        // La JVM de pruebas no proporciona la implementación de org.json de Android.
        getByName("androidHostTest").dependencies {
            implementation("org.json:json:20250517")
        }
    }
}

// El test de integración lee las fuentes del campus incluso sin empaquetar el APK.
tasks.withType<Test>().configureEach {
    inputs.files(rootProject.fileTree("..") {
        include("campus*/rutas.json", "campus*/georreferencia.json", "campus/recorrido-azc.json",
            "campus/interiores-azc.glb", "campus/UAM_Azcapotzalco*.glb")
    })
        .withPathSensitivity(PathSensitivity.RELATIVE)
}
