#!/bin/sh
set -eu

fuente="${SRCROOT:?}/visor3d"
canon="${SRCROOT:?}/../../campus/vendor"
destino="${TARGET_BUILD_DIR:?}/${UNLOCALIZED_RESOURCES_FOLDER_PATH:?}/visor3d"

mkdir -p "$destino/vendor/loaders" "$destino/vendor/utils"
cp "$fuente/index.html" "$fuente/visor.mjs" "$fuente/alumbrado.mjs" "$destino/"
cp "$canon/three.module.js" "$canon/LICENSE_three.txt" "$destino/vendor/"

sed "s|from 'three';|from './vendor/three.module.js';|" "$SRCROOT/../../campus/metrobus-azc.js" > "$destino/metrobus.mjs"

# GLTFLoader y BufferGeometryUtils vienen de three.js r160, la revisión del visor canónico.
# Las importaciones relativas funcionan también en las versiones de iOS anteriores a los import maps.
sed "s|from 'three';|from './three.module.js';|" "$canon/OrbitControls.js" > "$destino/vendor/OrbitControls.js"
sed "s|from 'three';|from '../three.module.js';|" "$fuente/vendor/loaders/GLTFLoader.js" > "$destino/vendor/loaders/GLTFLoader.js"
sed "s|from 'three';|from '../three.module.js';|" "$fuente/vendor/utils/BufferGeometryUtils.js" > "$destino/vendor/utils/BufferGeometryUtils.js"
