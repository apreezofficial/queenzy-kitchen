#!/usr/bin/env bash
# Pushes the current branch to both GitHub copies of this project:
#   origin    Geeks-Global/queenzy-kitchen   (private)
#   personal  apreezofficial/queenzy-kitchen (public)
set -euo pipefail
cd "$(dirname "$0")/.."
branch=$(git rev-parse --abbrev-ref HEAD)
git push origin "$branch"
git push personal "$branch"
