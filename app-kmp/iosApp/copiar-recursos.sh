#!/bin/sh
set -eu

repositorio="${SRCROOT:?}/../.."
recursos="${TARGET_BUILD_DIR:?}/${UNLOCALIZED_RESOURCES_FOLDER_PATH:?}"

copiar_campus() {
    destino="$recursos/campus/$1"
    origen="$repositorio/$2"
    modelo="$3"

    mkdir -p "$destino"
    for archivo in plano_2d.png plano_2d_sin_marca.png georreferencia.json; do
        cp "$origen/$archivo" "$destino/$archivo"
    done
    cp "$origen/$modelo.glb" "$destino/modelo.glb"
    cp "$origen/${modelo}_sin_marca.glb" "$destino/modelo_sin_marca.glb"
}

copiar_campus azcapotzalco campus UAM_Azcapotzalco
copiar_campus cuajimalpa campus-cuajimalpa UAM_Cuajimalpa
copiar_campus iztapalapa campus-iztapalapa UAM_Iztapalapa
copiar_campus lerma campus-lerma UAM_Lerma
copiar_campus xochimilco campus-xochimilco UAM_Xochimilco
cp "$repositorio/campus/rutas.json" "$recursos/campus/azcapotzalco/rutas.json"

mkdir -p "$recursos/reconocimiento"
cp -R "$SRCROOT/../androidApp/src/main/assets/reconocimiento/." "$recursos/reconocimiento"
/bin/sh "$SRCROOT/visor3d/copiar-visor.sh"
cp "$repositorio/docs/privacidad-ios.html" "$recursos/privacidad-ios.html"
/bin/sh "$SRCROOT/privacidad-clitert/incluir-manifiesto.sh"
