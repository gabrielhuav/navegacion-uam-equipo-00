package ovh.gabrielhuav.salones

import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalUriHandler

private const val POLITICA = "https://gabrielhuav.github.io/navegacion-uam-equipo-00/privacidad.html"

@Composable
internal fun AvisoUbicacion(onCancelar: () -> Unit, onAceptar: () -> Unit) {
    AlertDialog(
        onDismissRequest = onCancelar,
        title = { Text("¿Usar tu ubicación?") },
        text = {
            Text(
                "Salones UAM usará tu ubicación al abrir la app y al pulsar «Ubicarme» para mostrarte en el mapa, " +
                    "calcular rutas y orientar el reconocimiento.\n\n" +
                    "En «Mapa», el proveedor recibe tu IP y la zona visible. Si el mapa se centra en ti, " +
                    "podrá deducir tu ubicación precisa.\n\n" +
                    "También puedes elegir un origen manual en «Ruta» y retirar el permiso en Android.",
                Modifier.verticalScroll(rememberScrollState()),
            )
        },
        confirmButton = { TextButton(onClick = onAceptar) { Text("Usar ubicación") } },
        dismissButton = { TextButton(onClick = onCancelar) { Text("Ahora no") } },
    )
}

@Composable
internal fun AvisoPrivacidad(onCerrar: () -> Unit) {
    val navegador = LocalUriHandler.current
    var sinNavegador by remember { mutableStateOf(false) }
    AlertDialog(
        onDismissRequest = onCerrar,
        title = { Text("Política de privacidad") },
        text = {
            Text(
                "En «Mapa», el proveedor recibe tu IP y la zona visible, incluso sin permiso de ubicación. " +
                    "Al centrar el mapa en ti, puede deducir tu ubicación precisa. " +
                    "El plano 2D, el modelo 3D y el cálculo de rutas funcionan en tu dispositivo.\n\n" +
                    "En «Tiempo real», Open-Meteo recibe tu IP y el centro de la unidad elegida. " +
                    "Selecciona «Seco» o «Lluvia» para detener esas consultas.\n\n" +
                    "En Azcapotzalco, «Reconocer edificio» analiza la imagen de la cámara en el teléfono, " +
                    "sin guardarla ni enviarla. Puede usar la brújula y tu ubicación para orientarte.\n\n" +
                    "Puedes quitar los permisos y borrar las preferencias en los ajustes de Android." +
                    (if (sinNavegador) "\n\nAbre este enlace en un navegador para consultar la política completa.\n$POLITICA" else ""),
                Modifier.verticalScroll(rememberScrollState()),
            )
        },
        confirmButton = { TextButton(onClick = onCerrar) { Text("Cerrar") } },
        dismissButton = {
            TextButton(onClick = {
                try {
                    navegador.openUri(POLITICA)
                } catch (_: IllegalArgumentException) {
                    sinNavegador = true
                }
            }) { Text("Política completa") }
        },
    )
}
