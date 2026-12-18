#!/bin/sh
# Runs package.json scripts in order, stopping at the first failure.
# Used by lefthook (pre-push) and by CI, so both run exactly the same thing.
#
# Usage:  sh scripts/run-scripts.sh lint typecheck test optional:build
#   name           -> required: if the script is missing from package.json, it FAILS.
#   optional:name  -> runs if present; if missing, only warns.
#
# No package.json yet (fresh template, before the stack generator): warns and exits successfully.
set -eu

cd "$(dirname "$0")/.."

if [ ! -f package.json ]; then
  echo "[run-scripts] No package.json yet (template without a stack): nothing to run."
  exit 0
fi

has_script() {
  # Reads package.json with Node itself (no extra dependency).
  node -e 'const s = require("./package.json").scripts || {}; process.exit(s[process.argv[1]] ? 0 : 1)' "$1"
}

for item in "$@"; do
  case "$item" in
    optional:*) name="${item#optional:}"; required=0 ;;
    *) name="$item"; required=1 ;;
  esac

  if has_script "$name"; then
    echo "[run-scripts] pnpm run $name"
    pnpm run "$name"
  elif [ "$required" -eq 1 ]; then
    echo "[run-scripts] ERROR: the script \"$name\" is missing from package.json."
    echo "  Add it to \"scripts\" (see the README, \"First steps\"). E.g.: \"typecheck\": \"tsc --noEmit\""
    exit 1
  else
    echo "[run-scripts] Warning: the script \"$name\" is not in package.json; skipping."
  fi
done
