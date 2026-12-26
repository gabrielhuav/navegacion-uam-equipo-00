package ovh.gabrielhuav.salones

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTransformGestures
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.toComposeImageBitmap
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import kotlinx.cinterop.ExperimentalForeignApi
import kotlinx.cinterop.readBytes
import org.jetbrains.skia.Image
import platform.Foundation.NSBundle
import platform.Foundation.NSData
import platform.Foundation.dataWithContentsOfFile
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.sin

private val tinteNocturno = ColorFilter.tint(Color(0xFF4A5680), BlendMode.Modulate)

private fun directorioCampus(sede: Unidad): String? {
    val carpeta = sede.carpeta ?: return null
    val recursos = NSBundle.mainBundle.resourcePath ?: return null
    return "$recursos/campus/$carpeta"
}

internal fun rutaImagenCampus(sede: Unidad, conMarca: Boolean): String? {
    val carpeta = directorioCampus(sede) ?: return null
    val nombre = if (conMarca) "plano_2d.png" else "plano_2d_sin_marca.png"
    return "$carpeta/$nombre"
}

@OptIn(ExperimentalForeignApi::class)
private fun leerRecurso(ruta: String): ByteArray? {
    val datos = NSData.dataWithContentsOfFile(ruta) ?: return null
    return datos.bytes?.readBytes(datos.length.toInt())
}

internal fun leerGeorreferenciaCampus(sede: Unidad): Georreferencia? {
    val carpeta = directorioCampus(sede) ?: return null
    val datos = leerRecurso("$carpeta/georreferencia.json") ?: return null
    return runCatching { leerGeorreferencia(datos.decodeToString()) }.getOrNull()
}

private data class PlanoGeorreferenciado(val imagen: ImageBitmap, val georreferencia: Georreferencia)

private fun cargarPlanoCampus(sede: Unidad, conMarca: Boolean): PlanoGeorreferenciado? {
    val georreferencia = leerGeorreferenciaCampus(sede) ?: return null
    val ruta = rutaImagenCampus(sede, conMarca) ?: return null
    val datos = leerRecurso(ruta) ?: return null
    return runCatching {
        val imagen = Image.makeFromEncoded(datos).toComposeImageBitmap()
        check(imagen.width == georreferencia.ancho && imagen.height == georreferencia.alto)
        PlanoGeorreferenciado(imagen, georreferencia)
    }.getOrNull()
}

