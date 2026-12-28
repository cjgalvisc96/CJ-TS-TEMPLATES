#!/usr/bin/env bash
# Prove the update path: a project generated from one version of the template takes the next
# one, and keeps what its developers changed, added and deleted in between.
set -euo pipefail

TEMPLATE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
workdir="$(mktemp -d "${TMPDIR:-/tmp}/update-test.XXXXXX")"
trap 'rm -rf "$workdir"' EXIT
template="$workdir/template" project="$workdir/project"

fail() { echo "test-update: $*" >&2; exit 1; }
commit() { git -C "$1" add --all && git -C "$1" commit --quiet --message "$2"; }

# Version 1: this checkout as it is on disk, in a repository of its own.
mkdir "$template"
(cd "$TEMPLATE_DIR" && git ls-files -z --cached --others --exclude-standard |
  while IFS= read -r -d '' file; do [ ! -e "$file" ] && [ ! -L "$file" ] || printf '%s\0' "$file"; done |
  tar --create --null --files-from=-) | tar --extract --directory "$template"
git -C "$template" init --quiet --initial-branch=main
commit "$template" v1 && git -C "$template" tag v1.0.0

APP=my-app DEST="$project" TEMPLATE="$template" "$TEMPLATE_DIR/scripts/create-app.sh"
grep -q '^_commit: v1.0.0$' "$project/.copier-answers.yml" || fail "the project does not record its version"

# Its developers change a file the template owns, add one and delete a test of the example.
sed -i 's/^## Layout$/## Layout of our app/' "$project/README.md"
echo 'export const VALUE = 1;' > "$project/src/shared/lib/ours.ts"
rm "$project/src/pages/home/ui/home-page.test.tsx"
commit "$project" "our work"

# Version 2 changes another part of that file, the deleted one, and adds a rule.
sed -i 's/^## Quick start$/## Getting started/' "$template/template/README.md.jinja"
echo '// changed in v2' >> "$template/template/src/pages/home/ui/home-page.test.tsx"
echo '# Rule: New in v2' > "$template/template/.harness/rules/new.md"
commit "$template" v2 && git -C "$template" tag v2.0.0

cd "$project"
task template:update
grep -q '^_commit: v2.0.0$' .copier-answers.yml || fail "the new version was not recorded"
grep -q '^## Getting started$' README.md || fail "the template's change did not arrive"
[ -f .harness/rules/new.md ] || fail "the template's new file did not arrive"
grep -q '^## Layout of our app$' README.md || fail "a local change was lost"
[ -f src/shared/lib/ours.ts ] || fail "a local file was lost"
[ ! -e src/pages/home/ui/home-page.test.tsx ] || fail "a deleted file came back"
! git grep -n '^<<<<<<<' || fail "the update left conflicts"
task check:linter check:types check:architecture
echo "A generated project takes a new template version and keeps its own changes."
