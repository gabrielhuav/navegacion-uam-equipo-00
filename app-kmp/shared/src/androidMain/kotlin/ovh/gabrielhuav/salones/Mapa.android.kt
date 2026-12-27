package ovh.gabrielhuav.salones

import android.graphics.BitmapFactory
import android.net.http.HttpResponseCache
import android.widget.Toast
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTransformGestures
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.TextButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.Matrix
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.File
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URI
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.log2
import kotlin.math.pow
import kotlin.math.roundToInt

/** Descarga una tesela; si falla, lanza la excepción con el motivo. */
private fun descargar(url: String): ImageBitmap {
    val conexion = URI.create(url).toURL().openConnection() as HttpURLConnection
    conexion.connectTimeout = 8_000
    conexion.readTimeout = 8_000
    conexion.useCaches = true
    conexion.setRequestProperty("User-Agent", "SalonesUAM (ovh.gabrielhuav.salones; +https://gabrielhuav.github.io/navegacion-uam-equipo-00/)")
    try {
        if (conexion.responseCode != 200) error("HTTP ${conexion.responseCode}")
        // Leer hasta el final permite a HttpResponseCache guardar la respuesta completa.
        val bytes = conexion.inputStream.use { it.readBytes() }
        return BitmapFactory.decodeByteArray(bytes, 0, bytes.size)?.asImageBitmap()
            ?: error("la imagen no se pudo leer")
    } finally {
        conexion.disconnect()
    }
}

/** Tinte del plano de noche: multiplica cada color por un azul oscuro. */
private val NOCHE = ColorFilter.tint(Color(0xFF4A5680), BlendMode.Modulate)

/** El plano 2D del campus y dónde va, leídos de los assets que copia Gradle desde campus/. */
private data class PlanoCampus(val imagen: ImageBitmap, val geo: Georreferencia)

/**
 * Transforma del píxel del PNG a la pantalla. Los vectores de las dos aristas
 * pueden formar un ángulo distinto de 90° en la proyección de las teselas.
 */
internal fun matrizPlano(geo: Georreferencia, enPantalla: (Ubicacion) -> Offset): Matrix {
    val origen = enPantalla(geo.superiorIzquierda)
    val derecha = (enPantalla(geo.superiorDerecha) - origen) / geo.ancho.toFloat()
    val abajo = (enPantalla(geo.inferiorIzquierda) - origen) / geo.alto.toFloat()
    return Matrix().apply {
        this[0, 0] = derecha.x
        this[0, 1] = derecha.y
        this[1, 0] = abajo.x
        this[1, 1] = abajo.y
        this[3, 0] = origen.x
        this[3, 1] = origen.y
    }
}

/**
 * En Android, el mapa se arma con las teselas del proveedor y se dibuja en un Canvas de Compose,
 * sin WebView ni JavaScript. Se arrastra con un dedo y se acerca o aleja con dos, como en Flutter.
 * Pasado el zoom máximo del proveedor, se agrandan las teselas de su último nivel.
 *
 * El plano del campus es una sola imagen: sus esquinas (latitud y longitud) se pasan a pantalla
 * con `posicionEnTeselas` y `enPantalla`, igual que la ruta y el marcador. Las tres esquinas determinan el ajuste afín.
 */
