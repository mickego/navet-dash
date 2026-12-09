#!/usr/bin/env bash
# Skriver ut versionen och kontrollerar att manifest.json, const.py och ändringsloggen stämmer överens.
set -euo pipefail
cd "$(dirname "$0")/.."
M=custom_components/navet_dash
manifest=$(python3 -c "import json;print(json.load(open('$M/manifest.json'))['version'])")
const=$(sed -n 's/^VERSION = "\(.*\)"/\1/p' "$M/const.py")
if [ "$manifest" != "$const" ]; then echo "Versionerna skiljer: manifest.json=$manifest const.py=$const" >&2; exit 1; fi
if ! grep -q "^## $manifest\b" CHANGELOG.md; then echo "CHANGELOG.md saknar rubriken '## $manifest'" >&2; exit 1; fi
if grep -q 8799 "$M/const.py"; then echo "const.py pekar på en testserver" >&2; exit 1; fi
echo "$manifest"
