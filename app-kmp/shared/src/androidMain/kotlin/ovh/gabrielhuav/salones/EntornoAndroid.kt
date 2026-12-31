package ovh.gabrielhuav.salones

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import java.util.Calendar
import java.util.TimeZone
import kotlin.math.floor
import kotlin.math.hypot

internal data class PuntoEntorno(val x: Double, val y: Double, val z: Double)

internal class EntornoAndroid(datos: JSONObject) {
    val lamparas = datos.getJSONArray("lamparas").listas { fila ->
        PuntoEntorno(fila.getDouble(0), fila.getDouble(1), fila.getDouble(2))
    }
    val metrobus = datos.optJSONObject("metrobus")?.let(::MetrobusAndroid)

    companion object {
        fun leer(contexto: Context, sede: Unidad): EntornoAndroid? = runCatching {
            val datos = contexto.assets.open("campus/${sede.carpeta}/entorno-movil.json")
                .bufferedReader().use { JSONObject(it.readText()) }
            EntornoAndroid(datos)
        }.getOrNull()
    }
}

private fun <T> JSONArray.listas(convertir: (JSONArray) -> T): List<T> =
    List(length()) { convertir(getJSONArray(it)) }

internal class MetrobusAndroid(datos: JSONObject) {
    private val duracion = datos.getDouble("duracion")
    private val reloj = Calendar.getInstance(TimeZone.getTimeZone("America/Mexico_City"))
    private val carriles = listOf("aVilla", "aRosario").map { nombre ->
        val puntos = datos.getJSONObject("caminos").getJSONArray(nombre).listas { p -> p.getDouble(0) to p.getDouble(1) }
        val horas = datos.getJSONObject("horarios").getJSONArray(nombre).listas { p -> p.getInt(0) to p.getInt(1) }
        Carril(puntos, horas)
    }

    fun posiciones(frecuencia: Int, msDesdeDemo: Long?): List<Autobus> {
        if (frecuencia < 2) return emptyList()
        val demo = msDesdeDemo?.let { .078 + it / (1000 * duracion) }
        if (demo != null && demo < 1) return listOf(carriles[1].autobus(demo))
        reloj.timeInMillis = System.currentTimeMillis()
        val dia = reloj.get(Calendar.DAY_OF_WEEK) - 1
        val minuto = reloj.get(Calendar.HOUR_OF_DAY) * 60 + reloj.get(Calendar.MINUTE) +
            reloj.get(Calendar.SECOND) / 60.0 + reloj.get(Calendar.MILLISECOND) / 60_000.0
        return carriles.mapIndexedNotNull { indice, carril ->
            carril.progreso(dia, minuto, duracion / 60, frecuencia, indice * frecuencia / 2.0)?.let(carril::autobus)
        }
    }

    internal data class Autobus(val centro: Pair<Double, Double>, val frente: Pair<Double, Double>)

    private class Carril(val puntos: List<Pair<Double, Double>>, val horario: List<Pair<Int, Int>>) {
        private val distancias = puntos.zipWithNext { a, b -> hypot(b.first - a.first, b.second - a.second) }
        private val longitud = distancias.sum()

        fun progreso(dia: Int, minuto: Double, duracion: Double, frecuencia: Int, desfase: Double): Double? {
            val anterior = minuto < horario[dia].first
            val (inicio, fin) = horario[if (anterior) (dia + 6) % 7 else dia]
            val ahora = minuto + if (anterior) 1440 else 0
            val partida = inicio + desfase
            if (ahora < partida || ahora >= fin + duracion) return null
            val ultimo = if (ahora >= fin) fin.toDouble() else partida + frecuencia * floor((ahora - partida) / frecuencia)
            return ((ahora - ultimo) / duracion).takeIf { it in 0.0..<1.0 }
        }

        fun autobus(progreso: Double): Autobus {
            var distancia = progreso * longitud
            val indice = distancias.indexOfFirst { tramo ->
                if (distancia <= tramo) true else {
                    distancia -= tramo
                    false
                }
            }.coerceAtLeast(0)
            val a = puntos[indice]
            val b = puntos[indice + 1]
            val dx = (b.first - a.first) / distancias[indice]
            val dz = (b.second - a.second) / distancias[indice]
            val centro = (a.first + dx * distancia) to (a.second + dz * distancia)
            return Autobus(centro, (centro.first + 8 * dx) to (centro.second + 8 * dz))
        }
    }
}
