#!/usr/bin/env bash
# Pushes the current branch to every GitHub copy of this project:
#   origin    Geeks-Global/queenzy-kitchen      (private, the whole project)
#   personal  apreezofficial/queenzy-kitchen    (public, the whole project)
#   api       Geeks-Global/queenzy-kitchen-api  (private, only backend/ as that repo's root; this is what the server deploys)
set -euo pipefail
cd "$(dirname "$0")/.."
branch=$(git rev-parse --abbrev-ref HEAD)
git push origin "$branch"
git push personal "$branch"
# Rebuilds history of backend/ only; it is fast and the result is the same every time, so repeat pushes fast-forward.
git push api "$(git subtree split --prefix=backend "$branch")":refs/heads/"$branch"
