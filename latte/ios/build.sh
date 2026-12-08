#!/bin/sh
# Arma LatteWorld.ipa sin Xcode: clang + ld64.lld (firma ad-hoc) + el juego web adentro.
set -e
cd "$(dirname "$0")"
clang -target arm64-apple-ios14.0 -O2 -ffreestanding -nostdinc -fno-stack-protector -c main.c -o main.o
ld64.lld-18 -arch arm64 -platform_version ios 14.0 17.0 -adhoc_codesign -dead_strip -o LatteWorld main.o \
  sdk/objc.tbd sdk/System.tbd sdk/UIKit.tbd -needed_library sdk/Foundation.tbd -needed_library sdk/WebKit.tbd
rm -rf build && A=build/Payload/LatteWorld.app && mkdir -p $A/www
cp LatteWorld Info.plist $A/ && printf 'APPL????' > $A/PkgInfo
cp icon-120.png $A/AppIcon60x60@2x.png; cp icon-180.png $A/AppIcon60x60@3x.png
cp icon-152.png $A/AppIcon76x76@2x~ipad.png; cp icon-167.png $A/AppIcon83.5x83.5@2x~ipad.png
cp ../index.html ../art.js ../manifest.json $A/www/
cp icon-180.png $A/www/icon-180.png
(cd build && zip -qr ../../LatteWorld.ipa Payload)
rm -rf build main.o
echo "listo: latte/LatteWorld.ipa"
