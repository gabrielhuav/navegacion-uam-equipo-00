package ovh.gabrielhuav.salones

import android.animation.ValueAnimator
import android.os.Build
import android.provider.Settings
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.Alignment
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import android.view.TextureView
import android.view.View
import android.view.MotionEvent
import android.view.ViewConfiguration
import androidx.activity.compose.BackHandler
import androidx.lifecycle.compose.LifecycleResumeEffect
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.withFrameNanos
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.viewinterop.AndroidView
import android.graphics.SurfaceTexture
import com.google.android.filament.utils.GestureDetector
import com.google.android.filament.utils.Bookmark
import com.google.android.filament.utils.Manipulator
import com.google.android.filament.utils.Utils
import java.nio.ByteBuffer
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.isActive
import kotlinx.coroutines.withContext
import kotlin.math.hypot

/** El visor y sus dos posiciones de cámara: desde arriba (como el mapa) e inclinada. */
private class Visor(val modelo: MotorCampus, val camara: Manipulator, val arriba: Bookmark, val inclinada: Bookmark) {
    /** Hasta cuándo dibujar (System.nanoTime). Sin animaciones, basta dibujar un momento después de cada cambio. */
    private var dibujarHasta = 0L
    private var cuadroPendiente = true

    fun necesitaDibujo() = cuadroPendiente || System.nanoTime() < dibujarHasta

    fun dibujar(tiempo: Long, toma: CamaraRecorrido? = null): Boolean {
        // Filament puede omitir cuadros mientras se prepara la superficie o la GPU está ocupada.
        if (!modelo.render(tiempo, toma)) return false
        if (cuadroPendiente) {
            cuadroPendiente = false
            dibujarHasta = System.nanoTime() + 1_500_000_000L
        }
        return true
    }

    /** Última posición de cámara por encima del suelo: si un arrastre la baja de más, se regresa a ella. */
    private var ultimaBuena = camara.currentBookmark
    private val ojo = FloatArray(3)
    private val centro = FloatArray(3)
    private val haciaArriba = FloatArray(3)
    fun noBajarDelSuelo() {
        camara.getLookAt(ojo, centro, haciaArriba)
        // Al menos ~12° sobre el horizonte: la altura del ojo contra su distancia al centro.
        val dx = ojo[0] - centro[0]
        val dz = ojo[2] - centro[2]
        if (ojo[1] - centro[1] < 0.2f * kotlin.math.sqrt(dx * dx + dz * dz)) camara.jumpToBookmark(ultimaBuena)
        else ultimaBuena = camara.currentBookmark
    }
    fun avisarCambio() { cuadroPendiente = true }

    private var encuadrePendiente = true
    fun pedirEncuadre() {
        encuadrePendiente = true
        avisarCambio()
    }

    fun ajustarCamara(puntos: List<Pair<Double, Double>>, inclinada: Boolean, tamano: IntSize, densidad: Float, azc: Boolean) {
        if (!encuadrePendiente || tamano.width <= 0 || tamano.height <= 0) return
        // La proyección se actualiza cuando Filament recibe la dimensión real de la superficie.
        val viewport = modelo.view.viewport
        if (viewport.width != tamano.width || viewport.height != tamano.height) return
        encuadrePendiente = false
        camara.jumpToBookmark(if (inclinada) this.inclinada else arriba)
        if (puntos.isEmpty()) return
        val caja = modelo.asset.boundingBox
        val c = caja.center
        val escala = 1.0 / caja.halfExtent.max()
        val suelo = (-c[1] * escala + .004).toFloat()
        val posiciones = puntos.map { (x, z) -> (x - c[0]) * escala to ((z - c[2]) * escala - 4.0) }
        camara.getLookAt(ojo, centro, haciaArriba)
        val dx = (ojo[0] - centro[0]).toDouble()
        val dy = (ojo[1] - centro[1]).toDouble()
        val dz = (ojo[2] - centro[2]).toDouble()
        val horizontal = hypot(dx, dz)
        val distancia = hypot(horizontal, dy)
        if (horizontal <= 0.0 || dy <= 0.0) return
        modelo.camera.getProjectionMatrix(proyeccion)
        val focal = proyeccion[5] * tamano.height / 2
        if (!focal.isFinite() || focal <= 0.0) return
        val objetivo = encuadreModelo(
            posiciones, -dx / horizontal, -dz / horizontal, dy / distancia, horizontal / distancia,
            focal, tamano, marcoRuta(tamano, densidad, azc),
        )
        val factor = objetivo.distancia / distancia
        val ajustada = Manipulator.Builder()
            .targetPosition(objetivo.x, suelo, objetivo.z)
            .orbitHomePosition(objetivo.x + (dx * factor).toFloat(), suelo + (dy * factor).toFloat(), objetivo.z + (dz * factor).toFloat())
            .build(Manipulator.Mode.ORBIT)
        camara.jumpToBookmark(ajustada.currentBookmark)
    }

