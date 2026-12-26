#!/bin/sh
# Builds the game and publishes it to the gh-pages branch, which GitHub Pages
# serves. That branch only ever holds the latest build, so it is replaced.
set -e
cd "$(dirname "$0")/.."

remote=$(git remote get-url origin)
bun test
bun run build

cd dist
touch .nojekyll # serve the files exactly as they are
rm -rf .git
git init -q -b gh-pages
git add -A
git commit -q -m "Publish the game"
git push -f "$remote" gh-pages
rm -rf .git
