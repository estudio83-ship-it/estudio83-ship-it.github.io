#!/bin/sh
# Pasa Cartucho.c (los juegos de la página 5, los mismos del iPod) a WebAssembly para la versión Android.
cd "$(dirname "$0")/../.." || exit 1
clang --target=wasm32 -O2 -nostdlib -fno-builtin -Wl,--no-entry \
  $(for f in atIniciar atPaso atPixeles atPaleta atJuego atRecord atPonerRecord atVozTipo atVozFrec atVozVol atCuantos atNombre atEtiqueta atElegido atTocar; do printf -- "-Wl,--export=%s " $f; done) \
  -o android/wasm/cartucho.wasm Cartucho.c android/wasm/libc-minima.c
