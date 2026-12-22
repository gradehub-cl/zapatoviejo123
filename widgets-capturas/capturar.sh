#!/bin/bash
# Uso: bash widgets-capturas/capturar.sh [carpeta-de-salida]
# Compila los widgets del checkout actual con este arnés y deja las hojas PNG.
# Usa un simulador propio («GH widgets capturas»); no firma ni toca el proyecto.
set -euo pipefail
aqui="$(cd "$(dirname "$0")" && pwd)"; ios="$aqui/../ios/App"
salida="${1:-$aqui/antes}"; b="${TMPDIR:-/tmp}/gh-widgets-capturas"; app="$b/Capturas.app"; id=cl.gradehub.capturas; sim="GH widgets capturas"
rm -rf "$b"; mkdir -p "$app" "$salida"
sed -e 's/@Environment(\\\.widgetFamily) var familia/var familia: WidgetFamily = .systemSmall/' -e 's/^@main$//' \
  "$ios/GradeHubWidgets/GradeHubWidgets.swift" > "$b/Widgets.swift"
if grep -q 'Environment(\\.widgetFamily)' "$b/Widgets.swift"; then echo "Queda un widgetFamily sin reemplazar"; exit 1; fi
xcrun --sdk iphonesimulator swiftc -swift-version 5 -target arm64-apple-ios18.0-simulator -module-name Capturas -module-cache-path "$b/cache" \
  "$b/Widgets.swift" "$ios"/Shared/*.swift "$aqui"/*.swift -o "$app/Capturas"
plutil -create xml1 "$app/Info.plist"
for kv in CFBundleIdentifier=$id CFBundleExecutable=Capturas CFBundleName=Capturas CFBundlePackageType=APPL CFBundleVersion=1 CFBundleShortVersionString=1 MinimumOSVersion=18.0; do
  plutil -insert "${kv%%=*}" -string "${kv#*=}" "$app/Info.plist"; done
plutil -insert UILaunchScreen -dictionary "$app/Info.plist"
codesign -s - --force "$app" 2>/dev/null
udid=$(xcrun simctl list devices available | sed -n "s/^ *$sim (\([0-9A-F-]*\)).*/\1/p" | head -1)
[ -n "$udid" ] || udid=$(xcrun simctl create "$sim" "$(xcrun simctl list devicetypes | sed -n 's/^iPhone.*(\(com.apple[^)]*iPhone-1[67]\))$/\1/p' | tail -1)")
xcrun simctl bootstatus "$udid" -b >/dev/null
xcrun simctl uninstall "$udid" $id 2>/dev/null || true   # sin hojas de corridas anteriores
xcrun simctl install "$udid" "$app"
SIMCTL_CHILD_TZ=America/Santiago xcrun simctl launch --console-pty --terminate-running-process "$udid" $id | tr -d '\r' | tee "$b/log.txt" | grep -E 'PRUEBA|DESBORDE|LISTO|rror' || true
grep -q LISTO "$b/log.txt" || { tail -20 "$b/log.txt"; exit 1; }
docs="$(xcrun simctl get_app_container "$udid" $id data)/Documents"; cp "$docs"/*.png "$salida/"
mkdir -p "$salida/../letra-grande"; cp "$docs"/letra-grande/*.png "$salida/../letra-grande/"
g="xxLarge|accessibility1"
grep DESBORDE "$b/log.txt" | grep -vE "$g" > "$salida/desbordes.txt" || true
grep DESBORDE "$b/log.txt" | grep -E "$g" > "$salida/../letra-grande/desbordes.txt" || true
xcrun simctl shutdown "$udid"
ls "$salida"
