package ovh.gabrielhuav.salones

import android.annotation.SuppressLint
import android.content.res.AssetManager
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.compose.LifecycleResumeEffect
import java.io.IOException
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext

/** Simulación incluida en el APK. Volver conserva la unidad y la ruta de la vista nativa. */
@Composable
fun Trafico3D(sede: Unidad, cerrar: () -> Unit) {
    BackHandler(onBack = cerrar)
    var intento by remember(sede) { mutableStateOf(0) }
    Column(Modifier.fillMaxSize().background(MaterialTheme.colorScheme.surface).safeDrawingPadding()) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            TextButton(onClick = cerrar) { Text("Volver") }
            Text("Tráfico 3D · ${sede.nombre}", style = MaterialTheme.typography.titleMedium,
                color = MaterialTheme.colorScheme.onSurface)
        }
        key(sede, intento) {
            VisorLocal(requireNotNull(sede.carpeta)) { intento++ }
        }
    }
}

@SuppressLint("SetJavaScriptEnabled") // Sólo módulos del APK, sin puente nativo ni acceso a archivos.
@Composable
private fun VisorLocal(slug: String, reintentar: () -> Unit) {
    var iniciar by remember { mutableStateOf(false) }
    var web by remember { mutableStateOf<WebView?>(null) }
    var activo by remember { mutableStateOf(false) }
    var listo by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    LaunchedEffect(Unit) {
        // Espera a que se retire la textura y termine el cierre en la cola de Filament.
        withFrameNanos { }
        withContext(hilo3D) { Unit }
        iniciar = true
    }
    LifecycleResumeEffect(Unit) {
        activo = true
        onPauseOrDispose { activo = false }
    }
    LaunchedEffect(web, activo, listo, error) {
        val vista = web ?: return@LaunchedEffect
        if (!activo || listo || error != null) return@LaunchedEffect
        // onPageFinished no garantiza que los módulos hayan creado la escena WebGL.
        var pendiente = false
        repeat(200) {
            delay(600)
            if (web !== vista || listo || error != null) return@LaunchedEffect
            if (!pendiente) {
                pendiente = true
                vista.evaluateJavascript(PREPARAR_VISOR) {
                    pendiente = false
                    if (it == "true" && web === vista) listo = true
                }
            }
        }
        delay(600)
        if (!listo && error == null) error = "La carga tardó demasiado. Revisa si hay actualizaciones de Android System WebView."
    }
    Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
        if (iniciar && error == null) {
            AndroidView(
                modifier = Modifier.fillMaxSize(),
                factory = { contexto ->
                    FrameLayout(contexto).apply {
                        try {
                            val vista = WebView(contexto)
                            addView(vista)
                            web = vista
                            val cliente = ClienteLocal(contexto.assets, slug) { error = it }
                            vista.settings.apply {
                                allowFileAccess = false
                                allowContentAccess = false
                                setGeolocationEnabled(false)
                                blockNetworkLoads = true
                                mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
                                cacheMode = WebSettings.LOAD_NO_CACHE
                                javaScriptEnabled = true
                            }
                            vista.webViewClient = cliente
                            vista.loadUrl(cliente.inicio)
                        } catch (_: RuntimeException) {
                            error = "No se pudo abrir el visor. Revisa que Android System WebView esté disponible."
                        }
                    }
                },
                update = { marco ->
                    (marco.getChildAt(0) as? WebView)?.let { if (activo) it.onResume() else it.onPause() }
                },
                onRelease = { marco ->
                    web = null
                    val vista = marco.getChildAt(0) as? WebView
                    marco.removeAllViews()
                    vista?.destroy()
                },
            )
        }
        val mensaje = error
        if (mensaje != null || !listo) {
            Column(
                Modifier.fillMaxSize().background(MaterialTheme.colorScheme.surface).padding(20.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(12.dp, Alignment.CenterVertically),
            ) {
                if (mensaje == null) CircularProgressIndicator()
                Text(mensaje ?: "Cargando la simulación…", textAlign = TextAlign.Center,
                    color = MaterialTheme.colorScheme.onSurface)
                if (mensaje != null) TextButton(onClick = reintentar) { Text("Reintentar") }
            }
        }
    }
}

