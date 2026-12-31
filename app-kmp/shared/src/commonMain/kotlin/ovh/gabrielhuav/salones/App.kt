package ovh.gabrielhuav.salones

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Card
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExtendedFloatingActionButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SegmentedButton
import androidx.compose.material3.SegmentedButtonDefaults
import androidx.compose.material3.SingleChoiceSegmentedButtonRow
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.delay

/**
 * Mapa centrado en `centro`, con las teselas del proveedor elegido (índice en PROVEEDORES)
 * y el plano 2D del campus encima. Sin teselas queda solo el plano, como el «Plano superior» del editor web.
 * El punto azul marca `marcador` (tu ubicación), esté o no en el centro.
 * Cada vez que `centrar` cambia, el mapa vuelve al centro y al zoom inicial.
 */
@Composable
expect fun Mapa(centro: Ubicacion, marcador: Ubicacion?, proveedor: Int, centrar: Int, conTeselas: Boolean, noche: Boolean, sede: Unidad, conMarca: Boolean, ruta: Ruta? = null, modifier: Modifier = Modifier, red: Red? = null)

/**
 * Pantalla de los prototipos 2 (el campus) y 3 (rutas), la misma en Android y en iOS, y la misma que la de Flutter:
 * el campus a pantalla completa (Mapa, 2D o 3D), una tarjeta con el mensaje y el menú «Mapa»,
 * y los botones «UAM» y «Ubicarme» (en 3D, «Inclinar» o «Desde arriba»).
 * Con «Tema ▾» se elige modo claro u oscuro, el color de una de las cinco unidades de la UAM
 * y si el campus se ve de día o de noche (por defecto, según la hora del teléfono).
 * Al elegir otra unidad, la app pregunta si quieres ir a ella: las cinco tienen croquis (Mapa, 2D y 3D).
 */
