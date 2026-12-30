package ovh.gabrielhuav.salones

import android.graphics.SurfaceTexture
import android.os.Handler
import android.os.HandlerThread
import android.view.Surface
import com.google.android.filament.Camera
import com.google.android.filament.Colors
import com.google.android.filament.Engine
import com.google.android.filament.EntityManager
import com.google.android.filament.IndirectLight
import com.google.android.filament.LightManager
import com.google.android.filament.Viewport
import com.google.android.filament.gltfio.AssetLoader
import com.google.android.filament.gltfio.FilamentAsset
import com.google.android.filament.gltfio.ResourceLoader
import com.google.android.filament.gltfio.UbershaderProvider
import com.google.android.filament.utils.Manipulator
import kotlinx.coroutines.android.asCoroutineDispatcher
import java.nio.ByteBuffer

// Serializar también la liberación de la escena anterior. Un único hilo evita acumular
// motores cuando Android recrea la actividad varias veces antes de completar la carga.
internal val cola3D by lazy { Handler(HandlerThread("SalonesUAM-3D").apply { start() }.looper) }
internal val hilo3D by lazy { cola3D.asCoroutineDispatcher() }

/**
 * Una superficie, un motor. Todas las llamadas, incluidas las esperas de la GPU,
 * se hacen en hilo3D. El propietario conserva la textura hasta terminar cerrar().
 */
