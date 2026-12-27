package ovh.gabrielhuav.salones

import android.Manifest
import android.annotation.SuppressLint
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Matrix
import android.hardware.GeomagneticField
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.os.Bundle
import android.os.SystemClock
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.camera.core.CameraSelector
import androidx.camera.core.ImageAnalysis
import androidx.camera.core.ImageProxy
import androidx.camera.core.Preview
import androidx.camera.lifecycle.ProcessCameraProvider
import androidx.camera.view.PreviewView
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.ContextCompat
import androidx.core.content.edit
import androidx.core.graphics.scale
import com.google.android.gms.location.LocationServices
import com.google.android.gms.location.Priority
import org.json.JSONObject
import org.tensorflow.lite.Interpreter
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.util.concurrent.Executors
import kotlin.math.abs
import kotlin.math.roundToInt
import kotlin.math.round

/**
 * Experimento, sólo en los campus con galería (ver [reconocedorDe]): la cámara trasera, el modelo TFLite y la votación de cuadros.
 * Todo ocurre en el teléfono: no se guardan ni se envían imágenes. Devuelve a [MainActivity] el edificio
 * reconocido (clase, destino, puntaje) cuando el usuario pulsa «Ir a este edificio».
 *
 * Si reconoce el Edificio T, muestra un indicador de edificio sobre la cámara.
 * Con la brújula y el GPS lo coloca hacia donde está el edificio y dice desde qué lado se le ve, y cuántas
 * fotos de referencia hay de ese lado (las que guardaron GPS en el entrenamiento).
 */
class ReconocerActivity : ComponentActivity(), SensorEventListener {

    private var texto by mutableStateOf("Cargando el modelo…")
    private var estable by mutableStateOf<Reconocido?>(null)
    private var rumboCamara by mutableStateOf<Double?>(null) // hacia dónde apunta la cámara (0 = norte)
    private var yo by mutableStateOf<Ubicacion?>(null)
    private var corpus by mutableStateOf(CorpusReconocimiento.ACTUAL)
    private var cargando by mutableStateOf(true)
    private var mostrarCorpus by mutableStateOf(false)
    @Volatile private var generacion = 0L
    @Volatile private var generacionPreparada = -1L
    @Volatile private var cerrando = false
    private val hilo = Executors.newSingleThreadExecutor()
    private var interprete: Interpreter? = null
    private lateinit var galeria: Galeria
    private lateinit var votacion: Votacion
    private var ultimo = 0L
    private var objetivo: Ubicacion? = null
    private var ladosReferencia: List<String?> = emptyList()
    private lateinit var sensores: SensorManager
    private lateinit var vista: PreviewView
    private var proveedorCamara: ProcessCameraProvider? = null
    private var camaraIniciada = false
    private val preferencias by lazy { getSharedPreferences("reconocimiento", MODE_PRIVATE) }

    private val sede by lazy { Unidad.desdeNombre(intent.getStringExtra("sede")) }
    // Sin galería propia (sólo pasa en la demo) se usa la de Azcapotzalco, para ver la playera de cualquier unidad.
    private val reconocedor by lazy { reconocedorDe(sede) ?: reconocedorDe(Unidad.AZCAPOTZALCO)!! }

    /** Sólo en la app de depuración: `adb shell am start … --ez demo true` simula reconocer el edificio objetivo (para el emulador). */
    private val demo by lazy {
        (applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE) != 0 && intent.getBooleanExtra("demo", false)
    }

