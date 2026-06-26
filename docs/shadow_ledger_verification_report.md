# Shadow Ledger Verification Report

Date: 2026-06-26

## Static and Unit Checks

Passed:

```bash
./node_modules/.bin/tsc -p packages/shared/tsconfig.json --noEmit
./node_modules/.bin/tsc -p apps/game-server/tsconfig.json --noEmit
./node_modules/.bin/tsc -p apps/game-client/tsconfig.json --noEmit
./node_modules/.bin/vitest run packages/shared/src apps/game-server/src apps/game-client/src
```

Result:

```txt
6 test files passed
20 tests passed
```

## Contract Checks

Passed:

```bash
cargo test --manifest-path contracts/Cargo.toml
```

Result:

```txt
shadow-ledger-badge: 2 passed
shadow-ledger-quest-registry: 2 passed
shadow-ledger-zk-verifier: 1 passed
```

Passed:

```bash
PATH="$(rustup which cargo | xargs dirname):$PATH" \
  stellar contract build --manifest-path contracts/Cargo.toml --out-dir contracts/target/wasm
```

Result:

```txt
shadow_ledger_quest_registry.wasm exported init_quest, is_nullifier_used, start_run, verify_and_claim
shadow_ledger_zk_verifier.wasm exported verify
shadow_ledger_badge.wasm exported get_badge, init, mint_badge, transfer
```

## Playwright E2E

Passed:

```bash
./node_modules/.bin/playwright test
```

Run from:

```txt
apps/game-client
```

Result:

```txt
4 passed
```

## Visual Smoke

Checked desktop `1440x900` and mobile `390x844`.

Validated:

- `.mobile-shell` visible.
- Pixi canvas visible.
- Objective tracker visible.
- Exposure meter visible.
- Eidolon index feed visible.
- Wallet action visible.
- No console/page errors.
- Mobile top bar had no overlapping elements after CSS fix.

Temporary screenshots:

```txt
tmp-shadow-ledger-desktop.png
tmp-shadow-ledger-mobile-fixed.png
```

## Playable Flow Smoke

Used a fresh local server on port `4175` and client with:

```bash
VITE_API_BASE=http://127.0.0.1:4175
```

Path exercised:

```txt
Accept Quest -> Reveal Key Fragment -> Lyra Continue -> Orin Continue -> Stellar Anchor Continue -> Wallet panel -> Generate ZK Proof -> Prove Commitment -> Confirm on Soroban -> Badge Continue -> Ending
```

Result:

```txt
finalPhase: ending
walletVisible: true
hasCredential: true
hasBadge: true
console/page errors: none
```

## Stellar Testnet Smoke

Created and funded a temporary testnet identity:

```txt
shadow-ledger-codex-20260626201408
GDXMX6WF732ELADA7N3Q4LNEGVANHNPCCYO4FUED5GQB7PTAQE7IV2AC
```

Deployed contracts:

```txt
Verifier: CDGBJPW2CUBYVVJFR5QE4QFYX3MWLJM2TPBTL5TKO2ZSRQY7XHHCHP2R
Badge:    CALLF7VBW4PYST47LOCAFRG7WQL47JXXQ7NG3JZGNHHI7BSNSGZUV7QZ
Registry: CCXA2A43LTQOICSIQNHE7IYX7TP6I5N6SQ4HV3HGXDBAZWGGHROCMIWX
```

Executed:

```txt
badge.init(admin)
registry.init_quest(admin, quest_id=1, witness_root, reward_commitments, verifier, badge)
registry.start_run(player, quest_id=1, run_commitment)
registry.is_nullifier_used(nullifier) --send no
```

Result:

```txt
is_nullifier_used -> false
```

Note:

```txt
The first registry deploy attempt hit TxBadSeq after verifier and badge deployment. Retrying only registry deployment succeeded.
```
