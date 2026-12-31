import Foundation
import Shared
import SwiftUI

enum ModoClimaIOS: String, CaseIterable, Identifiable {
    case automatico = "AUTOMATICO"
    case seco = "SECO"
    case lluvia = "LLUVIA"

    var id: Self { self }
    var titulo: String {
        switch self {
        case .automatico: "Tiempo real"
        case .seco: "Seco"
        case .lluvia: "Lluvia"
        }
    }
}

struct ClimaIOS {
    private struct Respuesta: Decodable {
        struct Actual: Decodable {
            let rain: Double
            let showers: Double
            let weather_code: Int32
        }
        let current: Actual
    }

    static let fuente = URL(string: "https://open-meteo.com/")!

    static func llueve(en sede: Unidad) async -> Bool? {
        guard let url = URL(string: ClimaKt.urlClima(sede: sede)) else { return nil }
        do {
            let solicitud = URLRequest(url: url, timeoutInterval: 10)
            let (datos, respuesta) = try await URLSession.shared.data(for: solicitud)
            guard (respuesta as? HTTPURLResponse)?.statusCode == 200 else { return nil }
            let actual = try JSONDecoder().decode(Respuesta.self, from: datos).current
            return ClimaKt.esLluvia(lluvia: actual.rain, chubascos: actual.showers, codigo: actual.weather_code)
        } catch {
            return nil
        }
    }
}

struct LluviaIOS: View {
    @Environment(\.accessibilityReduceMotion) private var reducirMovimiento

    var body: some View {
        TimelineView(.animation(minimumInterval: 1.0 / 30, paused: reducirMovimiento)) { contexto in
            let tiempo = contexto.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: 3600)
            Canvas { dibujo, tamano in
                var fondo = Path()
                fondo.addRect(CGRect(origin: .zero, size: tamano))
                dibujo.fill(fondo, with: .color(Color(red: 0.09, green: 0.20, blue: 0.34).opacity(0.12)))

                var gotas = Path()
                for indice in 0..<100 {
                    let columna = Double((indice * 131 + 37) % 251) / 251
                    let inicial = Double((indice * 83 + 11) % 223) / 223
                    let velocidad = 0.62 + Double((indice * 43) % 109) / 175
                    let y = (inicial + tiempo * velocidad).truncatingRemainder(dividingBy: 1)
                    let x = (columna - y * 0.10 + 1).truncatingRemainder(dividingBy: 1) * tamano.width
                    let longitud = 9 + velocidad * 12
                    gotas.move(to: CGPoint(x: x, y: y * tamano.height))
                    gotas.addLine(to: CGPoint(x: x - longitud * 0.24, y: y * tamano.height + longitud))
                }
                dibujo.stroke(gotas, with: .color(Color(red: 0.80, green: 0.91, blue: 1).opacity(0.70)), lineWidth: 1.35)
            }
        }
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }
}
