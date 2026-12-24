@preconcurrency import AVFoundation
import Combine
import CoreLocation
import CoreMedia
import CoreMotion
import CoreVideo
import Foundation
import OSLog
@preconcurrency import Shared
import SwiftUI
import UIKit
import Vision

private nonisolated let registroCamara = Logger(subsystem: "ovh.gabrielhuav.salones", category: "reconocimiento-camara")

struct ReconocimientoIOS: View {
    let sede: Unidad
    let alConfirmar: (Reconocido) -> Void

    @SwiftUI.Environment(\.dismiss) private var dismiss
    @SwiftUI.Environment(\.scenePhase) private var escena
    @SwiftUI.Environment(\.accessibilityReduceMotion) private var reducirMovimiento
    @StateObject private var modelo = ModeloReconocimientoIOS()
    @State private var flota = false

    var body: some View {
        ZStack {
            Color.black.ignoresSafeArea()
            VistaPreviaReconocimiento(sesion: modelo.motor.sesion) { orientacion in
                modelo.motor.orientar(orientacion)
            }
            .ignoresSafeArea()
            .accessibilityHidden(true)
            if modelo.edificioObjetivoReconocido {
                GeometryReader { geometria in
                    let desvio = modelo.desvio ?? 0
                    let fraccion = min(max(desvio / 30, -1), 1)
                    VStack(spacing: 6) {
                        Image(systemName: "building.2.fill")
                            .font(.system(size: min(48, geometria.size.width * 0.14)))
                            .foregroundStyle(.white)
                            .padding(14)
                            .background(.black.opacity(0.65), in: Circle())
                            .accessibilityHidden(true)
                        if abs(desvio) > 30 {
                            Text(desvio > 0 ? "Gira a la derecha →" : "← Gira a la izquierda")
                                .font(.caption.bold())
                                .padding(8)
                                .background(.regularMaterial, in: Capsule())
                        }
                    }
                    .position(
                        x: geometria.size.width / 2 + max(0, geometria.size.width / 2 - 110) * fraccion,
                        y: geometria.size.height * 0.32 + (flota ? 8 : -8)
                    )
                }
                .allowsHitTesting(false)
                .onAppear {
                    guard !reducirMovimiento else { return }
                    withAnimation(.easeInOut(duration: 0.9).repeatForever(autoreverses: true)) { flota = true }
                }
                .onDisappear { flota = false }
            }
            VStack {
                Spacer()
                panel
            }
            .padding()
        }
        .task(id: escena) {
            if escena == .active { modelo.activar(sede: sede) }
            else if escena == .background { modelo.detener() }
        }
        .onDisappear { modelo.detener() }
        .onReceive(NotificationCenter.default.publisher(for: AVCaptureSession.wasInterruptedNotification,
                                                         object: modelo.motor.sesion)
            .receive(on: DispatchQueue.main)) { nota in
            let motivo = (nota.userInfo?[AVCaptureSessionInterruptionReasonKey] as? NSNumber)?.intValue
            modelo.pausarCamara(motivo: motivo)
        }
        .onReceive(NotificationCenter.default.publisher(for: AVCaptureSession.interruptionEndedNotification,
                                                         object: modelo.motor.sesion)
            .receive(on: DispatchQueue.main)) { _ in
            modelo.reanudarCamara()
        }
        .onReceive(NotificationCenter.default.publisher(for: AVCaptureSession.runtimeErrorNotification,
                                                         object: modelo.motor.sesion)
            .receive(on: DispatchQueue.main)) { nota in
            let error = nota.userInfo?[AVCaptureSessionErrorKey] as? NSError
            modelo.errorDeCamara(codigo: error?.code)
        }
    }

