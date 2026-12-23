import MapKit
import Shared
import SwiftUI
import UIKit

private enum VistaCampus: String, CaseIterable, Identifiable {
    case mapa = "Mapa"
    case plano = "2D"

    var id: Self { self }
}

private enum FondoMapa: Int32, CaseIterable, Identifiable {
    case estandar
    case satelite
    case hibrido

    var id: Self { self }

    var nombre: String {
        switch self {
        case .estandar: "Estándar"
        case .satelite: "Satélite"
        case .hibrido: "Híbrido"
        }
    }
}

private struct MapaCampusView: UIViewRepresentable {
    let sede: Unidad
    let centrar: Int32
    let fondo: FondoMapa
    let noche: Bool
    let conMarca: Bool
    @Binding var falloCarga: Bool

    func makeUIView(context: Context) -> MKMapView {
        Mapa_iosKt.crearMapaCampusIos { fallo in
            falloCarga = fallo.boolValue
        }
    }

    func updateUIView(_ mapa: MKMapView, context: Context) {
        Mapa_iosKt.actualizarMapaCampusIos(
            mapa: mapa, sede: sede, centrar: centrar, proveedor: fondo.rawValue, noche: noche, conMarca: conMarca
        )
    }
}

private struct PlanoCampusView: UIViewControllerRepresentable {
    let sede: Unidad
    let noche: Bool
    let oscuro: Bool
    let conMarca: Bool

    func makeUIViewController(context: Context) -> UIViewController {
        MainViewControllerKt.PlanoCampusViewController(sede: sede, noche: noche, oscuro: oscuro, conMarca: conMarca)
    }

    func updateUIViewController(_ controller: UIViewController, context: Context) {}
}

private struct EncuadrePlano: Hashable {
    let sede: String
    let centrar: Int32
    let noche: Bool
    let oscuro: Bool
    let conMarca: Bool
}

struct ContentView: View {
    @Environment(\.colorScheme) private var temaDelSistema
    @AppStorage("sede") private var sedeGuardada = "AZCAPOTZALCO"
    @AppStorage("unidad") private var colorGuardado = "AZCAPOTZALCO"
    @AppStorage("oscuro") private var temaOscuro = ""
    @AppStorage("iluminacion") private var iluminacion = "AUTOMATICA"
    @AppStorage("desarrollador") private var desarrollador = "false"
    @AppStorage("marca") private var marca = "true"

    @State private var vista: VistaCampus = .mapa
    @State private var fondo: FondoMapa = .estandar
    @State private var centrar: Int32 = 0
    @State private var siguienteSede: Unidad?
    @State private var confirmarSede = false
    @State private var mostrarAjustes = false
    @State private var falloCarga = false

    private var sede: Unidad { Unidad.companion.desdeNombre(nombre: sedeGuardada) }
    private var unidad: Unidad { Unidad.companion.desdeNombre(nombre: colorGuardado) }
    private var oscuro: Bool { temaOscuro.isEmpty ? temaDelSistema == .dark : temaOscuro == "true" }
    private var conMarca: Bool { desarrollador != "true" || marca == "true" }

    private var color: Color {
        let argb = UInt32(bitPattern: MainViewControllerKt.colorUnidadIos(sede: unidad))
        return Color(
            red: Double((argb >> 16) & 255) / 255,
            green: Double((argb >> 8) & 255) / 255,
            blue: Double(argb & 255) / 255
        )
    }

