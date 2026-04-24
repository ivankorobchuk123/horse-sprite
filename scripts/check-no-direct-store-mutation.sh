#!/usr/bin/env bash
# STATE-03 structural guard.
# Fails the build if any source file writes directly to store.state.*.
# The only legitimate mutation is via `commit` inside a Vuex mutation handler.
#
# Matches patterns like:
#   store.state.horses = ...
#   store.state.race.status = 'running'
#   this.$store.state.foo = 42
# Does NOT flag reads: store.state.horses.list.length is fine.
#
# Usage: pnpm lint:store

set -eu

# Two-step fallback: GNU + BSD grep portable.
# 1) Match `(store|$store).state.<path> =` (any =, including ==, ===, =>).
# 2) Filter out `==`, `===`, and `=>` so only real assignments remain.
MATCHES=$(grep -Ern \
  '(\b|\$)store\.state(\.[A-Za-z_][A-Za-z0-9_]*|\[[^]]+\])+[[:space:]]*=' \
  --include='*.ts' --include='*.vue' --include='*.tsx' \
  --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=coverage \
  src/ 2>/dev/null \
  | grep -Ev '[[:space:]]*={2,3}[[:space:]]*|=>' || true)

if [ -n "$MATCHES" ]; then
  echo "STATE-03 VIOLATION: direct store.state mutation found" >&2
  echo "$MATCHES" >&2
  echo "" >&2
  echo "Mutations must go through Vuex commit() inside a mutation handler." >&2
  exit 1
fi

# Soft guard: .vue files should not import { store } directly (prefer useStore()
# or a feature composable). Warn-only — not a build failure.
IMPORTS=$(grep -Ern \
  "import \{[^}]*\bstore\b[^}]*\} from '@/store'" \
  --include='*.vue' \
  --exclude-dir=node_modules \
  src/ 2>/dev/null || true)

if [ -n "$IMPORTS" ]; then
  echo "STATE-03 WARNING: .vue file imports { store } directly" >&2
  echo "$IMPORTS" >&2
  echo "Prefer useStore() or a feature composable (useHorses/useRace/etc)." >&2
  # Do not exit non-zero — this is stylistic, not functional.
fi

echo "STATE-03 OK — no direct store.state mutations detected" >&2
exit 0