    private var panel: some View {
        ViewThatFits(in: .vertical) {
            contenidoPanel
            ScrollView { contenidoPanel }
        }
        .frame(maxWidth: 580)
        .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 20))
    }

    private var contenidoPanel: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text("Reconocer edificio · experimento")
                .font(.headline)
                .accessibilityAddTraits(.isHeader)
            Text("La cámara puede sugerir el Edificio T de Azcapotzalco. Para otros destinos, usa «Ruta».")
                .font(.caption)
                .foregroundStyle(.secondary)
            Text(modelo.problemaCamara ?? modelo.texto).font(.subheadline)
            if let angulo = modelo.angulo {
                Text(angulo).font(.footnote).foregroundStyle(.secondary)
            }
            if modelo.permisoDenegado, let url = URL(string: UIApplication.openSettingsURLString) {
                Link("Abrir Ajustes", destination: url)
            }
            if modelo.reintentoDisponible {
                Button("Reintentar") { modelo.reintentar(sede: sede) }
            }
            HStack {
                Button("Cancelar", role: .cancel) { dismiss() }
                    .buttonStyle(.bordered)
                Button("Ir a este edificio") {
                    guard let encontrado = modelo.resultado else { return }
                    alConfirmar(encontrado)
                    dismiss()
                }
                .buttonStyle(.borderedProminent)
                .disabled(modelo.cargando || modelo.resultado == nil)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding()
    }
}

private final class ModeloReconocimientoIOS: NSObject, ObservableObject, CLLocationManagerDelegate {
    @Published private(set) var cargando = true
    @Published private(set) var texto = "Cargando reconocimiento…"
    @Published private(set) var problemaCamara: String?
    @Published private(set) var resultado: Reconocido?
    @Published private(set) var angulo: String?
    @Published private(set) var desvio: Double?
    @Published private(set) var permisoDenegado = false
    @Published private(set) var reintentoDisponible = false

    let motor = MotorReconocimientoIOS()
    private let ubicador = CLLocationManager()
    private let movimiento = CMMotionManager()
    private var ubicacion: Ubicacion?
    private var rumboCamara: Double?
    private var galeria: GaleriaReconocimientoIOS?
    private var generacion = UUID()
    private var activa = false
    private var camaraSolicitada = false
    private var camaraInterrumpida = false

    var edificioObjetivoReconocido: Bool { resultado?.clase == galeria?.edificioObjetivo && resultado != nil }

    func activar(sede: Unidad) {
        if !activa { iniciar(sede: sede) }
    }

    func reintentar(sede: Unidad) {
        camaraSolicitada = false
        motor.restablecerSesion()
        iniciar(sede: sede)
    }

    private func iniciar(sede: Unidad) {
        activa = true
        prepararCamara(sede: sede)
        ubicador.delegate = self
        actualizarSensores()
    }

    func detener() {
        activa = false
        invalidarCamara()
        ubicador.stopUpdatingLocation()
        movimiento.stopDeviceMotionUpdates()
        rumboCamara = nil
        ubicacion = nil
    }

    func pausarCamara(motivo: Int?) {
        guard activa, camaraSolicitada else { return }
        registroCamara.notice("Captura interrumpida. Motivo AVFoundation: \(motivo ?? -1, privacy: .public)")
        camaraInterrumpida = true
        resultado = nil
        actualizarGuia()
        if motivo == AVCaptureSession.InterruptionReason.videoDeviceInUseByAnotherClient.rawValue {
            problemaCamara = "Otra app está usando la cámara. Cierra esa app y vuelve a intentarlo."
        } else if motivo == AVCaptureSession.InterruptionReason.videoDeviceNotAvailableDueToSystemPressure.rawValue {
            problemaCamara = "El iPhone suspendió la cámara temporalmente. Vuelve a intentarlo."
        } else {
            problemaCamara = "La cámara no está disponible en este momento. Vuelve a intentarlo desde el iPhone."
        }
        reintentoDisponible = true
    }

    func reanudarCamara() {
        guard activa, camaraSolicitada, camaraInterrumpida else { return }
        camaraInterrumpida = false
        problemaCamara = "Restableciendo la imagen de la cámara…"
        motor.vigilarReanudacion()
    }

