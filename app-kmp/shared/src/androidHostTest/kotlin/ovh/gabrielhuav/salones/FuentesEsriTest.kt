package ovh.gabrielhuav.salones

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class FuentesEsriTest {
    @Test
    fun todosLosFondosEsriTienenFuentesSinConexion() {
        val fondos = PROVEEDORES.filter { "/MapServer/tile/" in it.teselas }
        assertEquals(5, fondos.size)
        for (fondo in fondos) {
            val fuentes = fuentesEsri(fondo.teselas.substringBefore("/tile/"))
            assertTrue(fuentes.startsWith("Esri, "))
            assertTrue("GIS " in fuentes)
            assertTrue(when (fondo.nombre) {
                "Esri satélite" -> "Vantor" in fuentes && "Earthstar Geographics" in fuentes
                "Esri topográfico" -> "Ordnance Survey" in fuentes
                "Esri calles" -> "NGCC" in fuentes
                else -> "OpenStreetMap contributors" in fuentes
            })
        }
    }
}