    private val pedirCamara = registerForActivityResult(ActivityResultContracts.RequestPermission()) { si ->
        if (si) iniciarCamara() else texto = "Sin permiso de cámara: elige el destino en «Ruta»."
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)
        sensores = getSystemService(SENSOR_SERVICE) as SensorManager
        vista = PreviewView(this)
        corpus = if (reconocedorDe(sede) == null) CorpusReconocimiento.ACTUAL else
            CorpusReconocimiento.desdeId(preferencias.getString("corpus_${sede.name}", null))
        setContent {
            MaterialTheme(colorScheme = esquemaDeColor(sede, true)) {
                Box(Modifier.fillMaxSize()) {
                    AndroidView({ vista }, Modifier.fillMaxSize())
                    if (estable?.clase == reconocedor.objetivo) IndicadorEdificio()
                    Card(Modifier.align(Alignment.BottomCenter).safeDrawingPadding().padding(16.dp).fillMaxWidth()) {
                        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text("Reconocer edificio · experimento", style = MaterialTheme.typography.titleMedium)
                            Text("Las imágenes se analizan aquí, sin guardarlas ni enviarlas.", style = MaterialTheme.typography.bodySmall)
                            if (reconocedorDe(sede) != null) {
                                Box {
                                    OutlinedButton(enabled = !cargando, onClick = { mostrarCorpus = true }) {
                                        Text("Corpus: ${corpus.titulo} ▾")
                                    }
                                    DropdownMenu(expanded = mostrarCorpus, onDismissRequest = { mostrarCorpus = false }) {
                                        CorpusReconocimiento.entries.forEach { opcion ->
                                            DropdownMenuItem(text = { Text(opcion.titulo) }, onClick = {
                                                mostrarCorpus = false
                                                cambiarCorpus(opcion)
                                            })
                                        }
                                    }
                                }
                                if (corpus != CorpusReconocimiento.ACTUAL) Text(
                                    if (corpus == CorpusReconocimiento.COMBINADO)
                                        "En la prueba de Azcapotzalco, Actual dio mejores resultados. Esta opción solo confirma el Edificio T."
                                    else "En la prueba de Azcapotzalco, Actual dio mejores resultados.",
                                    style = MaterialTheme.typography.bodySmall,
                                )
                            }
                            Text(texto, style = MaterialTheme.typography.bodyMedium)
                            angulo()?.let { Text(it, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.primary) }
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                OutlinedButton(onClick = { finish() }) { Text("Cancelar") }
                                Button(enabled = !cargando && estable != null, onClick = { devolver() }) { Text("Ir a este edificio") }
                            }
                        }
                    }
                }
            }
        }
        cambiarCorpus(corpus)
        ubicar()
    }

    /**
     * El indicador sobre la cámara. Con brújula y GPS se mueve a lo ancho hacia donde está el edificio
     * (campo de visión horizontal de unos 60°); si queda fuera de cuadro, se queda en la orilla con una flecha.
     */
    @Composable
    private fun IndicadorEdificio() {
        val vaiven by rememberInfiniteTransition(label = "edificio").animateFloat(
            -8f, 8f, infiniteRepeatable(tween(900), RepeatMode.Reverse), label = "vaiven",
        )
        val desvio = desvioHaciaObjetivo()
        BoxWithConstraints(Modifier.fillMaxSize()) {
            val mitad = maxWidth / 2
            val x = desvio?.let { (it / 30.0).coerceIn(-1.0, 1.0).toFloat() } ?: 0f
            // Nunca sale de la pantalla: a lo más, su orilla toca la de la pantalla.
            Column(
                Modifier.align(Alignment.Center).offset {
                    IntOffset(((mitad - 110.dp) * x).roundToPx(), (-60 + vaiven).dp.roundToPx())
                },
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                // Símbolo geométrico propio. Funciona sin descargar ilustraciones ni tipografías.
                Canvas(Modifier.size(76.dp).semantics { contentDescription = "Edificio T reconocido" }) {
                    val u = size.minDimension / 32f
                    val tinta = Color(0xFF172432)
                    drawCircle(tinta.copy(alpha = .88f))
                    fun bloque(x: Int, y: Int, ancho: Int, alto: Int, color: Color) =
                        drawRect(color, Offset(x * u, y * u), Size(ancho * u, alto * u))
                    bloque(7, 7, 11, 18, Color.White)
                    bloque(19, 12, 6, 13, Color.White)
                    for (fila in listOf(10, 14, 18)) {
                        for (columna in listOf(9, 13)) bloque(columna, fila, 3, 2, tinta)
                    }
                    bloque(11, 22, 3, 3, tinta)
                    for (fila in listOf(15, 19)) bloque(21, fila, 2, 2, tinta)
                    bloque(5, 25, 22, 1, Color.White)
                }
                if (desvio != null && kotlin.math.abs(desvio) > 30) {
                    Text(
                        if (desvio > 0) "Gira a la derecha →" else "← Gira a la izquierda",
                        Modifier.padding(top = 6.dp).background(Color.Black.copy(alpha = .8f), CircleShape)
                            .padding(horizontal = 12.dp, vertical = 6.dp),
                        color = Color.White,
                    )
                }
            }
        }
    }

    /** Grados entre hacia dónde apunta la cámara y hacia dónde está el edificio (positivo: a la derecha). */
    private fun desvioHaciaObjetivo(): Double? {
        val r = rumboCamara ?: return null
        val u = yo ?: return null
        val o = objetivo ?: return null
        if (distanciaMetros(u, o) < 8) return null // muy cerca: el rumbo no sirve
        return diferenciaAngulo(rumbo(u, o), r)
    }

    /** «Lo ves desde el lado noreste (40°), a 55 m · fotos de referencia de ese lado: 4 de 24». */
    private fun angulo(): String? {
        if (corpus != CorpusReconocimiento.ACTUAL) return null
        if (estable?.clase != reconocedor.objetivo) return null
        val u = yo ?: return "Activa la ubicación para saber desde qué lado lo ves."
        val o = objetivo ?: return null
        val desde = rumbo(o, u)
        val lado = ladoDe(desde)
        val conLado = ladosReferencia.filterNotNull().size / 3
        val deEseLado = ladosReferencia.count { it == lado } / 3
        val total = ladosReferencia.size / 3
        return "Lo ves desde el lado $lado (${desde.roundToInt()}°), a ${distanciaMetros(u, o).roundToInt()} m. " +
            "Fotos de referencia de ese lado: $deEseLado de $total ($conLado con GPS)."
    }

    private fun pedirOIniciar() {
        if (demo) simularObjetivo()
        if (!packageManager.hasSystemFeature(PackageManager.FEATURE_CAMERA_ANY)) {
            camaraNoDisponible()
            return
        }
        if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) iniciarCamara()
        else pedirCamara.launch(Manifest.permission.CAMERA)
    }

    private fun simularObjetivo() {
        val c = reconocedor.objetivo
        estable = Reconocido(c, galeria.destinos[c] ?: c, galeria.umbral(c), System.currentTimeMillis())
        texto = "DEMO de depuración: se simula que reconoce ${nombre(c)}."
    }

    /** La carga y el análisis comparten un único hilo; las generaciones invalidan resultados de la selección previa. */
    private fun cambiarCorpus(elegido: CorpusReconocimiento) {
        val numero = ++generacion
        cargando = true
        estable = null
        corpus = elegido
        texto = "Cargando ${elegido.titulo}…"
        hilo.execute {
            val resultado = runCatching {
                if (interprete == null) {
                    // El extractor congelado fue exportado con este nombre. Azcapotzalco usa los mismos bytes.
                    val bytes = assets.open("reconocimiento/escom_embeddings.tflite").use { it.readBytes() }
                    val modelo = ByteBuffer.allocateDirect(bytes.size).order(ByteOrder.nativeOrder()).put(bytes).also { it.rewind() }
                    interprete = Interpreter(modelo, Interpreter.Options().setNumThreads(4))
                }
                val extras = JSONObject(assets.open("reconocimiento/${reconocedor.prefijo}_extras.json").use { it.readBytes().decodeToString() })
                var seleccionado = elegido
                var aviso: String? = null
                val nueva = runCatching { cargarGaleria(assets, reconocedor, elegido, extras) }.getOrElse { error ->
                    if (elegido == CorpusReconocimiento.ACTUAL) throw error
                    seleccionado = CorpusReconocimiento.ACTUAL
                    aviso = "No se pudo cargar ${elegido.titulo}. Se ha restaurado Actual (0.5.0)."
                    cargarGaleria(assets, reconocedor, seleccionado, extras)
                }
                val posicion = extras.getJSONArray("objetivo_lat_lon").let { Ubicacion(it.getDouble(0), it.getDouble(1)) }
                val lados = if (seleccionado == CorpusReconocimiento.ACTUAL)
                    extras.getJSONArray("lados_objetivo").let { a -> List(a.length()) { if (a.isNull(it)) null else a.getString(it) } }
                else emptyList()
                if (numero != generacion || cerrando) return@execute
                galeria = nueva
                votacion = Votacion(nueva)
                ultimo = 0L
                generacionPreparada = numero
                runOnUiThread {
                    if (numero != generacion || cerrando) return@runOnUiThread
                    corpus = seleccionado
                    objetivo = posicion
                    ladosReferencia = lados
                    preferencias.edit { putString("corpus_${sede.name}", seleccionado.id) }
                    cargando = false
                    texto = aviso ?: "Apunta a la fachada de un edificio de ${sede.titulo}."
                    if (!camaraIniciada) pedirOIniciar() else if (demo) simularObjetivo()
                }
            }
            resultado.onFailure {
                runOnUiThread {
                    if (numero == generacion && !cerrando) {
                        cargando = false
                        texto = "No se pudo cargar el reconocimiento. Vuelve a elegir un corpus o usa «Ruta»."
                    }
                }
            }
        }
    }

    /** Una lectura de GPS al abrir (si ya hay permiso de ubicación); basta para saber de qué lado del edificio estás. */
    @SuppressLint("MissingPermission")
    private fun ubicar() {
        if (Preferencias.leer("avisoUbicacion") != "true") return
        if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED &&
            checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) != PackageManager.PERMISSION_GRANTED) return
        val cliente = LocationServices.getFusedLocationProviderClient(this)
        cliente.lastLocation.addOnSuccessListener { it?.let { l -> yo = Ubicacion(l.latitude, l.longitude) } }
        cliente.getCurrentLocation(Priority.PRIORITY_HIGH_ACCURACY, null)
            .addOnSuccessListener { it?.let { l -> yo = Ubicacion(l.latitude, l.longitude) } }
    }

    override fun onResume() {
        super.onResume()
        sensores.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR)?.let { sensores.registerListener(this, it, SensorManager.SENSOR_DELAY_UI) }
    }

    override fun onPause() {
        super.onPause()
        sensores.unregisterListener(this)
    }

    private val rotacion = FloatArray(9)
    private val remapeada = FloatArray(9)
    private val orientacion = FloatArray(3)

    /** Brújula: hacia dónde mira la parte trasera del teléfono (la cámara), corregida al norte verdadero. */
    override fun onSensorChanged(e: SensorEvent) {
        SensorManager.getRotationMatrixFromVector(rotacion, e.values)
        SensorManager.remapCoordinateSystem(rotacion, SensorManager.AXIS_X, SensorManager.AXIS_Z, remapeada)
        SensorManager.getOrientation(remapeada, orientacion)
        val declinacion = yo?.let { GeomagneticField(it.latitud.toFloat(), it.longitud.toFloat(), 2240f, System.currentTimeMillis()).declination } ?: 0f
        val nuevo = (Math.toDegrees(orientacion[0].toDouble()) + declinacion + 360) % 360
        // Suavizado: la brújula tiembla; se avanza un 20 % hacia la lectura nueva.
        val anterior = rumboCamara
        val suave = if (anterior == null) nuevo else (anterior + 0.2 * diferenciaAngulo(nuevo, anterior) + 360) % 360
        if (anterior == null || abs(diferenciaAngulo(suave, anterior)) > 0.5) rumboCamara = suave
    }

    override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) {}

    private fun camaraNoDisponible() {
        camaraIniciada = false
        if (!demo) {
            estable = null
            texto = "La cámara trasera no está disponible. Vuelve al mapa y elige tu destino en «Ruta»."
        }
    }

    private fun iniciarCamara() {
        val futuro = ProcessCameraProvider.getInstance(this)
        futuro.addListener({
            if (cerrando) return@addListener
            try {
                val proveedor = futuro.get()
                val trasera = CameraSelector.DEFAULT_BACK_CAMERA
                if (!proveedor.hasCamera(trasera)) {
                    camaraNoDisponible()
                    return@addListener
                }
                val vistaPrevia = Preview.Builder().build().also { it.setSurfaceProvider(vista.surfaceProvider) }
                val analisis = ImageAnalysis.Builder()
                    .setBackpressureStrategy(ImageAnalysis.STRATEGY_KEEP_ONLY_LATEST)
                    .setOutputImageFormat(ImageAnalysis.OUTPUT_IMAGE_FORMAT_RGBA_8888)
                    .build()
                analisis.setAnalyzer(hilo, ::analizar)
                proveedor.unbindAll()
                proveedor.bindToLifecycle(this, trasera, vistaPrevia, analisis)
                proveedorCamara = proveedor
                camaraIniciada = true
            } catch (error: Exception) {
                // CameraX puede fallar al inicializarse, al consultar la cámara o al vincularla.
                if (error is InterruptedException) Thread.currentThread().interrupt()
                camaraNoDisponible()
            }
        }, ContextCompat.getMainExecutor(this))
    }

    /** Unas tres veces por segundo: recorte central de 224×224, vector del modelo y votación. */
    private fun analizar(imagen: ImageProxy) {
        imagen.use {
            val numero = generacion
            val ahora = SystemClock.elapsedRealtime()
            val modelo = interprete ?: return
            if (cerrando || generacionPreparada != numero || demo || ahora - ultimo < 300) return
            ultimo = ahora
            val bitmap = it.toBitmap()
            val cuadros = if (galeria.vistasConsulta == 1) listOf(recorteCentral(bitmap, it.imageInfo.rotationDegrees))
                else vistasConsulta(bitmap, it.imageInfo.rotationDegrees)
            val vectores = try {
                cuadros.map { cuadro ->
                    val salida = Array(1) { FloatArray(960) }
                    modelo.run(entrada(cuadro), salida)
                    salida[0]
                }
            } finally {
                (cuadros + bitmap).distinct().forEach { b -> b.recycle() }
            }
            votacion.agregar(galeria.puntajes(vectores))
            val r = votacion.resultado(System.currentTimeMillis())
            val mejor = votacion.mejor()
            runOnUiThread {
                if (numero != generacion || cerrando || cargando) return@runOnUiThread
                estable = r
                texto = when {
                    r != null -> "Posible edificio: ${nombre(r.clase)} (similitud ${"%.2f".format(r.puntaje)})"
                    mejor == null -> "Analizando…"
                    else -> "No identifico el edificio; prueba otro ángulo. Se parece más a ${nombre(mejor.first)}: " +
                        "similitud ${"%.2f".format(mejor.second)}, necesita ${"%.2f".format(galeria.umbral(mejor.first))}. " +
                        "La similitud no es un porcentaje de certeza."
                }
            }
        }
    }

    /** Tres vistas naturales de la misma toma; su media cuenta como un único cuadro temporal. */
    private fun vistasConsulta(original: Bitmap, grados: Int): List<Bitmap> {
        val orientada = Bitmap.createBitmap(original, 0, 0, original.width, original.height,
            Matrix().apply { postRotate(grados.toFloat()) }, true)
        val factor = minOf(1f, 1024f / maxOf(orientada.width, orientada.height))
        val base = if (factor < 1f) orientada.scale(
            maxOf(1, round(orientada.width * factor).toInt()), maxOf(1, round(orientada.height * factor).toInt()), true) else orientada
        val w = base.width
        val h = base.height
        val laterales = if (w > h) listOf(
            Bitmap.createBitmap(base, 0, 0, maxOf(1, (w * .66).toInt()), h),
            Bitmap.createBitmap(base, (w * .34).toInt(), 0, w - (w * .34).toInt(), h),
        ) else listOf(
            Bitmap.createBitmap(base, 0, 0, w, maxOf(1, (h * .66).toInt())),
            Bitmap.createBitmap(base, 0, (h * .34).toInt(), w, h - (h * .34).toInt()),
        )
        val temporales = mutableListOf(orientada, base)
        temporales.addAll(laterales)
        // Bilineal nativo Android: el contrato geométrico coincide, no se presupone igualdad píxel a píxel con Pillow.
        val resultado = (listOf(base) + laterales).map { b ->
            val escala = 224.0 / minOf(b.width, b.height)
            val ancho = maxOf(224, round(b.width * escala).toInt())
            val alto = maxOf(224, round(b.height * escala).toInt())
            val redimensionada = b.scale(ancho, alto, true)
            temporales.add(redimensionada)
            Bitmap.createBitmap(redimensionada, (ancho - 224) / 2, (alto - 224) / 2, 224, 224)
        }
        temporales.distinct().filter { it !== original && it !in resultado }.forEach { it.recycle() }
        return resultado
    }

    /** Gira según el sensor, recorta el cuadrado central y lo reduce a 224×224 (bilineal), como en el entrenamiento. */
    private fun recorteCentral(b: Bitmap, grados: Int): Bitmap {
        val lado = minOf(b.width, b.height)
        val m = Matrix().apply { postRotate(grados.toFloat()); postScale(224f / lado, 224f / lado) }
        return Bitmap.createBitmap(b, (b.width - lado) / 2, (b.height - lado) / 2, lado, lado, m, true)
            .let { if (it.width == 224 && it.height == 224) it else it.scale(224, 224, true) }
    }

    /** RGB float32 de 0 a 255: la normalización de MobileNet ya va dentro del modelo. */
    private fun entrada(b: Bitmap): ByteBuffer {
        val pix = IntArray(224 * 224).also { b.getPixels(it, 0, 224, 0, 0, 224, 224) }
        val buf = ByteBuffer.allocateDirect(224 * 224 * 3 * 4).order(ByteOrder.nativeOrder())
        for (p in pix) {
            buf.putFloat(((p shr 16) and 0xFF).toFloat())
            buf.putFloat(((p shr 8) and 0xFF).toFloat())
            buf.putFloat((p and 0xFF).toFloat())
        }
        return buf.also { it.rewind() }
    }

    private fun nombre(clase: String) = NOMBRES[clase] ?: if (clase.length <= 2) "Edificio $clase" else clase

    private fun devolver() {
        if (cargando || generacionPreparada != generacion) return
        val r = estable ?: return
        setResult(RESULT_OK, Intent().putExtra("clase", r.clase).putExtra("destino", r.destino).putExtra("puntaje", r.puntaje))
        finish()
    }

    override fun onDestroy() {
        cerrando = true
        ++generacion
        proveedorCamara?.unbindAll()
        super.onDestroy()
        hilo.execute { interprete?.close(); interprete = null }
        hilo.shutdown()
    }

    companion object {
        private val NOMBRES = mapOf(
            "COSEI" to "Plaza COSEI", "plaza_roja" to "Plaza Roja", "otro" to "otra zona",
        )
    }
}
