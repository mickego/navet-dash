#!/usr/bin/env bash
# Fyller i din GitHub-adress en gång: scripts/set-repo.sh DITTANVÄNDARNAMN/navet-dash
set -euo pipefail
cd "$(dirname "$0")/.."
r="${1:?ange ägare/repo, t.ex. micke/navet-dash}"
owner="${r%%/*}"
python3 - "$r" "$owner" <<'P'
import json,sys
r,o=sys.argv[1:3]; p="custom_components/navet_dash/manifest.json"
d=json.load(open(p)); d["documentation"]=f"https://github.com/{r}"; d["issue_tracker"]=f"https://github.com/{r}/issues"; d["codeowners"]=[f"@{o}"]
open(p,"w").write(json.dumps(d,indent=2,ensure_ascii=False)+"\n")
P
echo "Klart: $r"
