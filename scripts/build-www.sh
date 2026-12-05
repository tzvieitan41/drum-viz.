#!/usr/bin/env bash
# Copies the web app into www/ (what goes inside the Android app). The AI model is included,
# so drum separation works with no internet connection.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf www && mkdir -p www
cp index.html privacy.html app.js kit3d.js i18n.js report.js separator-worker.js kit.jpg manifest.webmanifest icon-*.png www/
cp -r sounds vendor models demo www/
cp CREDITS.md www/ 2>/dev/null || true
echo "www/: $(du -sh www | cut -f1)"
