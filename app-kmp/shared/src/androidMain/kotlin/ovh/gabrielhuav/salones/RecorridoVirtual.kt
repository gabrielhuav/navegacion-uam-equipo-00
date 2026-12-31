package ovh.gabrielhuav.salones

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import org.json.JSONObject
import kotlin.math.roundToLong

// Las coordenadas de una toma interior pertenecen al GLB de salas, sin georreferencia.
internal data class CamaraRecorrido(val ojo: PuntoEntorno, val objetivo: PuntoEntorno, val interior: String? = null)

internal data class ParadaRecorrido(
    val id: String, val titulo: String, val detalle: String,
    val inicio: Long, val fin: Long, // nanosegundos desde el comienzo
    val desde: CamaraRecorrido, val hasta: CamaraRecorrido,
    val entrada: EntradaInterior? = null,
)

internal fun leerParadas(json: String): List<ParadaRecorrido> {
    val datos = JSONObject(json)
    require(datos.get("version") == 1)
    val paradas = datos.getJSONArray("paradas")
    val etiquetas = datos.optJSONObject("etiquetas")
    require(paradas.length() > 0)
    val ids = mutableSetOf<String>()
    var fin = 0L
    return List(paradas.length()) { i ->
        val p = paradas.getJSONObject(i)
        fun texto(clave: String) = p.getString(clave).also { require(it.isNotBlank()) }
        val interior = if (p.has("interior")) texto("interior") else null
        fun camara(clave: String): CamaraRecorrido {
            val v = p.getJSONArray(clave)
            require(v.length() == 6)
            fun valor(j: Int) = (v.get(j) as Number).toDouble().also { require(it.isFinite()) }
            return CamaraRecorrido(
                PuntoEntorno(valor(0), valor(1), valor(2)),
                PuntoEntorno(valor(3), valor(4), valor(5)),
                interior,
            )
        }
        val id = texto("id")
        require(ids.add(id))
        val inicio = fin
        val segundos = (p.get("segundos") as Number).toDouble()
        require(segundos.isFinite() && segundos > 0)
        fin += (segundos * 1e9).roundToLong()
        require(fin > inicio)
        ParadaRecorrido(id, texto("titulo"), texto("detalle"), inicio, fin, camara("desde"), camara("hasta"),
            leerEntrada(p, interior, etiquetas))
    }
}

/** Si falta una sala, conservar el resto del guion sin dejar huecos en el reloj. */
internal fun List<ParadaRecorrido>.conSalas(disponibles: Set<String>): List<ParadaRecorrido> {
    var tiempo = 0L
    return mapNotNull { p ->
        val sala = p.desde.interior
        if (sala != null && sala !in disponibles) return@mapNotNull null
        val inicio = tiempo
        tiempo += p.fin - p.inicio
        p.copy(inicio = inicio, fin = tiempo)
    }
}

// Mismo ángulo vertical y curva de interpolación que campus/recorrido-visor.js.
internal fun fovRecorrido(aspecto: Double) = 54.0 + 15.0 * ((1 - aspecto) * 2).coerceIn(0.0, 1.0)

private fun suave(t: Double) = t * t * (3 - 2 * t)

/** Reloj controlado por los cuadros del visor. No se interpola entre edificios distintos. */
internal class ReproductorRecorrido(val paradas: List<ParadaRecorrido>) {
    val duracion = paradas.last().fin
    var tiempo by mutableLongStateOf(0L)
        private set
    var reproduciendo by mutableStateOf(true)
        private set
    private var ultimoCuadro: Long? = null
    val terminado get() = tiempo == duracion
    val indice get() = paradas.indexOfLast { it.inicio <= tiempo }
    val parada get() = paradas[indice]

    fun actualizar(cuadro: Long) {
        if (!reproduciendo) return
        ultimoCuadro?.let { tiempo += (cuadro - it).coerceIn(0L, duracion - tiempo) }
        ultimoCuadro = cuadro
        if (terminado) pausar()
    }

    fun pausar() {
        reproduciendo = false
        ultimoCuadro = null
    }

    fun alternar() {
        if (terminado) tiempo = 0L
        if (reproduciendo) pausar() else reproduciendo = true
    }

    fun saltar(paso: Int) {
        val destino = paradas.getOrNull(indice + paso) ?: return
        tiempo = destino.inicio
        ultimoCuadro = null
    }

    fun elegir(indice: Int) {
        pausar()
        saltar(indice - this.indice)
    }

    fun camara(): CamaraRecorrido {
        val p = parada
        val t = suave((tiempo - p.inicio).toDouble() / (p.fin - p.inicio))
        fun interpolar(a: PuntoEntorno, b: PuntoEntorno) = PuntoEntorno(
            a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t,
        )
        return CamaraRecorrido(
            interpolar(p.desde.ojo, p.hasta.ojo),
            interpolar(p.desde.objetivo, p.hasta.objetivo),
            p.desde.interior,
        )
    }

    fun fundido(): Float {
        if (!reproduciendo) return 0f
        val p = parada
        val entrada = if (p.inicio == 0L) Long.MAX_VALUE else tiempo - p.inicio
        val salida = if (p.fin == duracion) Long.MAX_VALUE else p.fin - tiempo
        return suave((1 - minOf(entrada, salida) / 350_000_000.0).coerceAtLeast(0.0)).toFloat()
    }
}
