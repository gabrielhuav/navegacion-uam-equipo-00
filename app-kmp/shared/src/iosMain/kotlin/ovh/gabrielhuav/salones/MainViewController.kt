package ovh.gabrielhuav.salones

import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.window.ComposeUIViewController
import platform.UIKit.UIViewController

/** Mantiene el plano Compose separado del mapa nativo y conserva sus gestos al actualizar la ubicación. */
class PlanoCampusIOS {
    private data class Vista(
        val sede: Unidad = Unidad.AZCAPOTZALCO,
        val tema: Unidad = Unidad.AZCAPOTZALCO,
        val noche: Boolean = false,
        val oscuro: Boolean = false,
        val conMarca: Boolean = false,
        val centrar: Int = 0,
        val ruta: Ruta? = null,
        val ubicacion: Ubicacion? = null,
        val enfocar: Ubicacion? = null,
        val colorRuta: Int = Unidad.AZCAPOTZALCO.color.toArgb(),
    )

    private var vista by mutableStateOf(Vista())

    val controlador: UIViewController = ComposeUIViewController {
        val estado = vista
        MaterialTheme(colorScheme = esquemaDeColor(estado.tema, estado.oscuro)) {
            PlanoCampus(
                sede = estado.sede,
                conMarca = estado.conMarca,
                noche = estado.noche,
                centrar = estado.centrar,
                modifier = Modifier.fillMaxSize(),
                ruta = estado.ruta,
                ubicacion = estado.ubicacion,
                enfocar = estado.enfocar,
                colorRuta = Color(estado.colorRuta),
            )
        }
    }

    fun mostrar(
        sede: Unidad, tema: Unidad, noche: Boolean, oscuro: Boolean, conMarca: Boolean, centrar: Int,
        ruta: Ruta?, ubicacion: Ubicacion?, enfocar: Ubicacion?, colorRuta: Int,
    ) {
        vista = Vista(sede, tema, noche, oscuro, conMarca, centrar, ruta, ubicacion, enfocar, colorRuta)
    }
}

fun colorUnidadIos(sede: Unidad): Int = sede.color.toArgb()

fun colorRutaIos(tema: Unidad, oscuro: Boolean): Int = esquemaDeColor(tema, oscuro).primary.toArgb()
