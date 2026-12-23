#!/usr/bin/env bash
# Assembles the whole website in _site/ from commits that are already on main. It puts nothing online itself.
# Usage: ./scripts/publish-site.sh "<test commit or blank>" "<release tag or blank>"
set -euo pipefail
cd "$(dirname "$0")/.."
test_commit="${1-}" release_tag="${2-}"
main=origin/main

die() { echo "publish-site: $*" >&2; exit 1; }

build() { # commit, target folder
  local work
  work="$(mktemp -d)"
  git worktree add --quiet --detach "$work" "$1"
  (cd "$work" && npm ci --ignore-scripts --no-audit --no-fund && npm run build)
  mkdir -p "$2"
  cp -R "$work/dist/." "$2/"
  echo "$1" > "$2/commit.txt"
  git worktree remove --force "$work"
}

on_main() { git merge-base --is-ancestor "$1" "$main" || die "$1 is not on main"; }

# Everything is checked before anything is built.
if [ -n "$test_commit" ]; then
  [[ "$test_commit" =~ ^[0-9a-f]{40}$ ]] || die "the test commit must be a full 40-character commit"
  git cat-file -e "$test_commit^{commit}" 2>/dev/null || die "no such commit: $test_commit"
  on_main "$test_commit"
fi
if [ -n "$release_tag" ]; then
  [[ "$release_tag" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]] || die "the release tag must look like v1.0.0"
  release_commit="$(git rev-parse --verify --quiet "refs/tags/$release_tag^{commit}")" || die "no such tag: $release_tag"
  on_main "$release_commit"
fi

rm -rf _site
if [ -n "$release_tag" ]; then build "$release_commit" _site; else mkdir _site; cp -R web-holding/. _site/; fi
if [ -n "$test_commit" ]; then build "$test_commit" _site/test; fi

echo "Root:  ${release_tag:-holding page}"
echo "/test: ${test_commit:-none}"
