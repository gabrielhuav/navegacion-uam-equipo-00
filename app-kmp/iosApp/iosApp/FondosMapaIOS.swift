enum FondoMapa: Int32, CaseIterable, Identifiable {
    case estandar = 0
    case satelite = 1
    case hibrido = 2

    var id: Self { self }

    var nombre: String {
        switch self {
        case .estandar: "Estándar"
        case .satelite: "Satélite"
        case .hibrido: "Híbrido"
        }
    }
}