@Composable
fun App(
    ubicacion: Ubicacion?, mensaje: String, onUbicar: () -> Unit = {}, redes: Map<Unidad, String> = emptyMap(),
    // Experimento: reconocer el edificio con la cámara en los campus con galería (por ahora sólo Android).
    onReconocer: ((Unidad) -> Unit)? = null, reconocido: Reconocido? = null,
    consultarClima: (suspend (Unidad) -> Boolean?)? = null,
    onPrivacidad: (() -> Unit)? = null,
    visorTrafico: (@Composable (Unidad, () -> Unit) -> Unit)? = null,
) {
    val sistemaOscuro = isSystemInDarkTheme()
    // Lo último que se eligió en «Tema ▾»; la primera vez, claro u oscuro como el teléfono.
    var oscuro by rememberSaveable { mutableStateOf(Preferencias.leer("oscuro")?.toBoolean() ?: sistemaOscuro) }
    var unidad by rememberSaveable { mutableStateOf(Unidad.desdeNombre(Preferencias.leer("unidad"))) }
    var iluminacion by rememberSaveable { mutableStateOf(Preferencias.leerEnum("iluminacion", Iluminacion.AUTOMATICA)) }
    // La unidad cuyo campus se ve; puede ser otra que la del color (se pregunta al cambiar de unidad).
    var sede by rememberSaveable { mutableStateOf(Unidad.desdeNombre(Preferencias.leer("sede"))) }
    var preguntar by remember { mutableStateOf<Unidad?>(null) }
    // La marca repetida pertenece al sitio web. Tampoco se recupera de ajustes anteriores.
    val conMarca = false
    var configurando by remember { mutableStateOf(false) }
    // Prototipo 3: rutas en cada campus que ya tiene su red de caminos (campus*/rutas.json).
    val red = remember(redes, sede) { redes[sede]?.let { runCatching { leerRed(it) }.getOrNull() } }
    var eligiendoRuta by remember { mutableStateOf(false) }
    var ruta by remember { mutableStateOf<Ruta?>(null) }
    var rutaTexto by remember { mutableStateOf("") }
    // Lo que sugirió la cámara: abre «Ruta» con ese destino ya elegido para que el usuario lo confirme.
    var sugerido by remember { mutableStateOf<Destino?>(null) }
    LaunchedEffect(reconocido) {
        val r = reconocido ?: return@LaunchedEffect
        sugerido = red?.destinos?.find { it.id == r.destino }
        if (reconocedorDe(sede) != null && sugerido != null) eligiendoRuta = true
    }
    var hora by remember { mutableStateOf(horaLocal()) }
    LaunchedEffect(Unit) {
        while (true) { // revisa la hora cada minuto: al dar las 19:00 el campus se hace de noche
            delay(60_000)
            hora = horaLocal()
        }
    }
    val noche = when (iluminacion) {
        Iluminacion.AUTOMATICA -> esDeNoche(hora)
        Iluminacion.DIA -> false
        Iluminacion.NOCHE -> true
    }
    var clima by rememberSaveable { mutableStateOf(Preferencias.leerEnum("clima", ModoClima.AUTOMATICO)) }
    var lluviaActual by remember(sede, clima) { mutableStateOf<Boolean?>(null) }
    var traficoAbierto by remember(sede) { mutableStateOf(false) }
    LaunchedEffect(sede, clima, consultarClima, traficoAbierto) {
        if (traficoAbierto || clima != ModoClima.AUTOMATICO || consultarClima == null) return@LaunchedEffect
        while (true) {
            lluviaActual = consultarClima(sede)
            delay(if (lluviaActual == null) 120_000 else 900_000)
        }
    }
    val llueve = clima == ModoClima.LLUVIA || clima == ModoClima.AUTOMATICO && lluviaActual == true
    val urls = LocalUriHandler.current
    MaterialTheme(colorScheme = esquemaDeColor(unidad, oscuro)) {
        var proveedor by rememberSaveable { mutableStateOf(0) }
        var centrar by rememberSaveable { mutableStateOf(0) }
        var vista by rememberSaveable { mutableStateOf(Vista.MAPA) }
        var enLaUam by rememberSaveable { mutableStateOf(false) } // «UAM» centra el campus; «Ubicarme», a ti
        var inclinada by rememberSaveable { mutableStateOf(false) }
        var frecuenciaMetrobus by rememberSaveable {
            mutableStateOf(Preferencias.leer("metrobusFrecuencia")?.toIntOrNull()?.takeIf { it in 2..30 } ?: 8)
        }
        var demoMetrobus by remember { mutableStateOf(0) }
        // Mantener la cámara al alternar 2D/3D en esta sede, sin acumular motores al visitar otras.
        var conservar3D by remember(sede) { mutableStateOf(false) }
        val recorrido = remember(sede) { if (sede == Unidad.AZCAPOTZALCO) ControlRecorrido() else null }
        Box(Modifier.fillMaxSize()) {
            // Desmontar el motor nativo mientras usamos WebGL. La ruta permanece en App.
            if (traficoAbierto && visorTrafico != null) {
                visorTrafico(sede) { traficoAbierto = false }
                return@Box
            }
            if (sede.carpeta != null && (vista == Vista.TRES_D || conservar3D)) {
                key(sede) {
                    SideEffect { conservar3D = true }
                    Campus3D(
                        sede, visible = vista == Vista.TRES_D, inclinada, noche, conMarca,
                        ruta, Modifier.fillMaxSize(), frecuenciaMetrobus, demoMetrobus, recorrido,
                    )
                }
            }
            // El reproductor incluye controles y créditos propios. Conservamos la ruta y la vista manual.
            if (recorrido?.activo == true) return@Box
            if (vista == Vista.TRES_D && sede.carpeta == null) EnDesarrollo(sede, Modifier.fillMaxSize())
            if (vista != Vista.TRES_D) {
                val centro = if (enLaUam || ubicacion == null) sede.centro else ubicacion
                Mapa(centro, ubicacion, proveedor, centrar, conTeselas = vista == Vista.MAPA, noche, sede, conMarca, ruta, Modifier.fillMaxSize(), red)
            }

            if (llueve) LluviaEnPantalla(Modifier.fillMaxSize())

            Card(Modifier.safeDrawingPadding().padding(12.dp).widthIn(max = 480.dp).fillMaxWidth()) {
                Row(Modifier.padding(start = 16.dp, end = 4.dp, top = 8.dp, bottom = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text("Campus UAM", style = MaterialTheme.typography.titleLarge)
                        Text(ubicacion?.let {
                            when (red?.ubicacionDentroDelPerimetro(it)) {
                                true -> "Tu ubicación está dentro de ${sede.titulo}."
                                false -> "Tu ubicación está fuera de ${sede.titulo}."
                                null -> describir(it, sede)
                            }
                        } ?: mensaje, style = MaterialTheme.typography.bodyMedium)
                        if (rutaTexto.isNotEmpty()) {
                            Text(rutaTexto, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.primary)
                        }
                        SelectorDeVista(vista) { vista = it }
                    }
                    // Tema arriba; si un proveedor no carga, se elige otro abajo.
                    Column(horizontalAlignment = Alignment.End) {
                        // Cada elección se guarda: al volver a abrir la app sigue igual.
                        MenuTema(
                            unidad, oscuro, iluminacion,
                            onUnidad = {
                                unidad = it
                                Preferencias.guardar("unidad", it.name)
                                if (it != sede) preguntar = it
                            },
                            onOscuro = { oscuro = it; Preferencias.guardar("oscuro", it.toString()) },
                            onIluminacion = { iluminacion = it; Preferencias.guardar("iluminacion", it.name) },
                        )
                        Box {
                            var climaAbierto by remember { mutableStateOf(false) }
                            TextButton(onClick = { climaAbierto = true }) { Text("Clima ▾") }
                            DropdownMenu(climaAbierto, onDismissRequest = { climaAbierto = false }) {
                                ModoClima.entries.forEach { modo ->
                                    DropdownMenuItem(
                                        text = { Text((if (clima == modo) "✓  " else "     ") + modo.titulo) },
                                        onClick = {
                                            clima = modo
                                            Preferencias.guardar("clima", modo.name)
                                            climaAbierto = false
                                        },
                                    )
                                }
                                if (clima == ModoClima.AUTOMATICO) {
                                    DropdownMenuItem(
                                        text = { Text(if (lluviaActual == null) "Tiempo sin confirmar · Open-Meteo"
                                            else if (llueve) "Lluvia · Open-Meteo" else "Seco · Open-Meteo") },
                                        onClick = { urls.openUri(atribucionClima) },
                                    )
                                }
                            }
                        }
                        TextButton(onClick = { configurando = true }) { Text("⚙ Ajustes") }
                        Box {
                            var abierto by remember { mutableStateOf(false) }
                            TextButton(onClick = { abierto = true }) { Text("Mapa ▾") }
                            DropdownMenu(abierto, onDismissRequest = { abierto = false }) {
                                PROVEEDORES.forEachIndexed { i, p ->
                                    DropdownMenuItem(
                                        text = { Text((if (i == proveedor) "✓  " else "     ") + p.nombre) },
                                        onClick = { proveedor = i; abierto = false },
                                    )
                                }
                            }
                        }
                    }
                }
            }

            if (vista != Vista.MAPA) {
                Column(Modifier.align(Alignment.BottomStart).safeDrawingPadding().padding(end = 144.dp)) {
                    // Desde el plano también se puede abrir sin cargar antes el GLB nativo.
                    if (visorTrafico != null && sede.carpeta != null) {
                        ExtendedFloatingActionButton(
                            onClick = {
                                recorrido?.disponible = false
                                conservar3D = false
                                traficoAbierto = true
                            },
                            modifier = Modifier.padding(start = 16.dp, bottom = 12.dp),
                            containerColor = MaterialTheme.colorScheme.primary,
                            contentColor = MaterialTheme.colorScheme.onPrimary,
                        ) { Text("Tráfico 3D") }
                    }
                    CreditosCampus(Modifier, plano = vista == Vista.PLANO)
                }
            }

            Column(
                Modifier.align(Alignment.BottomEnd).safeDrawingPadding().padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
                horizontalAlignment = Alignment.End,
            ) {
                if (vista == Vista.TRES_D && recorrido?.disponible == true) {
                    ExtendedFloatingActionButton(
                        onClick = { recorrido.activo = true },
                        containerColor = MaterialTheme.colorScheme.primary,
                        contentColor = MaterialTheme.colorScheme.onPrimary,
                    ) {
                        Text("Recorrido")
                    }
                }
                // La red activa corresponde a la sede seleccionada.
                if (red != null && (vista != Vista.TRES_D || sede.carpeta != null)) {
                    ExtendedFloatingActionButton(onClick = {
                        rutaTexto = ""
                        if (ruta == null) { sugerido = null; eligiendoRuta = true } else ruta = null
                    }) {
                        Text(if (ruta == null) "Ruta" else "Quitar ruta")
                    }
                }
                if (vista == Vista.TRES_D) {
                    if (sede == Unidad.AZCAPOTZALCO) {
                        Box {
                            var metrobusAbierto by remember { mutableStateOf(false) }
                            TextButton(onClick = { metrobusAbierto = true }) { Text("Metrobús L6") }
                            DropdownMenu(metrobusAbierto, onDismissRequest = { metrobusAbierto = false }) {
                                DropdownMenuItem(
                                    text = { Text("Ver pasar un autobús · Simulación") },
                                    onClick = { demoMetrobus++; metrobusAbierto = false },
                                )
                                listOf(5, 8, 10, 15, 20).forEach { minutos ->
                                    DropdownMenuItem(
                                        text = { Text((if (frecuenciaMetrobus == minutos) "✓  " else "     ") + "Cada $minutos min") },
                                        onClick = {
                                            frecuenciaMetrobus = minutos
                                            Preferencias.guardar("metrobusFrecuencia", minutos.toString())
                                            metrobusAbierto = false
                                        },
                                    )
                                }
                            }
                        }
                    }
                    ExtendedFloatingActionButton(onClick = { inclinada = !inclinada }) {
                        Text(if (inclinada) "Desde arriba" else "Inclinar")
                    }
                } else {
                    if (reconocedorDe(sede) != null && red != null && onReconocer != null) {
                        ExtendedFloatingActionButton(onClick = { onReconocer(sede) }) { Text("Reconocer edificio") }
                    }
                    ExtendedFloatingActionButton(onClick = { enLaUam = true; centrar++ }) { Text("UAM") }
                    ExtendedFloatingActionButton(onClick = { enLaUam = false; centrar++; onUbicar() }) { Text("Ubicarme") }
                }
            }

            if (eligiendoRuta && red != null) {
                ElegirRuta(
                    red, sede.titulo, conUbicacion = ubicacion != null, onCerrar = { eligiendoRuta = false },
                    hastaInicial = sugerido,
                    aviso = sugerido?.let { "La cámara cree ver: ${it.nombre}. Confirma el destino; la ruta parte de tu ubicación." },
                ) { desde, hasta ->
                    eligiendoRuta = false
                    val calculada = if (desde == null) ubicacion?.let { red.rutaDesde(it, hasta) }
                                    else red.rutaMasCorta(desde.nodo, hasta.nodo)?.let { it to false }
                    ruta = calculada?.first
                    rutaTexto = calculada?.let { (r, porAcceso) ->
                        buildString {
                            if (r.metros < 0.5) append("Ya estás en el punto de llegada.")
                            else append("Ruta a ${hasta.nombre} · ${r.metros.toInt()} m · ${r.minutos} min a pie")
                            if (porAcceso) {
                                val puerta = red.destinos.find { it.id == r.inicioAcceso }?.nombre
                                append("\nInicio en ${puerta ?: "el acceso más cercano"}.")
                            }
                            if (r.incluyeEscaleras) append("\nEl recorrido incluye escaleras.")
                            hasta.nivel?.let { append("\nLa línea llega a la entrada del edificio ${hasta.edificio}. El destino está en ${nombrePiso(it)}.") }
                            hasta.referencia?.let { append("\n$it") }
                        }
                    } ?: if (desde == null) "No se pudo trazar desde tu ubicación. Elige un acceso como origen."
                         else "No hay camino hacia ${hasta.nombre}."
                    enLaUam = true
                    centrar++
                }
            }

            if (configurando) {
                Configuracion(
                    onCerrar = { configurando = false },
                    onPrivacidad = onPrivacidad,
                )
            }

            // Al cambiar de unidad en «Tema ▾»: ¿ir también a su campus?
            preguntar?.let { u ->
                AlertDialog(
                    onDismissRequest = { preguntar = null },
                    title = { Text("¿Ir a ${u.titulo}?") },
                    text = {
                        Text(if (u.carpeta != null) "El mapa, el plano 2D y el modelo 3D cambian a esa unidad."
                             else "Su croquis todavía está en desarrollo: el mapa irá a la unidad y marcará dónde está.")
                    },
                    confirmButton = {
                        TextButton(onClick = {
                            sede = u
                            ruta = null // la ruta era del otro campus
                            rutaTexto = ""
                            Preferencias.guardar("sede", u.name)
                            enLaUam = true
                            centrar++
                            preguntar = null
                        }) { Text("Ir") }
                    },
                    dismissButton = { TextButton(onClick = { preguntar = null }) { Text("Sólo el color") } },
                )
            }
        }
    }
}

