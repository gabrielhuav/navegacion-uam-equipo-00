package ovh.gabrielhuav.salones

import androidx.compose.ui.unit.IntSize
import java.io.File
import kotlin.math.hypot
import kotlin.math.pow
import kotlin.test.Test
import kotlin.test.assertNotNull
import kotlin.test.assertTrue

class EncuadreRutaTest {
    @Test
    fun desdeElAccesoCabenTodosLosGirosEntreLaTarjetaYLosBotones() {
        val densidad = 2.625f
        for (sede in Unidad.entries) {
            val azc = sede == Unidad.AZCAPOTZALCO
            val carpeta = if (azc) "campus" else "campus-${sede.carpeta}"
            val red = leerRed(File("../../$carpeta/rutas.json").readText())
            val acceso = red.destinos.first { it.id.startsWith("ACCESO_") }
            for (destino in red.destinos) {
                val caso = "${sede.nombre} → ${destino.id}"
                val ruta = assertNotNull(red.rutaMasCorta(acceso.nodo, destino.nodo), caso)
                for (tamano in listOf(IntSize(1080, 2424), IntSize(2424, 1080))) {
                    val marco = marcoRuta(tamano, densidad, azc)
                    val cx = tamano.width / 2.0
                    val cy = tamano.height / 2.0
                    fun verificar(x: Double, y: Double) {
                        assertTrue(x + cx in (marco.left - .1)..(marco.right + .1), "$caso x=${x + cx}")
                        assertTrue(y + cy in (marco.top - .1)..(marco.bottom + .1), "$caso y=${y + cy}")
                    }
                    val (zoom, ajuste) = encuadreMapa(ruta.puntos, sede.centro, tamano, densidad, azc)
                    val lado = 256 * densidad * 2.0.pow(zoom.toDouble() - ZOOM)
                    val (fx, fy) = posicionEnTeselas(sede.centro)
                    for (punto in ruta.puntos) {
                        val (x, y) = posicionEnTeselas(punto)
                        verificar((x - fx) * lado + ajuste.x, (y - fy) * lado + ajuste.y)
                    }
                    // Proyecta en perspectiva las dos inclinaciones con un norte oblicuo y la cámara fuera del centro.
                    val puntos = ruta.enModelo.map { (x, z) -> x / 450 to (z / 450 - 4) }
                    val focal = tamano.height * 28.0 / 24
                    for ((altura, sur) in listOf(2.8 to .5, 1.3 to 1.6)) {
                        val seno = altura / hypot(altura, sur)
                        val coseno = sur / hypot(altura, sur)
                        val orbita = encuadreModelo(puntos, .6, -.8, seno, coseno, focal, tamano, marco)
                        for ((x, z) in puntos) {
                            val este = .8 * (x - orbita.x) + .6 * (z - orbita.z)
                            val norte = .6 * (x - orbita.x) - .8 * (z - orbita.z)
                            val escala = focal / (orbita.distancia + norte * coseno)
                            verificar(este * escala, -norte * seno * escala)
                        }
                    }
                }
            }
        }
    }
}
