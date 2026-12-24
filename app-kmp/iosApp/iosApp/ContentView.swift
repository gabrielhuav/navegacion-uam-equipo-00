import MapKit
import Shared
import SwiftUI
import UIKit

private enum VistaCampus: String, CaseIterable, Identifiable {
    case mapa = "Mapa"
    case plano = "2D"
    case tresD = "3D"

    var id: Self { self }
}

private struct MapaCampusView: UIViewRepresentable {
    let sede: Unidad
    let centrar: Int32
    let fondo: FondoMapa
    let noche: Bool
    let conMarca: Bool
    let centro: Ubicacion?
    let ubicacion: Ubicacion?
    let ruta: Ruta?
    let colorRuta: Int32
    let visible: Bool
    @Binding var falloCarga: Bool

    final class Coordinator {
        var fondo: FondoMapa?
        var teselas: TeselasMapaIOS?
        var falloCarga: Binding<Bool>

        init(falloCarga: Binding<Bool>) {
            self.falloCarga = falloCarga
        }

        func seleccionar(_ nuevo: FondoMapa, en mapa: MKMapView) {
            guard fondo != nuevo else { return }
            fondo = nuevo
            if let teselas { mapa.removeOverlay(teselas) }
            teselas = nil
            Task { @MainActor [weak self] in
                self?.falloCarga.wrappedValue = false
            }
            guard let proveedor = nuevo.proveedor else { return }
            let capa = TeselasMapaIOS(proveedor: proveedor) { [weak self] in
                guard let self, fondo == nuevo else { return }
                falloCarga.wrappedValue = true
            }
            teselas = capa
            mapa.insertOverlay(capa, at: 0, level: .aboveRoads)
        }
    }

    func makeCoordinator() -> Coordinator { Coordinator(falloCarga: $falloCarga) }

    func makeUIView(context: Context) -> MKMapView {
        let coordinador = context.coordinator
        return Mapa_iosKt.crearMapaCampusIos { [weak coordinador] fallo in
            guard let coordinador, coordinador.fondo?.proveedor == nil else { return }
            coordinador.falloCarga.wrappedValue = fallo.boolValue
        }
    }

    func updateUIView(_ mapa: MKMapView, context: Context) {
        context.coordinator.falloCarga = $falloCarga
        guard visible else { return }
        Mapa_iosKt.actualizarMapaCampusIos(
            mapa: mapa, sede: sede, centrar: centrar, proveedor: fondo.estiloApple, noche: noche,
            conMarca: conMarca, centro: centro, marcador: ubicacion, ruta: ruta, colorRuta: colorRuta
        )
        context.coordinator.seleccionar(fondo, en: mapa)
    }
}

private struct PlanoCampusView: UIViewControllerRepresentable {
    let sede: Unidad
    let tema: Unidad
    let noche: Bool
    let oscuro: Bool
    let conMarca: Bool
    let centrar: Int32
    let ruta: Ruta?
    let ubicacion: Ubicacion?
    let enfocar: Ubicacion?
    let colorRuta: Int32
    let visible: Bool

    func makeCoordinator() -> PlanoCampusIOS { PlanoCampusIOS() }

    func makeUIViewController(context: Context) -> UIViewController {
        context.coordinator.controlador
    }

    func updateUIViewController(_ controller: UIViewController, context: Context) {
        guard visible else { return }
        context.coordinator.mostrar(
            sede: sede, tema: tema, noche: noche, oscuro: oscuro, conMarca: conMarca, centrar: centrar,
            ruta: ruta, ubicacion: ubicacion, enfocar: enfocar, colorRuta: colorRuta
        )
    }
}

struct ContentView: View {
    @Environment(\.colorScheme) private var temaDelSistema
    @AppStorage("sede") private var sedeGuardada = "AZCAPOTZALCO"
    @AppStorage("unidad") private var colorGuardado = "AZCAPOTZALCO"
    @AppStorage("oscuro") private var temaOscuro = ""
    @AppStorage("iluminacion") private var iluminacion = "AUTOMATICA"
    @AppStorage("desarrollador") private var desarrollador = "false"
    @AppStorage("marca") private var marca = "true"

    @StateObject private var gps = UbicacionIOS()
    @State private var vista: VistaCampus = .mapa
    @State private var fondo: FondoMapa = .teselas(0)
    @State private var centrar: Int32 = 0
    @State private var enLaUam = false
    @State private var buscarDesdePlano = false
    @State private var inclinada = false
    @State private var conPlano = false
    @State private var conVisor3D = false
    @State private var siguienteSede: Unidad?
    @State private var confirmarSede = false
    @State private var mostrarAjustes = false
    @State private var falloCarga = false
    @State private var ruta: Ruta?
    @State private var textoRuta = ""
    @State private var mostrarRuta = false
    @State private var mostrarReconocimiento = false
    @State private var destinoReconocido: String?

