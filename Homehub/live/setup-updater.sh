#!/usr/bin/env bash
# Installs only HomeHub's front end and three fixed local update commands.
set -euo pipefail
cd /config
CFG=/config/configuration.yaml
WEB=/config/www/homehub
STATE=/config/homehub-update
BASE=https://raw.githubusercontent.com/shando-coder/CyberCloud9-site/be9c6e79ee5891dbda5c87910009a41f0aececde/Homehub/live
test -f "$CFG"
test -f "$WEB/index.html"
if grep -Eq '^[[:space:]]*shell_command[[:space:]]*:' "$CFG"; then
  echo "Existing shell_command configuration found. No files changed. Merge the three HomeHub commands into the existing section rather than adding a duplicate."
  exit 2
fi
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
curl -fsSL --max-time 30 "$BASE/index.html" -o "$TMP/index.html"
curl -fsSL --max-time 30 "$BASE/homehub_update.py" -o "$TMP/homehub_update.py"
grep -q 'Kitchen edition 06' "$TMP/index.html"
grep -q 'def atomic_write' "$TMP/homehub_update.py"
mkdir -p "$STATE"
chmod 700 "$STATE"
BACKUP="/config/configuration.yaml.homehub-before-$(date +%Y%m%d-%H%M%S)"
cp -p "$CFG" "$BACKUP"
cp "$TMP/homehub_update.py" /config/homehub_update.py
chmod 600 /config/homehub_update.py
cat >> "$CFG" <<'YAML'

# HomeHub fixed-purpose local updater
shell_command:
  homehub_check: "python3 /config/homehub_update.py check"
  homehub_install: "python3 /config/homehub_update.py install"
  homehub_rollback: "python3 /config/homehub_update.py rollback"
YAML
if ! ha core check; then
  cp -p "$BACKUP" "$CFG"
  echo "Configuration check failed; original YAML restored. Existing HomeHub remains unchanged."
  exit 1
fi
cp "$WEB/index.html" "$STATE/previous.html"
chmod 600 "$STATE/previous.html"
cp "$TMP/index.html" "$WEB/.homehub-install.tmp"
chmod 644 "$WEB/.homehub-install.tmp"
mv "$WEB/.homehub-install.tmp" "$WEB/index.html"
echo "HomeHub edition 06 installed. Configuration check passed."
echo "Original configuration saved at $BACKUP"
echo "Run ha core restart to enable the three update actions."
