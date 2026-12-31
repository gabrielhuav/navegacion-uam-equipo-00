import SwiftUI
import UIKit
import WebKit

struct AvisoPrivacidadIOS: UIViewRepresentable {
    final class Coordinador: NSObject, WKNavigationDelegate {
        var pagina: URL?

        func webView(
            _ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
            decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
        ) {
            guard let url = navigationAction.request.url else {
                decisionHandler(.cancel)
                return
            }
            if navigationAction.navigationType == .linkActivated, url.scheme == "https" {
                UIApplication.shared.open(url)
            }
            decisionHandler(url == pagina || url.absoluteString == "about:blank" ? .allow : .cancel)
        }
    }

    func makeCoordinator() -> Coordinador { Coordinador() }

    func makeUIView(context: Context) -> WKWebView {
        let configuracion = WKWebViewConfiguration()
        configuracion.websiteDataStore = .nonPersistent()
        configuracion.defaultWebpagePreferences.allowsContentJavaScript = false
        let vista = WKWebView(frame: .zero, configuration: configuracion)
        vista.navigationDelegate = context.coordinator
        if let pagina = Bundle.main.url(forResource: "privacidad-ios", withExtension: "html") {
            context.coordinator.pagina = pagina
            vista.loadFileURL(pagina, allowingReadAccessTo: pagina)
        } else {
            vista.loadHTMLString("<p>No se pudo abrir el aviso de privacidad.</p>", baseURL: nil)
        }
        return vista
    }

    func updateUIView(_ vista: WKWebView, context: Context) {}
}
