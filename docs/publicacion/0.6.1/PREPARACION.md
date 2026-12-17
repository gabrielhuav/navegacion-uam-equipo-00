# Salones UAM 0.6.1 (12): candidata para Producción

Estado al 17 de diciembre de 2026: **paquete compilado y firmado; todavía no se ha subido a Play Console**. Este archivo se sustituye por `PUBLICACION.md` cuando la versión esté en la tienda.

| Dato | Valor |
| --- | --- |
| Aplicación Android | `ovh.gabrielhuav.salones` |
| Versión y código | `0.6.1` y `12` (la publicada es `0.6.0` / `11`) |
| Pista pedida por el propietario | Producción al 100 %, México |
| Rama y commit de compilación | `release/0.6.1`, `4b9132e` |
| SHA-256 del AAB firmado | `5f5e61d45e3f980d8e035fa5c2f1fc935541e504b739a293064a2e44f3936a84` |
| Tamaño del AAB | 77,935,367 bytes |
| Certificado de subida (SHA-256) | `918b3554269ccde5f83a52e652ac013a06050f20dbdb92bf23cfd8d72d7e6b17`, `CN=Salones UAM` |
| API objetivo y mínima | 36 y 24 |

## Qué contiene

- `feature/azc-realismo` en `c6d6e77`: revisión por zonas de las cinco unidades y GLB con la capa observada (arbolado, suelo y construcciones de contexto).
- `chore/separar-salones-ipn` en `7f2970a` (PR #24, que sigue abierto): la app queda sólo con las cinco unidades UAM; ESCOM y el IPN salen de la app. El extractor `escom_embeddings.tflite` se conserva porque lo usa el reconocimiento de Azcapotzalco.
- Único conflicto de la fusión: `MEMORIA_COMPARTIDA_CAMPUS.md`, resuelto conservando ambos lados.

## Comprobaciones

- `:shared:testAndroidHostTest :androidApp:bundleRelease :androidApp:assembleRelease :androidApp:lintRelease :androidApp:assembleDebug`: correcto. Lint: 0 errores, 9 advertencias.
- `verificar-apk-uam.py kmp` sobre el APK de depuración y el de publicación: 5 sedes UAM, 26 recursos idénticos a las fuentes y sin datos exclusivos del IPN.
- Comprobadores de mapas de la integración continua: correctos. `verificar-rutas.mjs` falla igual que antes de esta versión (espera 31 destinos y hay 109); no está en la integración continua.
- APK de publicación instalado en un emulador (API 36, x86_64): abre, el menú lista sólo las cinco unidades, Xochimilco muestra su plano 2D y su 3D con el arbolado nuevo, sin cierres. Captura en `docs/presentaciones/app-0.6.1-emulador.jpg` (sin versionar).
- **No se probó en un teléfono físico.** El emulador tarda decenas de segundos en el primer cuadro del 3D con cualquier versión, así que no sirve para medir rendimiento.

## Pendiente antes de enviar

- Iniciar sesión en Play Console (lo hace el propietario) y subir `entrega-play/Salones-UAM-0.6.1-12.aab`.
- Aprobar el texto de `novedades-es-419.txt` (320 caracteres).
- Revisar en Console que la ficha y «Seguridad de los datos» sigan siendo válidas sin ESCOM.