    /**
     * Prototipo 4: lleva puntos X/Z del modelo (metros, en el suelo) a píxeles de la pantalla.
     * Repite lo que hace transformToUnitCube (centrar la caja del GLB en (0, 0, -4) y escalarla a 2 de ancho)
     * y después aplica la cámara de Filament. Los puntos detrás de la cámara se omiten.
     */
    private val vista = DoubleArray(16)
    private val proyeccion = DoubleArray(16)
    fun proyectar(puntos: List<Pair<Double, Double>>, ancho: Int, alto: Int): List<Offset> =
        proyectarNodos(puntos.map { (x, z) -> PuntoEntorno(x, 0.0, z) }, ancho, alto).filterNotNull()

    fun proyectarNodos(puntos: List<PuntoEntorno>, ancho: Int, alto: Int, realce: Double = .004): List<Offset?> {
        val caja = modelo.asset.boundingBox
        val c = caja.center
        val escala = 1.0 / maxOf(caja.halfExtent[0], caja.halfExtent[1], caja.halfExtent[2])
        modelo.camera.getViewMatrix(vista)
        modelo.camera.getProjectionMatrix(proyeccion)
        return puntos.map { (x, y, z) ->
            val m = doubleArrayOf((x - c[0]) * escala, (y - c[1]) * escala + realce, (z - c[2]) * escala - 4.0, 1.0)
            val v = multiplicar(vista, m)
            val p = multiplicar(proyeccion, v)
            if (p[3] <= 1e-6) null
            else Offset(((p[0] / p[3] + 1) / 2 * ancho).toFloat(), ((1 - p[1] / p[3]) / 2 * alto).toFloat())
        }
    }

    /** Matriz 4×4 de Filament (por columnas) por vector. */
    private fun multiplicar(m: DoubleArray, v: DoubleArray) = DoubleArray(4) { f -> (0..3).sumOf { k -> m[k * 4 + f] * v[k] } }
}

private class Recursos3D(
    val glb: ByteBuffer, val entorno: EntornoAndroid?, val paradas: List<ParadaRecorrido>?,
    val interiores: ByteBuffer?,
)

/**
 * La maqueta de la unidad dibujada con Filament. Leer directamente la variante elegida evita un primer cuadro con marcas.
 * Un dedo gira e inclina el modelo. Dos dedos acercan o desplazan.
 * Cada textura conserva su propio motor y se libera después de la última orden de dibujo.
 */
