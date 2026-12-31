package ovh.gabrielhuav.salones

import java.io.File
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertTrue

class RedesCampusTest {
    private fun cargarRed(sede: Unidad): Red {
        val carpeta = if (sede == Unidad.AZCAPOTZALCO) "campus" else "campus-${sede.carpeta}"
        return leerRed(File("../../$carpeta/rutas.json").readText())
    }

    @Test
    fun lasCincoRutasDeReferenciaConservanDistanciaYTiempo() {
        fun comprobar(sede: Unidad, desde: String, hasta: String, metros: Int, minutos: Int) {
            val red = cargarRed(sede)
            val caso = "${sede.nombre} · $desde → $hasta"
            fun nodo(id: String) = red.destinos.single { it.id == id }.nodo
            val ruta = assertNotNull(red.rutaMasCorta(nodo(desde), nodo(hasta)), caso)
            // La interfaz muestra metros enteros sin redondear.
            assertEquals(metros, ruta.metros.toInt(), caso)
            assertEquals(minutos, ruta.minutos, caso)
        }

        // El ramal de Puerta 5 lleva a B (n136–n4) y a la entrada de A por el jardín (n25–n26).
        comprobar(Unidad.AZCAPOTZALCO, "G", "A", 337, 5)
        comprobar(Unidad.CUAJIMALPA, "ACCESO_PEATONAL_VASCO", "TORRE_III", 172, 3)
        comprobar(Unidad.IZTAPALAPA, "ACCESO_PEATONAL_CASETA_4", "M_CAF", 181, 3)
        comprobar(Unidad.LERMA, "ACCESO_PEATONAL_LAS_GARZAS", "B2", 204, 3)
        comprobar(Unidad.XOCHIMILCO, "ACCESO_PEATONAL_HUESO", "C", 778, 11)
    }

    @Test
    fun cadaSedeLeeSuRedYTrazaDesdeElExteriorYDesdeElAcceso() {
        for (sede in Unidad.entries) {
            val red = cargarRed(sede)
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
