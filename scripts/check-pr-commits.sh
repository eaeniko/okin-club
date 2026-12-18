#!/bin/sh
# CI check "pr-commits": every commit of the PR follows Conventional Commits.
# With merge commits (ADR 0002), every commit of the branch lands on main, not only the PR title.
# Reuses check-commit-msg.sh (the commit-msg hook), so the rule lives in one place.
# No extra dependency (sh + git only). Run from the repository root:
#   sh scripts/check-pr-commits.sh <base-sha> <head-sha>
# Exit: 0 all commits ok; 1 some commit fails (all of them are listed); 2 usage error.
# Commit messages come from whoever opened the PR: they are only written to a file and read
# as data, never evaluated.
set -eu

script_dir=$(cd "$(dirname "$0")" && pwd)

if [ "$#" -ne 2 ]; then
  echo "Usage: sh scripts/check-pr-commits.sh <base-sha> <head-sha>" >&2
  exit 2
fi
base_sha=$1
head_sha=$2

for sha in "$base_sha" "$head_sha"; do
  if ! git rev-parse --quiet --verify "$sha^{commit}" >/dev/null; then
    echo "Commit not found: \"$sha\". Run it from the repository root, with the full history (fetch-depth: 0 in CI)." >&2
    exit 2
  fi
done

message_file=$(mktemp)
trap 'rm -f "$message_file"' EXIT

# Listed before the loop on purpose: a failing $(...) inside the for list does not
# trigger set -e, and the check would pass with "0 commits" (fail open).
if ! commits=$(git rev-list --reverse "$base_sha..$head_sha"); then
  echo "Could not list the commits of $base_sha..$head_sha (git rev-list failed)." >&2
  exit 2
fi

checked=0
failed=""
for sha in $commits; do
  checked=$((checked + 1))
  git log -1 --format=%B "$sha" > "$message_file"
  # Same "first line" rule as check-commit-msg.sh: skip comment (#) and blank lines, strip \r.
  first_line=$(tr -d '\r' < "$message_file" | grep -v '^#' | grep -v '^[[:space:]]*$' | head -n 1 || true)
  short_sha=$(git rev-parse --short "$sha")

  case "$first_line" in
    # Allowed by the local hook so an interactive rebase can squash them later;
    # with merge commits they would reach main as they are.
    "fixup! "* | "squash! "* | "amend! "*)
      failed="${failed}  Commit $short_sha: \"$first_line\" (squash it with git rebase -i --autosquash on your branch before the merge)
"
      continue
      ;;
  esac

  if ! sh "$script_dir/check-commit-msg.sh" "$message_file" >/dev/null; then
    failed="${failed}  Commit $short_sha: \"$first_line\"
"
  fi
done

if [ -n "$failed" ]; then
  echo "Commits that do not follow Conventional Commits (all of them land in main with the merge commit):"
  printf '%s' "$failed"
  echo "Use: type(optional scope): description"
  echo "  types: feat fix docs style refactor perf test build ci chore revert"
  echo "  e.g.:  feat: email login   |   fix(checkout): negative total"
  echo "To fix it on your branch: git rebase -i <base> (reword) and git push --force-with-lease (never on main)."
  exit 1
fi

echo "Commit messages ok ($checked commits)."