@Composable
actual fun Campus3D(
    sede: Unidad, visible: Boolean, inclinada: Boolean, noche: Boolean, conMarca: Boolean,
    ruta: Ruta?, modifier: Modifier, metrobus: Int, demoMetrobus: Int, recorrido: ControlRecorrido?,
) {
    // Descomprimir el GLB y leer el entorno fuera del hilo de la interfaz. Si se cambia
    // de sede o de actividad, Compose cancela la entrega antes de crear el motor.
    val app = LocalContext.current.applicationContext
    var datos by remember(sede, conMarca) { mutableStateOf<Recursos3D?>(null) }
    LaunchedEffect(sede, conMarca) {
        datos = withContext(Dispatchers.IO) {
            fun leerGLB(archivo: String): ByteBuffer {
                val bytes = app.assets.open("campus/${sede.carpeta}/$archivo").use { it.readBytes() }
                return ByteBuffer.allocateDirect(bytes.size).put(bytes).apply { rewind() }
            }
            val glb = leerGLB(if (conMarca) "modelo.glb" else "modelo_sin_marca.glb")
            val paradas = if (sede == Unidad.AZCAPOTZALCO) runCatching {
                app.assets.open("campus/${sede.carpeta}/recorrido-azc.json").bufferedReader().use {
                    leerParadas(it.readText())
                }
            }.onFailure { android.util.Log.w("SalonesUAM", "No se pudo leer el recorrido", it) }.getOrNull()
            else null
            val interiores = if (paradas?.any { it.desde.interior != null } == true) runCatching {
                leerGLB("interiores-azc.glb")
            }.onFailure { android.util.Log.w("SalonesUAM", "No se pudieron leer los interiores", it) }.getOrNull()
            else null
            Recursos3D(glb, EntornoAndroid.leer(app, sede), paradas, interiores)
        }
    }
    val recursos = datos
    if (recursos == null) {
        if (visible) Box(modifier, contentAlignment = Alignment.Center) { CircularProgressIndicator() }
        return
    }

    var visor by remember { mutableStateOf<Visor?>(null) }
    var esperandoCuadro by remember { mutableStateOf(true) }
    var fallo by remember { mutableStateOf(false) }
    // Una orden en cola puede ejecutarse después de la destrucción de la superficie.
    suspend fun aplicar(accion: (Visor) -> Unit) {
        val actual = visor ?: return
        withContext(hilo3D) { if (actual.modelo.engine.isValid) accion(actual) }
    }
    val paradas = remember(recursos, visor) {
        val salas = if (recursos.interiores == null) emptySet() else visor?.modelo?.salasDisponibles
        if (salas == null) recursos.paradas else recursos.paradas?.conSalas(salas)?.ifEmpty { null }
    }
    var paseo by remember(recursos) { mutableStateOf<Caminata?>(null) }
    var edificio by remember(visor) { mutableStateOf<String?>(null) }
    var rotulos by remember(recursos) { mutableStateOf<List<RotuloEdificio>>(emptyList()) }
    val entradas = remember(paradas, visor) {
        if (visor == null) emptyMap() else paradas.orEmpty().entradasPorEdificio()
    }
    val anclas = remember(entradas) {
        entradas.mapNotNull { (id, salas) -> salas.first().entrada?.etiqueta?.let { id to it } }
    }
    LaunchedEffect(visible, fallo, paradas) {
        // Permitir abrir el panel durante la preparación de la GPU, sin consumir la primera toma.
        recorrido?.disponible = visible && paradas != null && !fallo
        if (fallo || !visible || paradas == null || paseo?.parada?.let { it !in paradas } == true) {
            recorrido?.activo = false
            paseo = null
            edificio = null
        }
    }
    // Al caminar desde la maqueta solo se ocultan los controles exteriores. Al entrar
    // desde una toma se mantiene el reproductor pausado en su fotograma de origen.
    val conGuia = recorrido?.activo == true && paseo?.desdeRecorrido != false
    val reproductor = remember(conGuia, paradas) {
        if (!conGuia || paradas == null) null
        else ReproductorRecorrido(paradas).apply {
            // Con la reducción de movimiento se puede avanzar parada a parada o pulsar Reproducir.
            val animar = if (Build.VERSION.SDK_INT >= 26) ValueAnimator.areAnimatorsEnabled()
                else Settings.Global.getFloat(app.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f) > 0f
            if (!animar) pausar()
        }
    }
    val caminata = paseo
    val manual = reproductor == null && caminata == null
    val enRecorrido = rememberUpdatedState(!manual)
    val abrirEdificio = rememberUpdatedState<(String) -> Unit> { id ->
        if (visible && manual && !fallo && id in entradas) edificio = id
    }
    var primerPlano by remember { mutableStateOf(false) }
    LifecycleResumeEffect(reproductor, caminata) {
        primerPlano = true
        onPauseOrDispose {
            primerPlano = false
            reproductor?.pausar()
            caminata?.detener()
        }
    }
    val entorno = recursos.entorno
    val frecuencia = rememberUpdatedState(metrobus)
    val demo = rememberUpdatedState(demoMetrobus)
    val vistaNocturna = rememberUpdatedState(noche)
    var focos by remember { mutableStateOf<List<Pair<Offset, Float>>>(emptyList()) }
    var autobuses by remember { mutableStateOf<List<Pair<Offset, Offset>>>(emptyList()) }
    // Prototipo 4: la ruta en píxeles, recalculada en cada cuadro que se dibuja (encima del 3D, sin ocultarse tras edificios).
    var trazo by remember { mutableStateOf<List<Offset>>(emptyList()) }
    var tamano by remember { mutableStateOf(IntSize.Zero) }
    val densidad = LocalDensity.current.density
    val escalaActual = rememberUpdatedState(densidad)
    val inclinacionActual = rememberUpdatedState(inclinada)
    val enModelo = ruta?.enModelo.orEmpty()
    val enModeloActual = rememberUpdatedState(enModelo) // el ciclo de dibujo es de antes y debe ver la ruta nueva
    LaunchedEffect(ruta, inclinada, tamano, visor) {
        if (manual) aplicar { it.pedirEncuadre() }
    }
    val color = MaterialTheme.colorScheme.primary
    Box(modifier) {
    AndroidView(
        factory = { contexto ->
            TextureView(contexto).also { superficie ->
                Utils.init() // Las bibliotecas nativas deben estar listas antes de construir la cámara.
                val geo = leerGeorreferencia(contexto.assets.open("campus/${sede.carpeta}/georreferencia.json").use { it.readBytes().decodeToString() })
                val (nx, nz) = norteEnModelo(geo).let { it.first.toFloat() to it.second.toFloat() }
                // transformToUnitCube deja el campus centrado en (0, 0, -4) y de 2 unidades de ancho.
                // Desde arriba: casi vertical (unos 80°) y un poco al sur, para que el norte quede hacia arriba como en el mapa.
                fun camara(altura: Float, alSur: Float) = Manipulator.Builder()
                    .targetPosition(0f, 0f, -4f)
                    .orbitHomePosition(-nx * alSur, altura, -4f - nz * alSur)
                    .orbitSpeed(0.01f, 0.006f) // a los lados gira; arriba y abajo inclina (con tope: noBajarDelSuelo)
                    .build(Manipulator.Mode.ORBIT)
                superficie.surfaceTextureListener = object : TextureView.SurfaceTextureListener {
                    // La cola posee estos objetos. La interfaz solo recibe el visor listo.
                    private var actual: Visor? = null
                    @Volatile private var texturaActiva: SurfaceTexture? = null

                    override fun onSurfaceTextureAvailable(textura: SurfaceTexture, ancho: Int, alto: Int) {
                        texturaActiva = textura
                        esperandoCuadro = true
                        fallo = false
                        cola3D.post {
                            if (texturaActiva !== textura) return@post
                            val arriba = camara(altura = 2.8f, alSur = 0.5f)
                            val lado = camara(altura = 1.3f, alSur = 1.6f)
                            val modelo = try {
                                MotorCampus(textura, recursos.glb.duplicate(), arriba, sede, recursos.interiores?.duplicate())
                            } catch (error: RuntimeException) {
                                android.util.Log.e("SalonesUAM", "No se pudo cargar la maqueta", error)
                                superficie.post { if (texturaActiva === textura) fallo = true }
                                return@post
                            }
                            val nuevo = Visor(modelo, arriba, arriba.currentBookmark, lado.currentBookmark)
                            actual = nuevo
                            modelo.medir(ancho, alto)
                            superficie.post {
                                if (texturaActiva === textura) {
                                    visor = nuevo
                                    val gestos = GestureDetector(superficie, arriba)
                                    val umbral = ViewConfiguration.get(contexto).scaledTouchSlop
                                    var inicio: Offset? = null
                                    var gesto = 0L
                                    // El detector lee la altura de la vista. La interfaz solo
                                    // comparte el controlador de cámara, nunca espera a la GPU.
                                    superficie.setOnTouchListener { _, evento ->
                                        if (enRecorrido.value) {
                                            inicio = null
                                            return@setOnTouchListener true
                                        }
                                        synchronized(arriba) { gestos.onTouchEvent(evento) }
                                        val punto = Offset(evento.x, evento.y)
                                        when (evento.actionMasked) {
                                            MotionEvent.ACTION_DOWN -> { inicio = punto; gesto++ }
                                            MotionEvent.ACTION_POINTER_DOWN, MotionEvent.ACTION_CANCEL -> inicio = null
                                        }
                                        if (inicio?.let { (it - punto).getDistance() > umbral } == true) inicio = null
                                        val elegir = evento.actionMasked == MotionEvent.ACTION_UP && inicio != null &&
                                            evento.eventTime - evento.downTime < ViewConfiguration.getLongPressTimeout() &&
                                            sede == Unidad.AZCAPOTZALCO && nuevo.modelo.salasDisponibles.isNotEmpty()
                                        val letra = if (elegir) rotulos.tocado(punto, escalaActual.value) else null
                                        if (letra != null) abrirEdificio.value(letra)
                                        val solicitud = gesto
                                        cola3D.post seleccion@{
                                            if (actual !== nuevo) return@seleccion
                                            nuevo.avisarCambio()
                                            if (elegir && letra == null) {
                                                nuevo.modelo.identificarEdificio(punto.x.toInt(), punto.y.toInt()) { id ->
                                                    if (id != null) superficie.post {
                                                        if (visor === nuevo && solicitud == gesto) abrirEdificio.value(id)
                                                    }
                                                }
                                            }
                                        }
                                        true
                                    }
                                }
                            }
                        }
                    }

                    override fun onSurfaceTextureSizeChanged(textura: SurfaceTexture, ancho: Int, alto: Int) {
                        cola3D.post {
                            actual?.modelo?.medir(ancho, alto)
                            if (enRecorrido.value) actual?.avisarCambio() else actual?.pedirEncuadre()
                        }
                    }

                    override fun onSurfaceTextureUpdated(textura: SurfaceTexture) {
                        if (esperandoCuadro) esperandoCuadro = false
                    }

                    override fun onSurfaceTextureDestroyed(textura: SurfaceTexture): Boolean {
                        superficie.setOnTouchListener(null)
                        texturaActiva = null
                        visor = null
                        rotulos = emptyList()
                        cola3D.post {
                            try {
                                actual?.modelo?.cerrar()
                            } finally {
                                actual = null
                                textura.release()
                            }
                        }
                        // Filament termina de usar la textura en su propio hilo.
                        return false
                    }
                }
            }
        },
        onRelease = { it.setOnTouchListener(null) },
        update = {
            it.visibility = if (visible) View.VISIBLE else View.INVISIBLE
            it.keepScreenOn = visible && primerPlano && reproductor?.reproduciendo == true
        },
        modifier = Modifier.fillMaxSize().onSizeChanged { tamano = it },
    )
    if (visible && fallo) {
        androidx.compose.material3.Text("No se pudo abrir la maqueta. Usa el plano 2D.", Modifier.align(Alignment.Center))
    } else if (visible && esperandoCuadro) {
        CircularProgressIndicator(Modifier.align(Alignment.Center))
    }
    if (visible && manual && (autobuses.isNotEmpty() || noche && focos.isNotEmpty())) {
        Canvas(Modifier.fillMaxSize()) {
            if (noche) focos.forEach { (posicion, radio) ->
                if (radio > 0f) {
                    drawCircle(Brush.radialGradient(listOf(Color(0x96FFCD73), Color.Transparent), posicion, radio), radio, posicion)
                    drawCircle(Color(0xFFFFE1A7), radio.coerceIn(1f, 2.5f), posicion)
                }
            }
            autobuses.forEach { (c, f) ->
                val longitud = (f - c).getDistance().coerceIn(3f, 140f)
                val delta = f - c
                val rumbo = delta / delta.getDistance().coerceAtLeast(1f)
                val lateral = Offset(-rumbo.y, rumbo.x) * (longitud * .21f).coerceAtLeast(2.dp.toPx())
                val frente = c + rumbo * longitud
                val atras = c - rumbo * longitud
                val carroceria = Path().apply {
                    moveTo((frente + lateral).x, (frente + lateral).y)
                    listOf(frente - lateral, atras - lateral, atras + lateral).forEach { lineTo(it.x, it.y) }
                    close()
                }
                drawPath(carroceria, Color(0xFFC11D40))
                drawPath(carroceria, Color(0xFFE1E2E7), style = Stroke(1.dp.toPx()))
                drawLine(Color(0xFFF6E2B7), frente - lateral * .65f, frente + lateral * .65f, 2.dp.toPx())
            }
        }
    }
    if (visible && manual && enModelo.size >= 2 && trazo.size >= 2) {
        Canvas(Modifier.fillMaxSize()) {
            val camino = Path().apply { moveTo(trazo[0].x, trazo[0].y); trazo.drop(1).forEach { lineTo(it.x, it.y) } }
            drawPath(camino, Color.White, style = Stroke(width = 9.dp.toPx(), cap = StrokeCap.Round, join = StrokeJoin.Round))
            drawPath(camino, color, style = Stroke(width = 5.dp.toPx(), cap = StrokeCap.Round, join = StrokeJoin.Round))
            // Como en el plano 2D: inicio verde y destino del color de la app.
            drawCircle(Color(0xFF2E7D32), 7.dp.toPx(), trazo.first())
            drawCircle(Color.White, 9.dp.toPx(), trazo.last())
            drawCircle(color, 7.dp.toPx(), trazo.last())
        }
    }
    if (visible && manual && !esperandoCuadro && !fallo && entradas.isNotEmpty()) {
        RotulosInteriores(rotulos, abrirEdificio.value)
        edificio?.let { id ->
            entradas[id]?.let { salas ->
                ElegirInterior(id, salas, entrar = {
                    edificio = null
                    paseo = Caminata(it, desdeRecorrido = false)
                    recorrido?.activo = true
                }, cerrar = { edificio = null })
            }
        }
    }
    if (visible && caminata != null) {
        val salir = {
            caminata.detener()
            if (!caminata.desdeRecorrido) recorrido?.activo = false
            paseo = null
        }
        BackHandler(onBack = salir)
        PanelPaseo(caminata, salir)
    } else if (visible && reproductor != null) {
        val salir = { recorrido?.activo = false }
        BackHandler(onBack = salir)
        PanelRecorrido(reproductor, salir, visor != null && !esperandoCuadro) { parada ->
            if (parada.entrada?.sala in visor?.modelo?.salasDisponibles.orEmpty()) {
                paseo = Caminata(parada, desdeRecorrido = true)
            }
        }
    }
    }
    // De día o de noche: el sol y la luz ambiental bajan y se vuelven azulados.
    LaunchedEffect(noche, visor) {
        aplicar {
            val luces = it.modelo.engine.lightManager
            val sol = luces.getInstance(it.modelo.light)
            luces.setIntensity(sol, if (noche) 8_000f else 100_000f)
            if (noche) luces.setColor(sol, 0.6f, 0.7f, 1f) else luces.setColor(sol, 1f, 0.97f, 0.9f)
            it.modelo.scene.indirectLight?.intensity = if (noche) 6_000f else 30_000f
            it.avisarCambio()
        }
    }
    // El fondo sigue al tema (claro u oscuro).
    val fondo = MaterialTheme.colorScheme.surfaceContainer
    LaunchedEffect(fondo, visor) {
        aplicar {
            it.modelo.renderer.clearOptions = it.modelo.renderer.clearOptions.apply {
                // Filament espera color lineal; el del tema es sRGB.
                fun lineal(c: Float) = Math.pow(c.toDouble(), 2.2)
                clear = true
                clearColor = doubleArrayOf(lineal(fondo.red), lineal(fondo.green), lineal(fondo.blue), 1.0)
            }
            it.avisarCambio()
        }
    }
    // Compose cancela la espera del siguiente cuadro al salir, cambiar de visor u ocultar el 3D.
    LaunchedEffect(visible, visor, densidad, reproductor, caminata, primerPlano, anclas) {
        if (!visible || !primerPlano) return@LaunchedEffect
        val v = visor ?: return@LaunchedEffect
        aplicar {
            it.modelo.usarRecorrido(!manual)
            it.avisarCambio()
        }
        var ultimoDibujado = -1L
        var ultimaCaminata: CamaraRecorrido? = null
        var demoVisto = demo.value
        var inicioDemo: Long? = null
        var ultimaConsulta = 0L
        var vehiculos: List<MetrobusAndroid.Autobus> = emptyList()
        while (isActive) {
            val tiempo = withFrameNanos { it }
            if (caminata != null) {
                val toma = caminata.camara(tiempo)
                withContext(hilo3D) {
                    if (!v.modelo.engine.isValid) return@withContext
                    if (toma != ultimaCaminata || v.necesitaDibujo()) {
                        if (v.dibujar(tiempo, toma)) ultimaCaminata = toma
                    }
                }
                continue
            }
            if (reproductor != null) {
                // La interfaz lleva el reloj. Solo se envía una toma a la vez al hilo de Filament.
                if (!esperandoCuadro) reproductor.actualizar(tiempo)
                val instante = reproductor.tiempo
                val toma = reproductor.camara()
                withContext(hilo3D) {
                    if (!v.modelo.engine.isValid) return@withContext
                    if (instante != ultimoDibujado || v.necesitaDibujo()) {
                        if (v.dibujar(tiempo, toma)) ultimoDibujado = instante
                    }
                }
                continue
            }
            val cambioDemo = demoVisto != demo.value
            if (cambioDemo) {
                demoVisto = demo.value
                inicioDemo = tiempo
            }
            val mostrarMetrobus = entorno?.metrobus
            if (mostrarMetrobus != null && (cambioDemo || tiempo - ultimaConsulta >= 1_000_000_000L || vehiculos.isNotEmpty())) {
                vehiculos = mostrarMetrobus.posiciones(frecuencia.value, inicioDemo?.let { (tiempo - it) / 1_000_000 })
                ultimaConsulta = tiempo
            }
            // Como máximo un cuadro en vuelo. Al suspenderse Compose sigue atendiendo
            // gestos y cambios de unidad durante la compilación de shaders y las esperas.
            withContext(hilo3D) {
                if (!v.modelo.engine.isValid) return@withContext
                if (v.necesitaDibujo() || vehiculos.isNotEmpty() || autobuses.isNotEmpty()) {
                    val puntos = enModeloActual.value
                    synchronized(v.camara) {
                        v.ajustarCamara(puntos, inclinacionActual.value, tamano, densidad, sede == Unidad.AZCAPOTZALCO)
                        v.noBajarDelSuelo()
                    }
                    if (!v.dibujar(tiempo)) return@withContext
                    if (anclas.isNotEmpty()) {
                        val posiciones = v.proyectarNodos(anclas.map { it.second }, tamano.width, tamano.height, realce = 0.0)
                        rotulos = colocarRotulos(anclas.map { it.first }.zip(posiciones), tamano, densidad)
                    }
                    trazo = if (puntos.size >= 2) v.proyectar(puntos, tamano.width, tamano.height) else emptyList()
                    autobuses = vehiculos.mapNotNull { vehiculo ->
                        val (a, b) = v.proyectarNodos(
                            listOf(vehiculo.centro, vehiculo.frente).map { PuntoEntorno(it.first, 1.5, it.second) },
                            tamano.width, tamano.height,
                        )
                        if (a != null && b != null) a to b else null
                    }
                    if (vistaNocturna.value) {
                        val posiciones = entorno?.lamparas.orEmpty()
                        val proyectadas = v.proyectarNodos(posiciones, tamano.width, tamano.height)
                        val radios = v.proyectarNodos(posiciones.map { it.copy(x = it.x + 7.0) }, tamano.width, tamano.height)
                        focos = proyectadas.zip(radios).mapNotNull { (centro, radio) ->
                            if (centro == null || radio == null) null
                            else centro to (centro - radio).getDistance().coerceAtMost(80f)
                        }
                    }
                }
            }
        }
    }
}
