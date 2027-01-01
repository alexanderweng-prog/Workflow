#!/bin/bash
# Neutrale Planungs-App zum Weitergeben zusammenstellen: werkzeuge/neutral.sh <Zielordner>
# Ohne eigen.js, logo.js und logo-ph.js. Bricht ab, wenn noch eigene Angaben im Code stehen.
set -e
von="$(cd "$(dirname "$0")/.." && pwd)"; ziel="${1:?Zielordner fehlt}"
[ -e "$ziel" ] && { echo "$ziel gibt es schon."; exit 1; }
mkdir -p "$ziel"; cp -r "$von/planungs-app/." "$ziel/"; rm -f "$ziel"/{eigen,logo,logo-ph}.js "$ziel"/*.zip
sed -i.alt -E '/<script src="(eigen|logo|logo-ph)\.js"><\/script>/d' "$ziel/index.html"; rm "$ziel/index.html.alt"
cp "$von/WEITERGEBEN.md" "$ziel/ANLEITUNG.md"
if grep -lE 'alexanderweng|pkyvweg|Wartmann|Sekundarschule Halingen|\bWeng\b' "$ziel"/*.js "$ziel"/index.html; then echo "Eigene Angaben gefunden, bitte zuerst entfernen."; exit 1; fi
echo "Fertig: $ziel ($(find "$ziel" -type f | wc -l | tr -d ' ') Dateien)"
