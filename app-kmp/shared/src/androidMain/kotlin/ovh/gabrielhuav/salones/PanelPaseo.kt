package ovh.gabrielhuav.salones

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.input.pointer.positionChange
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.CustomAccessibilityAction
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.customActions
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import kotlin.math.PI
import kotlin.math.roundToInt
import kotlinx.coroutines.delay

internal data class RotuloEdificio(val edificio: String, val ancla: Offset, val centro: Offset)

/** Cuando dos tejados quedan juntos, separar las letras y enlazar cada una a su posición. */
internal fun colocarRotulos(
    puntos: List<Pair<String, Offset?>>, tamano: IntSize, densidad: Float,
): List<RotuloEdificio> {
    val paso = 32f * densidad
    val margen = paso / 2
    val lugares = listOf(Offset.Zero, Offset(0f, -paso), Offset(0f, paso), Offset(paso, 0f), Offset(-paso, 0f),
        Offset(-paso, -paso), Offset(paso, -paso), Offset(-paso, paso), Offset(paso, paso))
    return buildList {
        for ((id, origen) in puntos) {
            if (origen == null || origen.x !in 0f..tamano.width.toFloat() || origen.y !in 0f..tamano.height.toFloat()) continue
            val centro = lugares.firstNotNullOfOrNull { delta ->
                val p = origen + delta
                p.takeIf { p.x in margen..(tamano.width - margen) && p.y in margen..(tamano.height - margen) &&
                    none { otro: RotuloEdificio -> (otro.centro - p).getDistance() < paso - .01f } }
            } ?: continue
            add(RotuloEdificio(id, origen, centro))
        }
    }
}

internal fun List<RotuloEdificio>.tocado(punto: Offset, densidad: Float) =
    minByOrNull { (it.centro - punto).getDistanceSquared() }
        ?.takeIf { (it.centro - punto).getDistance() <= 22f * densidad }?.edificio

@Composable
internal fun RotulosInteriores(rotulos: List<RotuloEdificio>, abrir: (String) -> Unit) {
    val radio = with(LocalDensity.current) { 14.dp.toPx() }
    val tinta = MaterialTheme.colorScheme.primary
    Canvas(Modifier.fillMaxSize()) {
        for (r in rotulos) if (r.ancla != r.centro) {
            drawLine(Color.White, r.ancla, r.centro, 4.dp.toPx(), StrokeCap.Round)
            drawLine(tinta, r.ancla, r.centro, 2.dp.toPx(), StrokeCap.Round)
        }
    }
    // La superficie distingue toque, arrastre y pellizco aunque el dedo empiece sobre la letra.
    for (r in rotulos) {
        Box(
            Modifier.offset { IntOffset((r.centro.x - radio).roundToInt(), (r.centro.y - radio).roundToInt()) }
                .size(28.dp).background(tinta, CircleShape).border(1.5.dp, Color.White, CircleShape)
                .semantics(mergeDescendants = true) {
                    role = Role.Button
                    contentDescription = "Interiores del edificio ${r.edificio}"
                    onClick("Elegir sala") { abrir(r.edificio); true }
                },
            contentAlignment = Alignment.Center,
        ) { Text(r.edificio, style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.onPrimary) }
    }
}

@Composable
internal fun ElegirInterior(
    edificio: String, salas: List<ParadaRecorrido>, entrar: (ParadaRecorrido) -> Unit, cerrar: () -> Unit,
) {
    AlertDialog(
        onDismissRequest = cerrar,
        title = { Text("Edificio $edificio") },
        text = {
            Column(Modifier.verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(if (salas.size == 1) "Recorre el interior a pie." else "Elige el interior que quieres recorrer a pie.")
                for (p in salas) FilledTonalButton(onClick = { entrar(p) }, modifier = Modifier.fillMaxWidth()) {
                    Text("Entrar · " + p.titulo.removePrefix("$edificio · "))
                }
            }
        },
        confirmButton = { TextButton(onClick = cerrar) { Text("Cancelar") } },
    )
}

