#!/usr/bin/env bash
#
# Walk through auto-kill-terminal on a throwaway project.
#
#   bash examples/try-it.sh
#
# It creates a temporary project that already has a CLAUDE.md and an AGENTS.md,
# then runs install.sh against it: a dry run, the real install, a --check (as a
# CI job would), and a --force reinstall that replaces the block instead of
# duplicating it. Everything happens inside the temporary directory, which is
# removed on exit. No terminals or processes are touched.

set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
INSTALL="$HERE/../install.sh"
PROJECT="$(mktemp -d "${TMPDIR:-/tmp}/auto-kill-terminal-demo.XXXXXX")"
trap 'rm -rf "$PROJECT"' EXIT

step() { printf '\n== %s\n' "$1"; }
rules_in() { grep -c "Always kill the terminal" "$PROJECT/$1" || true; }

printf '# My project\n\nRun tests with `make test`.\n' > "$PROJECT/CLAUDE.md"
printf '# Agents\n\nFollow the style guide.\n' > "$PROJECT/AGENTS.md"

step "1. Dry run: shows what would change, writes nothing"
bash "$INSTALL" --dry-run --dir "$PROJECT"

step "2. Install: appends the rules to the files that exist"
bash "$INSTALL" --dir "$PROJECT"
echo "CLAUDE.md now has $(rules_in CLAUDE.md) copy of the rules and still starts with:"
head -n 3 "$PROJECT/CLAUDE.md" | sed 's/^/   /'

step "3. Check: exits 0 when every agent file has the rules (use it in CI)"
bash "$INSTALL" --check --dir "$PROJECT"

step "4. A file without the rules makes --check fail"
printf '# Gemini notes\n' > "$PROJECT/GEMINI.md"
if bash "$INSTALL" --check --dir "$PROJECT"; then
  echo "unexpected: check passed" >&2
  exit 1
else
  echo "(exit status $? as expected)"
fi

step "5. Reinstall with --force: replaces the block, never duplicates it"
bash "$INSTALL" --force --claude --dir "$PROJECT" > /dev/null
bash "$INSTALL" --force --claude --dir "$PROJECT" > /dev/null
echo "CLAUDE.md still has $(rules_in CLAUDE.md) copy of the rules"
