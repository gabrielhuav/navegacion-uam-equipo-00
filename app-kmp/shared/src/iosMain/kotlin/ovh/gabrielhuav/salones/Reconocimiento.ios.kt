package ovh.gabrielhuav.salones

import kotlinx.cinterop.ExperimentalForeignApi
import platform.Foundation.NSBundle
import platform.Foundation.NSData
import platform.Foundation.NSJSONSerialization
import platform.Foundation.NSNumber
import platform.Foundation.dataWithContentsOfFile
import kotlin.math.roundToInt

private const val DIMENSION = 960

data class EstadoReconocimientoIOS(
    val clase: String,
    val puntaje: Float,
    val umbral: Float,
    val resultado: Reconocido?,
)

class GaleriaReconocimientoIOS internal constructor(
    private val galeria: Galeria,
    val corpus: CorpusReconocimiento,
    val edificioObjetivo: String,
    val objetivo: Ubicacion,
    private val ladosReferencia: List<String?>,
) {
    private val votacion = Votacion(galeria)
    val vistasConsulta: Int get() = galeria.vistasConsulta

    fun registrar(vectores: List<FloatArray>, momento: Long): EstadoReconocimientoIOS? = runCatching {
        votacion.agregar(galeria.puntajes(vectores))
        val (clase, puntaje) = checkNotNull(votacion.mejor())
        EstadoReconocimientoIOS(clase, puntaje, galeria.umbral(clase), votacion.resultado(momento))
    }.getOrNull()

    fun descripcionLado(ubicacion: Ubicacion?): String? {
        if (corpus != CorpusReconocimiento.ACTUAL) return null
        val desde = ubicacion ?: return "Activa la ubicación para saber desde qué lado lo ves."
        val angulo = rumbo(objetivo, desde)
        val lado = ladoDe(angulo)
        val distancia = distanciaMetros(desde, objetivo).roundToInt()
        val deEseLado = ladosReferencia.count { it == lado } / 3
        val conGps = ladosReferencia.count { it != null } / 3
        return "Lo ves desde el lado $lado (${angulo.roundToInt()}°), a $distancia m. " +
            "Fotos de referencia de ese lado: $deEseLado de ${ladosReferencia.size / 3} ($conGps con GPS)."
    }
}

fun cargarGaleriaIOS(sede: Unidad, corpus: CorpusReconocimiento): GaleriaReconocimientoIOS? = runCatching {
    val reconocedor = checkNotNull(reconocedorDe(sede))
    val extras = leerJson("reconocimiento/${reconocedor.prefijo}_extras.json")
    val (latitud, longitud) = extras.lista("objetivo_lat_lon").map { it.numero() }
    val lados = if (corpus == CorpusReconocimiento.ACTUAL) {
        extras.lista("lados_objetivo").map { it as? String }
    } else emptyList()
    val json = leerJson(corpus.archivo(reconocedor))
    val clases = json.lista("clases").map { it as String }
    val referencias = json.objeto("prototipos")
    val prototipos = clases.associateWith { clase -> referencias.lista(clase).map { it.vector() } }
    val ids = json.objeto("destinos")
    val destinos = clases.mapNotNull { clase -> (ids[clase] as? String)?.let { clase to it } }.toMap()
    val umbral = json["umbral_no_se"].numero().toFloat()
    val galeria = if (corpus == CorpusReconocimiento.ACTUAL) {
        val umbralObjetivo = extras["umbral_objetivo"].numeroOpcional()?.toFloat()
        val umbrales = umbralObjetivo?.let { mapOf(reconocedor.objetivo to it) }.orEmpty()
        Galeria(clases, prototipos, destinos, umbral, umbrales)
    } else {
        val idsPermitidos = checkNotNull(cargarRedIOS(sede)).destinos.map { it.id }.toSet()
        require(destinos.values.all { it in idsPermitidos })
        val configuracion = json.objeto("configuracion")
        val identificadores = (json["identificadores_foto"] as? Map<*, *>)?.let { fotos ->
            clases.associateWith { clase -> fotos.lista(clase).map { it as String } }
        }.orEmpty()
        val agrupacion = when (configuracion["pooling"]) {
            "prototipos" -> AgrupacionReferencias.PROTOTIPOS
            "fotos" -> AgrupacionReferencias.FOTOS
            else -> error("Agrupación de referencias desconocida")
        }
        val transformacion = (configuracion["transformacion"] as? Map<*, *>)?.let {
            val media = it["media"] as? List<*>
            val escala = it["escala"] as? List<*>
            if (media == null && escala == null) null else TransformacionConsulta(media.vector(), escala.vector())
        }
        Galeria(
            clases, prototipos, destinos,
            configuracion["umbral"].numeroOpcional()?.toFloat() ?: umbral,
            configuracion.mapaNumerico("umbrales"), agrupacion, identificadores,
            configuracion["k"].numero().toInt(), configuracion["vistas_query"].numero().toInt(), transformacion,
            configuracion["margen"].numeroOpcional()?.toFloat() ?: 0f, configuracion.mapaNumerico("margenes"),
        )
    }
    GaleriaReconocimientoIOS(galeria, corpus, reconocedor.objetivo, Ubicacion(latitud, longitud), lados)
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
