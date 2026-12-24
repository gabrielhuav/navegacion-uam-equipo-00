package ovh.gabrielhuav.salones

import androidx.compose.foundation.Canvas
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import kotlin.random.Random

enum class ModoClima(val titulo: String) {
    AUTOMATICO("Tiempo real"),
    SECO("Seco"),
    LLUVIA("Lluvia"),
}

const val atribucionClima = "https://open-meteo.com/"

/** La consulta usa el centro público del campus, independientemente del GPS del visitante. */
fun urlClima(sede: Unidad): String = "https://api.open-meteo.com/v1/forecast" +
    "?latitude=${sede.centro.latitud}&longitude=${sede.centro.longitud}" +
    "&current=rain,showers,weather_code&forecast_days=1"

fun esLluvia(lluvia: Double, chubascos: Double, codigo: Int): Boolean =
    lluvia > 0 || chubascos > 0 || codigo in 51..67 || codigo in 80..82 || codigo in listOf(95, 96, 99)

@Composable
internal fun LluviaEnPantalla(modifier: Modifier = Modifier) {
    data class Gota(val x: Float, val inicio: Float, val velocidad: Float)
    val gotas = remember {
        val azar = Random(902)
        List(100) { Gota(azar.nextFloat(), azar.nextFloat(), 0.62f + azar.nextFloat() * 0.62f) }
    }
    var tiempo by remember { mutableLongStateOf(0L) }
    LaunchedEffect(Unit) {
        val inicio = withFrameNanos { it }
        while (true) tiempo = withFrameNanos { (it - inicio) / 1_000_000 }
    }
    Canvas(modifier) {
        drawRect(Color(0x1F173257))
        for (gota in gotas) {
            val y = (gota.inicio + tiempo / 1000f * gota.velocidad) % 1f
            val x = ((gota.x - y * 0.10f + 1f) % 1f) * size.width
            val longitud = 9f + gota.velocidad * 12f
            val punto = Offset(x, y * size.height)
            drawLine(Color(0xB4CDE8FF), punto, punto + Offset(-longitud * 0.24f, longitud), 1.35f)
        }
    }
}
