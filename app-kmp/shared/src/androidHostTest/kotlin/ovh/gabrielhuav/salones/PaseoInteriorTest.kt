package ovh.gabrielhuav.salones

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.unit.IntSize
import java.io.File
import java.io.RandomAccessFile
import org.json.JSONObject
import kotlin.math.PI
import kotlin.math.hypot
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue

class PaseoInteriorTest {
    private val ejemplo = """
        {"version":1,"etiquetas":{"C":[12,13,14]},"paradas":[
          {"id":"inicio","titulo":"Inicio","detalle":"Acceso","segundos":3,
           "desde":[0,1,3,1,1,0],"hasta":[0,1,2,1,1,0]},
          {"id":"sala","titulo":"Sala","detalle":"Pasillo","segundos":4,
           "interior":"sala","edificio":"C","paseo":{
             "inicio":[10,1.6,3,10,0],"tramos":[[10,1.6,3,10,1.6,-3,1]]},
           "desde":[10,1.6,3,10,1.6,0],"hasta":[10,1.6,2,10,1.6,0]}
        ]}
    """.trimIndent()
    private fun guion() = leerParadas(File("../../campus/recorrido-azc.json").readText())

    @Test
    fun soloSeOfreceAccesoCuandoHaySalaYTrayectoValido() {
        val paradas = leerParadas(ejemplo)
        assertNull(paradas.first().entrada)
        assertEquals(PuntoEntorno(12.0, 13.0, 14.0), paradas.last().entrada?.etiqueta)
        assertEquals(setOf("C"), paradas.entradasPorEdificio().keys)
        assertTrue(paradas.conSalas(emptySet()).entradasPorEdificio().isEmpty())
        for (incorrecto in listOf(
            ejemplo.replace("\"paseo\"", "\"otro\""),
            ejemplo.replace("\"edificio\":\"C\"", "\"edificio\":false"),
            ejemplo.replace("10,1.6,3,10,0", "10,1.6,3,10,3"),
            ejemplo.replace("10,1.6,3,10,0", "12,1.6,3,10,0"),
            ejemplo.replace("10,1.6,3,10,0", "10,4.8,3,10,0"),
            ejemplo.replace("-3,1]]", "-3,0]]"),
            ejemplo.replace("-3,1]]", "-3]]"),
        )) {
            val incompletas = leerParadas(incorrecto)
            assertTrue(incompletas.entradasPorEdificio().isEmpty())
            assertEquals(paradas.last().desde, incompletas.last().desde)
        }
        val sinLetra = leerParadas(ejemplo.replace("[12,13,14]", "[]"))
        assertNull(assertNotNull(sinLetra.last().entrada).etiqueta)
    }

    @Test
    fun elGuionRealTieneSalasTransitablesYElEdificioExisteEnAmbasVariantes() {
        val paradas = guion()
        val edificios = paradas.entradasPorEdificio()
        val salas = paradas.filter { it.desde.interior != null }
        assertTrue(edificios.isNotEmpty())
        assertEquals(salas.toSet(), edificios.values.flatten().toSet())
        assertEquals(edificios.keys, JSONObject(File("../../campus/recorrido-azc.json").readText())
            .getJSONObject("etiquetas").keys().asSequence().toSet())
        for (variante in listOf("", "_sin_marca")) {
            val glb = RandomAccessFile("../../campus/UAM_Azcapotzalco$variante.glb", "r").use {
                it.seek(12)
                val bytes = ByteArray(Integer.reverseBytes(it.readInt()))
                it.seek(20)
                it.readFully(bytes)
                JSONObject(String(bytes, Charsets.UTF_8))
            }
            val nodos = glb.getJSONArray("nodes")
            val grupos = (0 until nodos.length()).map { nodos.getJSONObject(it) }.associateBy { it.optString("name") }
            for (id in edificios.keys) {
                val grupo = assertNotNull(grupos["Edificio_$id"])
                assertTrue(grupo.getJSONArray("children").length() > 0)
            }
        }
        val sinUna = salas.drop(1).mapNotNull { it.desde.interior }.toSet()
        assertEquals(salas.drop(1).map { it.id }.toSet(), paradas.conSalas(sinUna).entradasPorEdificio()
            .values.flatten().map { it.id }.toSet())
    }

    @Test
    fun todosLosPasillosRealesSePuedenRecorrerEnAmbosSentidos() {
        val interiores = guion().filter { it.desde.interior != null }
        assertTrue(interiores.isNotEmpty())
        for (sala in interiores) {
            val acceso = assertNotNull(sala.entrada, sala.id)
            assertNotNull(acceso.etiqueta)
            val guia = acceso.paseo
            assertTrue(guia.tramos.any { it.contiene(guia.inicio) })
            assertEquals(guia.inicio, Caminata(sala, false).camara(0).ojo)
            for (tramo in guia.tramos) {
                for ((a, b) in listOf(tramo.a to tramo.b, tramo.b to tramo.a)) {
                    val final = guia.desplazar(a, b.x - a.x, b.z - a.z)
                    assertEquals(b.x, final.x, .0001, sala.id)
                    assertEquals(b.y, final.y, .0001, sala.id)
                    assertEquals(b.z, final.z, .0001, sala.id)
                }
            }
        }
    }

