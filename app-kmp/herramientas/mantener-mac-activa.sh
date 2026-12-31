#!/bin/sh
# Mantiene activa la Mac durante una revisión local. La pantalla puede apagarse.
set -eu
minutos=${1:-300}
case "$minutos" in
    *[!0-9]*|0*|'') echo "Uso: $0 [minutos enteros positivos]" >&2; exit 2 ;;
esac
if [ "$#" -gt 1 ] || [ "${#minutos}" -gt 6 ]; then
    echo "Indica una duración entre 1 y 999999 minutos." >&2
    exit 2
fi
echo "Mac activa durante $minutos minutos. Para terminar antes, pulsa Ctrl+C."
exec /usr/bin/caffeinate -is -t "$((minutos * 60))"
