@file:OptIn(kotlinx.cinterop.ExperimentalForeignApi::class)

package ovh.gabrielhuav.salones

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.UIKitView
import kotlinx.cinterop.CValue
import kotlinx.cinterop.allocArray
import kotlinx.cinterop.get
import kotlinx.cinterop.memScoped
import kotlinx.cinterop.useContents
import platform.CoreGraphics.CGAffineTransformMake
import platform.CoreGraphics.CGContextClipToRect
import platform.CoreGraphics.CGContextConcatCTM
import platform.CoreGraphics.CGContextDrawImage
import platform.CoreGraphics.CGContextRef
import platform.CoreGraphics.CGContextRestoreGState
import platform.CoreGraphics.CGContextSaveGState
import platform.CoreGraphics.CGContextScaleCTM
import platform.CoreGraphics.CGContextSetAlpha
import platform.CoreGraphics.CGContextTranslateCTM
import platform.CoreGraphics.CGImageRelease
import platform.CoreGraphics.CGRectMake
import platform.CoreImage.CIContext
import platform.CoreImage.CIFilter
import platform.CoreImage.CIImage
import platform.CoreImage.CIVector
import platform.CoreImage.createCGImage
import platform.CoreImage.filterWithName
import platform.CoreImage.kCIContextWorkingColorSpace
import platform.CoreLocation.CLLocationCoordinate2DMake
import platform.Foundation.NSError
import platform.Foundation.NSNull
import platform.MapKit.MKAnnotationProtocol
import platform.MapKit.MKAnnotationView
import platform.MapKit.MKHybridMapConfiguration
import platform.MapKit.MKImageryMapConfiguration
import platform.MapKit.MKMapElevationStyleFlat
import platform.MapKit.MKMapPoint
import platform.MapKit.MKMapPointForCoordinate
import platform.MapKit.MKMapPointMake
import platform.MapKit.MKMapPointsPerMeterAtLatitude
import platform.MapKit.MKMapRect
import platform.MapKit.MKMapRectMake
import platform.MapKit.MKMapView
import platform.MapKit.MKMapViewDelegateProtocol
import platform.MapKit.MKOverlayLevelAboveRoads
import platform.MapKit.MKOverlayProtocol
import platform.MapKit.MKOverlayRenderer
import platform.MapKit.MKPointAnnotation
import platform.MapKit.MKPolygon
import platform.MapKit.MKStandardMapConfiguration
import platform.MapKit.addOverlay
import platform.MapKit.removeOverlay
import platform.UIKit.UIEdgeInsetsMake
import platform.UIKit.UIImage
import platform.UIKit.UIUserInterfaceStyle.UIUserInterfaceStyleDark
import platform.UIKit.UIUserInterfaceStyle.UIUserInterfaceStyleLight
import platform.darwin.NSObject

@Composable
actual fun Mapa(
    centro: Ubicacion,
    marcador: Ubicacion?,
    proveedor: Int,
    centrar: Int,
    conTeselas: Boolean,
    noche: Boolean,
    sede: Unidad,
    conMarca: Boolean,
    ruta: Ruta?,
    modifier: Modifier,
    red: Red?,
) {
    if (!conTeselas) {
        PlanoCampus(sede, conMarca, noche, centrar, modifier, ruta, marcador, centro.takeIf { it != sede.centro })
        return
    }

    val colorRuta = MaterialTheme.colorScheme.primary.toArgb()
    var falloCarga by remember { mutableStateOf(false) }

    Box(modifier) {
        UIKitView(
            factory = { VistaMapaCampus { falloCarga = it } },
            modifier = Modifier.fillMaxSize(),
            update = {
                it.mostrar(sede, centro, centrar, proveedor, noche, conMarca, ruta)
                it.capas.actualizar(it, ruta, colorRuta, marcador)
            },
            onRelease = { it.delegate = null },
        )
        if (falloCarga) {
            Text(
                "Mapa base no disponible",
                modifier = Modifier.align(Alignment.BottomCenter)
                    .padding(bottom = 104.dp)
                    .background(MaterialTheme.colorScheme.surface)
                    .padding(horizontal = 8.dp, vertical = 4.dp),
                color = MaterialTheme.colorScheme.onSurface,
            )
        }
    }
}

private fun Ubicacion.coordenada() = CLLocationCoordinate2DMake(latitud, longitud)

private val contextoNocturno by lazy {
    CIContext.contextWithOptions(mapOf(kCIContextWorkingColorSpace to NSNull()))
}

private fun UIImage.planoNocturno(): UIImage {
    val imagen = CGImage ?: return this
    val original = CIImage(cGImage = imagen)
    val oscuro = CIFilter.filterWithName(
        "CIColorMatrix",
        withInputParameters = mapOf(
            "inputImage" to original,
            "inputRVector" to CIVector.vectorWithX(74.0 / 255, Y = 0.0, Z = 0.0, W = 0.0),
            "inputGVector" to CIVector.vectorWithX(0.0, Y = 86.0 / 255, Z = 0.0, W = 0.0),
            "inputBVector" to CIVector.vectorWithX(0.0, Y = 0.0, Z = 128.0 / 255, W = 0.0),
        ),
    )?.outputImage ?: return this
    val resultado = contextoNocturno.createCGImage(oscuro, fromRect = original.extent) ?: return this
    return UIImage.imageWithCGImage(resultado).also { CGImageRelease(resultado) }
}

