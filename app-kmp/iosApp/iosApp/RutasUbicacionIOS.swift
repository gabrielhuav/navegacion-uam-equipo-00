import Combine
import CoreLocation
import Shared
import SwiftUI
import UIKit

/// Core Location toma una lectura por petición y sólo mientras se usa la app.
@MainActor
final class UbicacionIOS: NSObject, ObservableObject, @preconcurrency CLLocationManagerDelegate {
    private enum Estado {
        case inicial
        case esperandoPermiso
        case buscando
        case lista
        case denegada
        case restringida
        case noDisponible
    }

    @Published private(set) var ubicacion: Ubicacion?
    @Published private var estado: Estado = .inicial

    private let gestor = CLLocationManager()

    override init() {
        super.init()
        gestor.delegate = self
        gestor.desiredAccuracy = kCLLocationAccuracyBest
    }

    var puedeAbrirAjustes: Bool { estado == .denegada }

    func solicitar() {
        guard estado != .esperandoPermiso, estado != .buscando else { return }

        switch gestor.authorizationStatus {
        case .notDetermined:
            estado = .esperandoPermiso
            gestor.requestWhenInUseAuthorization()
        case .authorizedAlways, .authorizedWhenInUse:
            empezarLectura()
        case .denied:
            retirarUbicacion(estado: .denegada)
        case .restricted:
            retirarUbicacion(estado: .restringida)
        @unknown default:
            retirarUbicacion(estado: .noDisponible)
        }
    }

    func abrirAjustes() {
        guard let url = URL(string: UIApplication.openSettingsURLString) else { return }
        UIApplication.shared.open(url)
    }

    func mensaje(sede: Unidad, red: Red?) -> String {
        if let ubicacion {
            if let dentro = red?.ubicacionDentroDelPerimetro(yo: ubicacion)?.boolValue {
                return "Tu ubicación está \(dentro ? "dentro" : "fuera") de \(sede.titulo)."
            }
            return UbicacionKt.describir(yo: ubicacion, sede: sede)
        }

        switch estado {
        case .esperandoPermiso, .buscando:
            return "Buscando tu ubicación…"
        case .denegada, .restringida:
            return "Sin permiso de ubicación. El mapa muestra \(sede.titulo)."
        case .noDisponible:
            return "No se pudo leer tu ubicación. El mapa muestra \(sede.titulo)."
        case .inicial, .lista:
            return sede.nombre
        }
    }

    func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        switch manager.authorizationStatus {
        case .authorizedAlways, .authorizedWhenInUse:
            if estado == .esperandoPermiso || estado == .denegada || estado == .restringida {
                empezarLectura()
            }
        case .denied:
            retirarUbicacion(estado: .denegada)
        case .restricted:
            retirarUbicacion(estado: .restringida)
        case .notDetermined:
            if estado != .esperandoPermiso {
                retirarUbicacion(estado: .inicial)
            }
        @unknown default:
            retirarUbicacion(estado: .noDisponible)
        }
    }

    func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard estado == .buscando else { return }
        if let valida = locations.reversed().first(where: esValida) {
            mostrar(valida)
        } else {
            usarUltimaLectura(manager)
        }
    }

    func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {
        guard estado == .buscando else { return }
        if (error as? CLError)?.code == .denied {
            retirarUbicacion(estado: manager.authorizationStatus == .restricted ? .restringida : .denegada)
        } else {
            usarUltimaLectura(manager)
        }
    }

    private func empezarLectura() {
        guard estado != .buscando else { return }
        estado = .buscando
        gestor.requestLocation()
    }

    private func retirarUbicacion(estado siguiente: Estado) {
        if estado == .buscando {
            gestor.stopUpdatingLocation()
        }
        ubicacion = nil
        estado = siguiente
    }

    private func usarUltimaLectura(_ manager: CLLocationManager) {
        if let anterior = manager.location, esValida(anterior) {
            mostrar(anterior)
        } else {
            retirarUbicacion(estado: .noDisponible)
        }
    }

    private func esValida(_ lugar: CLLocation) -> Bool {
        lugar.horizontalAccuracy >= 0 && CLLocationCoordinate2DIsValid(lugar.coordinate)
    }

    private func mostrar(_ lugar: CLLocation) {
        ubicacion = Ubicacion(latitud: lugar.coordinate.latitude, longitud: lugar.coordinate.longitude)
        estado = .lista
    }
}

struct SeleccionRutaIOS: View {
    let red: Red
    let sede: Unidad
    let ubicacion: Ubicacion?
    let onTrazar: (ResultadoRutaIOS) -> Void

    @Environment(\.dismiss) private var cerrar
    @State private var desdeID: String?
    @State private var hastaID: String?

    private let destinos: [Destino]
    private let sugerido: Destino?