/** En lugar del 3D, mientras la unidad no tiene croquis: un cuadro de su color con «En desarrollo…». */
@Composable
private fun EnDesarrollo(sede: Unidad, modifier: Modifier = Modifier) {
    Box(modifier.background(MaterialTheme.colorScheme.surfaceContainer), contentAlignment = Alignment.Center) {
        Box(
            Modifier.size(220.dp).background(sede.color.copy(alpha = 0.18f)).border(3.dp, sede.color),
            contentAlignment = Alignment.Center,
        ) {
            Text("En desarrollo…", color = sede.color, style = MaterialTheme.typography.titleLarge)
        }
    }
}


@Composable
private fun SelectorDeVista(vista: Vista, elegir: (Vista) -> Unit) {
    BoxWithConstraints(Modifier.padding(top = 8.dp)) {
        // Si no caben los tres botones con icono, mantener las palabras completas.
        val compacto = maxWidth < 226.dp * LocalDensity.current.fontScale
        SingleChoiceSegmentedButtonRow {
            Vista.entries.forEachIndexed { i, opcion ->
                val activa = vista == opcion
                SegmentedButton(
                    selected = activa,
                    onClick = { elegir(opcion) },
                    shape = SegmentedButtonDefaults.itemShape(i, Vista.entries.size),
                    contentPadding = if (compacto) PaddingValues(horizontal = 2.dp, vertical = 8.dp)
                        else SegmentedButtonDefaults.ContentPadding,
                    icon = { if (!compacto) SegmentedButtonDefaults.Icon(active = activa) },
                ) { Text(opcion.nombre) }
            }
        }
    }
}
