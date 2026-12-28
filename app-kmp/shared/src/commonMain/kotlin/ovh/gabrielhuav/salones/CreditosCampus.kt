package ovh.gabrielhuav.salones

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp

/** Un solo pie para el autor y la fuente del mapa. En pantallas estrechas pasa a dos líneas. */
@Composable
internal fun CreditosCampus(
    modifier: Modifier,
    plano: Boolean = false,
    proveedor: (@Composable () -> Unit)? = null,
) {
    val navegador = LocalUriHandler.current
    val tinta = MaterialTheme.colorScheme.onSurface
    val etiqueta = MaterialTheme.typography.labelSmall
    val margen = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
    Column(modifier.background(MaterialTheme.colorScheme.surface.copy(alpha = 0.93f))) {
        if (plano) Text("Plano 2D aproximado del campus", margen, color = tinta, style = etiqueta)
        FlowRow {
            if (proveedor != null) {
                proveedor()
            } else {
                Text(
                    "© OpenStreetMap contributors",
                    Modifier.clickable { navegador.openUri("https://www.openstreetmap.org/copyright") }.then(margen),
                    color = tinta, style = etiqueta, textDecoration = TextDecoration.Underline,
                )
            }
            Text("copyright @gabrielhuav", margen, color = tinta, style = etiqueta)
        }
    }
}