    private var sede: Unidad { Unidad.companion.desdeNombre(nombre: sedeGuardada) }
    private var unidad: Unidad { Unidad.companion.desdeNombre(nombre: colorGuardado) }
    private var oscuro: Bool { temaOscuro.isEmpty ? temaDelSistema == .dark : temaOscuro == "true" }
    private var conMarca: Bool { desarrollador != "true" || marca == "true" }
    private var red: Red? { Rutas_iosKt.cargarRedIOS(sede: sede) }
    private var centro: Ubicacion? { enLaUam ? nil : gps.ubicacion }
    private var argb: Int32 { MainViewControllerKt.colorRutaIos(tema: unidad, oscuro: oscuro) }

    private var color: Color {
        let argb = UInt32(bitPattern: argb)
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
                ZStack {
                    if conVisor3D || vista == .tresD {
                        Campus3DView(
                            sede: sede, noche: noche, conMarca: conMarca, inclinada: inclinada,
                            ruta: ruta, colorRuta: UInt32(bitPattern: argb), visible: vista == .tresD
                        )
                        .opacity(vista == .tresD ? 1 : 0)
                        .allowsHitTesting(vista == .tresD)
                        .accessibilityHidden(vista != .tresD)
                    }
                    mapa(noche: noche)
                        .opacity(vista == .mapa ? 1 : 0)
                        .allowsHitTesting(vista == .mapa)
                        .accessibilityHidden(vista != .mapa)
                    if conPlano || vista == .plano {
                        PlanoCampusView(
                            sede: sede, tema: unidad, noche: noche, oscuro: oscuro, conMarca: conMarca, centrar: centrar,
                            ruta: ruta, ubicacion: gps.ubicacion, enfocar: centro, colorRuta: argb, visible: vista == .plano
                        )
                        .opacity(vista == .plano ? 1 : 0)
                        .allowsHitTesting(vista == .plano)
                        .accessibilityHidden(vista != .plano)
                    }
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)

            controles
        }
        .background(.background)
        .tint(color)
        .preferredColorScheme(temaOscuro.isEmpty ? nil : (oscuro ? .dark : .light))
        .task { gps.solicitar() }
        .onChange(of: vista) { nueva in
            if nueva == .tresD { conVisor3D = true }
            if nueva == .plano { conPlano = true }
            else { buscarDesdePlano = false }
        }
        .onChange(of: gps.ubicacion, perform: mostrarUbicacionFueraDelPlano)
        .alert(
            "¿Ir a \(siguienteSede?.titulo ?? "esta unidad")?",
            isPresented: $confirmarSede,
            presenting: siguienteSede
        ) { destino in
            Button("Sólo el color", role: .cancel) {}
            Button("Ir") {
                sedeGuardada = destino.name
                ruta = nil
                textoRuta = ""
                destinoReconocido = nil
                volverAlCampus()
            }
        } message: { _ in
            Text("El mapa, el plano 2D y el modelo 3D cambian a esa unidad.")
        }
        .sheet(isPresented: $mostrarAjustes) {
            NavigationStack {
                Form {
                    Toggle("Modo desarrollador", isOn: preferenciaBooleana($desarrollador))
                    if desarrollador == "true" {
                        Toggle("Marca de agua", isOn: preferenciaBooleana($marca))
                    }
                    NavigationLink("Privacidad") {
                        AvisoPrivacidadIOS()
                            .navigationTitle("Privacidad")
                            .navigationBarTitleDisplayMode(.inline)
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
        .sheet(isPresented: $mostrarRuta) {
            if let red {
                SeleccionRutaIOS(
                    red: red, sede: sede, ubicacion: gps.ubicacion, destinoSugerido: destinoReconocido
                ) { resultado in
                    ruta = resultado.ruta
                    textoRuta = resultado.texto
                    volverAlCampus()
                }
            }
        }
        .fullScreenCover(isPresented: $mostrarReconocimiento, onDismiss: {
            if destinoReconocido != nil { mostrarRuta = true }
        }) {
            ReconocimientoIOS(sede: sede) { reconocido in
                destinoReconocido = red?.destinos.first { $0.id == reconocido.destino }?.id
            }
        }
    }

    private var cabecera: some View {
        HStack(spacing: 16) {
            VStack(alignment: .leading, spacing: 6) {
                Text("Campus UAM").font(.title2)
                Text(sede.nombre).foregroundStyle(.secondary)
                let estado = gps.mensaje(sede: sede, red: red)
                if gps.puedeAbrirAjustes {
                    Button("Permitir ubicación", action: gps.abrirAjustes)
                        .font(.footnote)
                        .accessibilityHint(estado)
                } else if estado != sede.nombre {
                    Text(estado).font(.footnote)
                }
                if !textoRuta.isEmpty {
                    Text(textoRuta)
                        .font(.footnote)
                        .foregroundStyle(color)
                        .accessibilityIdentifier("ruta-resumen")
                }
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
                        opcionMarcada("Claro", marcada: !oscuro) { temaOscuro = "false" }
                        opcionMarcada("Oscuro", marcada: oscuro) { temaOscuro = "true" }
                    }
                    Section("Unidad") {
                        ForEach(Unidad.entries, id: \.name) { unidad in
                            opcionMarcada(unidad.nombre, marcada: colorGuardado == unidad.name) {
                                colorGuardado = unidad.name
                                if unidad.name != sedeGuardada {
                                    siguienteSede = unidad
                                    confirmarSede = true
                                }
                            }
                        }
                    }
                    Section("Iluminación") {
                        opcionMarcada("Según la hora", marcada: iluminacion == "AUTOMATICA") { iluminacion = "AUTOMATICA" }
                        opcionMarcada("Día", marcada: iluminacion == "DIA") { iluminacion = "DIA" }
                        opcionMarcada("Noche", marcada: iluminacion == "NOCHE") { iluminacion = "NOCHE" }
                    }
                }
                Button { mostrarAjustes = true } label: {
                    Label("Ajustes", systemImage: "gearshape")
                }
                if vista == .mapa {
                    Menu("Mapa") {
                        ForEach(FondoMapa.remotos) { opcion in
                            opcionMarcada(opcion.nombre, marcada: fondo == opcion) { fondo = opcion }
                        }
                        Section("Apple Maps") {
                            ForEach(FondoMapa.nativos) { opcion in
                                opcionMarcada(opcion.nombre, marcada: fondo == opcion) { fondo = opcion }
                            }
                        }
                    }
                    .accessibilityIdentifier("fondos-mapa")
                }
            }
            .fixedSize(horizontal: true, vertical: false)
        }
        .padding()
        .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 16))
        .padding(.horizontal, 12)
        .padding(.vertical, 8)
    }

    private func opcionMarcada(_ titulo: String, marcada: Bool, accion: @escaping () -> Void) -> some View {
        Button(action: accion) {
            if marcada {
                Label(titulo, systemImage: "checkmark")
            } else {
                Text(titulo)
            }
        }
    }

    private func mapa(noche: Bool) -> some View {
        MapaCampusView(
            sede: sede, centrar: centrar, fondo: fondo, noche: noche, conMarca: conMarca,
            centro: centro, ubicacion: gps.ubicacion, ruta: ruta, colorRuta: argb, visible: vista == .mapa,
            falloCarga: $falloCarga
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
        .overlay(alignment: .bottomLeading) {
            if let credito = fondo.proveedor?.credito, let enlace = fondo.enlaceCredito {
                Link(credito, destination: enlace)
                    .font(.caption2)
                    .padding(5)
                    .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 4))
                    .padding(6)
            }
        }
    }

    private var controles: some View {
        VStack(alignment: .trailing, spacing: 8) {
            if vista != .tresD, ReconocimientoKt.reconocedorDe(sede: sede) != nil, red != nil {
                Button("Reconocer edificio") {
                    destinoReconocido = nil
                    mostrarReconocimiento = true
                }
                .buttonStyle(.bordered)
            }
            ViewThatFits(in: .horizontal) {
                HStack {
                    marcaAgua
                    Spacer(minLength: 4)
                    accionesPie
                }
                VStack(alignment: .trailing, spacing: 6) {
                    ViewThatFits(in: .horizontal) {
                        HStack { accionesPie }
                        VStack(alignment: .trailing) { accionesPie }
                    }
                    .frame(maxWidth: .infinity, alignment: .trailing)
                    marcaAgua.frame(maxWidth: .infinity, alignment: .leading)
                }
            }
        }
        .padding(.horizontal, 12)
        .padding(.vertical, 8)
    }

    @ViewBuilder
    private var marcaAgua: some View {
        if conMarca {
            Text("© @gabrielhuav")
                .font(.caption2)
                .foregroundStyle(.secondary)
                .fixedSize(horizontal: true, vertical: false)
        }
    }

    @ViewBuilder
    private var accionesPie: some View {
        if red != nil {
            Button(ruta == nil ? "Ruta" : "Quitar ruta") {
                textoRuta = ""
                if ruta == nil {
                    destinoReconocido = nil
                    mostrarRuta = true
                } else {
                    ruta = nil
                }
            }
            .buttonStyle(.bordered)
            .fixedSize(horizontal: true, vertical: false)
        }
        if vista == .tresD {
            Button(inclinada ? "Desde arriba" : "Inclinar") { inclinada.toggle() }
                .buttonStyle(.borderedProminent)
                .fixedSize(horizontal: true, vertical: false)
        } else {
            Button("UAM", action: volverAlCampus)
                .buttonStyle(.bordered)
                .accessibilityHint("Vuelve al encuadre de la unidad seleccionada")
            Button("Ubicarme", action: ubicarme)
                .buttonStyle(.borderedProminent)
                .fixedSize(horizontal: true, vertical: false)
        }
    }

    private func volverAlCampus() {
        buscarDesdePlano = false
        enLaUam = true
        centrar &+= 1
    }

    private func ubicarme() {
        enLaUam = false
        centrar &+= 1
        buscarDesdePlano = vista == .plano
        gps.solicitar()
        mostrarUbicacionFueraDelPlano(gps.ubicacion)
    }

    private func mostrarUbicacionFueraDelPlano(_ ubicacion: Ubicacion?) {
        guard buscarDesdePlano, vista == .plano, let ubicacion,
              !PlanoCampus_iosKt.ubicacionEnPlanoIos(sede: sede, ubicacion: ubicacion) else { return }
        vista = .mapa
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