    var body: some View {
        VStack(spacing: 0) {
            cabecera

            TimelineView(.periodic(from: .now, by: 60)) { contexto in
                let noche = esDeNoche(en: contexto.date)
                switch vista {
                case .mapa:
                    MapaCampusView(
                        sede: sede, centrar: centrar, fondo: fondo, noche: noche,
                        conMarca: conMarca, falloCarga: $falloCarga
                    )
                    .overlay(alignment: .top) {
                        if falloCarga {
                            Text("Mapa base no disponible. El plano 2D sigue disponible.")
                                .font(.footnote)
                                .padding(8)
                                .background(.regularMaterial, in: Capsule())
                                .padding(12)
                                .allowsHitTesting(false)
                        }
                    }
                case .plano:
                    PlanoCampusView(sede: sede, noche: noche, oscuro: oscuro, conMarca: conMarca)
                        .id(EncuadrePlano(sede: sedeGuardada, centrar: centrar, noche: noche, oscuro: oscuro, conMarca: conMarca))
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)

            HStack {
                if conMarca {
                    Text("© @gabrielhuav")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
                Spacer()
                Button("UAM") { centrar &+= 1 }
                    .buttonStyle(.borderedProminent)
                    .accessibilityHint("Vuelve al encuadre de la unidad seleccionada")
            }
            .padding()
        }
        .background(.background)
        .tint(color)
        .preferredColorScheme(temaOscuro.isEmpty ? nil : (oscuro ? .dark : .light))
        .alert(
            "¿Ir a \(siguienteSede?.titulo ?? "esta unidad")?",
            isPresented: $confirmarSede,
            presenting: siguienteSede
        ) { destino in
            Button("Sólo el color", role: .cancel) {}
            Button("Ir") {
                sedeGuardada = destino.name
                centrar &+= 1
            }
        } message: { _ in
            Text("El mapa y el plano 2D cambian a esa unidad.")
        }
        .sheet(isPresented: $mostrarAjustes) {
            NavigationStack {
                Form {
                    Toggle("Modo desarrollador", isOn: preferenciaBooleana($desarrollador))
                    if desarrollador == "true" {
                        Toggle("Marca de agua", isOn: preferenciaBooleana($marca))
                    }
                }
                .navigationTitle("Ajustes")
                .toolbar {
                    ToolbarItem(placement: .confirmationAction) {
                        Button("Listo") { mostrarAjustes = false }
                    }
                }
            }
        }
    }

    private var cabecera: some View {
        HStack(spacing: 16) {
            VStack(alignment: .leading, spacing: 6) {
                Text("Campus UAM").font(.title2)
                Text(sede.nombre).foregroundStyle(.secondary)
                Picker("Vista", selection: $vista) {
                    ForEach(VistaCampus.allCases) { opcion in
                        Text(opcion.rawValue).tag(opcion)
                    }
                }
                .pickerStyle(.segmented)
            }

            VStack(alignment: .trailing, spacing: 8) {
                Menu("Tema") {
                    Section("Apariencia") {
                        Button("Claro") { temaOscuro = "false" }
                        Button("Oscuro") { temaOscuro = "true" }
                    }
                    Section("Unidad") {
                        ForEach(Unidad.entries, id: \.name) { unidad in
                            Button(unidad.nombre) {
                                colorGuardado = unidad.name
                                if unidad.name != sedeGuardada {
                                    siguienteSede = unidad
                                    confirmarSede = true
                                }
                            }
                        }
                    }
                    Section("Iluminación") {
                        Button("Según la hora") { iluminacion = "AUTOMATICA" }
                        Button("Día") { iluminacion = "DIA" }
                        Button("Noche") { iluminacion = "NOCHE" }
                    }
                }
                Button { mostrarAjustes = true } label: {
                    Label("Ajustes", systemImage: "gearshape")
                }
                if vista == .mapa {
                    Menu("Mapa") {
                        ForEach(FondoMapa.allCases) { opcion in
                            Button(opcion.nombre) { fondo = opcion }
                        }
                    }
                }
            }
            .fixedSize(horizontal: true, vertical: false)
        }
        .padding()
        .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 16))
        .padding(.horizontal, 12)
        .padding(.vertical, 8)
    }

    private func esDeNoche(en fecha: Date) -> Bool {
        switch iluminacion {
        case "DIA": false
        case "NOCHE": true
        default: CampusKt.esDeNoche(hora: Int32(Calendar.current.component(.hour, from: fecha)))
        }
    }

    private func preferenciaBooleana(_ valor: Binding<String>) -> Binding<Bool> {
        Binding(get: { valor.wrappedValue == "true" }, set: { valor.wrappedValue = $0 ? "true" : "false" })
    }
}