@Composable
internal fun PlanoCampus(
    sede: Unidad,
    conMarca: Boolean,
    noche: Boolean,
    centrar: Int,
    modifier: Modifier,
    ruta: Ruta? = null,
    ubicacion: Ubicacion? = null,
    enfocar: Ubicacion? = null,
    colorRuta: Color = MaterialTheme.colorScheme.primary,
) {
    val plano = remember(sede, conMarca) { cargarPlanoCampus(sede, conMarca) }
    Box(
        modifier.background(MaterialTheme.colorScheme.surfaceContainer),
        contentAlignment = Alignment.Center,
    ) {
        if (plano == null) {
            Text("No se pudo cargar el plano de ${sede.nombre}.", Modifier.safeDrawingPadding().padding(16.dp))
        } else {
            val (norteX, norteZ) = remember(plano) { norteEnModelo(plano.georreferencia) }
            val giro = atan2(-norteX, -norteZ)
            val ancho = plano.imagen.width.toFloat()
            val alto = plano.imagen.height.toFloat()
            val anchoGirado = abs(ancho * cos(giro)) + abs(alto * sin(giro))
            val altoGirado = abs(ancho * sin(giro)) + abs(alto * cos(giro))
            val proyeccion = remember(plano) { ProyeccionPlano(plano.georreferencia) }
            val puntosRuta = remember(proyeccion, ruta) { ruta?.puntos.orEmpty().map(proyeccion::punto) }
            val puntoUbicacion = remember(proyeccion, ubicacion) { ubicacion?.let(proyeccion::punto) }
            val puntoEnfocado = remember(proyeccion, enfocar) {
                enfocar?.let(proyeccion::punto)?.takeIf(proyeccion::contiene)
            }
            fun girar(punto: Offset): Offset {
                val p = punto - Offset(ancho / 2f, alto / 2f)
                return Offset(
                    (p.x * cos(giro) - p.y * sin(giro)).toFloat(),
                    (p.x * sin(giro) + p.y * cos(giro)).toFloat(),
                )
            }
            // Enfoca una sola vez al trazar. «UAM» y «Ubicarme» vuelven a decidir el centro.
            val revisionRuta = remember(sede, ruta) { centrar }
            val limites = remember(puntosRuta, giro) {
                if (puntosRuta.size < 2) null else {
                    val puntos = puntosRuta.map(::girar)
                    val min = Offset(puntos.minOf { it.x }, puntos.minOf { it.y })
                    val max = Offset(puntos.maxOf { it.x }, puntos.maxOf { it.y })
                    min to max
                }
            }?.takeIf { puntoEnfocado == null && revisionRuta == centrar }
            val anclaGirada = limites?.let { (min, max) -> (min + max) / 2f }
                ?: puntoEnfocado?.let(::girar) ?: Offset.Zero
            val camino = remember(puntosRuta) {
                puntosRuta.takeIf { it.size >= 2 }?.let { puntos ->
                    Path().apply {
                        moveTo(puntos.first().x, puntos.first().y)
                        puntos.drop(1).forEach { lineTo(it.x, it.y) }
                    }
                }
            }
            var ventana by remember { mutableStateOf(IntSize.Zero) }
            var zoom by remember(sede, centrar, puntoEnfocado, limites, ventana) {
                val inicial = if (limites != null && ventana.width > 0 && ventana.height > 0) {
                    val recorrido = limites.second - limites.first
                    val base = 0.92 * minOf(ventana.width / anchoGirado, ventana.height / altoGirado)
                    val escala = minOf(ventana.width / maxOf(1f, recorrido.x), ventana.height / maxOf(1f, recorrido.y))
                    (0.78 * escala / base).toFloat().coerceIn(1f, 6f)
                } else 1f
                mutableStateOf(inicial)
            }
            var desplazamiento by remember(sede, centrar, puntoEnfocado, limites, ventana) { mutableStateOf(Offset.Zero) }

            Canvas(
                Modifier.fillMaxSize()
                    .safeDrawingPadding()
                    .clipToBounds()
                    .onSizeChanged { ventana = it }
                    .semantics { contentDescription = "Plano 2D de la UAM ${sede.nombre}" }
                    .pointerInput(sede, centrar, puntoEnfocado, limites, ventana) {
                        detectTransformGestures { centroGesto, arrastre, escala, _ ->
                            val nuevoZoom = (zoom * escala).coerceIn(0.75f, 8f)
                            val desdeCentro = centroGesto - Offset(size.width / 2f, size.height / 2f)
                            desplazamiento = desdeCentro + arrastre +
                                (desplazamiento - desdeCentro) * (nuevoZoom / zoom)
                            zoom = nuevoZoom
                        }
                    },
            ) {
                val escala = (0.92 * minOf(size.width / anchoGirado, size.height / altoGirado) * zoom).toFloat()
                val posicion = center + desplazamiento - anclaGirada * escala
                val dpLocal = 1.dp.toPx() / escala
                withTransform({
                    translate(posicion.x, posicion.y)
                    rotate((giro * 180 / PI).toFloat(), pivot = Offset.Zero)
                    scale(escala, escala, pivot = Offset.Zero)
                    translate(-ancho / 2f, -alto / 2f)
                }) {
                    drawImage(plano.imagen, colorFilter = if (noche) tinteNocturno else null)
                    if (camino != null) {
                        val borde = Stroke(9 * dpLocal, cap = StrokeCap.Round, join = StrokeJoin.Round)
                        drawPath(camino, Color.White, style = borde)
                        drawPath(camino, colorRuta, style = Stroke(6 * dpLocal, cap = StrokeCap.Round, join = StrokeJoin.Round))
                        drawCircle(Color(0xFF2E7D32), 7 * dpLocal, puntosRuta.first())
                        drawCircle(Color.White, 9 * dpLocal, puntosRuta.last())
                        drawCircle(colorRuta, 7 * dpLocal, puntosRuta.last())
                    }
                    if (puntoUbicacion != null) {
                        drawCircle(Color.White, 11 * dpLocal, puntoUbicacion)
                        drawCircle(Color(0xFF1A73E8), 8 * dpLocal, puntoUbicacion)
                    }
                }
            }
        }
    }
}

/** Invierte el mismo ajuste afín de las tres esquinas que se usa sobre el mapa base. */
fun ubicacionEnPlanoIos(sede: Unidad, ubicacion: Ubicacion): Boolean {
    val geo = leerGeorreferenciaCampus(sede) ?: return false
    val proyeccion = ProyeccionPlano(geo)
    return proyeccion.contiene(proyeccion.punto(ubicacion))
}

private class ProyeccionPlano(private val geo: Georreferencia) {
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
}
