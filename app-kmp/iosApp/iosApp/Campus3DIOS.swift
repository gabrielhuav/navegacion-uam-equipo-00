import Shared
import SwiftUI
import WebKit

/// WebKit dibuja el GLB canónico dentro de la vista segura de SwiftUI.
struct Campus3DView: UIViewRepresentable {
    let sede: Unidad
    let noche: Bool
    let conMarca: Bool
    let inclinada: Bool
    let ruta: Ruta?
    var reinicio: Int32 = 0
    var colorRuta: UInt32? = nil
    var intervaloMetrobus = 0
    var demoMetrobus = 0
    var estacionMetrobus = "uam"
    var nivelTrafico = "bajo"
    var motosTrafico = true
    var maniobrasEstacionamiento = true
    var semaforos = true
    var peatonesTrafico = true
    var nivelPeatones = "bajo"
    var autosEstacionados = true
    var puerta5Abierta = true
    var puerta6Abierta = true
    var vigilancia = "auto"
    var enfoqueAcceso = ""
    var revisionAcceso = 0
    var alTocarMetrobus: () -> Void = {}
    var alCambiarRecorrido: (Bool) -> Void = { _ in }
    var visible: Bool = true
    @Environment(\.colorScheme) private var tema
    @Environment(\.scenePhase) private var fase

    func makeCoordinator() -> CoordinadorCampus3D {
        CoordinadorCampus3D()
    }

    func makeUIView(context: Context) -> WKWebView {
        let configuracion = WKWebViewConfiguration()
        configuracion.websiteDataStore = .nonPersistent()
        configuracion.setURLSchemeHandler(RecursosCampus3D(), forURLScheme: RecursosCampus3D.esquema)
        configuracion.userContentController.add(context.coordinator, name: "metrobusTocado")
        configuracion.userContentController.add(context.coordinator, name: "recorridoActivo")
        let visor = WKWebView(frame: .zero, configuration: configuracion)
        visor.isOpaque = false
        visor.backgroundColor = .clear
        visor.scrollView.isScrollEnabled = false
        visor.scrollView.bounces = false
        visor.scrollView.contentInsetAdjustmentBehavior = .never
        visor.accessibilityIdentifier = "campus.visor3D"
        visor.navigationDelegate = context.coordinator
        visor.load(URLRequest(url: RecursosCampus3D.inicio))
        return visor
    }

    func updateUIView(_ visor: WKWebView, context: Context) {
        visor.accessibilityElementsHidden = !visible
        context.coordinator.alTocarMetrobus = alTocarMetrobus
        context.coordinator.alCambiarRecorrido = alCambiarRecorrido
        let color = colorRuta ?? UInt32(bitPattern: MainViewControllerKt.colorUnidadIos(sede: sede))
        context.coordinator.mostrar(
            en: visor,
            sede: sede,
            ajustes: AjustesCampus3D(
                noche: noche,
                oscuro: tema == .dark,
                conMarca: conMarca,
                inclinada: inclinada,
                reinicio: reinicio,
                visible: visible,
                suspendida: fase != .active,
                intervaloMetrobus: intervaloMetrobus, demoMetrobus: demoMetrobus,
                estacionMetrobus: estacionMetrobus,
                nivelTrafico: nivelTrafico, motosTrafico: motosTrafico,
                maniobrasEstacionamiento: maniobrasEstacionamiento, semaforos: semaforos, peatonesTrafico: peatonesTrafico,
                nivelPeatones: nivelPeatones, autosEstacionados: autosEstacionados,
                puerta5Abierta: puerta5Abierta, puerta6Abierta: puerta6Abierta,
                vigilancia: vigilancia,
                enfoqueAcceso: enfoqueAcceso, revisionAcceso: revisionAcceso,
                colorRuta: String(format: "#%06x", color & 0x00ff_ffff),
                ruta: ruta?.enModelo.compactMap { par in
                    guard let x = par.first?.doubleValue, let z = par.second?.doubleValue,
                          x.isFinite, z.isFinite else { return nil }
                    return [x, z]
                } ?? []
            )
        )
    }

    static func dismantleUIView(_ visor: WKWebView, coordinator: CoordinadorCampus3D) {
        visor.configuration.userContentController.removeScriptMessageHandler(forName: "metrobusTocado")
        visor.configuration.userContentController.removeScriptMessageHandler(forName: "recorridoActivo")
        visor.navigationDelegate = nil
        visor.stopLoading()
    }
}

struct AjustesCampus3D: Equatable {
    let noche: Bool
    let oscuro: Bool
    let conMarca: Bool
    let inclinada: Bool
    let reinicio: Int32
    let visible: Bool
    let suspendida: Bool
    let intervaloMetrobus: Int
    let demoMetrobus: Int
    let estacionMetrobus: String
    let nivelTrafico: String
    let motosTrafico: Bool
    let maniobrasEstacionamiento: Bool
    let semaforos: Bool
    let peatonesTrafico: Bool
    let nivelPeatones: String
    let autosEstacionados: Bool
    let puerta5Abierta: Bool
    let puerta6Abierta: Bool
    let vigilancia: String
    let enfoqueAcceso: String
    let revisionAcceso: Int
    let colorRuta: String
    let ruta: [[Double]]
}

