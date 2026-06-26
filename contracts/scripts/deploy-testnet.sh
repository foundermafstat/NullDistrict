#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

ACCOUNT="${STELLAR_ACCOUNT:-}"
NETWORK="${STELLAR_NETWORK:-testnet}"

if [[ -z "$ACCOUNT" ]]; then
  echo "STELLAR_ACCOUNT is required" >&2
  exit 1
fi

if command -v rustup >/dev/null 2>&1; then
  RUSTUP_CARGO="$(rustup which cargo 2>/dev/null || true)"
  if [[ -n "$RUSTUP_CARGO" ]]; then
    export PATH="$(dirname "$RUSTUP_CARGO"):$PATH"
  fi
fi

stellar contract build --manifest-path Cargo.toml --out-dir target/wasm

VERIFIER_ID="$(stellar contract deploy --source-account "$ACCOUNT" --network "$NETWORK" --wasm target/wasm/shadow_ledger_zk_verifier.wasm)"
BADGE_ID="$(stellar contract deploy --source-account "$ACCOUNT" --network "$NETWORK" --wasm target/wasm/shadow_ledger_badge.wasm)"
REGISTRY_ID="$(stellar contract deploy --source-account "$ACCOUNT" --network "$NETWORK" --wasm target/wasm/shadow_ledger_quest_registry.wasm)"

cat <<EOF
VITE_STELLAR_VERIFIER=$VERIFIER_ID
VITE_STELLAR_BADGE=$BADGE_ID
VITE_STELLAR_QUEST_REGISTRY=$REGISTRY_ID
EOF