    func errorDeCamara(codigo: Int?) {
        guard activa, camaraSolicitada else { return }
        registroCamara.error("Falló la captura. Código AVFoundation: \(codigo ?? -1, privacy: .public)")
        resultado = nil
        actualizarGuia()
        problemaCamara = "La cámara se detuvo. Vuelve a intentarlo."
        reintentoDisponible = true
    }

    private func invalidarCamara() {
        generacion = UUID()
        camaraSolicitada = false
        camaraInterrumpida = false
        resultado = nil
        galeria = nil
        actualizarGuia()
        motor.detener()
    }

    private func prepararCamara(sede: Unidad) {
        let numero = UUID()
        generacion = numero
        resultado = nil
        galeria = nil
        actualizarGuia()
        cargando = true
        permisoDenegado = false
        reintentoDisponible = false
        problemaCamara = nil
        texto = "Cargando reconocimiento…"
        Task { [weak self] in
            guard let self else { return }
            let permitido: Bool
            switch AVCaptureDevice.authorizationStatus(for: .video) {
            case .authorized: permitido = true
            case .notDetermined: permitido = await AVCaptureDevice.requestAccess(for: .video)
            default: permitido = false
            }
            guard self.activa, self.generacion == numero else { return }
            self.camaraSolicitada = permitido
            self.camaraInterrumpida = false
            self.motor.preparar(sede: sede, grabar: permitido) { [weak self] evento in
                guard let self, self.activa, self.generacion == numero else { return }
                switch evento {
                case let .camara(problema):
                    self.permisoDenegado = !permitido
                    if self.problemaCamara == nil {
                        self.problemaCamara = problema
                        self.reintentoDisponible = permitido && problema != nil
                    }
                case let .preparada(galeria):
                    self.cargando = false
                    self.galeria = galeria
                    self.texto = "Apunta a la fachada de un edificio de \(sede.titulo)."
                case .primerFotograma:
                    if !self.camaraInterrumpida {
                        self.problemaCamara = nil
                        if self.galeria != nil { self.reintentoDisponible = false }
                    }
                case .sinFotogramas:
                    guard !self.camaraInterrumpida else { return }
                    self.resultado = nil
                    self.actualizarGuia()
                    self.problemaCamara = "El iPhone no está enviando imagen de la cámara. Vuelve a intentarlo."
                    self.reintentoDisponible = true
                case let .analizada(estado, pocaLuz):
                    guard !self.camaraInterrumpida, self.problemaCamara == nil else { return }
                    self.resultado = estado.resultado
                    if pocaLuz && estado.resultado == nil {
                        self.texto = "La imagen está muy oscura. Descubre la lente trasera o apunta a un lugar iluminado."
                    } else {
                        self.texto = self.textoDeEstado(estado)
                    }
                    self.actualizarGuia()
                case let .fallida(mensaje):
                    self.cargando = false
                    self.resultado = nil
                    self.galeria = nil
                    self.texto = mensaje
                    self.reintentoDisponible = true
                    self.actualizarGuia()
                }
            }
        }
    }

    private func textoDeEstado(_ estado: EstadoReconocimientoIOS) -> String {
        let nombre = nombreReconocido(estado.clase)
        let puntaje = String(format: "%.2f", estado.puntaje)
        if estado.resultado != nil { return "Posible edificio: \(nombre) (similitud \(puntaje))" }
        guard estado.clase == galeria?.edificioObjetivo else { return "No identifico el Edificio T desde este ángulo." }
        if estado.puntaje >= estado.umbral { return "Mantén el Edificio T dentro del encuadre para confirmar." }
        let umbral = String(format: "%.2f", estado.umbral)
        return "No identifico el edificio; prueba otro ángulo. Se parece más a \(nombre): " +
            "similitud \(puntaje), necesita \(umbral). La similitud no es un porcentaje de certeza."
    }