internal class MotorCampus(
    textura: SurfaceTexture,
    datos: ByteBuffer,
    private val control: Manipulator,
    sede: Unidad,
    datosInteriores: ByteBuffer?,
) {
    val engine = Engine.Builder().config(Engine.Config().apply {
        if (sede == Unidad.AZCAPOTZALCO || sede == Unidad.XOCHIMILCO) {
            driverHandleArenaSizeMB = 16L
            // El búfer de órdenes se reserva dentro de la memoria de cada pase.
            perRenderPassArenaSizeMB = 8L
            perFrameCommandsSizeMB = 6L
        }
    }).build().apply { setAutomaticInstancingEnabled(true) }
    private val superficie = Surface(textura)
    private val cadena = engine.createSwapChain(superficie)
    val renderer = engine.createRenderer()
    val scene = engine.createScene()
    private val entidades = EntityManager.get()
    private val idCamara = entidades.create()
    val camera = engine.createCamera(idCamara).apply { setExposure(16f, 1f / 125f, 100f) }
    val view = engine.createView().also {
        it.scene = scene
        it.camera = camera
    }
    val light = entidades.create()
    private val ambiente = IndirectLight.Builder()
        .irradiance(1, floatArrayOf(1f, 1f, 1f))
        .intensity(30_000f)
        .build(engine)
    private val materiales = UbershaderProvider(engine)
    private val modelos = AssetLoader(engine, materiales, entidades)
    private val recursos = ResourceLoader(engine, true)
    val asset = checkNotNull(modelos.createAsset(datos))
    private val edificios = if (sede == Unidad.AZCAPOTZALCO) {
        asset.getEntitiesByPrefix("Edificio_").associateWith { asset.getName(it).removePrefix("Edificio_") }
    } else emptyMap()
    private val centro = asset.boundingBox.center
    private val escala = 1f / asset.boundingBox.halfExtent.max()
    private var enRecorrido = false
    private val ojo = DoubleArray(3)
    private val objetivo = DoubleArray(3)
    private val vertical = DoubleArray(3)
    private val inicio = System.nanoTime()

    init {
        val blanco = Colors.cct(6500f)
        LightManager.Builder(LightManager.Type.SUN)
            .color(blanco[0], blanco[1], blanco[2])
            .direction(0f, -1f, 0f).intensity(100_000f).castShadows(true).build(engine, light)
        scene.indirectLight = ambiente
        scene.addEntity(light)
        // Misma transformación que transformToUnitCube. La proyección de la ruta usa
        // exactamente el mismo centro, escala y desplazamiento de cuatro unidades.
        val s = escala
        val transformaciones = engine.transformManager
        transformaciones.setTransform(transformaciones.getInstance(asset.root), floatArrayOf(
            s, 0f, 0f, 0f, 0f, s, 0f, 0f, 0f, 0f, s, 0f,
            -s * centro[0], -s * centro[1], -s * centro[2] - 4f, 1f,
        ))
        // La carga síncrona se ejecuta en el hilo de Filament. Solo se muestra el
        // primer cuadro una vez que todas las mallas y texturas están disponibles.
        recursos.loadResources(asset)
        asset.releaseSourceData()
        val visibles = engine.renderableManager
        val objetos = asset.entities
        for (id in objetos) {
            val instancia = visibles.getInstance(id)
            if (instancia != 0) visibles.setScreenSpaceContactShadows(instancia, true)
        }
        scene.addEntities(objetos)
    }

    // Las salas conservan su escala local. Al cambiar de escena no se altera la caja de
    // la maqueta ni se proyectan sombras del campus sobre las mesas y los pasillos.
    private inner class Interiores(val glb: FilamentAsset, val salas: Map<String, IntArray>) {
        val escena = engine.createScene()
        val luz = entidades.create()
        val ambienteSala = IndirectLight.Builder()
            .irradiance(1, floatArrayOf(1f, 1f, 1f)).intensity(46_000f).build(engine)

        init {
            LightManager.Builder(LightManager.Type.DIRECTIONAL)
                .color(1f, .91f, .71f).direction(-4f, -9f, -6f).intensity(68_000f).build(engine, luz)
            escena.indirectLight = ambienteSala
            escena.addEntity(luz)
        }

        fun cerrar() {
            engine.destroyScene(escena)
            modelos.destroyAsset(glb)
            engine.destroyIndirectLight(ambienteSala)
            engine.destroyEntity(luz)
            entidades.destroy(luz)
        }
    }

    private fun abrirInteriores(datos: ByteBuffer): Interiores? {
        val glb = modelos.createAsset(datos) ?: return null
        try {
            recursos.loadResources(glb)
            val tm = engine.transformManager
            fun mallas(raiz: Int): IntArray {
                val resultado = mutableListOf<Int>()
                fun incluir(id: Int) {
                    if (engine.renderableManager.getInstance(id) != 0) resultado.add(id)
                    val nodo = tm.getInstance(id)
                    if (nodo != 0) tm.getChildren(nodo, null).forEach(::incluir)
                }
                incluir(raiz)
                return resultado.toIntArray()
            }
            // Los lotes de mallas también llevan el prefijo de su grupo.
            val salas = glb.getEntitiesByPrefix("Interior_")
                .filter { engine.renderableManager.getInstance(it) == 0 }
                .associate { id -> glb.getName(id).removePrefix("Interior_") to mallas(id) }
                .filterValues { it.isNotEmpty() }
            check(salas.isNotEmpty()) { "El modelo no contiene salas" }
            glb.releaseSourceData()
            return Interiores(glb, salas)
        } catch (error: RuntimeException) {
            modelos.destroyAsset(glb)
            throw error
        }
    }

    private val interiores = try {
        datosInteriores?.let(::abrirInteriores)
    } catch (error: RuntimeException) {
        android.util.Log.w("SalonesUAM", "Solo se reproducirán las tomas exteriores", error)
        null
    }
    val salasDisponibles = interiores?.salas?.keys.orEmpty()
    private var salaActual: String? = null

    /** Filament resuelve el píxel visible en el siguiente cuadro, incluso en la vista
     * inclinada. Una fachada oculta detrás de otra nunca se selecciona por su huella. */
    fun identificarEdificio(x: Int, y: Int, respuesta: (String?) -> Unit) {
        val marco = view.viewport
        if (enRecorrido || x !in 0 until marco.width || y !in 0 until marco.height) return
        view.pick(x, marco.height - 1 - y, cola3D) { resultado ->
            if (!engine.isValid || enRecorrido) return@pick
            val tm = engine.transformManager
            var id = resultado.renderable
            while (id != 0) {
                val edificio = edificios[id]
                if (edificio != null) {
                    respuesta(edificio)
                    return@pick
                }
                val nodo = tm.getInstance(id)
                id = if (nodo == 0) 0 else tm.getParent(nodo)
            }
            respuesta(null)
        }
    }

    fun medir(ancho: Int, alto: Int) {
        if (ancho <= 0 || alto <= 0) return
        if (view.viewport.width > 0) engine.flushAndWait()
        view.viewport = Viewport(0, 0, ancho, alto)
        synchronized(control) { control.setViewport(ancho, alto) }
        ajustarProyeccion()
    }

    fun usarRecorrido(activo: Boolean) {
        if (enRecorrido == activo) return
        enRecorrido = activo
        ajustarProyeccion()
    }

    private fun ajustarProyeccion() {
        val marco = view.viewport
        if (marco.width <= 0 || marco.height <= 0) return
        val aspecto = marco.width.toDouble() / marco.height
        if (enRecorrido && salaActual != null) {
            camera.setProjection(fovRecorrido(aspecto), aspecto, .05, 36.0, Camera.Fov.VERTICAL)
        } else if (enRecorrido) {
            // El corte de la órbita (.05 en el cubo) ocultaría casi 20 m delante del visitante.
            camera.setProjection(fovRecorrido(aspecto), aspecto, .12 * escala, 3000.0 * escala, Camera.Fov.VERTICAL)
        } else camera.setLensProjection(28.0, aspecto, .05, 1000.0)
    }

    fun render(tiempo: Long, toma: CamaraRecorrido?): Boolean {
        val sala = toma?.interior
        if (salaActual != sala) {
            val salas = checkNotNull(interiores)
            salaActual?.let { salas.escena.removeEntities(salas.salas.getValue(it)) }
            sala?.let { salas.escena.addEntities(salas.salas.getValue(it)) }
            view.scene = if (sala != null) salas.escena else scene
            salaActual = sala
            ajustarProyeccion()
        }
        if (toma == null) {
            synchronized(control) { control.getLookAt(ojo, objetivo, vertical) }
            camera.lookAt(ojo[0], ojo[1], ojo[2], objetivo[0], objetivo[1], objetivo[2],
                vertical[0], vertical[1], vertical[2])
        } else if (sala != null) {
            val (a, b) = toma
            camera.lookAt(a.x, a.y, a.z, b.x, b.y, b.z, 0.0, 1.0, 0.0)
        } else {
            // Misma transformación del GLB, sin alterar el manipulador de la cámara manual.
            val (a, b) = toma
            camera.lookAt(
                (a.x - centro[0]) * escala, (a.y - centro[1]) * escala, (a.z - centro[2]) * escala - 4,
                (b.x - centro[0]) * escala, (b.y - centro[1]) * escala, (b.z - centro[2]) * escala - 4,
                0.0, 1.0, 0.0,
            )
        }
        val animador = asset.instance.animator
        if (animador.animationCount > 0) {
            animador.applyAnimation(0, ((tiempo - inicio).coerceAtLeast(0L) / 1e9).toFloat())
            animador.updateBoneMatrices()
        }
        if (!renderer.beginFrame(cadena, tiempo)) return false
        renderer.render(view)
        renderer.endFrame()
        return true
    }

    fun cerrar() {
        engine.destroySwapChain(cadena)
        engine.flushAndWait()
        superficie.release()
        view.scene = null
        interiores?.cerrar()
        scene.removeEntities(asset.entities)
        modelos.destroyAsset(asset)
        modelos.destroy()
        materiales.destroyMaterials()
        materiales.destroy()
        recursos.destroy()
        engine.destroyEntity(light)
        engine.destroyRenderer(renderer)
        engine.destroyView(view)
        engine.destroyScene(scene)
        engine.destroyIndirectLight(ambiente)
        engine.destroyCameraComponent(idCamara)
        entidades.destroy(idCamara)
        entidades.destroy(light)
        engine.destroy()
    }
}