private class ClienteLocal(
    private val assets: AssetManager,
    slug: String,
    private val fallo: (String) -> Unit,
) : WebViewClient() {
    private val carpeta = "visores/$slug/"
    private val base = "https://appassets.androidplatform.net/$carpeta"
    val inicio = "${base}index.html"

    // La única navegación es loadUrl desde Kotlin. Nunca se delegan peticiones a la red.
    override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest) = true

    override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? {
        val url = request.url.toString()
        // Algunas versiones de WebView también interceptan data:. Los módulos y las texturas
        // ya vienen incrustados en el HTML. Sólo se permite su decodificación en memoria.
        if (!request.isForMainFrame && request.method == "GET" &&
            (url.startsWith("data:text/javascript;base64,") ||
                url.startsWith("data:image/jpeg;base64,") || url.startsWith("data:image/png;base64,"))) return null
        val nombre = when {
            request.method != "GET" -> null
            request.isForMainFrame -> if (url == inicio) "index.html" else null
            url == "${base}rutas.json" -> "rutas.json"
            url == "${base}georreferencia.json" -> "georreferencia.json"
            else -> null
        }
        if (nombre != null) {
            try {
                val tipo = if (nombre == "index.html") "text/html" else "application/json"
                return WebResourceResponse(tipo, "UTF-8", 200, "OK", CABECERAS, assets.open(carpeta + nombre))
            } catch (_: IOException) {
                // La respuesta de error también debe ser local.
            }
        }
        return WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", CABECERAS, null)
    }

    override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
        if (request.isForMainFrame) fallo("No se pudo cargar la simulación de esta unidad.")
    }

    override fun onReceivedHttpError(view: WebView, request: WebResourceRequest, response: WebResourceResponse) {
        if (request.isForMainFrame) fallo("Falta el visor de esta unidad en la aplicación.")
    }

    override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
        fallo("Se cerró la simulación. Puedes volver al campus o intentarlo de nuevo.")
        return true // onRelease retira y destruye la instancia antes de reintentar.
    }
}

private val CABECERAS = mapOf(
    "Cache-Control" to "no-store",
    "Referrer-Policy" to "no-referrer",
    "Content-Security-Policy" to "default-src 'none'; script-src 'unsafe-inline' data:; " +
        "style-src 'unsafe-inline'; img-src data: blob:; connect-src 'self' data: blob:; " +
        "base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
)

// El visor público incluye edición, exportación y enlaces web. Aquí sólo se recorre y simula.
// Se conserva el aviso de autoría y se empieza con todo el ancho para el gesto de zoom.
private const val PREPARAR_VISOR = """
(() => {
    if (!document.querySelector('#viewport canvas[data-engine]') || !document.querySelector('#labels > *')) return false;
    const panel = document.querySelector('aside');
    const expandir = document.getElementById('expand');
    if (!panel || !expandir || !expandir.onclick) return false;
    if (panel.dataset.movil) return true;
    panel.dataset.movil = '1';
    const estilo = document.createElement('style');
    estilo.textContent = `
        aside > a, #metrobusInfo, #toggleEdit, #toggleEdit ~ *, aside h1 + p { display:none !important }
        #expand { max-width:90px; right:8px !important; top:8px !important; font-size:12px }
        @media (max-width:350px) {
            aside { width:calc(100vw - 106px) !important }
            aside:not([hidden]) ~ #viewport { left:calc(100vw - 106px) !important }
        }`;
    document.head.append(estilo);
    // En pantallas pequeñas se superponen las etiquetas de la vista general.
    // Medir primero y cambiar la visibilidad al final evita recalcular por etiqueta.
    const rotulos = document.getElementById('labels');
    const prioridad = el => el.classList.contains('con-sala') ? 0 : el.classList.contains('place') ? 2 : 1;
    let ultimo = -Infinity;
    function distribuir(t) {
        requestAnimationFrame(distribuir);
        if (rotulos.hidden || t - ultimo < 150) return;
        ultimo = t;
        const ocupados = [expandir.getBoundingClientRect()];
        const etiquetas = Array.from(rotulos.children).filter(el => el.style.display !== 'none')
            .sort((a,b) => prioridad(a) - prioridad(b));
        const estados = etiquetas.map(el => {
            const r = el.getBoundingClientRect();
            if (r.left < 1 || r.top < 1 || r.right >= innerWidth || r.bottom >= innerHeight ||
                ocupados.some(o => r.left < o.right + 3 && r.right > o.left - 3 &&
                    r.top < o.bottom + 2 && r.bottom > o.top - 2)) return 'hidden';
            ocupados.push(r);
            return '';
        });
        etiquetas.forEach((el,i) => {
            if (el.style.visibility !== estados[i]) el.style.visibility = estados[i];
        });
    }
    requestAnimationFrame(distribuir);
    document.querySelector('#toggleEdit')?.previousElementSibling?.setAttribute('hidden','');
    document.querySelector('#editRoutes')?.closest('label')?.setAttribute('hidden','');
    document.querySelectorAll('a[href]').forEach(a => a.removeAttribute('href'));
    const lluvia = document.getElementById('lluviaModo');
    if (lluvia) {
        lluvia.querySelector('[value="real"]')?.remove();
        lluvia.value = 'seco';
        lluvia.dispatchEvent(new Event('change'));
    }
    if (!panel.hidden) expandir.click();
    return true;
})()
"""