@Composable
actual fun Mapa(centro: Ubicacion, marcador: Ubicacion?, proveedor: Int, centrar: Int, conTeselas: Boolean, noche: Boolean, sede: Unidad, conMarca: Boolean, ruta: Ruta?, modifier: Modifier, red: Red?) {
    val contexto = LocalContext.current.applicationContext
    val activos = contexto.assets
    val colorRuta = MaterialTheme.colorScheme.primary
    // El plano de la unidad; sin carpeta (aún sin croquis) no hay plano y se dibuja el cuadro «En desarrollo…».
    // Sin marca (modo desarrollador): el plano que el editor exportó sin «copyright @gabrielhuav».
    val plano = remember(sede, conMarca) {
        if (sede.carpeta == null) null else runCatching {
            PlanoCampus(
                activos.open("campus/${sede.carpeta}/" + if (conMarca) "plano_2d.png" else "plano_2d_sin_marca.png").use { BitmapFactory.decodeStream(it).asImageBitmap() },
                leerGeorreferencia(activos.open("campus/${sede.carpeta}/georreferencia.json").use { it.readBytes().decodeToString() }),
            )
        }.getOrNull()
    }
    val andadores = remember(sede, plano, red, conTeselas) {
        if (sede == Unidad.IZTAPALAPA && !conTeselas && plano != null && red != null) {
            ProyeccionPlano(plano.geo).andadores(red)
        } else null
    }
    val p = PROVEEDORES[proveedor]
    var tamano by remember { mutableStateOf(IntSize.Zero) }
    var zoom by remember(centrar) { mutableStateOf(ZOOM.toFloat()) }
    var desplazamiento by remember(centro, centrar) { mutableStateOf(Offset.Zero) } // del centro del mapa respecto al de la pantalla
    val teselas = remember(proveedor) { mutableStateMapOf<Triple<Int, Int, Int>, ImageBitmap>() }
    val pedidas = remember(proveedor) { mutableSetOf<Triple<Int, Int, Int>>() }
    var falla by remember(proveedor) { mutableStateOf(false) }
    val alcance = rememberCoroutineScope()
    val densidad = LocalDensity.current.density

    // Solo al trazar o cambiar el tamaño. Un gesto, «UAM» o «Ubicarme» conserva su efecto después.
    LaunchedEffect(ruta, tamano) {
        if (ruta != null && ruta.puntos.isNotEmpty() && tamano.width > 0 && tamano.height > 0) {
            val (nivelRuta, ajuste) = encuadreMapa(ruta.puntos, centro, tamano, densidad, sede == Unidad.AZCAPOTZALCO)
            zoom = nivelRuta
            desplazamiento = ajuste
        }
    }

    // Nivel de teselas que se descarga y a qué tamaño se dibuja cada una con el zoom actual.
    val nivel = zoom.roundToInt().coerceAtMost(p.zoomMaximo)
    val lado = with(LocalDensity.current) { 256.dp.toPx() } * 2f.pow(zoom - nivel)
    val (fx, fy) = posicionEnTeselas(centro, nivel)
    val enMedio = Offset(tamano.width / 2f, tamano.height / 2f) + desplazamiento
    fun enPantalla(x: Double, y: Double) = enMedio + Offset(((x - fx) * lado).toFloat(), ((y - fy) * lado).toFloat())
    fun enPantalla(u: Ubicacion) = posicionEnTeselas(u, nivel).let { (x, y) -> enPantalla(x, y) }

    // Las teselas que se ven; cada una se descarga una sola vez.
    val n = 1 shl nivel
    val visibles = if (tamano == IntSize.Zero || !conTeselas) emptyList() else {
        val xs = floor(fx - enMedio.x / lado).toInt()..floor(fx + (tamano.width - enMedio.x) / lado).toInt()
        val ys = floor(fy - enMedio.y / lado).toInt()..floor(fy + (tamano.height - enMedio.y) / lado).toInt()
        xs.flatMap { x -> ys.map { y -> Triple(nivel, x, y) } }.filter { it.second in 0 until n && it.third in 0 until n }
    }
    LaunchedEffect(proveedor, visibles) {
        if (visibles.isEmpty()) return@LaunchedEffect
        // La caché HTTP del proceso respeta las cabeceras del servidor y revalida las teselas vencidas.
        if (HttpResponseCache.getInstalled() == null) {
            try {
                withContext(Dispatchers.IO) {
                    HttpResponseCache.install(File(contexto.cacheDir, "http"), 32L * 1024 * 1024)
                }
            } catch (_: IOException) {
                // Sin espacio para la caché, evitar descargas repetidas. El plano local sigue disponible.
                falla = true
                return@LaunchedEffect
            }
        }
        visibles.filter { pedidas.add(it) }.forEach { t ->
            alcance.launch(Dispatchers.IO) {
                runCatching { descargar(urlTesela(p, t.second, t.third, t.first)) }
                    .onSuccess { teselas[t] = it }
                    .onFailure { falla = true }
            }
        }
    }

    Box(
        modifier
            .background(if (conTeselas) Color(0xFFE8E8E8) else MaterialTheme.colorScheme.surfaceContainer)
            .onSizeChanged { tamano = it }
            .pointerInput(centro, centrar) {
                detectTransformGestures { _, arrastre, escala, _ ->
                    val nuevo = (zoom + log2(escala)).coerceIn(3f, 19f)
                    desplazamiento = desplazamiento * 2f.pow(nuevo - zoom) + arrastre // acerca hacia el centro de la pantalla
                    zoom = nuevo
                }
            },
    ) {
        Canvas(Modifier.fillMaxSize()) {
            if (conTeselas) teselas.forEach { (t, imagen) ->
                if (t.first != nivel) return@forEach
                val esquina = enPantalla(t.second.toDouble(), t.third.toDouble())
                drawImage(
                    image = imagen,
                    dstOffset = IntOffset(esquina.x.roundToInt(), esquina.y.roundToInt()),
                    dstSize = IntSize(lado.roundToInt() + 1, lado.roundToInt() + 1),
                )
            }
            plano?.let { (imagen, geo) ->
                withTransform({ transform(matrizPlano(geo, ::enPantalla)) }) {
                    // De noche, el plano se oscurece con un tono azul.
                    drawImage(imagen, alpha = if (conTeselas) 0.85f else 1f, colorFilter = if (noche) NOCHE else null)
                    if (andadores != null) dibujarAndadores(andadores, noche)
                }
            }
            if (sede.carpeta == null) {
                // Cuadro del color de la unidad, de 240 m de lado, centrado en ella: sólo marca dónde está.
                val grados = 120.0 / 111_320.0
                val esquina = enPantalla(Ubicacion(sede.centro.latitud + grados, sede.centro.longitud - grados / cos(sede.centro.latitud * PI / 180)))
                val opuesta = enPantalla(Ubicacion(sede.centro.latitud - grados, sede.centro.longitud + grados / cos(sede.centro.latitud * PI / 180)))
                val tam = Size(opuesta.x - esquina.x, opuesta.y - esquina.y)
                drawRect(sede.color.copy(alpha = 0.18f), esquina, tam)
                drawRect(sede.color, esquina, tam, style = Stroke(3.dp.toPx()))
                val pincel = android.graphics.Paint().apply {
                    color = sede.color.toArgb()
                    textSize = 20.dp.toPx()
                    textAlign = android.graphics.Paint.Align.CENTER
                    isFakeBoldText = true
                    isAntiAlias = true
                }
                val medio = (esquina + opuesta) / 2f
                drawContext.canvas.nativeCanvas.drawText("En desarrollo…", medio.x, medio.y, pincel)
            }
            // La ruta: una línea gruesa del color de la app con borde blanco; inicio verde y destino del color de la app.
            ruta?.takeIf { it.puntos.size >= 2 }?.let { r ->
                val camino = Path().apply {
                    r.puntos.map { enPantalla(it) }.forEachIndexed { i, p -> if (i == 0) moveTo(p.x, p.y) else lineTo(p.x, p.y) }
                }
                drawPath(camino, Color.White, style = Stroke(9.dp.toPx(), cap = StrokeCap.Round, join = StrokeJoin.Round))
                drawPath(camino, colorRuta, style = Stroke(6.dp.toPx(), cap = StrokeCap.Round, join = StrokeJoin.Round))
                drawCircle(Color(0xFF2E7D32), radius = 7.dp.toPx(), center = enPantalla(r.puntos.first()))
                drawCircle(Color.White, radius = 9.dp.toPx(), center = enPantalla(r.puntos.last()))
                drawCircle(colorRuta, radius = 7.dp.toPx(), center = enPantalla(r.puntos.last()))
            }
            marcador?.let {
                val punto = enPantalla(it)
                drawCircle(Color.White, radius = 12.dp.toPx(), center = punto)
                drawCircle(Color(0xFF1A73E8), radius = 9.dp.toPx(), center = punto)
            }
        }
        if (conTeselas) {
            CreditoMapa(p, falla, Modifier.align(Alignment.BottomStart).safeDrawingPadding().padding(end = 132.dp))
        } else {
            Text(
                "Plano 2D aproximado del campus",
                modifier = Modifier.align(Alignment.BottomStart).safeDrawingPadding().padding(end = 132.dp)
                    .background(MaterialTheme.colorScheme.surface.copy(alpha = 0.8f)).padding(6.dp),
                color = MaterialTheme.colorScheme.onSurface,
            )
        }
    }
}

