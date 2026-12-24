#!/bin/sh
set -eu

repositorio="${SRCROOT:?}/../.."
recursos="${TARGET_BUILD_DIR:?}/${UNLOCALIZED_RESOURCES_FOLDER_PATH:?}"
cartografia="$SRCROOT/planos-osm"

copiar_campus() {
    destino="$recursos/campus/$1"
    mkdir -p "$destino"
    cp "$repositorio/$2/georreferencia.json" "$repositorio/$2/entorno-movil.json" "$destino/"
    cp "$cartografia/recursos/$1/plano_2d.png" "$cartografia/recursos/$1/plano_2d_sin_marca.png" "$destino/"
    cp "$cartografia/modelos/$1/modelo.glb" "$cartografia/modelos/$1/modelo_sin_marca.glb" "$destino/"
}

copiar_campus azcapotzalco campus
copiar_campus cuajimalpa campus-cuajimalpa
copiar_campus iztapalapa campus-iztapalapa
copiar_campus lerma campus-lerma
copiar_campus xochimilco campus-xochimilco
cp "$cartografia/recursos/cartografia-openstreetmap.zip" "$recursos/"
cp "$repositorio/campus/rutas.json" "$recursos/campus/azcapotzalco/rutas.json"

destino_reconocimiento="$recursos/reconocimiento"
rm -rf "$destino_reconocimiento"
mkdir -p "$destino_reconocimiento"
cp "$SRCROOT/reconocimiento/uam_azcapotzalco_vision.json" "$destino_reconocimiento/"
/bin/sh "$SRCROOT/visor3d/copiar-visor.sh"
cp "$repositorio/docs/privacidad-ios.html" "$recursos/privacidad-ios.html"