    private func nombreReconocido(_ clase: String) -> String {
        switch clase {
        case "COSEI": "Plaza COSEI"
        case "plaza_roja": "Plaza Roja"
        case "otro": "otra zona"
        default: clase.count <= 2 ? "Edificio \(clase)" : clase
        }
    }

    func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) { actualizarSensores() }

    func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard activa, let punto = locations.last, punto.horizontalAccuracy >= 0 else { return }
        ubicacion = Ubicacion(latitud: punto.coordinate.latitude, longitud: punto.coordinate.longitude)
        actualizarGuia()
    }

    private func actualizarSensores() {
        let autorizada = ubicador.authorizationStatus == .authorizedWhenInUse || ubicador.authorizationStatus == .authorizedAlways
        guard activa, autorizada else {
            ubicador.stopUpdatingLocation()
            movimiento.stopDeviceMotionUpdates()
            ubicacion = nil
            rumboCamara = nil
            actualizarGuia()
            return
        }
        ubicador.desiredAccuracy = kCLLocationAccuracyBest
        ubicador.distanceFilter = 2
        ubicador.startUpdatingLocation()
        let referencia = CMAttitudeReferenceFrame.xTrueNorthZVertical
        guard movimiento.isDeviceMotionAvailable, !movimiento.isDeviceMotionActive,
              CMMotionManager.availableAttitudeReferenceFrames().contains(referencia) else { return }
        movimiento.deviceMotionUpdateInterval = 0.1
        movimiento.startDeviceMotionUpdates(using: referencia, to: .main) { [weak self] lectura, _ in
            guard let self, self.activa, let matriz = lectura?.attitude.rotationMatrix else { return }
            // La cámara trasera apunta por -Z; X es norte y Y oeste en el marco de Core Motion.
            let norte = -matriz.m31
            let este = matriz.m32
            guard hypot(norte, este) > 0.15 else {
                self.rumboCamara = nil
                self.actualizarGuia()
                return
            }
            let rumbo = (atan2(este, norte) * 180 / .pi + 360).truncatingRemainder(dividingBy: 360)
            if let anterior = self.rumboCamara {
                let cambio = ReconocimientoKt.diferenciaAngulo(a: rumbo, b: anterior)
                let suave = (anterior + 0.2 * cambio + 360).truncatingRemainder(dividingBy: 360)
                guard abs(ReconocimientoKt.diferenciaAngulo(a: suave, b: anterior)) > 0.5 else { return }
                self.rumboCamara = suave
            } else {
                self.rumboCamara = rumbo
            }
            self.actualizarGuia()
        }
    }

    private func actualizarGuia() {
        guard edificioObjetivoReconocido, let galeria else {
            angulo = nil
            desvio = nil
            return
        }
        angulo = galeria.descripcionLado(ubicacion: ubicacion)
        guard let ubicacion, let rumboCamara, UbicacionKt.distanciaMetros(a: ubicacion, b: galeria.objetivo) >= 8 else {
            desvio = nil
            return
        }
        let haciaEdificio = ReconocimientoKt.rumbo(desde: ubicacion, hasta: galeria.objetivo)
        desvio = ReconocimientoKt.diferenciaAngulo(a: haciaEdificio, b: rumboCamara)
    }
}

