#!/usr/bin/env bash
# Zotero Maps 2 v2.1 — download Leaflet + repackage
# Usage: place next to zotero-maps2.xpi, then: bash repackage.sh
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
XPI_IN="$DIR/zotero-maps2.xpi"
XPI_OUT="$DIR/zotero-maps2-ready.xpi"
TMP="$DIR/_zm2_build_$$"

[ -f "$XPI_IN" ] || { echo "ERROR: zotero-maps2.xpi not found in $DIR"; exit 1; }

echo "Extracting..."
rm -rf "$TMP" && unzip -q "$XPI_IN" -d "$TMP"

L="$TMP/chrome/content/leaflet"
echo "Downloading Leaflet 1.9.4..."
curl -sL "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"  -o "$L/leaflet.js"
curl -sL "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" -o "$L/leaflet.css"
echo "Downloading Leaflet.markercluster 1.5.3..."
curl -sL "https://unpkg.com/leaflet.markercluster@1.5.3/dist/leaflet.markercluster.js"   -o "$L/leaflet.markercluster.js"
curl -sL "https://unpkg.com/leaflet.markercluster@1.5.3/dist/MarkerCluster.css"          -o "$L/MarkerCluster.css"
curl -sL "https://unpkg.com/leaflet.markercluster@1.5.3/dist/MarkerCluster.Default.css"  -o "$L/MarkerCluster.Default.css"
echo "Downloading Leaflet.heat 0.2.0..."
curl -sL "https://unpkg.com/leaflet-heat@0.2.0/dist/leaflet-heat.js" -o "$L/leaflet-heat.js"

echo ""
echo "Library sizes (each must be > 1 KB):"
ls -lh "$L"/*.js "$L"/*.css

echo ""
echo "Repackaging..."
rm -f "$XPI_OUT"
(cd "$TMP" && zip -qr "$XPI_OUT" . -x ".DS_Store" -x "__MACOSX/*")
rm -rf "$TMP"

echo ""
echo "Done: $XPI_OUT"
echo "Install: Zotero → Settings → Plugins → ⚙️ → Install Add-on From File"