    @Test
    fun bordesRedondeadosDeslizanYNoSeCruzanMurosDelgadosNiPisos() {
        val origen = PuntoEntorno(0.0, 1.6, 0.0)
        val galeria = TramoInterior(origen, origen.copy(z = -5.0), .45)
        val superior = TramoInterior(origen.copy(y = 4.6), origen.copy(x = 3.0, y = 4.6), .45)
        val contigua = TramoInterior(origen.copy(x = .916), origen.copy(x = .916, z = -5.0), .45)
        val guia = PaseoInterior(origen, 0.0, listOf(galeria, superior, contigua))
        val contraMuro = guia.desplazar(origen, 4.0, 0.0)
        assertEquals(.45, contraMuro.x, .0001)
        assertEquals(1.6, contraMuro.y)
        val desliza = guia.desplazar(contraMuro, .93, -4.0)
        assertEquals(.45, desliza.x, .0001)
        assertEquals(-4.0, desliza.z, .0001)
        val extremo = guia.desplazar(desliza, 1.0, -2.0)
        assertEquals(.45, hypot(extremo.x, extremo.z + 5.0), .0001)
        assertTrue(extremo.x < desliza.x)
        assertTrue(extremo.z < -5.0)
        val arriba = guia.desplazar(superior.a, 1.3, 0.0)
        assertEquals(4.6, arriba.y)
        assertEquals(1.3, arriba.x, .0001)
    }

    @Test
    fun girarCaminarEnDiagonalYReiniciarConservanLaTomaGuiadaEnPausa() {
        val r = ReproductorRecorrido(leerParadas(ejemplo))
        r.actualizar(0)
        r.actualizar(4_000_000_000L)
        r.pausar()
        val toma = r.camara()
        val libre = Caminata(r.parada, desdeRecorrido = true)
        val inicio = libre.camara(0)
        assertEquals("sala", inicio.interior)
        assertEquals(2.0, inicio.objetivo.z, .0001)
        libre.mover(1.0, 1.0)
        val p = libre.camara(50_000_000L).ojo
        assertEquals(.095, hypot(p.x - inicio.ojo.x, p.z - inicio.ojo.z), .0001)
        libre.detener()
        libre.mirar(PI / 2, 2.0 * PI)
        val giro = libre.camara(4_500_000_000L)
        assertEquals(p, giro.ojo)
        assertTrue(giro.objetivo.x > p.x && giro.objetivo.y > p.y)
        libre.paso(0.0, .3)
        val derecha = libre.camara(4_600_000_000L)
        assertEquals(p.x + .3, derecha.ojo.x, .0001)
        libre.reiniciar()
        assertEquals(inicio, libre.camara(5_000_000_000L))
        r.actualizar(15_000_000_000L)
        assertFalse(r.reproduciendo)
        assertEquals(toma, r.camara())
    }

    @Test
    fun informaAlAlcanzarElLimiteYDetieneElMandoAlInterrumpir() {
        val libre = Caminata(leerParadas(ejemplo).last(), false)
        libre.paso(1.0, 0.0)
        assertFalse(libre.enLimite)
        libre.paso(.14, 0.0)
        assertTrue(libre.enLimite)
        libre.mover(-1.0, 0.0)
        libre.camara(0)
        val regreso = libre.camara(8_000_000_000L)
        assertFalse(libre.enLimite)
        // Un cuadro tardío no permite recorrer varios metros de golpe.
        assertEquals(11.0 - .08 * 1.9, regreso.ojo.x, .0001)
        libre.detener()
        assertEquals(regreso, libre.camara(8_250_000_000L))
    }

    @Test
    fun losRotulosCercanosConservanSuDestinoYSeOmitenLosFueraDeVista() {
        val rotulos = colocarRotulos(listOf(
            "E" to Offset(140f, 314f), "G" to Offset(152f, 327f), "C" to null, "F" to Offset(-80f, 314f),
        ), IntSize(360, 720), 1f)
        assertEquals(2, rotulos.size)
        assertTrue((rotulos[0].centro - rotulos[1].centro).getDistance() >= 32f)
        for (r in rotulos) assertEquals(r.edificio, rotulos.tocado(r.centro, 1f))
        assertNull(rotulos.tocado(Offset(190f, 80f), 1f))
    }
}