private class PlanoSobreMapa(val geo: Georreferencia, val imagen: UIImage?) {
    val superiorIzquierda = MKMapPointForCoordinate(geo.superiorIzquierda.coordenada())
    val superiorDerecha = MKMapPointForCoordinate(geo.superiorDerecha.coordenada())
    val inferiorIzquierda = MKMapPointForCoordinate(geo.inferiorIzquierda.coordenada())
    val poligono = memScoped {
        // El cuarto vértice se obtiene en la proyección del mapa para conservar el ajuste afín.
        val (derechaX, derechaY) = superiorDerecha.useContents { x to y }
        val (abajoX, abajoY) = inferiorIzquierda.useContents { x to y }
        val inferiorDerecha = superiorIzquierda.useContents {
            MKMapPointMake(derechaX + abajoX - x, derechaY + abajoY - y)
        }
        val esquinas = listOf(superiorIzquierda, superiorDerecha, inferiorDerecha, inferiorIzquierda)
        val puntos = allocArray<MKMapPoint>(esquinas.size)
        esquinas.forEachIndexed { i, esquina ->
            val punto = puntos[i]
            esquina.useContents {
                punto.x = x
                punto.y = y
            }
        }
        MKPolygon.polygonWithPoints(puntos, esquinas.size.toULong())
    }
}

private class RenderPlanoCampus(private val plano: PlanoSobreMapa) : MKOverlayRenderer(plano.poligono) {
    override fun drawMapRect(mapRect: CValue<MKMapRect>, zoomScale: Double, inContext: CGContextRef?) {
        val imagen = plano.imagen?.CGImage ?: return
        val (x, y) = pointForMapPoint(plano.superiorIzquierda).useContents { this.x to this.y }
        val (derechaX, derechaY) = pointForMapPoint(plano.superiorDerecha).useContents { this.x to this.y }
        val (abajoX, abajoY) = pointForMapPoint(plano.inferiorIzquierda).useContents { this.x to this.y }
        val ancho = plano.geo.ancho.toDouble()
        val alto = plano.geo.alto.toDouble()
        val transformacion = CGAffineTransformMake(
            (derechaX - x) / ancho, (derechaY - y) / ancho,
            (abajoX - x) / alto, (abajoY - y) / alto,
            x, y,
        )
        CGContextSaveGState(inContext)
        CGContextClipToRect(inContext, rectForMapRect(mapRect))
        CGContextConcatCTM(inContext, transformacion)
        // El mapa proyecta su eje vertical hacia abajo; Core Graphics dibuja el PNG hacia arriba.
        CGContextTranslateCTM(inContext, 0.0, alto)
        CGContextScaleCTM(inContext, 1.0, -1.0)
        CGContextSetAlpha(inContext, 0.85)
        CGContextDrawImage(inContext, CGRectMake(0.0, 0.0, ancho, alto), imagen)
        CGContextRestoreGState(inContext)
    }
}

private class DelegadoMapaCampus(private val falloCarga: (Boolean) -> Unit) :
    NSObject(), MKMapViewDelegateProtocol {
    var plano: PlanoSobreMapa? = null
    val capas = CapasNavegacionMapa()

    override fun mapView(mapView: MKMapView, rendererForOverlay: MKOverlayProtocol): MKOverlayRenderer {
        val superpuesto = plano
        if (superpuesto?.poligono == rendererForOverlay) return RenderPlanoCampus(superpuesto)
        return capas.renderizador(rendererForOverlay) ?: MKOverlayRenderer(rendererForOverlay)
    }

    override fun mapView(mapView: MKMapView, viewForAnnotation: MKAnnotationProtocol): MKAnnotationView? =
        capas.vistaAnotacion(viewForAnnotation)

    override fun mapViewDidFinishLoadingMap(mapView: MKMapView) = falloCarga(false)

    override fun mapViewDidFailLoadingMap(mapView: MKMapView, withError: NSError) = falloCarga(true)
}

