#!/bin/sh
set -eu

fuente="${SRCROOT:?}/visor3d"
canon="${SRCROOT:?}/../../campus/vendor"
destino="${TARGET_BUILD_DIR:?}/${UNLOCALIZED_RESOURCES_FOLDER_PATH:?}/visor3d"

mkdir -p "$destino/vendor/loaders" "$destino/vendor/utils"
cp "$fuente/index.html" "$fuente/visor.mjs" "$fuente/alumbrado.mjs" "$fuente/panel-recorrido.mjs" "$destino/"
cp "$canon/three.module.js" "$canon/LICENSE_three.txt" "$destino/vendor/"

campus="$SRCROOT/../../campus"
sed -e "s|from 'three';|from './vendor/three.module.js';|" \
    -e "s|from 'peatones-corredor';|from './peatones-corredor.mjs';|" \
    -e "s|from 'accesos-simulados-azc';|from './accesos-simulados-azc.mjs';|" \
    "$campus/metrobus-azc.js" > "$destino/metrobus.mjs"
for modulo in peatones-corredor plumas-visor vida-vista vehiculos-estacionados-azc accesos-simulados-azc recorrido-visor paseo-visor; do
    sed "s|from 'three';|from './vendor/three.module.js';|" "$campus/$modulo.js" > "$destino/$modulo.mjs"
done

# GLTFLoader y BufferGeometryUtils vienen de three.js r160, la revisión del visor canónico.
# Las importaciones relativas funcionan también en las versiones de iOS anteriores a los import maps.
sed "s|from 'three';|from './three.module.js';|" "$canon/OrbitControls.js" > "$destino/vendor/OrbitControls.js"
sed "s|from 'three';|from '../three.module.js';|" "$fuente/vendor/loaders/GLTFLoader.js" > "$destino/vendor/loaders/GLTFLoader.js"
sed "s|from 'three';|from '../three.module.js';|" "$fuente/vendor/utils/BufferGeometryUtils.js" > "$destino/vendor/utils/BufferGeometryUtils.js"
