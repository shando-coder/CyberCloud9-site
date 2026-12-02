#!/usr/bin/env python3
"""Fixed-purpose local HomeHub updater. No caller-provided paths, URLs or shell."""
import json
import os
import re
import sys
import tempfile
import time
import urllib.request
from pathlib import Path
from contextlib import contextmanager
import fcntl

ROOT = Path("/config/homehub-update")
LIVE = Path("/config/www/homehub/index.html")
STAGED = ROOT / "candidate.html"
BACKUP = ROOT / "previous.html"
URL = "https://raw.githubusercontent.com/shando-coder/CyberCloud9-site/main/Homehub/live/index.html"
MAX_BYTES = 2_000_000

def edition(data):
    if not data.startswith(b"<!doctype html>") or b"</script></body></html>" not in data or b"<title>HomeHub" not in data:
        raise ValueError("Download is not a complete HomeHub HTML file")
    m = re.search(rb"HomeHub \xc2\xb7 Kitchen edition ([0-9]+)", data)
    if not m:
        raise ValueError("No HomeHub edition marker found")
    return int(m.group(1))

def atomic_write(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, filename = tempfile.mkstemp(prefix=".homehub-", dir=path.parent)
    try:
        with os.fdopen(fd, "wb") as f:
            f.write(data)
            f.flush()
            os.fsync(f.fileno())
        os.chmod(filename, 0o644 if path == LIVE else 0o600)
        os.replace(filename, path)
    finally:
        if os.path.exists(filename):
            os.unlink(filename)

def download():
    req = urllib.request.Request(URL + "?homehub_check=" + str(time.time_ns()), headers={"User-Agent": "HomeHub-local-updater", "Cache-Control": "no-cache, no-store", "Pragma": "no-cache"})
    with urllib.request.urlopen(req, timeout=15) as response:
        if not response.geturl().startswith("https://raw.githubusercontent.com/shando-coder/CyberCloud9-site/"):
            raise ValueError("Unexpected update source")
        data = response.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise ValueError("Update is too large")
    edition(data)
    return data

def run(action):
    ROOT.mkdir(parents=True, exist_ok=True, mode=0o700)
    with (ROOT / "lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        current = LIVE.read_bytes()
        installed = edition(current)
        if action == "check":
            data = download()
            latest = edition(data)
            if latest > installed:
                atomic_write(STAGED, data)
            elif STAGED.exists():
                STAGED.unlink()
            return {"message": f"Installed edition {installed:02d}. Latest edition {latest:02d}. " + ("Update ready to install." if latest > installed else "No newer edition available."), "available": latest > installed, "backup": BACKUP.exists()}
        if action == "install":
            data = STAGED.read_bytes()
            latest = edition(data)
            if latest <= installed:
                raise ValueError("No newer checked update available")
            atomic_write(BACKUP, current)
            atomic_write(LIVE, data)
            STAGED.unlink(missing_ok=True)
            return {"message": f"Installed edition {latest:02d}; edition {installed:02d} saved.", "available": False, "backup": True}
        if action == "rollback":
            data = BACKUP.read_bytes()
            previous = edition(data)
            atomic_write(LIVE, data)
            atomic_write(BACKUP, current)
            return {"message": f"Restored edition {previous:02d}.", "available": False, "backup": True}
        raise ValueError("Unsupported action")

if __name__ == "__main__":
    try:
        if len(sys.argv) != 2:
            raise ValueError("Expected check, install or rollback")
        print(json.dumps(run(sys.argv[1])))
    except Exception as exc:
        print(str(exc), file=sys.stderr)
        sys.exit(1)
