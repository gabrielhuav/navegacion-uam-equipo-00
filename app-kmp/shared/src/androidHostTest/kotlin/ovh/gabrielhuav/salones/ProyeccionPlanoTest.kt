package ovh.gabrielhuav.salones

import androidx.compose.ui.geometry.Offset
import java.io.File
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertTrue

class ProyeccionPlanoTest {
    private fun geo(carpeta: String) =
        leerGeorreferencia(File("../../$carpeta/georreferencia.json").readText())

    private fun comprobar(caso: String, esperado: Offset, actual: Offset, tolerancia: Float) {
        val error = (actual - esperado).getDistance()
        assertTrue(error < tolerancia, "$caso desfasado $error px. Esperado $esperado, obtenido $actual")
    }

    @Test
    fun lasTresEsquinasDelPlanoCoincidenConElMapaEnCadaUnidad() {
        for (sede in Unidad.entries) {
            val g = geo(if (sede == Unidad.AZCAPOTZALCO) "campus" else "campus-${sede.carpeta}")
            val (cx, cy) = posicionEnTeselas(sede.centro)
            fun pantalla(u: Ubicacion): Offset {
                val (x, y) = posicionEnTeselas(u)
                return Offset(((x - cx) * 640).toFloat(), ((y - cy) * 640).toFloat()) + Offset(410f, 890f)
            }
            val matriz = matrizPlano(g, ::pantalla)
            comprobar(sede.nombre, pantalla(g.superiorIzquierda), matriz.map(Offset.Zero), .01f)
            comprobar(sede.nombre, pantalla(g.superiorDerecha), matriz.map(Offset(g.ancho.toFloat(), 0f)), .01f)
            comprobar(sede.nombre, pantalla(g.inferiorIzquierda), matriz.map(Offset(0f, g.alto.toFloat())), .01f)
        }
    }

    @Test
    fun laRedDeIztapalapaCoincideConElPlanoAlAcercarYDesplazar() {
        val g = geo("campus-iztapalapa")
        val red = leerRed(File("../../campus-iztapalapa/rutas.json").readText())
        val proyeccion = ProyeccionPlano(g)
        fun extremo(id: String) = red.destinos.single { it.id == id }.nodo
        val ruta = assertNotNull(red.rutaMasCorta(extremo("ACCESO_PEATONAL_CASETA_4"), extremo("M_CAF")))
        assertEquals(181.22, ruta.metros, .01)
        assertEquals(3, ruta.minutos)
        for (zoom in listOf(16, 19)) {
            val (cx, cy) = posicionEnTeselas(ruta.puntos.last(), zoom)
            fun pantalla(u: Ubicacion): Offset {
                val (x, y) = posicionEnTeselas(u, zoom)
                return Offset(((x - cx) * 768).toFloat(), ((y - cy) * 768).toFloat()) + Offset(138f, 1242f)
            }
            val matriz = matrizPlano(g, ::pantalla)
            for (nodo in red.nodos.values) {
                // Los tres visores usan el mismo marco del PNG y el GLB, a dos píxeles por metro.
                val pixel = Offset(
                    ((assertNotNull(nodo.x) + 480) * 2).toFloat(),
                    ((assertNotNull(nodo.z) + 500) * 2).toFloat(),
                )
                val punto = proyeccion.punto(nodo.lugar)
                comprobar(nodo.id, pixel, punto, .02f)
                comprobar(nodo.id, pantalla(nodo.lugar), matriz.map(punto), .01f)
            }
        }
    }
}