final class CoordinadorCampus3D: NSObject, WKNavigationDelegate, WKScriptMessageHandler {
    var alTocarMetrobus: () -> Void = {}
    var alCambiarRecorrido: (Bool) -> Void = { _ in }
    private var paginaLista = false
    private var reintento = false
    private var secuencia = 0
    private var carpeta: String?
    private var tituloModelo = ""
    private var norte = [0.0, -1.0]
    private var lamparas: [[Double]] = []
    private var ajustes: AjustesCampus3D?

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame,
              message.frameInfo.request.url == RecursosCampus3D.inicio,
              ajustes?.visible == true, carpeta == "azcapotzalco" else { return }
        if message.name == "metrobusTocado" {
            alTocarMetrobus()
        } else if message.name == "recorridoActivo", let activo = message.body as? Bool {
            alCambiarRecorrido(activo)
        }
    }

    func mostrar(en visor: WKWebView, sede: Unidad, ajustes: AjustesCampus3D) {
        guard let carpetaNueva = sede.carpeta else { return }
        if carpeta != carpetaNueva {
            carpeta = carpetaNueva
            tituloModelo = "Modelo 3D de \(sede.titulo)"
            norte = leerNorte(carpetaNueva)
            lamparas = leerLamparas(carpetaNueva)
        } else if ajustes == self.ajustes {
            return
        }
        self.ajustes = ajustes
        aplicar(en: visor)
    }

    private func aplicar(en visor: WKWebView) {
        guard paginaLista, let carpeta, let ajustes else { return }
        let archivo = ajustes.conMarca ? "modelo.glb" : "modelo_sin_marca.glb"
        secuencia += 1
        let estado: [String: Any] = [
            "secuencia": secuencia,
            "sede": carpeta,
            "archivo": "/campus/\(carpeta)/\(archivo)",
            "tituloModelo": tituloModelo,
            "norte": norte,
            "noche": ajustes.noche,
            "oscuro": ajustes.oscuro,
            "inclinada": ajustes.inclinada,
            "reinicio": ajustes.reinicio,
            "visible": ajustes.visible,
            "suspendida": ajustes.suspendida,
            "colorRuta": ajustes.colorRuta,
            "intervaloMetrobus": ajustes.intervaloMetrobus,
            "demoMetrobus": ajustes.demoMetrobus,
            "estacionMetrobus": ajustes.estacionMetrobus,
            "nivelTrafico": ajustes.nivelTrafico,
            "motosTrafico": ajustes.motosTrafico,
            "maniobras": ajustes.maniobrasEstacionamiento,
            "semaforos": ajustes.semaforos,
            "peatonesTrafico": ajustes.peatonesTrafico,
            "nivelPeatones": ajustes.nivelPeatones,
            "autosEstacionados": ajustes.autosEstacionados,
            "puerta5": ajustes.puerta5Abierta,
            "puerta6": ajustes.puerta6Abierta,
            "vigilancia": ajustes.vigilancia,
            "enfoqueAcceso": ajustes.enfoqueAcceso,
            "revisionAcceso": ajustes.revisionAcceso,
            "lamparas": lamparas,
            "ruta": ajustes.ruta,
        ]
        visor.callAsyncJavaScript(
            """
            try {
                const { configurarCampus3D } = await import(new URL('visor.mjs', document.baseURI).href);
                configurarCampus3D(estado);
            } catch (error) {
                document.getElementById('estado').textContent = 'El dispositivo no pudo iniciar el visor 3D.';
                console.error(error);
            }
            """,
            arguments: ["estado": estado],
            in: nil,
            in: .page,
            completionHandler: nil
        )
    }

    private func leerLamparas(_ carpeta: String) -> [[Double]] {
        struct Entorno: Decodable { let lamparas: [[Double]] }
        guard let url = Bundle.main.url(forResource: "entorno-movil", withExtension: "json", subdirectory: "campus/\(carpeta)"),
              let datos = try? Data(contentsOf: url),
              let entorno = try? JSONDecoder().decode(Entorno.self, from: datos) else { return [] }
        return entorno.lamparas
    }

    private func leerNorte(_ carpeta: String) -> [Double] {
        struct Referencia: Decodable {
            let ancho: Int32
            let alto: Int32
            let superiorIzquierda: [Double]
            let superiorDerecha: [Double]
            let inferiorIzquierda: [Double]

            func ubicacion(_ par: [Double]) -> Ubicacion? {
                guard par.count == 2, par.allSatisfy(\.isFinite) else { return nil }
                return Ubicacion(latitud: par[0], longitud: par[1])
            }
        }

        guard let url = Bundle.main.url(
            forResource: "georreferencia", withExtension: "json", subdirectory: "campus/\(carpeta)"
        ),
            let datos = try? Data(contentsOf: url),
            let referencia = try? JSONDecoder().decode(Referencia.self, from: datos),
            referencia.ancho > 0, referencia.alto > 0,
            let origen = referencia.ubicacion(referencia.superiorIzquierda),
            let derecha = referencia.ubicacion(referencia.superiorDerecha),
            let abajo = referencia.ubicacion(referencia.inferiorIzquierda)
        else { return [0, -1] }

        let resultado = CampusKt.norteEnModelo(geo: Georreferencia(
            ancho: referencia.ancho, alto: referencia.alto,
            superiorIzquierda: origen, superiorDerecha: derecha, inferiorIzquierda: abajo
        ))
        guard let x = resultado.first?.doubleValue, let z = resultado.second?.doubleValue,
              x.isFinite, z.isFinite else { return [0, -1] }
        return [x, z]
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        paginaLista = true
        aplicar(en: webView)
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        paginaLista = false
        alCambiarRecorrido(false)
        if !reintento {
            reintento = true
            webView.reload()
        }
    }

    func webView(
        _ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
        decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
    ) {
        decisionHandler(navigationAction.request.url == RecursosCampus3D.inicio ? .allow : .cancel)
    }
}

