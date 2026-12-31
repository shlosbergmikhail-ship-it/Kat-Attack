#!/bin/sh
# Sechs Szenen je Film untereinander für den Fernseher: szenen.sh <film.mp4> <Ziel.webp> <Nummer:Links> … (Nummer = alle 2 Sekunden ein Bild, Links = linker Rand des Quadrats im 960×720-Film)
f=$1; z=$2; shift 2; t=$(mktemp -d); ffmpeg -v error -i "$f" -vf fps=1/2 "$t/%02d.png"; l=""; i=0
for s in "$@"; do n=$(printf %02d $((${s%:*} + 1))); i=$((i + 1)); convert "$t/$n.png" -crop "720x720+${s#*:}+0" +repage -resize 256x256 "$t/s$i.png"; l="$l $t/s$i.png"; done
convert $l -append -quality 80 "$z"; rm -r "$t"
