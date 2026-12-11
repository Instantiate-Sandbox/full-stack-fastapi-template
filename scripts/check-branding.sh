#!/usr/bin/env bash
# Guard: the old product name must not appear in display text.
set -u
cd "$(git rev-parse --show-toplevel)"
fail=0
hits=$(git grep -n -I -E "Full Stack FastAPI|FastAPI Template|FastAPI Project" -- . \
  ':!LICENSE' ':!release-notes.md' ':!docs/asdlc' ':!.vscode/launch.json' ':!scripts/check-branding.sh' \
  | grep -v -F "Based on Full Stack FastAPI Template by Sebastián Ramírez." || true)
if [ -n "$hits" ]; then echo "Old name found:"; echo "$hits"; fail=1; fi
for f in admin index items settings; do
  grep -q -- '- Instantiate Template",' "frontend/src/routes/_layout/$f.tsx" || { echo "title missing: _layout/$f.tsx"; fail=1; }
done
for f in login recover-password reset-password signup; do
  grep -q -- '- Instantiate Template",' "frontend/src/routes/$f.tsx" || { echo "title missing: $f.tsx"; fail=1; }
done
grep -q '<title>Instantiate Template</title>' frontend/index.html || { echo "index.html title"; fail=1; }
grep -q 'Instantiate Template - {currentYear}' frontend/src/components/Common/Footer.tsx || { echo "footer"; fail=1; }
grep -q 'Based on Full Stack FastAPI Template by Sebastián Ramírez.' README.md || { echo "attribution"; fail=1; }
exit $fail