@Composable
internal fun PanelPaseo(paseo: Caminata, salir: () -> Unit) {
    val fondo = MaterialTheme.colorScheme.surfaceContainer.copy(alpha = .95f)
    var mostrarConsejo by remember(paseo) { mutableStateOf(true) }
    LaunchedEffect(paseo) {
        delay(6000)
        mostrarConsejo = false
    }
    Box(Modifier.fillMaxSize()) {
        Box(Modifier.fillMaxSize().pointerInput(paseo) {
            awaitEachGesture {
                val dedo = awaitFirstDown().also { it.consume() }.id
                val escala = PI / size.width.toFloat().coerceIn(300.dp.toPx(), 850.dp.toPx())
                while (true) {
                    val evento = awaitPointerEvent().changes.firstOrNull { it.id == dedo } ?: break
                    if (!evento.pressed) break
                    val delta = evento.positionChange()
                    paseo.mirar(delta.x * escala, -delta.y * escala)
                    evento.consume()
                }
            }
        }.semantics {
            contentDescription = "Desliza para mirar alrededor"
            customActions = listOf(
                CustomAccessibilityAction("Girar a la izquierda") { paseo.mirar(-PI / 6, 0.0); true },
                CustomAccessibilityAction("Girar a la derecha") { paseo.mirar(PI / 6, 0.0); true },
                CustomAccessibilityAction("Mirar arriba") { paseo.mirar(0.0, PI / 12); true },
                CustomAccessibilityAction("Mirar abajo") { paseo.mirar(0.0, -PI / 12); true },
            )
        })
        Box(Modifier.fillMaxSize().safeDrawingPadding().padding(10.dp)) {
            Surface(Modifier.align(Alignment.TopCenter).widthIn(max = 520.dp).fillMaxWidth(),
                shape = MaterialTheme.shapes.large, color = fondo) {
                Row(Modifier.padding(start = 12.dp, end = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text(paseo.parada.titulo, Modifier.weight(1f), style = MaterialTheme.typography.titleSmall,
                        maxLines = 2, overflow = TextOverflow.Ellipsis)
                    TextButton(onClick = paseo::reiniciar) { Text("Al inicio") }
                    Button(onClick = salir) { Text(if (paseo.desdeRecorrido) "Volver" else "Salir") }
                }
            }
            Column(Modifier.align(Alignment.BottomCenter).fillMaxWidth(),
                horizontalAlignment = Alignment.CenterHorizontally) {
                Row(Modifier.fillMaxWidth().padding(horizontal = 6.dp, vertical = 8.dp),
                    horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.Bottom) {
                    MandoDePaso(paseo)
                    if (paseo.enLimite || mostrarConsejo) {
                        Text(
                            if (paseo.enLimite) "Límite del paseo. Prueba otra dirección."
                            else "Usa el mando para caminar. Desliza para mirar.",
                            Modifier.background(fondo, MaterialTheme.shapes.large).padding(10.dp),
                            style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurface,
                        )
                    }
                }
                CreditosCampus(Modifier)
            }
        }
    }
}

@Composable
private fun MandoDePaso(paseo: Caminata) {
    var palanca by remember(paseo) { mutableStateOf(Offset.Zero) }
    Canvas(Modifier.size(116.dp).semantics {
        contentDescription = "Mando para caminar"
        customActions = listOf(
            CustomAccessibilityAction("Avanzar") { paseo.paso(0.0, .5); true },
            CustomAccessibilityAction("Retroceder") { paseo.paso(0.0, -.5); true },
            CustomAccessibilityAction("Paso a la izquierda") { paseo.paso(-.5, 0.0); true },
            CustomAccessibilityAction("Paso a la derecha") { paseo.paso(.5, 0.0); true },
        )
    }.pointerInput(paseo) {
        awaitEachGesture {
            val centro = Offset(size.width * .5f, size.height * .5f)
            val radio = size.width * .34f
            var dedo = awaitFirstDown()
            var inicial = true
            try {
                while (dedo.pressed) {
                    val delta = (dedo.position - centro) / radio
                    palanca = delta / delta.getDistance().coerceAtLeast(1f)
                    if (inicial && palanca.getDistance() > .25f) paseo.paso(.14 * palanca.x, -.14 * palanca.y)
                    inicial = false
                    paseo.mover(palanca.x.toDouble(), -palanca.y.toDouble())
                    dedo.consume()
                    dedo = awaitPointerEvent().changes.firstOrNull { it.id == dedo.id } ?: break
                }
            } finally {
                palanca = Offset.Zero
                paseo.detener()
            }
        }
    }) {
        val radio = size.minDimension * .5f
        drawCircle(Color.Black.copy(alpha = .48f))
        drawCircle(Color.White, radio - 1.dp.toPx(), style = Stroke(1.5.dp.toPx()))
        repeat(4) { i ->
            rotate(i * 90f) {
                val punta = center - Offset(0f, radio * .82f)
                for (lado in listOf(-1, 1)) drawLine(
                    Color.White, punta, punta + Offset(lado * 6.dp.toPx(), 6.dp.toPx()), 2.dp.toPx(), StrokeCap.Round)
            }
        }
        drawCircle(Color.White, radio * .30f, center + palanca * (radio * .68f))
    }
}
