import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
slugs = [line.strip() for line in (ROOT / "tmp" / "webb-missing.txt").read_text(encoding="utf-8").splitlines() if line.strip()]
command = [sys.executable, str(ROOT / "scripts" / "add-webb-gallery.py"), "--dry-run", "--limit", "90"]
for slug in slugs:
    command.extend(["--slug", slug])
raise SystemExit(subprocess.call(command, cwd=ROOT))
