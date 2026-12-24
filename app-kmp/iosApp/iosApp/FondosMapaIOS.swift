import ImageIO
import MapKit
import Shared
import UIKit

enum FondoMapa: Hashable, Identifiable {
    case teselas(Int)
    case apple(Int32)

    static let remotos = UbicacionKt.PROVEEDORES.indices.map(Self.teselas)
    static let nativos: [Self] = [.apple(0), .apple(1), .apple(2)]

    var id: Self { self }

    var proveedor: Proveedor? {
        guard case let .teselas(indice) = self else { return nil }
        return UbicacionKt.PROVEEDORES[indice]
    }

    var nombre: String {
        switch self {
        case .teselas: proveedor?.nombre ?? "Mapa"
        case .apple(1): "Satélite"
        case .apple(2): "Híbrido"
        case .apple: "Estándar"
        }
    }

    var estiloApple: Int32 {
        if case let .apple(estilo) = self { return estilo }
        return 0
    }

    var enlaceCredito: URL? {
        guard let proveedor else { return nil }
        let enlace = proveedor.teselas.contains("arcgisonline.com")
            ? "https://www.esri.com/en-us/legal/terms/data-attributions"
            : "https://www.openstreetmap.org/copyright"
        return URL(string: enlace)
    }
}

final class TeselasMapaIOS: MKTileOverlay {
    private nonisolated static let agente = {
        let version = Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String
        let nombre = "SalonesUAM-iOS" + (version.map { "/\($0)" } ?? "")
        return "\(nombre) (+https://gabrielhuav.github.io/navegacion-uam-equipo-00/)"
    }()

    private let zoomFuente: Int
    private let reportarFallo: @MainActor @Sendable () -> Void

    init(proveedor: Proveedor, reportarFallo: @escaping @MainActor @Sendable () -> Void) {
        zoomFuente = Int(proveedor.zoomMaximo)
        self.reportarFallo = reportarFallo
        super.init(urlTemplate: proveedor.teselas)
        canReplaceMapContent = true
        maximumZ = 21
    }

    override nonisolated func loadTile(
        at path: MKTileOverlayPath, result: @escaping @Sendable (Data?, (any Error)?) -> Void
    ) {
        let salto = max(0, path.z - zoomFuente)
        let factor = 1 << salto
        let origen = MKTileOverlayPath(
            x: path.x / factor, y: path.y / factor, z: path.z - salto, contentScaleFactor: 1
        )
        let reportarFallo = self.reportarFallo
        var solicitud = URLRequest(url: url(forTilePath: origen))
        solicitud.setValue(Self.agente, forHTTPHeaderField: "User-Agent")

        URLSession.shared.dataTask(with: solicitud) { datos, respuesta, error in
            guard let datos, let http = respuesta as? HTTPURLResponse, 200..<300 ~= http.statusCode else {
                Task { @MainActor in reportarFallo() }
                result(nil, error ?? URLError(.badServerResponse))
                return
            }
            if factor == 1 {
                result(datos, nil)
            } else {
                let recorte = Self.recortar(datos, factor: factor, x: path.x % factor, y: path.y % factor)
                result(recorte, recorte == nil ? URLError(.cannotDecodeContentData) : nil)
            }
        }.resume()
    }

    private nonisolated static func recortar(_ datos: Data, factor: Int, x: Int, y: Int) -> Data? {
        guard let fuente = CGImageSourceCreateWithData(datos as CFData, nil),
              let tesela = CGImageSourceCreateImageAtIndex(fuente, 0, nil) else { return nil }
        let ancho = tesela.width / factor
        let alto = tesela.height / factor
        let region = CGRect(x: x * ancho, y: y * alto, width: ancho, height: alto)
        guard let recorte = tesela.cropping(to: region),
              let lienzo = CGContext(
                data: nil, width: tesela.width, height: tesela.height, bitsPerComponent: 8, bytesPerRow: 0,
                space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
              ) else { return nil }
        lienzo.draw(recorte, in: CGRect(x: 0, y: 0, width: tesela.width, height: tesela.height))
        guard let imagen = lienzo.makeImage() else { return nil }
        return UIImage(cgImage: imagen).pngData()
    }
}