private final class RecursosCampus3D: NSObject, WKURLSchemeHandler {
    static let esquema = "uam-campus"
    static let inicio = URL(string: "\(esquema)://local/visor3d/index.html")!

    private static let visor: [String: String] = [
        "/visor3d/index.html": "text/html",
        "/visor3d/visor.mjs": "text/javascript",
        "/visor3d/alumbrado.mjs": "text/javascript",
        "/visor3d/panel-recorrido.mjs": "text/javascript",
        "/visor3d/recorrido-visor.mjs": "text/javascript",
        "/visor3d/paseo-visor.mjs": "text/javascript",
        "/visor3d/metrobus.mjs": "text/javascript",
        "/visor3d/peatones-corredor.mjs": "text/javascript",
        "/visor3d/plumas-visor.mjs": "text/javascript",
        "/visor3d/vida-vista.mjs": "text/javascript",
        "/visor3d/vehiculos-estacionados-azc.mjs": "text/javascript",
        "/visor3d/accesos-simulados-azc.mjs": "text/javascript",
        "/visor3d/vendor/three.module.js": "text/javascript",
        "/visor3d/vendor/OrbitControls.js": "text/javascript",
        "/visor3d/vendor/loaders/GLTFLoader.js": "text/javascript",
        "/visor3d/vendor/utils/BufferGeometryUtils.js": "text/javascript",
    ]

    func webView(_ webView: WKWebView, start urlSchemeTask: WKURLSchemeTask) {
        guard let url = urlSchemeTask.request.url,
              url.scheme == Self.esquema, url.host == "local",
              urlSchemeTask.request.httpMethod == "GET" || urlSchemeTask.request.httpMethod == nil,
              let tipo = Self.tipoDeRecurso(url),
              let bundle = Bundle.main.resourceURL,
              let datos = try? Data(contentsOf: bundle.appendingPathComponent(String(url.path.dropFirst())), options: .mappedIfSafe),
              let respuesta = HTTPURLResponse(
                  url: url,
                  statusCode: 200,
                  httpVersion: nil,
                  headerFields: [
                      "Content-Type": tipo,
                      "Content-Length": String(datos.count),
                      "Access-Control-Allow-Origin": "*",
                  ]
              )
        else {
            urlSchemeTask.didFailWithError(URLError(.fileDoesNotExist))
            return
        }
        urlSchemeTask.didReceive(respuesta)
        urlSchemeTask.didReceive(datos)
        urlSchemeTask.didFinish()
    }

    // La lectura del recurso local y las notificaciones se completan en la llamada start.
    func webView(_ webView: WKWebView, stop urlSchemeTask: WKURLSchemeTask) {}

    private static func tipoDeRecurso(_ url: URL) -> String? {
        if let tipo = visor[url.path] { return tipo }
        let partes = url.pathComponents
        guard partes.count == 4, partes[1] == "campus",
              Unidad.entries.contains(where: { $0.carpeta == partes[2] })
        else { return nil }
        switch partes[3] {
        case "modelo.glb", "modelo_sin_marca.glb":
            return "model/gltf-binary"
        case "interiores-azc.glb" where partes[2] == "azcapotzalco":
            return "model/gltf-binary"
        case "rutas.json", "recorrido-azc.json":
            guard partes[2] == "azcapotzalco" else { return nil }
            return "application/json"
        default:
            return nil
        }
    }
}
