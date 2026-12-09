#!/usr/bin/env bash
# Skriver ut release-texten för en version (avsnittet i CHANGELOG.md).
set -euo pipefail
cd "$(dirname "$0")/.."
v="${1:?version saknas}"
e="${v//./\\.}"
awk -v e="$e" '$0 ~ "^## "e"([^0-9.]|$)" {on=1; next} /^## / {on=0} on' CHANGELOG.md
