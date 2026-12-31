package ovh.gabrielhuav.salones

import java.io.File
import java.nio.ByteBuffer
import java.nio.ByteOrder
import org.json.JSONObject
import kotlin.math.hypot
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFails
import kotlin.test.assertFalse
import kotlin.test.assertTrue

class RecorridoVirtualTest {
    private val ejemplo = """
        {"version":1, "paradas":[
            {"id":"a","titulo":"Inicio","detalle":"Acceso","segundos":2,
             "desde":[0,2,0,0,3,4],"hasta":[8,2,0,8,3,4]},
            {"id":"b","titulo":"Fin","detalle":"Patio","segundos":1.5,
             "desde":[90,3,4,90,2,1],"hasta":[95,3,4,95,2,1]}
        ]}
    """.trimIndent()

    private fun reproductor() = ReproductorRecorrido(leerParadas(ejemplo))

    @Test
    fun elGuionEmpacadoPermiteRecorrerCadaParadaSinUnaVistaVerticalDegenerada() {
        val paradas = leerParadas(File("../../campus/recorrido-azc.json").readText())
        val r = ReproductorRecorrido(paradas)
        assertTrue(paradas.size > 1)
        r.actualizar(0L)
        for ((indice, p) in paradas.withIndex()) {
            r.actualizar(p.inicio)
            assertEquals(indice, r.indice)
            assertEquals(p.desde, r.camara())
            for (i in 0..9) {
                r.actualizar(p.inicio + (p.fin - p.inicio) * i / 10)
                val (ojo, punto, sala) = r.camara()
                assertEquals(p.desde.interior, sala)
                assertTrue(ojo.y > 0 && hypot(ojo.x - punto.x, ojo.z - punto.z) > .01, p.id)
            }
        }
        r.actualizar(r.duracion)
        assertTrue(r.terminado)
        assertEquals(paradas.lastIndex, r.indice)
    }

    @Test
    fun elGlbYElGuionCoincidenYSePuedeVolverAlExteriorEnPausa() {
        val paradas = leerParadas(File("../../campus/recorrido-azc.json").readText())
        val bytes = File("../../campus/interiores-azc.glb").readBytes()
        val cabecera = ByteBuffer.wrap(bytes).order(ByteOrder.LITTLE_ENDIAN)
        assertEquals("glTF", String(bytes, 0, 4))
        assertEquals(2, cabecera.getInt(4))
        assertEquals(bytes.size, cabecera.getInt(8))
        val glb = JSONObject(String(bytes, 20, cabecera.getInt(12), Charsets.UTF_8))
        val nodos = glb.getJSONArray("nodes")
        val salas = (0 until nodos.length()).map { nodos.getJSONObject(it) }
            .filter { it.optString("name").startsWith("Interior_") && !it.has("mesh") }
            .map { nodo ->
                assertTrue(nodo.getJSONArray("children").length() > 0)
                nodo.getString("name").removePrefix("Interior_")
            }.toSet()
        assertTrue(salas.isNotEmpty())
        assertEquals(salas, paradas.mapNotNull { it.desde.interior }.toSet())
        assertEquals(paradas, paradas.conSalas(salas))
        val r = ReproductorRecorrido(paradas)
        val ultimaSala = paradas.indexOfLast { it.desde.interior != null }
        r.elegir(ultimaSala)
        assertEquals(paradas[ultimaSala].desde, r.camara())
        assertFalse(r.reproduciendo)
        r.elegir(0)
        for (i in 1..paradas.lastIndex) {
            r.saltar(1)
            assertEquals(paradas[i].desde, r.camara())
            assertFalse(r.reproduciendo)
        }
        for (i in paradas.lastIndex - 1 downTo 0) {
            r.saltar(-1)
            assertEquals(paradas[i].desde, r.camara())
        }
    }

    @Test
    fun siFaltaElModeloDeSalasSoloSeReproducenLosExterioresSinTiemposMuertos() {
        val paradas = leerParadas(File("../../campus/recorrido-azc.json").readText())
        val exteriores = paradas.filter { it.desde.interior == null }
        assertTrue(exteriores.isNotEmpty() && exteriores.size < paradas.size)
        val r = ReproductorRecorrido(paradas.conSalas(emptySet()))
        assertEquals(exteriores.map { it.id }, r.paradas.map { it.id })
        var reloj = 0L
        for (p in exteriores) {
            r.actualizar(reloj)
            assertEquals(p.desde, r.camara())
            reloj += p.fin - p.inicio
        }
        r.actualizar(reloj)
        assertTrue(r.terminado)
        assertEquals(reloj, r.duracion)
    }

    @Test
    fun interpolaDentroDeCadaTomaYHaceElCorteConFundido() {
        val r = reproductor()
        r.actualizar(1_000_000_000)
        assertEquals(0f, r.fundido())
        r.actualizar(1_500_000_000)
        assertEquals(1.25, r.camara().ojo.x)
        assertEquals(1.25, r.camara().objetivo.x)
        r.actualizar(2_825_000_000)
        assertEquals(.5f, r.fundido())
        r.actualizar(3_000_000_000)
        assertEquals(1f, r.fundido())
        assertEquals(90.0, r.camara().ojo.x)
        r.pausar()
        assertEquals(0f, r.fundido())
    }

    @Test
    fun noCorreElRelojEnPausaNiAlRegresarDeSegundoPlano() {
        val r = reproductor()
        r.actualizar(0L)
        r.actualizar(700_000_000)
        r.pausar()
        r.actualizar(60_000_000_000)
        r.alternar()
        r.actualizar(90_000_000_000)
        assertEquals(700_000_000L, r.tiempo)
        r.actualizar(90_100_000_000)
        assertEquals(800_000_000L, r.tiempo)
    }

    @Test
    fun saltarRespetaPausaLimitesYDuracionYPermiteRepetirAlTerminar() {
        val r = reproductor()
        assertEquals(3_500_000_000L, r.duracion)
        r.saltar(-1)
        assertEquals(0, r.indice)
        r.pausar()
        r.saltar(1)
        r.saltar(1)
        assertFalse(r.reproduciendo)
        assertEquals(2_000_000_000L, r.tiempo)
        r.saltar(-1)
        assertEquals(0L, r.tiempo)
        r.alternar()
        r.actualizar(0L)
        r.actualizar(6_000_000_000)
        assertFalse(r.reproduciendo)
        assertTrue(r.terminado)
        assertEquals(95.0, r.camara().ojo.x)
        assertEquals(0f, r.fundido())
        r.alternar()
        assertTrue(r.reproduciendo)
        assertEquals(0L, r.tiempo)
    }

    @Test
    fun rechazaDatosInvalidos() {
        assertFails { leerParadas(ejemplo.replace("\"id\":\"a\"", "\"id\":\"a\",\"interior\":\" \"")) }
        assertFails { leerParadas("""{"version":1,"paradas":[]}""") }
        assertFails { leerParadas(ejemplo.replace("\"version\":1", "\"version\":2")) }
        assertFails { leerParadas(ejemplo.replace("\"b\"", "\"a\"")) }
        assertFails { leerParadas(ejemplo.replace("1.5", "-2")) }
        assertFails { leerParadas(ejemplo.replace("90,3,4", "90,4")) }
    }

    @Test
    fun anguloVerticalCoincideConElVisorEnMovilYEscritorio() {
        assertEquals(69.0, fovRecorrido(0.45))
        assertEquals(61.5, fovRecorrido(0.75))
        assertEquals(54.0, fovRecorrido(16.0 / 9))
    }
}
