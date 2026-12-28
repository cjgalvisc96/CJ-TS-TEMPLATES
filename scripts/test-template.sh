#!/usr/bin/env bash
# Born-green check: generate an app per framework, run its own quality gate and test it in a browser.
#
#   task test                      every framework
#   task test FRAMEWORK=next       just one
#   task test GIT_REPO=github CONTAINER=podman NODE_VERSION=26   with other options
set -euo pipefail

TEMPLATE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
read -r -a frameworks <<<"${FRAMEWORK:-react next}"

workdir="$(mktemp -d "${TMPDIR:-/tmp}/template-test.XXXXXX")"
trap 'rm -rf "$workdir"' EXIT

for framework in "${frameworks[@]}"; do
  # A long name on purpose: it is part of many lines, which must still be formatted.
  app="demo-long-application-name-$framework"
  echo "================ $framework ================"
  # Quotes and markup on purpose: they must be escaped wherever the description goes.
  APP="$app" FRAMEWORK="$framework" OUTPUT="$workdir" TEMPLATE=local \
    DESCRIPTION="It's a \"demo\" <app> & more" "$TEMPLATE_DIR/scripts/create-app.sh"
  (cd "$workdir/$app" && task check:all && task test:e2e &&
    { [ -z "$(git status --porcelain)" ] || { git status --short; echo "the checks changed committed files" >&2; exit 1; }; })
done
echo "All generated projects pass their quality gate: ${frameworks[*]}"
