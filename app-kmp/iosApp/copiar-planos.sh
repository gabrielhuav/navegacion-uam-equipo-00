#!/bin/sh
set -eu

repositorio="${SRCROOT:?}/../.."
destino="${TARGET_BUILD_DIR:?}/${UNLOCALIZED_RESOURCES_FOLDER_PATH:?}/campus"

for unidad in azcapotzalco cuajimalpa iztapalapa lerma xochimilco; do
    origen="$repositorio/campus-$unidad"
    if [ "$unidad" = azcapotzalco ]; then
        origen="$repositorio/campus"
    fi

    mkdir -p "$destino/$unidad"
    for archivo in plano_2d.png plano_2d_sin_marca.png georreferencia.json; do
        cp "$origen/$archivo" "$destino/$unidad/$archivo"
    done
done
