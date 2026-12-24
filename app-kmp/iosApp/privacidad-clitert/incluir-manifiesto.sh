#!/bin/sh
set -eu

framework="${TARGET_BUILD_DIR:?}/${FRAMEWORKS_FOLDER_PATH:?}/CLiteRT.framework"
origen="${SRCROOT:?}/privacidad-clitert/PrivacyInfo.xcprivacy"
destino="$framework/PrivacyInfo.xcprivacy"
version=$(/usr/bin/plutil -extract CFBundleShortVersionString raw -o - "$framework/Info.plist")

# Esta declaración complementa la distribución binaria 2.4.1 de LiteRT Swift.
# stat/fstat obtienen tamaño y metadatos de los archivos de modelo, pesos y caché locales.
if [ "$version" = 2.4.1 ] && ! /usr/bin/cmp -s "$origen" "$destino"; then
    /usr/bin/install -m 644 "$origen" "$destino"
fi

# Una versión posterior debe traer un manifiesto propio o revisarse con sus fuentes.
/usr/bin/plutil -lint "$destino"

# Xcode ya firmó la copia embebida. La adición del recurso requiere renovar esa firma
# antes de que Xcode firme la app que contiene el framework.
if [ "${CODE_SIGNING_ALLOWED:-NO}" = YES ]; then
    if ! /usr/bin/codesign --verify --strict "$framework" 2>/dev/null; then
        /usr/bin/codesign --force --sign "${EXPANDED_CODE_SIGN_IDENTITY:?}" \
            --preserve-metadata=identifier,entitlements,flags --generate-entitlement-der \
            "$framework"
    fi
    /usr/bin/codesign --verify --strict "$framework"
fi
