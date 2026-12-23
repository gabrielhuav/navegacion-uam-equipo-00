package ovh.gabrielhuav.salones

import kotlinx.cinterop.ExperimentalForeignApi
import kotlinx.cinterop.readBytes
import platform.Foundation.NSBundle
import platform.Foundation.NSData
import platform.Foundation.dataWithContentsOfFile

private val redesIOS by lazy {
    Unidad.entries.mapNotNull { sede -> cargarRedEmpaquetada(sede)?.let { sede to it } }.toMap()
}

fun cargarRedIOS(sede: Unidad): Red? = redesIOS[sede]

@OptIn(ExperimentalForeignApi::class)
private fun cargarRedEmpaquetada(sede: Unidad): Red? {
    val carpeta = sede.carpeta ?: return null
    val recursos = NSBundle.mainBundle.resourcePath ?: return null
    val archivo = NSData.dataWithContentsOfFile("$recursos/campus/$carpeta/rutas.json") ?: return null
    val datos = archivo.bytes?.readBytes(archivo.length.toInt()) ?: return null
    return runCatching { leerRed(datos.decodeToString()) }.getOrNull()
}

data class ResultadoRutaIOS(val ruta: Ruta?, val texto: String)

/** La misma red y las mismas decisiones de ruta que la pantalla Android. */
fun calcularRutaIOS(red: Red, desde: Destino?, hasta: Destino, ubicacion: Ubicacion?): ResultadoRutaIOS {
    val calculada = if (desde != null) {
        red.rutaMasCorta(desde.nodo, hasta.nodo)?.let { it to false }
    } else {
        ubicacion?.let { red.rutaDesde(it, hasta) }
    }
    if (calculada == null) {
        val aviso = if (desde == null) "No se pudo trazar desde tu ubicación. Elige un acceso como origen."
                    else "No hay camino hacia ${hasta.nombre}."
        return ResultadoRutaIOS(null, aviso)
    }

    val (ruta, porAcceso) = calculada
    val texto = buildString {
        if (ruta.metros < 0.5) append("Ya estás en el punto de llegada.")
        else append("Ruta a ${hasta.nombre} · ${ruta.metros.toInt()} m · ${ruta.minutos} min a pie")
        if (porAcceso) {
            val puerta = red.destinos.find { it.id == ruta.inicioAcceso }?.nombre
            append("\nInicio en ${puerta ?: "el acceso más cercano"}.")
        }
        if (ruta.incluyeEscaleras) append("\nEl recorrido incluye escaleras.")
        hasta.nivel?.let {
            append("\nLa línea llega a la entrada del edificio ${hasta.edificio}. El destino está en ${nombrePiso(it)}.")
        }
        hasta.referencia?.let { append("\n$it") }
    }
    return ResultadoRutaIOS(ruta, texto)
}

fun detallesDestinoIOS(destino: Destino): String? =
    destino.nivel?.let { "Edificio ${destino.edificio} · ${nombrePiso(it)}" }
