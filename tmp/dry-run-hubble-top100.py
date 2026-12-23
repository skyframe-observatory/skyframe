import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
slugs = [line.strip() for line in (ROOT / "tmp" / "hubble-missing.txt").read_text(encoding="utf-8").splitlines() if line.strip()]
command = [sys.executable, str(ROOT / "scripts" / "add-hubble-gallery.py"), "--dry-run", "--limit", "80"]
for slug in slugs:
    command.extend(["--slug", slug])
raise SystemExit(subprocess.call(command, cwd=ROOT))
