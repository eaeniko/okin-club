#!/bin/sh
# pre-push hook (via lefthook): blocks pushing straight to main/master.
# Why: a private repo on GitHub Free has no server-side branch protection.
# This is the kit's "local main protection" (kit decision 1). Every change goes through a branch + PR.
#
# Git feeds this hook one line per pushed branch on standard input:
#   <local ref> <local sha> <remote ref> <remote sha>
# We look at the REMOTE ref, so "git push origin my-branch:main" is caught too.
set -eu

blocked=0
while read -r _ _ remote_ref _; do
  case "$remote_ref" in
    refs/heads/main | refs/heads/master)
      echo "BLOCKED: direct push to '${remote_ref#refs/heads/}'."
      blocked=1
      ;;
  esac
done

if [ "$blocked" -eq 1 ]; then
  echo "Use a branch and a pull request:"
  echo "  git switch -c feat/NNN-change-name"
  echo "  git push -u origin HEAD"
  echo "Then, with CI green, merge it: gh pr merge --merge"
  exit 1
fi
exit 0
