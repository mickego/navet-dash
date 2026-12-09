#!/usr/bin/env bash
# Bygger navet_dash.zip med filerna direkt i roten, så som HACS packar upp dem i custom_components/navet_dash.
set -euo pipefail
cd "$(dirname "$0")/../custom_components/navet_dash"
out="${1:-../../navet_dash.zip}"
rm -f "$out"
zip -qr "$out" . -x "*/__pycache__/*" "__pycache__/*" "*.pyc"
echo "$out"
