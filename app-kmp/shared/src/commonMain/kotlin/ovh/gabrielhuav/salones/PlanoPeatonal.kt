package ovh.gabrielhuav.salones

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke

/** Inversa de la transformación afín de las teselas. Conserva la inclinación de los dos ejes. */
internal class ProyeccionPlano(private val geo: Georreferencia) {
    private val origen = posicionEnTeselas(geo.superiorIzquierda)
    private val derecha = posicionEnTeselas(geo.superiorDerecha)
    private val abajo = posicionEnTeselas(geo.inferiorIzquierda)
    private val ax = derecha.first - origen.first
    private val ay = derecha.second - origen.second
    private val bx = abajo.first - origen.first
    private val by = abajo.second - origen.second
    private val determinante = ax * by - ay * bx

    fun contiene(punto: Offset): Boolean =
        punto.x in 0f..geo.ancho.toFloat() && punto.y in 0f..geo.alto.toFloat()

    fun punto(ubicacion: Ubicacion): Offset {
        val (x, y) = posicionEnTeselas(ubicacion)
        val dx = x - origen.first
        val dy = y - origen.second
        return Offset(
            ((dx * by - dy * bx) / determinante * geo.ancho).toFloat(),
            ((dy * ax - dx * ay) / determinante * geo.alto).toFloat(),
        )
    }

    /** Una sola trayectoria en píxeles del plano. El zoom y el arrastre no la reconstruyen. */
    fun andadores(red: Red): Path {
        val puntos = red.nodos.mapValues { punto(it.value.lugar) }
        return Path().apply {
            for (arista in red.aristas) {
                if (arista.tipo != "exterior") continue
                val a = puntos.getValue(arista.de)
                val b = puntos.getValue(arista.a)
                moveTo(a.x, a.y)
                lineTo(b.x, b.y)
            }
        }
    }
}

// En Iztapalapa el croquis omite ramales de la red. El ancho es un símbolo cartográfico,
// no una medida del pavimento. La ruta activa y los marcadores se dibujan encima.
internal fun DrawScope.dibujarAndadores(trazo: Path, noche: Boolean) {
    drawPath(trazo, if (noche) Color(0xFF424756) else Color(0xFF978F80),
        style = Stroke(10f, cap = StrokeCap.Round), alpha = 0.82f)
    drawPath(trazo, if (noche) Color(0xFF747583) else Color(0xFFE7DFCC),
        style = Stroke(8f, cap = StrokeCap.Round), alpha = 0.93f)
}
