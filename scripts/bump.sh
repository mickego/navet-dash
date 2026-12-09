#!/usr/bin/env bash
# Höjer versionen: scripts/bump.sh 3.8.0  (skriv först en rubrik "## 3.8.0" i CHANGELOG.md)
set -euo pipefail
cd "$(dirname "$0")/.."
v="${1:?ange ny version, t.ex. 3.8.0}"
[[ "$v" =~ ^[0-9]+\.[0-9]+(\.[0-9]+)?$ ]] || { echo "Versionen ska se ut som 3.8.0" >&2; exit 1; }
M=custom_components/navet_dash
python3 - "$v" <<'P'
import json,re,sys
v=sys.argv[1]; p="custom_components/navet_dash/manifest.json"
d=json.load(open(p)); d["version"]=v
open(p,"w").write(json.dumps(d,indent=2,ensure_ascii=False)+"\n")
p="custom_components/navet_dash/const.py"; s=open(p).read()
open(p,"w").write(re.sub(r"(?m)^VERSION = \".*\"",f"VERSION = \"{v}\"",s,count=1))
P
bash scripts/version.sh >/dev/null && echo "Version $v är satt. Pusha till main så skapas releasen automatiskt."