/** El crédito sigue disponible aunque falte una tesela o se quite la marca de la maqueta. */
@Composable
private fun CreditoMapa(p: Proveedor, falla: Boolean, modifier: Modifier) {
    val contexto = LocalContext.current
    val navegador = LocalUriHandler.current
    val fondo = Modifier.background(MaterialTheme.colorScheme.surface.copy(alpha = 0.94f))
    val enlace = when {
        "/MapServer/tile/" in p.teselas -> p.teselas.substringBefore("/tile/")
        "openstreetmap.fr/" in p.teselas -> "https://www.openstreetmap.fr/open-data/"
        "opentopomap.org/" in p.teselas -> "https://opentopomap.org/about"
        else -> "https://www.openstreetmap.org/copyright"
    }
    val credito = when (p.nombre) {
        "OSM Humanitario" -> "© OpenStreetMap contributors\nHOT · OpenStreetMap France"
        "CyclOSM" -> "© OpenStreetMap contributors\nCyclOSM · OpenStreetMap France"
        "OpenTopoMap" -> "© OpenStreetMap contributors\nSRTM · OpenTopoMap (CC BY-SA)"
        else -> p.credito
    }
    Column(modifier) {
        if (falla) {
            Text(
                "Faltan imágenes. Prueba otro mapa o usa 2D.",
                Modifier.padding(bottom = 44.dp).then(fondo).padding(6.dp),
                color = MaterialTheme.colorScheme.onSurface,
                style = MaterialTheme.typography.bodySmall,
            )
        }
        if ("/MapServer/tile/" in p.teselas) {
            CreditoEsri(p, enlace, fondo)
        } else Text(
            credito,
            modifier = fondo.clickable(onClickLabel = "Consultar créditos de ${p.nombre}") {
                try {
                    navegador.openUri(enlace)
                } catch (_: IllegalArgumentException) {
                    Toast.makeText(contexto, enlace, Toast.LENGTH_LONG).show()
                }
            }.padding(horizontal = 6.dp, vertical = 2.dp),
            color = MaterialTheme.colorScheme.onSurface,
            style = MaterialTheme.typography.labelSmall,
            textDecoration = TextDecoration.Underline,
        )
    }
}

