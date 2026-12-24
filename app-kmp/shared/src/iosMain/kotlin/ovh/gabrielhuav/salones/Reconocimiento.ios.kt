package ovh.gabrielhuav.salones

import kotlinx.cinterop.ExperimentalForeignApi
import platform.Foundation.NSBundle
import platform.Foundation.NSData
import platform.Foundation.NSJSONSerialization
import platform.Foundation.NSNumber
import platform.Foundation.dataWithContentsOfFile
import kotlin.math.roundToInt

private const val DIMENSION = 2048

data class EstadoReconocimientoIOS(
    val clase: String,
    val puntaje: Float,
    val umbral: Float,
    val resultado: Reconocido?,
)

class GaleriaReconocimientoIOS internal constructor(
    private val galeria: Galeria,
    val edificioObjetivo: String,
    val objetivo: Ubicacion,
) {
    private val votacion = Votacion(galeria)

    fun registrar(vectores: List<FloatArray>, momento: Long): EstadoReconocimientoIOS? = runCatching {
        votacion.agregar(galeria.puntajes(vectores))
        val (clase, puntaje) = checkNotNull(votacion.mejor())
        EstadoReconocimientoIOS(clase, puntaje, galeria.umbral(clase), votacion.resultado(momento))
    }.getOrNull()

    fun descripcionLado(ubicacion: Ubicacion?): String? {
        val desde = ubicacion ?: return "Activa la ubicación para saber desde qué lado lo ves."
        val angulo = rumbo(objetivo, desde)
        val lado = ladoDe(angulo)
        val distancia = distanciaMetros(desde, objetivo).roundToInt()
        return "Lo ves desde el lado $lado (${angulo.roundToInt()}°), a $distancia m."
    }
}

fun cargarGaleriaIOS(sede: Unidad): GaleriaReconocimientoIOS? = runCatching {
    val reconocedor = checkNotNull(reconocedorDe(sede))
    val json = leerJson("reconocimiento/${reconocedor.prefijo}_vision.json")
    require(json["revision"].numero().toInt() == 1)
    val clases = json.lista("clases").map { it as String }
    val referencias = json.objeto("prototipos")
    val prototipos = clases.associateWith { clase -> referencias.lista(clase).map { it.vector() } }
    val idsFoto = json.objeto("identificadores_foto")
    val fotos = clases.associateWith { clase -> idsFoto.lista(clase).map { it as String } }
    val ids = json.objeto("destinos")
    val destinos = clases.mapNotNull { clase -> (ids[clase] as? String)?.let { clase to it } }.toMap()
    val red = checkNotNull(cargarRedIOS(sede))
    val idObjetivo = destinos.getValue(reconocedor.objetivo)
    require(destinos.values.all { id -> red.destinos.any { it.id == id } })
    val nodo = red.destinos.first { it.id == idObjetivo }.nodo
    val objetivo = red.nodos.getValue(nodo).lugar
    require(json["vistas"].numero().toInt() == 1)
    val galeria = Galeria(
        clases, prototipos, destinos, json["umbral"].numero().toFloat(),
        umbrales = json.mapaNumerico("umbrales"),
        agrupacion = AgrupacionReferencias.FOTOS,
        identificadoresFoto = fotos,
        k = json["k"].numero().toInt(),
        margenGeneral = json["margen"].numero().toFloat(),
        margenes = json.mapaNumerico("margenes"),
    )
    GaleriaReconocimientoIOS(galeria, reconocedor.objetivo, objetivo)
}.getOrNull()

@OptIn(ExperimentalForeignApi::class)
private fun leerJson(ruta: String): Map<*, *> {
    val recursos = checkNotNull(NSBundle.mainBundle.resourcePath)
    val datos = checkNotNull(NSData.dataWithContentsOfFile("$recursos/$ruta"))
    return NSJSONSerialization.JSONObjectWithData(datos, options = 0u, error = null) as Map<*, *>
}

private fun Map<*, *>.lista(clave: String) = this[clave] as List<*>
private fun Map<*, *>.objeto(clave: String) = this[clave] as Map<*, *>
private fun Any?.numeroOpcional(): Double? = when (this) {
    is Number -> toDouble()
    is NSNumber -> doubleValue
    else -> null
}

private fun Any?.numero() = checkNotNull(numeroOpcional())

private fun Any?.vector(): FloatArray {
    val valores = this as List<*>
    require(valores.size == DIMENSION)
    return FloatArray(DIMENSION) { valores[it].numero().toFloat() }
}

private fun Map<*, *>.mapaNumerico(clave: String): Map<String, Float> =
    (this[clave] as? Map<*, *>)?.entries?.associate { (k, v) -> (k as String) to v.numero().toFloat() }.orEmpty()
