package ovh.gabrielhuav.salones

import java.io.File
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertTrue

class RedesCampusTest {
    @Test
    fun cadaSedeLeeSuRedYTrazaDesdeElExteriorYDesdeElAcceso() {
        for (sede in Unidad.entries) {
            val carpeta = if (sede == Unidad.AZCAPOTZALCO) "campus" else "campus-${sede.carpeta}"
            val red = leerRed(File("../../$carpeta/rutas.json").readText())
            assertEquals(sede != Unidad.AZCAPOTZALCO, red.aproximada, sede.titulo)
            val acceso = red.destinos.first { red.nodos.getValue(it.nodo).tipo == "acceso" }
            val exterior = Ubicacion(19.0, -100.0)
            val tramo = red.aristas.first { it.tipo == "exterior" }
            val a = red.nodos.getValue(tramo.de).lugar
            val b = red.nodos.getValue(tramo.a).lugar
            val centro = Ubicacion((a.latitud + b.latitud) / 2, (a.longitud + b.longitud) / 2)
            assertEquals(true, red.ubicacionDentroDelPerimetro(centro), sede.titulo)
            val (desdeAndador, exteriorUsado) = assertNotNull(red.rutaDesde(centro, acceso), sede.titulo)
            assertTrue(!exteriorUsado && desdeAndador.inicioAcceso == null, sede.titulo)
            assertEquals(desdeAndador.puntos.size, desdeAndador.enModelo.size, sede.titulo)
            for (destino in red.destinos) {
                val caso = "${sede.titulo} → ${destino.nombre}"
                val manual = assertNotNull(red.rutaMasCorta(acceso.nodo, destino.nodo), caso)
                assertEquals(red.nodos.getValue(destino.nodo).lugar, manual.puntos.last(), caso)
                assertEquals(manual.puntos.size, manual.enModelo.size, caso)
                val (gps, porAcceso) = assertNotNull(red.rutaDesde(exterior, destino), caso)
                assertTrue(porAcceso, caso)
                assertNotNull(gps.inicioAcceso, caso)
                assertEquals(manual.puntos.last(), gps.puntos.last(), caso)
            }
        }
    }
}
