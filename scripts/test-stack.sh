#!/usr/bin/env bash
# Run the real stack of a generated app: build the images, start, smoke test, test the running
# containers in a browser, stop.
#
#   task test:stack [FRAMEWORK=next] [CONTAINER=podman] [AUTH=true] [OBSERVABILITY=true]
#
# It publishes HOST_PORT (13100 by default), so it can run next to a real stack.
set -euo pipefail

TEMPLATE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
engine="${CONTAINER:-docker}"
port="${HOST_PORT:-13100}"
app="stack-test-$$" # unique, so several can run at once
workdir="$(mktemp -d "${TMPDIR:-/tmp}/stack-test.XXXXXX")"
project="$workdir/$app"

cleanup() {
  status=$?
  if [ -d "$project" ]; then
    cd "$project"
    [ "$status" = 0 ] || timeout 10 task "$engine:logs" | tail -n 150 || true
    task "$engine:prune" >/dev/null 2>&1 || true
  fi
  cd /
  rm -rf "$workdir"
}
trap cleanup EXIT

APP="$app" OUTPUT="$workdir" TEMPLATE=local "$TEMPLATE_DIR/scripts/create-app.sh"
unset HOST_PORT

cd "$project"
sed -i -e "s/^HOST_PORT=.*/HOST_PORT=$port/" \
  -e "s/^HOST_GRAFANA_PORT=.*/HOST_GRAFANA_PORT=$((port + 1))/" \
  -e "s/^HOST_FAKEINTAKE_PORT=.*/HOST_FAKEINTAKE_PORT=$((port + 1))/" .env

task "$engine:up"
task "$engine:smoke"
user="$("$engine" exec "$app-app" id -u)"
[ "$user" != 0 ] || { echo "test-stack: the app runs as root" >&2; exit 1; }
./node_modules/.bin/playwright install --only-shell chromium
E2E_BASE_URL="http://localhost:$port" ./node_modules/.bin/playwright test
[ ! -d observability ] || task observability:check

task "$engine:down"
left="$("$engine" ps --all --quiet --filter "name=$app")"
[ -z "$left" ] || { echo "test-stack: $engine:down left containers running" >&2; exit 1; }
echo "The stack builds, starts, answers and stops cleanly."
