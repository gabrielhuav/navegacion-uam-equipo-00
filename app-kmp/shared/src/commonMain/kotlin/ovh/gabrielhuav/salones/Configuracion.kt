package ovh.gabrielhuav.salones

import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable

@Composable
fun Configuracion(
    onCerrar: () -> Unit,
    onPrivacidad: (() -> Unit)? = null,
) {
    AlertDialog(
        onDismissRequest = onCerrar,
        title = { Text("Ajustes") },
        text = {
            Text("Los planos y las rutas son orientativos. Comprueba los accesos y la señalización en la unidad.")
        },
        confirmButton = { TextButton(onClick = onCerrar) { Text("Listo") } },
        dismissButton = {
            if (onPrivacidad != null) {
                TextButton(onClick = { onCerrar(); onPrivacidad() }) { Text("Política de privacidad") }
            }
        },
    )
}
