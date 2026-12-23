package ovh.gabrielhuav.salones

import androidx.compose.material3.MaterialTheme
import androidx.compose.ui.Modifier
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.window.ComposeUIViewController

/** Plano Compose alojado de forma independiente del mapa y los controles nativos. */
fun PlanoCampusViewController(sede: Unidad, noche: Boolean, oscuro: Boolean, conMarca: Boolean) =
    ComposeUIViewController {
        MaterialTheme(colorScheme = esquemaDeColor(sede, oscuro)) {
            PlanoCampus(sede, conMarca, noche, centrar = 0, modifier = Modifier.fillMaxSize())
        }
    }

fun colorUnidadIos(sede: Unidad): Int = sede.color.toArgb()
