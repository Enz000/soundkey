#!/bin/bash
# Builds the package to upload to the Chrome Web Store: dist/soundkey-<version>.zip
set -euo pipefail
cd "$(dirname "$0")/.."
version=$(python3 -c "import json; print(json.load(open('manifest.json'))['version'])")
out="dist/soundkey-$version.zip"
mkdir -p dist
rm -f "$out"
zip -q -X "$out" manifest.json LICENSE ./*.js ./*.html popup.css lib/* icons/*.png
echo "$out"
