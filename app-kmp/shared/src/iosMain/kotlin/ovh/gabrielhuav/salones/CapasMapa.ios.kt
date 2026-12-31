@file:OptIn(kotlinx.cinterop.ExperimentalForeignApi::class)

package ovh.gabrielhuav.salones

import kotlinx.cinterop.allocArray
import kotlinx.cinterop.get
import kotlinx.cinterop.memScoped
import platform.CoreGraphics.CGRectMake
import platform.CoreLocation.CLLocationCoordinate2D
import platform.CoreLocation.CLLocationCoordinate2DMake
import platform.MapKit.MKAnnotationProtocol
import platform.MapKit.MKAnnotationView
import platform.MapKit.MKMapView
import platform.MapKit.MKOverlayLevelAboveLabels
import platform.MapKit.MKOverlayProtocol
import platform.MapKit.MKOverlayRenderer
import platform.MapKit.MKPointAnnotation
import platform.MapKit.MKPolyline
import platform.MapKit.MKPolylineRenderer
import platform.MapKit.addOverlay
import platform.MapKit.removeOverlay
import platform.UIKit.UIColor

internal fun uiColorArgb(argb: Int): UIColor = UIColor(
    red = ((argb ushr 16) and 255) / 255.0,
    green = ((argb ushr 8) and 255) / 255.0,
    blue = (argb and 255) / 255.0,
    alpha = ((argb ushr 24) and 255) / 255.0,
)

internal class CapasNavegacionMapa {
    private var rutaActual: Ruta? = null
    private var colorActual: Int? = null
    private var posicionActual: Ubicacion? = null
    private var borde: MKPolyline? = null
    private var camino: MKPolyline? = null
    private var inicio: MKPointAnnotation? = null
    private var fin: MKPointAnnotation? = null
    private var ubicacion: MKPointAnnotation? = null

    fun actualizar(mapa: MKMapView, ruta: Ruta?, colorRuta: Int, marcador: Ubicacion?) {
        if (rutaActual != ruta || colorActual != colorRuta) {
            borde?.let { mapa.removeOverlay(it) }
            camino?.let { mapa.removeOverlay(it) }
            inicio?.let(mapa::removeAnnotation)
            fin?.let(mapa::removeAnnotation)
            borde = null
            camino = null
            inicio = null
            fin = null
            rutaActual = ruta
            colorActual = colorRuta

            if (ruta != null && ruta.puntos.size >= 2) {
                borde = polilinea(ruta)
                camino = polilinea(ruta)
                inicio = anotacion(ruta.puntos.first(), "Inicio")
                fin = anotacion(ruta.puntos.last(), "Destino")
                borde?.let { mapa.addOverlay(it, MKOverlayLevelAboveLabels) }
                camino?.let { mapa.addOverlay(it, MKOverlayLevelAboveLabels) }
                inicio?.let(mapa::addAnnotation)
                fin?.let(mapa::addAnnotation)
            }
        }
        if (posicionActual != marcador) {
            posicionActual = marcador
            ubicacion?.let(mapa::removeAnnotation)
            ubicacion = marcador?.let { anotacion(it, "Mi ubicación") }
            ubicacion?.let(mapa::addAnnotation)
        }
    }

    fun renderizador(overlay: MKOverlayProtocol): MKOverlayRenderer? {
        val ancho: Double
        val color: UIColor
        when (overlay) {
            borde -> {
                ancho = 9.0
                color = UIColor.whiteColor
            }
            camino -> {
                ancho = 6.0
                color = uiColorArgb(checkNotNull(colorActual))
            }
            else -> return null
        }
        return MKPolylineRenderer(overlay as MKPolyline).apply {
            strokeColor = color
            lineWidth = ancho
        }
    }

    fun vistaAnotacion(anotacion: MKAnnotationProtocol): MKAnnotationView? {
        val color: UIColor
        val diametro: Double
        when (anotacion) {
            ubicacion -> {
                color = uiColorArgb(0xFF1A73E8.toInt())
                diametro = 22.0
            }
            inicio -> {
                color = uiColorArgb(0xFF2E7D32.toInt())
                diametro = 16.0
            }
            fin -> {
                color = uiColorArgb(checkNotNull(colorActual))
                diametro = 16.0
            }
            else -> return null
        }
        return MKAnnotationView(anotacion, reuseIdentifier = null).apply {
            setFrame(CGRectMake(0.0, 0.0, diametro, diametro))
            backgroundColor = color
            layer.cornerRadius = diametro / 2
            layer.borderWidth = 2.0
            layer.borderColor = UIColor.whiteColor.CGColor
            canShowCallout = true
        }
    }

    private fun anotacion(punto: Ubicacion, titulo: String) =
        MKPointAnnotation(CLLocationCoordinate2DMake(punto.latitud, punto.longitud), titulo, null)

    private fun polilinea(ruta: Ruta): MKPolyline = memScoped {
        val coordenadas = allocArray<CLLocationCoordinate2D>(ruta.puntos.size)
        ruta.puntos.forEachIndexed { indice, punto ->
            coordenadas[indice].latitude = punto.latitud
            coordenadas[indice].longitude = punto.longitud
        }
        MKPolyline.polylineWithCoordinates(coordenadas, ruta.puntos.size.toULong())
    }
}
