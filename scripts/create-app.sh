#!/usr/bin/env bash
# Scaffold a new application from this template. Driven by environment variables,
# which `task create-app` fills from its Task variables:
#
#   task create-app APP=my-app [FRAMEWORK=react|next]
#
# Optional: NODE_VERSION=24|26  GIT_REPO=github|gitlab  CONTAINER=docker|podman
#           AUTH=true|false  AUTHORIZATION=true|false
#           OBSERVABILITY=true|false  OBSERVABILITY_ENGINE=datadog|grafana
#           OUTPUT=<parent dir> | DEST=<project dir>
#           DESCRIPTION=<text>  SETUP=false  TEMPLATE=<copier source>
set -euo pipefail

TEMPLATE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TEMPLATE_URL="gh:cjgalvisc96/CJ-TS-TEMPLATES"
COPIER="${COPIER:-uvx --from copier>=9.5,<10 copier}"

lower() { printf '%s' "$1" | tr '[:upper:]' '[:lower:]'; }

app="${APP:-}"
framework="$(lower "${FRAMEWORK:-react}")"
node_version="${NODE_VERSION:-24}"
git_repo="$(lower "${GIT_REPO:-gitlab}")"
container="$(lower "${CONTAINER:-docker}")"
auth="$(lower "${AUTH:-false}")"
authorization="$(lower "${AUTHORIZATION:-false}")"
observability="$(lower "${OBSERVABILITY:-false}")"
observability_engine="$(lower "${OBSERVABILITY_ENGINE:-datadog}")"
description="${DESCRIPTION:-}"
# The published template by default; TEMPLATE=local renders this checkout as it
# is on disk (uncommitted changes included).
template="${TEMPLATE:-$TEMPLATE_URL}"
export SETUP="${SETUP:-true}"

usage() {
  cat <<USAGE
Usage: task create-app APP=<name> [FRAMEWORK=react|next] [NODE_VERSION=24|26]
                       [AUTH=true|false] [AUTHORIZATION=true|false]
                       [OBSERVABILITY=true|false] [OBSERVABILITY_ENGINE=datadog|grafana]
                       [GIT_REPO=github|gitlab] [CONTAINER=docker|podman]
                       [OUTPUT=<dir> | DEST=<dir>]
                       [DESCRIPTION=<text>] [SETUP=false] [TEMPLATE=local]

  APP             Application name in kebab-case, e.g. my-app (required)
  FRAMEWORK       react: a single-page app on Vite; next: server rendering (default: react)
  NODE_VERSION    24 | 26 (default: 24)
  AUTH            true | false: registration, login and pages only for users (default: false)
  AUTHORIZATION   true | false: show only what each role may do; needs AUTH=true (default: false)
  OBSERVABILITY   true | false: traces, web vitals and errors from the browser (default: false)
  OBSERVABILITY_ENGINE  datadog | grafana: where telemetry goes (default: datadog)
  GIT_REPO        github | gitlab: which CI pipeline to generate (default: gitlab)
  CONTAINER       docker | podman: engine used by the local stack (default: docker)
  OUTPUT          Parent directory; the project goes in OUTPUT/APP (default: next to this repo)
  DEST            Exact project directory instead, e.g. a freshly cloned empty repository
  DESCRIPTION     One-line project description
  SETUP=false     Only render the files: skip pnpm install, .env, git init and the first commit
  TEMPLATE=local  Render this checkout (with uncommitted changes) instead of $TEMPLATE_URL
USAGE
}

die() { echo "create-app: $*" >&2; exit 1; }
one_of() { # one_of NAME value choice...
  local name="$1" value="$2" choice; shift 2
  for choice in "$@"; do [ "$value" != "$choice" ] || return 0; done
  die "unknown $name '$value' (choose one of: $*)"
}

[ $# -eq 0 ] || { usage >&2; die "arguments are not supported; pass variables, e.g. APP=my-app FRAMEWORK=next"; }
[ -n "$app" ] || { usage >&2; die "APP is required"; }
[[ "$app" =~ ^[a-z][a-z0-9]*(-[a-z0-9]+)*$ ]] \
  || die "invalid app name '$app': use lowercase letters, digits and single dashes (e.g. my-app)"
[ "$framework" != nextjs ] || framework=next
one_of FRAMEWORK "$framework" react next
one_of NODE_VERSION "$node_version" 24 26
one_of GIT_REPO "$git_repo" github gitlab
one_of CONTAINER "$container" docker podman
one_of AUTH "$auth" true false
one_of AUTHORIZATION "$authorization" true false
one_of OBSERVABILITY "$observability" true false
one_of OBSERVABILITY_ENGINE "$observability_engine" datadog grafana
[ "$authorization" != true ] || [ "$auth" = true ] \
  || die "AUTHORIZATION=true needs AUTH=true: a role belongs to a user"
command -v uv >/dev/null 2>&1 \
  || die "uv is required: https://docs.astral.sh/uv/getting-started/installation/"
command -v npx >/dev/null 2>&1 || die "Node.js is required: https://nodejs.org/en/download"
[ -z "${DEST:-}" ] || [ -z "${OUTPUT:-}" ] || die "give OUTPUT or DEST, not both"

if [ -n "${DEST:-}" ]; then
  mkdir -p "$DEST"
  dest="$(cd "$DEST" && pwd)"
else
  output="${OUTPUT:-$(dirname "$TEMPLATE_DIR")}"
  mkdir -p "$output"
  dest="$(cd "$output" && pwd)/$app"
fi

# An existing destination is fine only if it is a blank repository: nothing but
# what a fresh clone holds. Those few files are replaced by the template's.
if [ -d "$dest" ]; then
  extra="$(find "$dest" -mindepth 1 -maxdepth 1 \
    ! -name .git ! -name .gitignore ! -iname 'README*' ! -iname 'LICENSE*' -print -quit)"
  [ -z "$extra" ] || die "destination is not empty: $dest (found $(basename "$extra"))"
fi

source_args=("$template")
if [ "$template" = local ]; then
  # --vcs-ref HEAD: render the checkout as it is, not its latest tag.
  source_args=(--vcs-ref HEAD "$TEMPLATE_DIR")
fi

answers=(-d "app_name=$app" -d "framework=$framework" -d "node_version=$node_version"
  -d "git_repo=$git_repo" -d "container=$container" -d "auth=$auth" -d "observability=$observability")
[ "$auth" != true ] || answers+=(-d "authorization=$authorization")
[ "$observability" != true ] || answers+=(-d "observability_engine=$observability_engine")
[ -z "$description" ] || answers+=(-d "description=$description")
author_name="$(git config --get user.name 2>/dev/null || true)"
author_email="$(git config --get user.email 2>/dev/null || true)"
[ -z "$author_name" ] || answers+=(-d "author_name=$author_name")
[ -z "$author_email" ] || answers+=(-d "author_email=$author_email")

echo "==> Rendering $app ($framework, Node.js $node_version) into $dest"
# --trust: the template formats and bootstraps the project (see _tasks in copier.yml).
$COPIER copy --trust --defaults --overwrite --quiet "${answers[@]}" "${source_args[@]}" "$dest"

echo
echo "Created $app ($framework) in $dest"
echo
echo "Next:"
echo "  cd $dest"
[ "$SETUP" != false ] || echo "  task env:create   # install dependencies and seed .env"
echo "  task run          # http://localhost:3000, with hot reload and a mock API"
echo "  task check:all    # lint, types, dead code, tests + coverage, architecture, build + size"
echo "  task help"