private nonisolated final class MotorReconocimientoIOS: NSObject, AVCaptureVideoDataOutputSampleBufferDelegate, @unchecked Sendable {
    enum Evento {
        case camara(String?)
        case preparada(GaleriaReconocimientoIOS)
        case primerFotograma
        case sinFotogramas
        case analizada(EstadoReconocimientoIOS, pocaLuz: Bool)
        case fallida(String)
    }

    let sesion = AVCaptureSession()
    private let cola = DispatchQueue(label: "ovh.gabrielhuav.salones.reconocimiento", qos: .userInitiated)
    private let salida = AVCaptureVideoDataOutput()
    private var orientacion = AVCaptureVideoOrientation.portrait
    private let extractor = ExtractorReconocimientoIOS()
    private var galeria: GaleriaReconocimientoIOS?
    private var ultimo = -Double.infinity
    private var informar: (@MainActor (Evento) -> Void)?
    private var camaraConfigurada = false
    private var revisionFotogramas = UUID()
    private let toleranciaSinFotogramas: TimeInterval = 5
    private var ultimoFotograma: TimeInterval?
    private var cuadrosDesdeReanudacion = 7
    private var cuadrosOscuros = 0

    func preparar(sede: Unidad, grabar: Bool,
                  informar: @escaping @MainActor (Evento) -> Void) {
        cola.async {
            self.informar = informar
            self.galeria = nil
            self.ultimo = -.infinity
            self.revisionFotogramas = UUID()
            self.ultimoFotograma = nil
            self.cuadrosDesdeReanudacion = 7
            self.cuadrosOscuros = 0
            let problema = grabar
                ? self.iniciarCamara()
                : "Da permiso a la cámara en Ajustes para reconocer edificios."
            self.publicar(.camara(problema))
            if problema == nil { self.vigilarFotogramas() }
            guard let galeria = Reconocimiento_iosKt.cargarGaleriaIOS(sede: sede) else {
                self.publicar(.fallida("No se pudo cargar el reconocimiento. Vuelve a intentarlo o usa «Ruta»."))
                return
            }
            self.galeria = galeria
            self.publicar(.preparada(galeria))
        }
    }

    func detener() {
        cola.async {
            self.informar = nil
            self.galeria = nil
            self.revisionFotogramas = UUID()
            if self.sesion.isRunning { self.sesion.stopRunning() }
        }
    }

    func vigilarReanudacion() {
        cola.async {
            self.cuadrosDesdeReanudacion = 0
            self.cuadrosOscuros = 0
            self.vigilarFotogramas()
        }
    }

    func restablecerSesion() {
        cola.async {
            self.informar = nil
            self.revisionFotogramas = UUID()
            if self.sesion.isRunning { self.sesion.stopRunning() }
            guard self.camaraConfigurada else { return }
            self.sesion.beginConfiguration()
            self.salida.setSampleBufferDelegate(nil, queue: nil)
            self.sesion.removeOutput(self.salida)
            self.sesion.inputs.forEach { self.sesion.removeInput($0) }
            self.sesion.commitConfiguration()
            self.camaraConfigurada = false
        }
    }

    private func vigilarFotogramas() {
        let revision = UUID()
        revisionFotogramas = revision
        ultimoFotograma = nil
        verificarFotogramas(revision: revision, tras: toleranciaSinFotogramas)
    }

    private func verificarFotogramas(revision: UUID, tras espera: TimeInterval) {
        cola.asyncAfter(deadline: .now() + espera) { [weak self] in
            guard let self, self.revisionFotogramas == revision else { return }
            if let ultimoFotograma = self.ultimoFotograma {
                let tiempoSinCuadros = ProcessInfo.processInfo.systemUptime - ultimoFotograma
                if tiempoSinCuadros < self.toleranciaSinFotogramas {
                    let restante = self.toleranciaSinFotogramas - tiempoSinCuadros
                    self.verificarFotogramas(revision: revision, tras: max(0.1, restante))
                    return
                }
            }
            self.ultimoFotograma = nil
            self.cuadrosDesdeReanudacion = 0
            self.cuadrosOscuros = 0
            registroCamara.notice("Ningún fotograma. Sesión en marcha: \(self.sesion.isRunning, privacy: .public). Interrumpida: \(self.sesion.isInterrupted, privacy: .public)")
            self.publicar(.sinFotogramas)
        }
    }

    func orientar(_ nueva: AVCaptureVideoOrientation) {
        cola.async {
            self.orientacion = nueva
            self.aplicarOrientacion()
        }
    }

    private func aplicarOrientacion() {
        guard let conexion = salida.connection(with: .video), conexion.isVideoOrientationSupported else { return }
        conexion.videoOrientation = orientacion
    }

    private func iniciarCamara() -> String? {
        if !camaraConfigurada {
            guard let dispositivo = AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: .back) else {
                registroCamara.notice("No hay dispositivo de captura trasero disponible")
                return "No hay una cámara trasera disponible en este dispositivo."
            }
            let entrada: AVCaptureDeviceInput
            do {
                entrada = try AVCaptureDeviceInput(device: dispositivo)
            } catch {
                registroCamara.error("No se pudo abrir la cámara. Código AVFoundation: \((error as NSError).code, privacy: .public)")
                return "No se pudo abrir la cámara trasera. Vuelve a intentarlo."
            }
            sesion.beginConfiguration()
            if sesion.canSetSessionPreset(.hd1280x720) { sesion.sessionPreset = .hd1280x720 }
            salida.alwaysDiscardsLateVideoFrames = true
            salida.videoSettings = [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA]
            guard sesion.canAddInput(entrada) else {
                sesion.commitConfiguration()
                registroCamara.error("La sesión rechazó la entrada de video")
                return "No se pudo configurar la cámara trasera."
            }
            sesion.addInput(entrada)
            guard sesion.canAddOutput(salida) else {
                sesion.removeInput(entrada)
                sesion.commitConfiguration()
                registroCamara.error("La sesión rechazó la salida de video")
                return "No se pudo configurar la cámara trasera."
            }
            sesion.addOutput(salida)
            salida.setSampleBufferDelegate(self, queue: cola)
            aplicarOrientacion()
            sesion.commitConfiguration()
            camaraConfigurada = true
        }
        if !sesion.isRunning { sesion.startRunning() }
        registroCamara.notice("Inicio de sesión. En marcha: \(self.sesion.isRunning, privacy: .public). Interrumpida: \(self.sesion.isInterrupted, privacy: .public)")
        if sesion.isInterrupted { return "La cámara no está disponible en este momento. Vuelve a intentarlo desde el iPhone." }
        return sesion.isRunning ? nil : "No se pudo iniciar la cámara trasera."
    }

    func captureOutput(_ output: AVCaptureOutput, didOutput sampleBuffer: CMSampleBuffer, from connection: AVCaptureConnection) {
        guard informar != nil, let cuadro = CMSampleBufferGetImageBuffer(sampleBuffer) else { return }
        let ahora = ProcessInfo.processInfo.systemUptime
        if ultimoFotograma == nil {
            vigilarFotogramas()
            registroCamara.notice("Se recibió el primer fotograma")
            publicar(.primerFotograma)
        }
        ultimoFotograma = ahora
        guard ahora - ultimo >= 0.3, let galeria else { return }
        ultimo = ahora
        do {
            cuadrosOscuros = MuestreoReconocimientoIOS.muyOscura(cuadro) ? min(3, cuadrosOscuros + 1) : 0
            let vector = try extractor.extraer(cuadro)
            guard let estado = galeria.registrar(vectores: [vector], momento: Int64(Date().timeIntervalSince1970 * 1000)) else {
                throw ErrorReconocimientoIOS.forma
            }
            if cuadrosDesdeReanudacion < 7 {
                cuadrosDesdeReanudacion += 1
                if cuadrosDesdeReanudacion < 7 { return }
            }
            publicar(.analizada(estado, pocaLuz: cuadrosOscuros >= 3))
        } catch {
            self.galeria = nil
            publicar(.fallida("No se pudo analizar la cámara. Vuelve a intentarlo."))
        }
    }

    private func publicar(_ evento: Evento) {
        guard let informar else { return }
        DispatchQueue.main.async { informar(evento) }
    }
}