private class VistaMapaCampus(falloCarga: (Boolean) -> Unit = {}) :
    MKMapView(frame = CGRectMake(0.0, 0.0, 0.0, 0.0)) {
    private val delegadoMapa = DelegadoMapaCampus(falloCarga)
    val capas get() = delegadoMapa.capas
    private var sedeActual: Unidad? = null
    private var centroActual: Ubicacion? = null
    private var ultimoCentrado: Int? = null
    private var ultimoProveedor: Int? = null
    private var ultimaMarca: Boolean? = null
    private var ultimaNoche: Boolean? = null
    private var rutaAnterior: Ruta? = null
    private var regionCampus: CValue<MKMapRect>? = null
    private var requiereCentrar = false
    private var anotacion: MKPointAnnotation? = null

    init {
        delegate = delegadoMapa
        pitchEnabled = false
        rotateEnabled = false
    }

    fun mostrar(sede: Unidad, centro: Ubicacion, centrar: Int, proveedor: Int, noche: Boolean, conMarca: Boolean, ruta: Ruta?) {
        if (ultimoProveedor != proveedor) {
            ultimoProveedor = proveedor
            preferredConfiguration = when (proveedor) {
                1 -> MKImageryMapConfiguration(MKMapElevationStyleFlat)
                2 -> MKHybridMapConfiguration(MKMapElevationStyleFlat)
                else -> MKStandardMapConfiguration(elevationStyle = MKMapElevationStyleFlat)
            }
        }
        val estilo = if (noche) UIUserInterfaceStyleDark else UIUserInterfaceStyleLight
        if (overrideUserInterfaceStyle != estilo) overrideUserInterfaceStyle = estilo

        if (sedeActual != sede || ultimaMarca != conMarca || ultimaNoche != noche) {
            ultimaMarca = conMarca
            ultimaNoche = noche
            delegadoMapa.plano?.takeIf { it.imagen != null }?.let { removeOverlay(it.poligono) }
            delegadoMapa.plano = leerGeorreferenciaCampus(sede)?.let { geo ->
                val imagen = rutaImagenCampus(sede, conMarca)?.let { UIImage.imageWithContentsOfFile(it) }
                PlanoSobreMapa(geo, if (noche) imagen?.planoNocturno() else imagen)
            }
            delegadoMapa.plano?.takeIf { it.imagen != null }?.let { addOverlay(it.poligono, MKOverlayLevelAboveRoads) }
        }
        if (sedeActual != sede) {
            anotacion?.let(::removeAnnotation)
            anotacion = MKPointAnnotation(sede.centro.coordenada(), "UAM ${sede.nombre}", null).also(::addAnnotation)
        }
        val cambioRuta = ruta != rutaAnterior
        rutaAnterior = ruta
        if (cambioRuta || sedeActual != sede || centroActual != centro || ultimoCentrado != centrar) {
            sedeActual = sede
            centroActual = centro
            ultimoCentrado = centrar
            val plano = delegadoMapa.plano
            regionCampus = when {
                cambioRuta && centro == sede.centro && ruta != null && ruta.puntos.size >= 2 -> rectanguloRuta(ruta)
                centro == sede.centro && plano != null -> plano.poligono.boundingMapRect
                else -> rectanguloAlrededor(centro, sede.radio)
            }
            requiereCentrar = true
            aplicarEncuadre()
        }
    }

    override fun layoutSubviews() {
        super.layoutSubviews()
        aplicarEncuadre()
    }

    private fun aplicarEncuadre() {
        if (!requiereCentrar) return
        val encuadre = regionCampus ?: return
        val (ancho, alto) = bounds.useContents { size.width to size.height }
        if (ancho < 80.0 || alto < 80.0) return

        requiereCentrar = false
        val margenes = UIEdgeInsetsMake(24.0, 24.0, 30.0, 24.0)
        setVisibleMapRect(encuadre, edgePadding = margenes, animated = false)
    }
}

private fun rectanguloRuta(ruta: Ruta): CValue<MKMapRect> {
    val puntos = ruta.puntos.map { MKMapPointForCoordinate(it.coordenada()).useContents { x to y } }
    val margen = 15.0 * MKMapPointsPerMeterAtLatitude(ruta.puntos.first().latitud)
    val izquierda = puntos.minOf { it.first } - margen
    val arriba = puntos.minOf { it.second } - margen
    return MKMapRectMake(izquierda, arriba,
        puntos.maxOf { it.first } + margen - izquierda, puntos.maxOf { it.second } + margen - arriba)
}

private fun rectanguloAlrededor(centro: Ubicacion, radioMetros: Double): CValue<MKMapRect> {
    val radio = radioMetros * MKMapPointsPerMeterAtLatitude(centro.latitud)
    return MKMapPointForCoordinate(centro.coordenada()).useContents {
        MKMapRectMake(x - radio, y - radio, 2 * radio, 2 * radio)
    }
}

/** El mapa nativo para un UIViewRepresentable alojado fuera de la escena Compose. */
fun crearMapaCampusIos(falloCarga: (Boolean) -> Unit): MKMapView = VistaMapaCampus(falloCarga)

fun actualizarMapaCampusIos(
    mapa: MKMapView,
    sede: Unidad,
    centrar: Int,
    proveedor: Int,
    noche: Boolean,
    conMarca: Boolean,
    centro: Ubicacion?,
    marcador: Ubicacion?,
    ruta: Ruta?,
    colorRuta: Int,
) {
    val vista = mapa as? VistaMapaCampus ?: return
    vista.mostrar(sede, centro ?: sede.centro, centrar, proveedor, noche, conMarca, ruta)
    vista.capas.actualizar(vista, ruta, colorRuta, marcador)
}
