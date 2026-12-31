package ovh.gabrielhuav.salones

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import org.json.JSONArray
import org.json.JSONObject
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.atan2
import kotlin.math.ceil
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.sin

/** El eje de cada pasillo ya contiene la altura de los ojos en metros del GLB de salas. */
internal data class TramoInterior(val a: PuntoEntorno, val b: PuntoEntorno, val radio: Double) {
    fun eje(x: Double, z: Double): PuntoEntorno {
        val dx = b.x - a.x
        val dz = b.z - a.z
        val largo2 = dx * dx + dz * dz
        val t = if (largo2 == 0.0) 0.0 else (((x - a.x) * dx + (z - a.z) * dz) / largo2).coerceIn(0.0, 1.0)
        return PuntoEntorno(a.x + t * dx, a.y + t * (b.y - a.y), a.z + t * dz)
    }

    fun contiene(p: PuntoEntorno, altura: Double = .25): Boolean {
        val c = eje(p.x, p.z)
        return hypot(c.x - p.x, c.z - p.z) <= radio + 1e-7 && abs(c.y - p.y) <= altura
    }
}

internal data class PaseoInterior(
    val inicio: PuntoEntorno, val rumbo: Double, val tramos: List<TramoInterior>,
) {
    /** En cada subpaso solo se admiten cápsulas que contienen el punto de partida.
     * La proyección sobre su borde deja deslizarse sin cruzar huecos ni subir al piso de arriba. */
    fun desplazar(desde: PuntoEntorno, dx: Double, dz: Double): PuntoEntorno {
        if (dx == 0.0 && dz == 0.0) return desde
        val n = ceil(hypot(dx, dz) / .05).toInt().coerceAtLeast(1)
        var p = desde
        repeat(n) {
            val x = p.x + dx / n
            val z = p.z + dz / n
            var mejor = p
            var recorte = Double.POSITIVE_INFINITY
            var distancia = Double.POSITIVE_INFINITY
            for (tramo in tramos) {
                if (!tramo.contiene(p)) continue
                val c = tramo.eje(x, z)
                if (abs(c.y - p.y) > .25) continue
                val d = hypot(x - c.x, z - c.z)
                val fuera = (d - tramo.radio).coerceAtLeast(0.0)
                if (fuera > recorte || fuera == recorte && d >= distancia) continue
                recorte = fuera
                distancia = d
                mejor = if (fuera == 0.0) PuntoEntorno(x, c.y, z) else {
                    val f = tramo.radio / d
                    PuntoEntorno(c.x + f * (x - c.x), c.y, c.z + f * (z - c.z))
                }
            }
            p = mejor
        }
        return p
    }
}

internal data class EntradaInterior(
    val edificio: String, val sala: String, val paseo: PaseoInterior, val etiqueta: PuntoEntorno?,
)

private fun JSONArray.numero(i: Int) = (get(i) as Number).toDouble().also { require(it.isFinite()) }
private fun JSONArray.punto(i: Int = 0) = PuntoEntorno(numero(i), numero(i + 1), numero(i + 2))

/** Un guion anterior o un pasillo incompleto aún permiten ver la toma guiada. */
internal fun leerEntrada(p: JSONObject, sala: String?, etiquetas: JSONObject?): EntradaInterior? {
    if (sala == null || !p.has("paseo")) return null
    return runCatching {
        val edificio = p.get("edificio") as String
        require(edificio.length == 1 && edificio[0] in 'A'..'Z')
        val datos = p.getJSONObject("paseo")
        val origen = datos.getJSONArray("inicio")
        require(origen.length() == 5)
        val inicio = origen.punto()
        val dx = origen.numero(3) - inicio.x
        val dz = origen.numero(4) - inicio.z
        require(hypot(dx, dz) > .01)
        val lista = datos.getJSONArray("tramos")
        val tramos = List(lista.length()) { i ->
            val v = lista.getJSONArray(i)
            require(v.length() == 7)
            TramoInterior(v.punto(), v.punto(3), v.numero(6)).also {
                require(it.radio > 0 && (it.a.x != it.b.x || it.a.z != it.b.z || it.a.y == it.b.y))
            }
        }
        require(tramos.any { it.contiene(inicio, altura = .05) })
        val etiqueta = runCatching {
            etiquetas?.optJSONArray(edificio)?.takeIf { it.length() == 3 }?.punto()
        }.getOrNull()
        EntradaInterior(edificio, sala, PaseoInterior(inicio, atan2(dx, -dz), tramos), etiqueta)
    }.getOrNull()
}

internal fun List<ParadaRecorrido>.entradasPorEdificio() =
    filter { it.entrada != null }.distinctBy { it.entrada?.sala }.groupBy { checkNotNull(it.entrada).edificio }

/** Cámara a pie. La manipulación recae en la interfaz y Filament recibe una toma inmutable. */
internal class Caminata(val parada: ParadaRecorrido, val desdeRecorrido: Boolean) {
    private val entrada = checkNotNull(parada.entrada)
    private val paseo = entrada.paseo
    private var ojo = paseo.inicio
    private var rumbo = paseo.rumbo
    private var elevacion = 0.0
    private var lateral = 0.0
    private var avance = 0.0
    private var ultimoCuadro: Long? = null
    var enLimite by mutableStateOf(false)
        private set

    fun reiniciar() {
        detener()
        ojo = paseo.inicio
        rumbo = paseo.rumbo
        elevacion = 0.0
    }

    fun mirar(giro: Double, altura: Double) {
        rumbo = (rumbo + giro) % (2 * PI)
        elevacion = (elevacion + altura).coerceIn(-1.28, 1.28)
    }

    fun mover(derecha: Double, delante: Double) {
        val escala = hypot(derecha, delante).coerceAtLeast(1.0)
        lateral = derecha / escala
        avance = delante / escala
    }

    fun detener() {
        mover(0.0, 0.0)
        ultimoCuadro = null
        enLimite = false
    }

    fun paso(derecha: Double, delante: Double) {
        val previo = ojo
        ojo = paseo.desplazar(
            ojo, derecha * cos(rumbo) + delante * sin(rumbo), derecha * sin(rumbo) - delante * cos(rumbo),
        )
        enLimite = hypot(derecha, delante) > .0001 && hypot(ojo.x - previo.x, ojo.z - previo.z) < .0001
    }

    fun camara(tiempo: Long): CamaraRecorrido {
        val dt = (tiempo - (ultimoCuadro ?: tiempo)).coerceIn(0L, 80_000_000L) / 1e9
        ultimoCuadro = tiempo
        if (dt > 0.0 && (lateral != 0.0 || avance != 0.0)) paso(lateral * 1.9 * dt, avance * 1.9 * dt)
        return CamaraRecorrido(
            ojo, PuntoEntorno(ojo.x + sin(rumbo) * cos(elevacion), ojo.y + sin(elevacion),
                ojo.z - cos(rumbo) * cos(elevacion)), entrada.sala,
        )
    }
}