private enum ErrorReconocimientoIOS: Error { case forma }

private nonisolated final class ExtractorReconocimientoIOS {
    private static let dimension = 2048
    private let solicitud = VNGenerateImageFeaturePrintRequest()

    init() {
        // Mantiene la misma representación que la galería generada fuera del iPhone.
        solicitud.revision = VNGenerateImageFeaturePrintRequestRevision1
        solicitud.imageCropAndScaleOption = .centerCrop
    }

    func extraer(_ cuadro: CVPixelBuffer) throws -> KotlinFloatArray {
        try VNImageRequestHandler(cvPixelBuffer: cuadro, orientation: .up).perform([solicitud])
        guard let huella = solicitud.results?.first,
              huella.elementType == .float, huella.elementCount == Self.dimension,
              huella.data.count == Self.dimension * MemoryLayout<Float>.stride else {
            throw ErrorReconocimientoIOS.forma
        }
        let vector = KotlinFloatArray(size: Int32(Self.dimension))
        huella.data.withUnsafeBytes { datos in
            for indice in 0..<Self.dimension {
                let valor = datos.loadUnaligned(fromByteOffset: indice * MemoryLayout<Float>.stride, as: Float.self)
                vector.set(index: Int32(indice), value: valor)
            }
        }
        return vector
    }
}

