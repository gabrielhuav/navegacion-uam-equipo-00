package ovh.gabrielhuav.salones

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.unit.IntSize
import kotlin.math.abs
import kotlin.math.log2
import kotlin.math.pow

/** Espacio entre la tarjeta superior y los botones. En horizontal cabe a la derecha de la tarjeta. */
internal fun marcoRuta(tamano: IntSize, densidad: Float, azc: Boolean): Rect {
    val ancho = tamano.width.toFloat()
    val alto = tamano.height.toFloat()
    val margen = minOf(28f * densidad, ancho * .08f)
    return if (ancho > alto && ancho >= 740 * densidad) {
        Rect(512 * densidad, alto * .15f, ancho - (if (azc) 180 else 144) * densidad, alto * .85f)
    } else {
        val tarjeta = minOf(356 * densidad, alto * .42f)
        val botones = minOf((if (azc) 310 else 244) * densidad, alto * .32f)
        Rect(margen, tarjeta, ancho - margen, alto - botones)
    }
}

/** Mismo Mercator que emplean las teselas. Se miden todos los giros, no solo los extremos. */
internal fun encuadreMapa(
    puntos: List<Ubicacion>, centro: Ubicacion, tamano: IntSize, densidad: Float, azc: Boolean,
): Pair<Float, Offset> {
    val marco = marcoRuta(tamano, densidad, azc)
    val (x, y) = posicionEnTeselas(centro)
    val posiciones = puntos.map { posicionEnTeselas(it) }
    val oeste = posiciones.minOf { it.first }
    val este = posiciones.maxOf { it.first }
    val norte = posiciones.minOf { it.second }
    val sur = posiciones.maxOf { it.second }
    val escala = minOf(marco.width / (este - oeste), marco.height / (sur - norte))
    val zoom = (ZOOM + log2(escala / (256 * densidad))).toFloat().coerceIn(3f, 19f)
    val lado = 256 * densidad * 2.0.pow(zoom.toDouble() - ZOOM)
    val centroRuta = Offset((((oeste + este) / 2 - x) * lado).toFloat(), (((norte + sur) / 2 - y) * lado).toFloat())
    return zoom to marco.center - Offset(tamano.width / 2f, tamano.height / 2f) - centroRuta
}

/** Objetivo y distancia de la órbita en el espacio normalizado de Filament. */
internal data class OrbitaRuta(val x: Float, val z: Float, val distancia: Float)

internal fun encuadreModelo(
    puntos: List<Pair<Double, Double>>, nx: Double, nz: Double, seno: Double, coseno: Double,
    focal: Double, tamano: IntSize, marco: Rect,
): OrbitaRuta {
    // Ejes del suelo con el norte hacia arriba, igual que la cámara inicial.
    val plano = puntos.map { (x, z) -> (-nz * x + nx * z) to (nx * x + nz * z) }
    val este = (plano.minOf { it.first } + plano.maxOf { it.first }) / 2
    val norte = (plano.minOf { it.second } + plano.maxOf { it.second }) / 2
    val dx = marco.center.x - tamano.width / 2.0
    val dy = marco.center.y - tamano.height / 2.0
    // La profundidad de cada punto es la del centro más n·coseno. Despejar la distancia
    // en la proyección perspectiva permite que hasta el giro más cercano quepa en el marco.
    val profundidad = plano.maxOf { (x, y) ->
        val e = x - este
        val n = y - norte
        val horizontal = abs(focal * e - dx * n * coseno) * 2 / marco.width
        val vertical = abs((focal * seno + dy * coseno) * n) * 2 / marco.height
        maxOf(horizontal, vertical) - n * coseno
    }.coerceAtLeast(.5) // Mantener contexto alrededor de los trayectos muy cortos.
    val e = este - dx * profundidad / focal
    val n = norte + dy * profundidad / (focal * seno)
    return OrbitaRuta(
        (-nz * e + nx * n).toFloat(), (nx * e + nz * n).toFloat(),
        (profundidad + (n - norte) * coseno).toFloat(),
    )
}
