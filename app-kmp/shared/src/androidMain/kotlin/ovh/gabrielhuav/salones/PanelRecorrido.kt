package ovh.gabrielhuav.salones

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.material3.Button
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp

@Composable
internal fun PanelRecorrido(
    reproductor: ReproductorRecorrido, salir: () -> Unit, visorListo: Boolean, caminar: (ParadaRecorrido) -> Unit,
) {
    Canvas(Modifier.fillMaxSize()) {
        val fundido = reproductor.fundido()
        if (fundido > 0) drawRect(Color.Black, alpha = fundido)
    }
    val indice by remember(reproductor) { derivedStateOf { reproductor.indice } }
    val segundos by remember(reproductor) { derivedStateOf { reproductor.tiempo / 1_000_000_000 } }
    val parada = reproductor.paradas[indice]
    val fondo = MaterialTheme.colorScheme.surfaceContainer.copy(alpha = .96f)
    BoxWithConstraints(Modifier.fillMaxSize().safeDrawingPadding().padding(horizontal = 10.dp)) {
        val apaisado = maxHeight < 480.dp && maxWidth >= 540.dp
        val permitePaseo = parada.entrada != null
        val compacto = maxWidth < (if (permitePaseo) 382.dp else 270.dp) * LocalDensity.current.fontScale
        val numero = "Parada ${indice + 1} de ${reproductor.paradas.size}"
        Surface(
            Modifier.align(Alignment.TopCenter).padding(top = 8.dp).widthIn(max = 480.dp).fillMaxWidth(),
            shape = MaterialTheme.shapes.large, color = fondo,
        ) {
            Row(
                Modifier.padding(horizontal = 4.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Box(Modifier.weight(1f, fill = false)) {
                    var abierto by remember(reproductor) { mutableStateOf(false) }
                    TextButton(
                        onClick = { reproductor.pausar(); abierto = true },
                        modifier = Modifier.semantics { contentDescription = "Elegir parada. $numero" },
                        contentPadding = PaddingValues(horizontal = 6.dp),
                    ) {
                        Text(if (compacto) "${indice + 1}/${reproductor.paradas.size} ▾" else "$numero ▾")
                    }
                    DropdownMenu(abierto, onDismissRequest = { abierto = false }) {
                        reproductor.paradas.forEachIndexed { i, p ->
                            DropdownMenuItem(
                                text = { Text("${i + 1}. ${p.tituloVisible}") },
                                onClick = { reproductor.elegir(i); abierto = false },
                            )
                        }
                    }
                }
                if (!compacto || !permitePaseo) {
                    Text(
                        "${reloj(segundos)} / ${reloj(reproductor.duracion / 1_000_000_000)}",
                        style = MaterialTheme.typography.labelMedium,
                    )
                }
                if (permitePaseo) {
                    Button(
                        onClick = { reproductor.pausar(); caminar(parada) },
                        enabled = visorListo,
                        contentPadding = PaddingValues(horizontal = 10.dp),
                    ) { Text("Caminar") }
                }
                TextButton(onClick = salir) { Text("Salir") }
            }
        }
        Column(
            Modifier.align(Alignment.BottomCenter).widthIn(max = if (apaisado) 840.dp else 480.dp).fillMaxWidth(),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Surface(shape = MaterialTheme.shapes.large, color = fondo) {
                Column(Modifier.padding(horizontal = 14.dp, vertical = 8.dp)) {
                    LinearProgressIndicator(
                        progress = { reproductor.tiempo.toFloat() / reproductor.duracion },
                        modifier = Modifier.fillMaxWidth().padding(bottom = 6.dp),
                    )
                    if (apaisado) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Descripcion(parada, Modifier.weight(1f), compacta = true)
                            Controles(reproductor, indice)
                        }
                    } else {
                        Descripcion(parada, Modifier.fillMaxWidth(), compacta = false)
                        Controles(reproductor, indice, Modifier.align(Alignment.CenterHorizontally))
                    }
                }
            }
            CreditosCampus(Modifier.padding(vertical = 4.dp))
        }
    }
}

private fun reloj(segundos: Long) = "${segundos / 60}:${(segundos % 60).toString().padStart(2, '0')}"

private val ParadaRecorrido.tituloVisible get() = if (desde.interior == null) titulo else "Interior · $titulo"

@Composable
private fun Descripcion(parada: ParadaRecorrido, modifier: Modifier, compacta: Boolean) {
    Column(modifier.semantics { liveRegion = LiveRegionMode.Polite }) {
        Text(
            parada.tituloVisible, style = MaterialTheme.typography.titleMedium,
            maxLines = if (compacta) 1 else 2, overflow = TextOverflow.Ellipsis,
        )
        Text(
            parada.detalle, style = MaterialTheme.typography.bodySmall,
            maxLines = if (compacta) 2 else 4, overflow = TextOverflow.Ellipsis,
        )
    }
}

@Composable
private fun Controles(r: ReproductorRecorrido, indice: Int, modifier: Modifier = Modifier) {
    Row(modifier, verticalAlignment = Alignment.CenterVertically) {
        Salto(anterior = true, habilitado = indice > 0) { r.saltar(-1) }
        Button(onClick = r::alternar, contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp)) {
            Text(when {
                r.reproduciendo -> "Pausar"
                r.terminado -> "Repetir"
                else -> "Reproducir"
            })
        }
        Salto(anterior = false, habilitado = indice < r.paradas.lastIndex) { r.saltar(1) }
    }
}

@Composable
private fun Salto(anterior: Boolean, habilitado: Boolean, saltar: () -> Unit) {
    IconButton(
        onClick = saltar, enabled = habilitado,
        modifier = Modifier.semantics { contentDescription = if (anterior) "Parada anterior" else "Parada siguiente" },
    ) {
        val tinta = LocalContentColor.current
        Canvas(Modifier.size(24.dp)) {
            scale(if (anterior) -1f else 1f, 1f) {
                drawPath(Path().apply {
                    moveTo(5.dp.toPx(), 5.dp.toPx())
                    lineTo(15.dp.toPx(), 12.dp.toPx())
                    lineTo(5.dp.toPx(), 19.dp.toPx())
                    close()
                }, tinta)
                drawLine(tinta, Offset(18.dp.toPx(), 5.dp.toPx()), Offset(18.dp.toPx(), 19.dp.toPx()), 2.dp.toPx())
            }
        }
    }
}
