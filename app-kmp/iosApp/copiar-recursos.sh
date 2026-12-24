#!/bin/sh
set -eu

repositorio="${SRCROOT:?}/../.."
recursos="${TARGET_BUILD_DIR:?}/${UNLOCALIZED_RESOURCES_FOLDER_PATH:?}"

tab=$(printf '\t')
retorno=$(printf '\r')
while IFS="$tab" read -r sede origen archivo ambito; do
    case "$sede" in ''|\#*) continue ;; esac
    case "${ambito%"$retorno"}" in ambos|ios) ;; *) exit 1 ;; esac
    destino="$recursos/campus/$sede"
    mkdir -p "$destino"
    cp "$repositorio/$origen" "$destino/$archivo"
done < "$SRCROOT/recursos-campus.tsv"
rm -f "$recursos/cartografia-openstreetmap.zip"

destino_reconocimiento="$recursos/reconocimiento"
rm -rf "$destino_reconocimiento"
mkdir -p "$destino_reconocimiento"
cp "$SRCROOT/reconocimiento/uam_azcapotzalco_vision.json" "$destino_reconocimiento/"
/bin/sh "$SRCROOT/visor3d/copiar-visor.sh"
cp "$repositorio/docs/privacidad-ios.html" "$recursos/privacidad-ios.html"
