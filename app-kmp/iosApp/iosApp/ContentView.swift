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

private struct SolicitudRutaIOS: Identifiable {
    let id = UUID()
    let destinoSugerido: String?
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
        var falloCarga: Binding<Bool>

        init(falloCarga: Binding<Bool>) {
            self.falloCarga = falloCarga
        }
    }

    func makeCoordinator() -> Coordinator { Coordinator(falloCarga: $falloCarga) }

    func makeUIView(context: Context) -> MKMapView {
        let coordinador = context.coordinator
        return Mapa_iosKt.crearMapaCampusIos { [weak coordinador] fallo in
            coordinador?.falloCarga.wrappedValue = fallo.boolValue
        }
    }

    func updateUIView(_ mapa: MKMapView, context: Context) {
        context.coordinator.falloCarga = $falloCarga
        guard visible else { return }
        Mapa_iosKt.actualizarMapaCampusIos(
            mapa: mapa, sede: sede, centrar: centrar, proveedor: fondo.rawValue, noche: noche,
            conMarca: conMarca, centro: centro, marcador: ubicacion, ruta: ruta, colorRuta: colorRuta
        )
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
    @Environment(\.scenePhase) private var fase
    @AppStorage("clima") private var clima: ModoClimaIOS = .automatico
    @AppStorage("sede") private var sedeGuardada = "AZCAPOTZALCO"
    @AppStorage("unidad") private var colorGuardado = "AZCAPOTZALCO"
    @AppStorage("oscuro") private var temaOscuro = ""
    @AppStorage("iluminacion") private var iluminacion = "AUTOMATICA"
    @AppStorage("desarrollador") private var desarrollador = "false"
    @AppStorage("marca") private var marca = "true"
    @AppStorage("metrobusActivo") private var metrobusActivo = true
    @AppStorage("metrobusIntervaloSegundos") private var metrobusIntervaloSegundos = 30
    @AppStorage("nivelTraficoAzc") private var nivelTrafico = "bajo"
    @AppStorage("motosTraficoAzc") private var motosTrafico = true
    @AppStorage("semaforosAzc") private var semaforosAzc = true
    @AppStorage("maniobrasEstacionamientoAzc") private var maniobrasEstacionamiento = true
    @AppStorage("peatonesTraficoAzc") private var peatonesTrafico = true
    @AppStorage("nivelPeatonesAzc") private var nivelPeatones = "bajo"
    @AppStorage("autosEstacionadosAzc") private var autosEstacionados = true
    @AppStorage("puerta5AbiertaAzc") private var puerta5Abierta = true
    @AppStorage("puerta6AbiertaAzc") private var puerta6Abierta = true
    @AppStorage("vigilanciaAzc") private var vigilanciaAzc = "auto"

    @StateObject private var gps = UbicacionIOS()
    @State private var vista: VistaCampus = .mapa
    @State private var fondo: FondoMapa = .estandar
    @State private var centrar: Int32 = 0
    @State private var centrarEnCampus = true
    @State private var buscarDesdePlano = false
    @State private var inclinada = false
    @State private var conPlano = false
    @State private var conVisor3D = false
    @State private var siguienteSede: Unidad?
    @State private var confirmarSede = false
    @State private var mostrarAjustes = false
    @State private var mostrarMetrobus = false
    @State private var falloCarga = false
    @State private var ruta: Ruta?
    @State private var textoRuta = ""
    @State private var solicitudRuta: SolicitudRutaIOS?
    @State private var mostrarReconocimiento = false
    @State private var destinoPendiente: String?
    @State private var lluviaActual: Bool?
    @State private var demoMetrobus = 0
    @State private var estacionMetrobus = "uam"
    @State private var enfoqueAcceso = ""
    @State private var revisionAcceso = 0

    private var sede: Unidad { Unidad.companion.desdeNombre(nombre: sedeGuardada) }
    private var unidad: Unidad { Unidad.companion.desdeNombre(nombre: colorGuardado) }
    private var oscuro: Bool { temaOscuro.isEmpty ? temaDelSistema == .dark : temaOscuro == "true" }
    private var llueve: Bool { clima == .lluvia || (clima == .automatico && lluviaActual == true) }
    private var conMarca: Bool { desarrollador != "true" || marca == "true" }
    private var red: Red? { Rutas_iosKt.cargarRedIOS(sede: sede) }
    private var centro: Ubicacion? { centrarEnCampus ? nil : gps.ubicacion }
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
                            ruta: ruta, colorRuta: UInt32(bitPattern: argb),
                            intervaloMetrobus: metrobusActivo ? metrobusIntervaloSegundos : 0,
                            demoMetrobus: demoMetrobus, estacionMetrobus: estacionMetrobus,
                            nivelTrafico: nivelTrafico, motosTrafico: motosTrafico,
                            maniobrasEstacionamiento: maniobrasEstacionamiento, semaforos: semaforosAzc,
                            peatonesTrafico: peatonesTrafico, nivelPeatones: nivelPeatones,
                            autosEstacionados: autosEstacionados,
                            puerta5Abierta: puerta5Abierta, puerta6Abierta: puerta6Abierta,
                            vigilancia: vigilanciaAzc,
                            enfoqueAcceso: enfoqueAcceso, revisionAcceso: revisionAcceso,
                            alTocarMetrobus: { mostrarMetrobus = true },
                            visible: vista == .tresD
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
                    if llueve { LluviaIOS() }
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)

            controles
        }
        .background(.background)
        .tint(color)
        .preferredColorScheme(temaOscuro.isEmpty ? nil : (oscuro ? .dark : .light))
        .task { gps.solicitar() }
        .task(id: "\(sedeGuardada)-\(clima.rawValue)-\(fase)") {
            lluviaActual = nil
            guard clima == .automatico, fase == .active else { return }
            while !Task.isCancelled {
                let respuesta = await ClimaIOS.llueve(en: sede)
                guard !Task.isCancelled else { return }
                lluviaActual = respuesta
                let segundos: UInt64 = respuesta == nil ? 120 : 900
                try? await Task.sleep(nanoseconds: segundos * 1_000_000_000)
            }
        }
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
                destinoPendiente = nil
                solicitudRuta = nil
                volverAlCampus()
            }
        } message: { _ in
            Text("El mapa, el plano 2D y el modelo 3D cambian a esa unidad.")
        }
        .sheet(isPresented: $mostrarAjustes) {
            NavigationStack {
                Form {
                    Section("Metrobús L6 · Simulación") {
                        Toggle("Mostrar en el 3D de Azcapotzalco", isOn: $metrobusActivo)
                        if metrobusActivo {
                            Stepper("Un paso cada \(metrobusIntervaloSegundos) s",
                                    value: $metrobusIntervaloSegundos, in: 30...120, step: 10)
                        }
                    }
                    Section("Tráfico · 3D de Azcapotzalco") {
                        Picker("Nivel de tráfico", selection: $nivelTrafico) {
                            Text("Apagado").tag("apagado")
                            Text("Bajo").tag("bajo")
                            Text("Medio").tag("medio")
                            Text("Alto").tag("alto")
                        }
                        Toggle("Mostrar motos", isOn: $motosTrafico)
                            .disabled(nivelTrafico == "apagado")
                        Toggle("Entradas y salidas del estacionamiento", isOn: $maniobrasEstacionamiento)
                            .disabled(nivelTrafico == "apagado")
                        Toggle("Mostrar semáforos", isOn: $semaforosAzc)
                        Toggle("Mostrar peatones", isOn: $peatonesTrafico)
                        if peatonesTrafico {
                            Picker("Densidad peatonal", selection: $nivelPeatones) {
                                Text("Baja").tag("bajo")
                                Text("Media").tag("medio")
                                Text("Alta").tag("alto")
                            }
                        }
                        Toggle("Vehículos estacionados", isOn: $autosEstacionados)
                    }
                    Section("Accesos · Simulación de Azcapotzalco") {
                        Picker("Vigilancia", selection: $vigilanciaAzc) {
                            Text("Apagada").tag("apagada")
                            Text("Automática (2 o 3)").tag("auto")
                            Text("2 por caseta").tag("dos")
                            Text("3 por caseta").tag("tres")
                        }
                        Toggle("Puerta 5 abierta", isOn: $puerta5Abierta)
                        Toggle("Puerta 6 abierta", isOn: $puerta6Abierta)
                    }
                    Section("Clima e iluminación") {
                        Picker("Clima", selection: $clima) {
                            ForEach(ModoClimaIOS.allCases) { modo in
                                Text(modo.titulo).tag(modo)
                            }
                        }
                        Picker("Iluminación", selection: $iluminacion) {
                            Text("Según la hora").tag("AUTOMATICA")
                            Text("Día").tag("DIA")
                            Text("Noche").tag("NOCHE")
                        }
                        Link("Datos meteorológicos · Open-Meteo", destination: ClimaIOS.fuente)
                    }
                    Toggle("Modo desarrollador", isOn: preferenciaBooleana($desarrollador))
                    if desarrollador == "true" {
                        Toggle("Marca de agua", isOn: preferenciaBooleana($marca))
                    }
                    NavigationLink("Privacidad") {
                        AvisoPrivacidadIOS()
                            .navigationTitle("Privacidad")
                            .navigationBarTitleDisplayMode(.inline)
                    }
                    NavigationLink("Fuentes cartográficas") {
                        Form {
                            Text("Los planos 2D y las maquetas 3D se generan a partir de los modelos de las cinco unidades del proyecto Salones UAM. Las medidas son aproximadas.")
                            Link("Modelos y fuentes del proyecto", destination: URL(string: "https://gabrielhuav.github.io/navegacion-uam-equipo-00/")!)
                            Link("© OpenStreetMap contributors", destination: URL(string: "https://www.openstreetmap.org/copyright")!)
                        }
                        .navigationTitle("Fuentes cartográficas")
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
        .sheet(isPresented: $mostrarMetrobus) {
            fichaMetrobus
                .presentationDetents([.medium, .large])
        }
        .sheet(item: $solicitudRuta) { solicitud in
            if let red {
                SeleccionRutaIOS(
                    red: red, sede: sede, ubicacion: gps.ubicacion, destinoSugerido: solicitud.destinoSugerido
                ) { resultado in
                    ruta = resultado.ruta
                    textoRuta = resultado.texto
                    volverAlCampus()
                }
            }
        }
        .fullScreenCover(isPresented: $mostrarReconocimiento, onDismiss: {
            guard let destino = destinoPendiente else { return }
            destinoPendiente = nil
            solicitudRuta = SolicitudRutaIOS(destinoSugerido: destino)
        }) {
            ReconocimientoIOS(sede: sede) { reconocido in
                destinoPendiente = red?.destinos.first { $0.id == reconocido.destino }?.id
            }
        }
    }

    private var fichaMetrobus: some View {
        NavigationStack {
            Form {
                Section {
                    Text("¿Te gustaría que el Metrobús se conectara en tiempo real?")
                        .font(.headline)
                    Text("Los recorridos actuales son simulados. La conexión con el Metrobús real se implementará como trabajo futuro.")
                    Text("Si tienes alguna idea para mejorar Salones UAM, puedes enviármela por correo.")
                        .foregroundStyle(.secondary)
                    Link(destination: URL(string: "mailto:gabrielhurtadoaviles@gmail.com?subject=Ideas%20para%20Salones%20UAM")!) {
                        Label("Enviar ideas por correo", systemImage: "envelope")
                    }
                }
            }
            .navigationTitle("Metrobús Línea 6")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Ver paso") {
                        mostrarMetrobus = false
                        demoMetrobus &+= 1
                    }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Listo") { mostrarMetrobus = false }
                }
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
                Menu("Clima") {
                    ForEach(ModoClimaIOS.allCases) { modo in
                        opcionMarcada(modo.titulo, marcada: clima == modo) { clima = modo }
                    }
                    if clima == .automatico {
                        let estado = lluviaActual.map { $0 ? "Lluvia" : "Seco" } ?? "Tiempo sin confirmar"
                        Link("\(estado) · Open-Meteo", destination: ClimaIOS.fuente)
                    }
                }
                Button { mostrarAjustes = true } label: {
                    Label("Ajustes", systemImage: "gearshape")
                }
                if vista == .mapa {
                    Menu("Mapa") {
                        Section("Mapas de Apple") {
                            ForEach(FondoMapa.allCases) { opcion in
                                opcionMarcada(opcion.nombre, marcada: fondo == opcion) {
                                    fondo = opcion
                                    falloCarga = false
                                }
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
    }

    private var controles: some View {
        VStack(alignment: .trailing, spacing: 8) {
            if vista != .tresD, ReconocimientoKt.reconocedorDe(sede: sede) != nil, red != nil {
                Button("Reconocer edificio") {
                    destinoPendiente = nil
                    mostrarReconocimiento = true
                }
                .buttonStyle(.bordered)
            }
            ViewThatFits(in: .horizontal) {
                HStack {
                    creditos
                    Spacer(minLength: 4)
                    accionesPie
                }
                VStack(alignment: .trailing, spacing: 6) {
                    ViewThatFits(in: .horizontal) {
                        HStack { accionesPie }
                        VStack(alignment: .trailing) { accionesPie }
                    }
                    .frame(maxWidth: .infinity, alignment: .trailing)
                    creditos.frame(maxWidth: .infinity, alignment: .leading)
                }
            }
        }
        .padding(.horizontal, 12)
        .padding(.vertical, 8)
    }

    private var creditos: some View {
        VStack(alignment: .leading, spacing: 2) {
            if conMarca {
                Text("© @gabrielhuav").foregroundStyle(.secondary)
            }
            Link("© OpenStreetMap contributors", destination: URL(string: "https://www.openstreetmap.org/copyright")!)
        }
        .font(.caption2)
        .fixedSize(horizontal: true, vertical: false)
    }

    private func verAcceso(_ acceso: String) {
        enfoqueAcceso = acceso
        revisionAcceso &+= 1
    }

    @ViewBuilder
    private var accionesPie: some View {
        if red != nil {
            Button(ruta == nil ? "Ruta" : "Quitar ruta") {
                textoRuta = ""
                if ruta == nil {
                    solicitudRuta = SolicitudRutaIOS(destinoSugerido: nil)
                } else {
                    ruta = nil
                }
            }
            .buttonStyle(.bordered)
            .fixedSize(horizontal: true, vertical: false)
        }
        if vista == .tresD {
            if sede == Unidad.azcapotzalco {
                Menu(metrobusActivo ? "Metrobús L6" : "Accesos") {
                    if metrobusActivo {
                        Button("Ver pasar en UAM Azcapotzalco") {
                            estacionMetrobus = "uam"
                            demoMetrobus &+= 1
                        }
                        Button("Ver Ferrocarriles Nacionales") {
                            estacionMetrobus = "ferrocarriles"
                            demoMetrobus &+= 1
                        }
                        Button("Tiempo real e ideas") { mostrarMetrobus = true }
                        Text("Simulación · cada \(metrobusIntervaloSegundos) s")
                        Divider()
                    }
                    Button("Puerta 4 · Andador a B") { verAcceso("puerta4") }
                    Button("Puerta 5 · San Pablo") { verAcceso("puerta5") }
                    Button("Puerta 6 · Peatonal") { verAcceso("puerta6") }
                    Button("Puerta 7 · Ferrocarriles") { verAcceso("puerta7") }
                }
                .buttonStyle(.bordered)
            }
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
        centrarEnCampus = true
        centrar &+= 1
    }

    private func ubicarme() {
        centrarEnCampus = false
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