/** El crédito permanece visible. En pantallas pequeñas la lista de fuentes se puede ampliar. */
@Composable
private fun CreditoEsri(proveedor: Proveedor, servicio: String, fondo: Modifier) {
    val navegador = LocalUriHandler.current
    val contexto = LocalContext.current
    var abierto by remember(servicio) { mutableStateOf(false) }
    var fuentes by remember(servicio) { mutableStateOf(fuentesEsri(servicio)) }
    fun abrir(url: String) {
        try {
            navegador.openUri(url)
        } catch (_: IllegalArgumentException) {
            Toast.makeText(contexto, url, Toast.LENGTH_LONG).show()
        }
    }
    Text(
        "Powered by Esri · Fuentes",
        modifier = fondo.clickable(onClickLabel = "Mostrar proveedores de ${proveedor.nombre}") {
            abierto = true
        }.padding(horizontal = 6.dp, vertical = 4.dp),
        color = MaterialTheme.colorScheme.onSurface,
        style = MaterialTheme.typography.labelSmall,
        textDecoration = TextDecoration.Underline,
    )
    if (!abierto) return
    // Los metadatos del servicio son públicos e independientes de la posición del usuario.
    // Si no hay conexión, el diálogo conserva la lista integrada en la aplicación.
    LaunchedEffect(servicio) {
        val actual = withContext(Dispatchers.IO) {
            runCatching {
                val conexion = URI.create("$servicio?f=json").toURL().openConnection() as HttpURLConnection
                conexion.connectTimeout = 5_000
                conexion.readTimeout = 5_000
                conexion.useCaches = true
                try {
                    val respuesta = conexion.inputStream.bufferedReader().use { it.readText() }
                    JSONObject(respuesta).optString("copyrightText")
                        .removePrefix("Sources:").removePrefix("Source:").trim()
                        .takeIf { it.isNotBlank() && it.length <= 4096 && it.contains("Esri") }
                } finally {
                    conexion.disconnect()
                }
            }.getOrNull()
        }
        if (actual != null) fuentes = actual
    }
    AlertDialog(
        onDismissRequest = { abierto = false },
        title = { Text(proveedor.nombre) },
        text = {
            Column(Modifier.verticalScroll(rememberScrollState())) {
                Text("Powered by Esri", Modifier.clickable { abrir("https://www.esri.com/") }.padding(vertical = 8.dp),
                    color = MaterialTheme.colorScheme.primary, textDecoration = TextDecoration.Underline)
                Text("Sources: $fuentes")
                TextButton(onClick = { abrir(servicio) }) { Text("Ver servicio y créditos originales") }
            }
        },
        confirmButton = { TextButton(onClick = { abierto = false }) { Text("Cerrar") } },
    )
}
