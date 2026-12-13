#!/bin/sh
# Tile frames from out/frames into contact sheets (cols × rows per sheet) for a quick look.
# usage: scripts/sheet.sh <dir> <cols> <rows> <out-prefix>
DIR=${1:-out/frames}; COLS=${2:-4}; ROWS=${3:-3}; OUT=${4:-out/sheet}
ffmpeg -v error -y -export_path_metadata 1 -pattern_type glob -i "$DIR/f*.jpg" -vf "drawtext=text='%{metadata\:lavf.image2dec.source_basename}':fontsize=30:fontcolor=white:box=1:boxcolor=black@0.65:x=10:y=10,scale=640:-1,tile=${COLS}x${ROWS}:padding=6:color=black" -q:v 3 "${OUT}-%02d.jpg"