private struct VistaPreviaReconocimiento: UIViewRepresentable {
    let sesion: AVCaptureSession
    let alOrientar: (AVCaptureVideoOrientation) -> Void

    func makeUIView(context: Context) -> VistaPrevia {
        let vista = VistaPrevia()
        vista.previa.session = sesion
        vista.previa.videoGravity = .resizeAspectFill
        vista.alOrientar = alOrientar
        return vista
    }

    func updateUIView(_ vista: VistaPrevia, context: Context) {
        vista.alOrientar = alOrientar
        vista.setNeedsLayout()
    }

    final class VistaPrevia: UIView {
        override class var layerClass: AnyClass { AVCaptureVideoPreviewLayer.self }
        var previa: AVCaptureVideoPreviewLayer { layer as! AVCaptureVideoPreviewLayer }
        var alOrientar: ((AVCaptureVideoOrientation) -> Void)?
        private var ultimaOrientacion: AVCaptureVideoOrientation?

        override func layoutSubviews() {
            super.layoutSubviews()
            let orientacion: AVCaptureVideoOrientation = switch window?.windowScene?.interfaceOrientation {
            case .landscapeLeft: .landscapeLeft
            case .landscapeRight: .landscapeRight
            case .portraitUpsideDown: .portraitUpsideDown
            default: .portrait
            }
            if let conexion = previa.connection, conexion.isVideoOrientationSupported, conexion.videoOrientation != orientacion {
                conexion.videoOrientation = orientacion
            }
            if ultimaOrientacion != orientacion {
                ultimaOrientacion = orientacion
                alOrientar?(orientacion)
            }
        }
    }
}

private nonisolated enum MuestreoReconocimientoIOS {
    static func muyOscura(_ cuadro: CVPixelBuffer) -> Bool {
        let ancho = CVPixelBufferGetWidth(cuadro)
        let alto = CVPixelBufferGetHeight(cuadro)
        let paso = CVPixelBufferGetBytesPerRow(cuadro)
        guard CVPixelBufferGetPixelFormatType(cuadro) == kCVPixelFormatType_32BGRA,
              ancho > 0, alto > 0,
              CVPixelBufferLockBaseAddress(cuadro, .readOnly) == kCVReturnSuccess else { return false }
        defer { CVPixelBufferUnlockBaseAddress(cuadro, .readOnly) }
        guard let datos = CVPixelBufferGetBaseAddress(cuadro)?.assumingMemoryBound(to: UInt8.self) else { return false }
        var muestras = 0
        var iluminadas = 0
        for y in stride(from: alto / 4, to: alto - alto / 4, by: max(1, alto / 40)) {
            for x in stride(from: ancho / 4, to: ancho - ancho / 4, by: max(1, ancho / 40)) {
                let i = y * paso + x * 4
                muestras += 1
                if max(datos[i], datos[i + 1], datos[i + 2]) > 24 { iluminadas += 1 }
            }
        }
        return muestras > 0 && iluminadas * 20 <= muestras
    }
}
