#!/bin/sh
# Sets up this repository's development environment:
#   1. installs gitleaks and lefthook (the git hook tools) into ~/.local/bin;
#   2. turns the git hooks on (lefthook install);
#   3. installs pnpm and the dependencies, if package.json already exists.
# Runs by itself in Codespaces/devcontainer (postCreateCommand). In WSL: sh scripts/setup-environment.sh
#
# Why download with a pinned checksum: these tools run on every commit and push.
# If someone swaps the release file, the sha256 does not match and the script stops (supply chain, B08).
# To update a version: replace the *_VERSION and *_SHA256 values with the ones in the release's
# *checksums.txt (github.com/gitleaks/gitleaks/releases and github.com/evilmartians/lefthook/releases).
set -eu

cd "$(dirname "$0")/.."

GITLEAKS_VERSION=8.30.1
LEFTHOOK_VERSION=2.2.2
PNPM_VERSION=11.28.9
TARGET_DIR="$HOME/.local/bin"

case "$(uname -m)" in
  x86_64 | amd64)
    GITLEAKS_FILE="gitleaks_${GITLEAKS_VERSION}_linux_x64.tar.gz"
    GITLEAKS_SHA256=551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb
    LEFTHOOK_FILE="lefthook_${LEFTHOOK_VERSION}_Linux_x86_64"
    LEFTHOOK_SHA256=4fbf89eb7748c6aed84d833ee1a29edac48fae614468ca9a82896ec32f2800b6
    ;;
  aarch64 | arm64)
    GITLEAKS_FILE="gitleaks_${GITLEAKS_VERSION}_linux_arm64.tar.gz"
    GITLEAKS_SHA256=e4a487ee7ccd7d3a7f7ec08657610aa3606637dab924210b3aee62570fb4b080
    LEFTHOOK_FILE="lefthook_${LEFTHOOK_VERSION}_Linux_arm64"
    LEFTHOOK_SHA256=a4d4bf78d902af1a148bf0662af08e13b791061e46e6e2183b0660eed96b43f6
    ;;
  *)
    echo "Architecture not supported by this script: $(uname -m). Install gitleaks and lefthook by hand."
    exit 1
    ;;
esac

download_and_verify() { # usage: download_and_verify <url> <target-file> <expected-sha256>
  curl -fsSL --retry 3 -o "$2" "$1"
  if ! echo "$3  $2" | sha256sum -c - >/dev/null 2>&1; then
    echo "ERROR: the checksum of $(basename "$1") does not match. Nothing was installed."
    exit 1
  fi
}

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$TARGET_DIR"

# 1) gitleaks (looks for secrets before every commit)
if "$TARGET_DIR/gitleaks" version 2>/dev/null | grep -q "$GITLEAKS_VERSION"; then
  echo "gitleaks $GITLEAKS_VERSION already installed."
else
  download_and_verify "https://github.com/gitleaks/gitleaks/releases/download/v${GITLEAKS_VERSION}/${GITLEAKS_FILE}" \
    "$tmp/gitleaks.tar.gz" "$GITLEAKS_SHA256"
  tar -xzf "$tmp/gitleaks.tar.gz" -C "$tmp" gitleaks
  install -m 0755 "$tmp/gitleaks" "$TARGET_DIR/gitleaks"
  echo "gitleaks $GITLEAKS_VERSION installed in $TARGET_DIR."
fi

# 2) lefthook (runs the git hooks defined in lefthook.yml)
if "$TARGET_DIR/lefthook" version 2>/dev/null | grep -q "$LEFTHOOK_VERSION"; then
  echo "lefthook $LEFTHOOK_VERSION already installed."
else
  download_and_verify "https://github.com/evilmartians/lefthook/releases/download/v${LEFTHOOK_VERSION}/${LEFTHOOK_FILE}" \
    "$tmp/lefthook" "$LEFTHOOK_SHA256"
  install -m 0755 "$tmp/lefthook" "$TARGET_DIR/lefthook"
  echo "lefthook $LEFTHOOK_VERSION installed in $TARGET_DIR."
fi

case ":$PATH:" in
  *":$TARGET_DIR:"*) ;;
  *) echo "Warning: $TARGET_DIR is not on PATH. Add to ~/.bashrc: export PATH=\"\$HOME/.local/bin:\$PATH\"" ;;
esac

# Turn the hooks on (pre-commit, commit-msg, pre-push) in this clone.
"$TARGET_DIR/lefthook" install

# 3) pnpm and dependencies (only after the stack generator created package.json)
if ! command -v pnpm >/dev/null 2>&1; then
  # Exact version; with "packageManager" in package.json, pnpm switches to the project's version by itself.
  npm install -g "pnpm@${PNPM_VERSION}"
fi
if [ -f package.json ]; then
  pnpm install --frozen-lockfile
else
  echo "No package.json yet: run the stack's official generator (see the README, \"First steps\")."
fi

echo "Environment ready."