    init(
        red: Red, sede: Unidad, ubicacion: Ubicacion?, destinoSugerido: String? = nil,
        onTrazar: @escaping (ResultadoRutaIOS) -> Void
    ) {
        self.red = red
        self.sede = sede
        self.ubicacion = ubicacion
        self.onTrazar = onTrazar
        destinos = red.destinos.sorted { $0.nombre.localizedStandardCompare($1.nombre) == .orderedAscending }
        sugerido = red.destinos.first { $0.id == destinoSugerido }
        _hastaID = State(initialValue: sugerido?.id)
    }

    private var desde: Destino? { destinos.first { $0.id == desdeID } }
    private var hasta: Destino? { destinos.first { $0.id == hastaID } }

    private var puedeTrazar: Bool {
        hasta != nil && (desde != nil || ubicacion != nil) && desdeID != hastaID
    }

    var body: some View {
        NavigationStack {
            Form {
                if red.aproximada {
                    Text("Ruta aproximada. Falta verificar los andadores en campo.")
                        .font(.footnote)
                        .foregroundStyle(.secondary)
                }
                if let sugerido {
                    Text(avisoReconocimiento(sugerido))
                        .foregroundStyle(.secondary)
                }
                Section("Desde") {
                    NavigationLink {
                        SelectorLugarRutaIOS(
                            titulo: "Desde",
                            destinos: destinos.filter { $0.edificio == nil },
                            elegido: $desdeID,
                            incluirUbicacion: ubicacion != nil
                        )
                    } label: {
                        Text(desde?.nombre ?? (ubicacion == nil ? "Elige un lugar" : "Mi ubicación"))
                    }
                    .accessibilityIdentifier("ruta-origen")
                }
                Section("Hasta") {
                    NavigationLink {
                        SelectorLugarRutaIOS(
                            titulo: "Hasta", destinos: destinos, elegido: $hastaID,
                            incluirUbicacion: false
                        )
                    } label: {
                        Text(hasta?.nombre ?? "Elige tu destino")
                    }
                    .accessibilityIdentifier("ruta-destino")
                    if let hasta, let detalles = Rutas_iosKt.detallesDestinoIOS(destino: hasta) {
                        Text(detalles)
                            .font(.footnote)
                            .foregroundStyle(.secondary)
                    }
                }
            }
            .navigationTitle("Ruta en \(sede.titulo)")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancelar") { cerrar() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Trazar", action: trazar)
                        .disabled(!puedeTrazar)
                }
            }
        }
    }

    private func avisoReconocimiento(_ destino: Destino) -> String {
        let origen: String
        if let desde {
            origen = "La ruta parte de \(desde.nombre)."
        } else if ubicacion != nil {
            origen = "La ruta parte de tu ubicación."
        } else {
            origen = "Elige un origen."
        }
        return "La cámara cree ver \(destino.nombre). Confirma el destino. \(origen)"
    }

    private func trazar() {
        guard puedeTrazar, let hasta else { return }
        onTrazar(Rutas_iosKt.calcularRutaIOS(red: red, desde: desde, hasta: hasta, ubicacion: ubicacion))
        cerrar()
    }
}

private struct SelectorLugarRutaIOS: View {
    let titulo: String
    let destinos: [Destino]
    @Binding var elegido: String?
    let incluirUbicacion: Bool

    @Environment(\.dismiss) private var cerrar
    @State private var consulta = ""

    private var coincidencias: [Destino] {
        let terminos = normalizarBusqueda(consulta).split(whereSeparator: \.isWhitespace)
        guard !terminos.isEmpty else { return destinos }
        return destinos.filter { destino in
            let texto = normalizarBusqueda("\(destino.nombre) \(destino.id)")
            return terminos.allSatisfy { texto.contains($0) }
        }
    }

    var body: some View {
        lugares
            .searchable(text: $consulta, placement: .navigationBarDrawer(displayMode: .always),
                        prompt: "Nombre o código")
            .navigationTitle(titulo)
            .navigationBarTitleDisplayMode(.inline)
    }

    private var lugares: some View {
        List {
            if incluirUbicacion {
                opcion("Mi ubicación", id: nil)
            }
            let filtrados = coincidencias
            if filtrados.isEmpty {
                Text("Sin coincidencias")
                    .foregroundStyle(.secondary)
            }
            ForEach(filtrados, id: \.id) { destino in
                opcion(destino.nombre, id: destino.id)
            }
        }
    }

    private func opcion(_ nombre: String, id: String?) -> some View {
        Button {
            elegido = id
            cerrar()
        } label: {
            HStack {
                Text(nombre)
                    .foregroundStyle(.primary)
                Spacer()
                if elegido == id {
                    Image(systemName: "checkmark")
                        .accessibilityHidden(true)
                }
            }
            .contentShape(Rectangle())
        }
        .accessibilityAddTraits(elegido == id ? .isSelected : [])
        .accessibilityIdentifier("ruta-lugar-\(id ?? "gps")")
    }

    private func normalizarBusqueda(_ texto: String) -> String {
        texto.folding(options: [.caseInsensitive, .diacriticInsensitive], locale: Locale(identifier: "es"))
            .replacingOccurrences(of: "-", with: "")
    }
}
