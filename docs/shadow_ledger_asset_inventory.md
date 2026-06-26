# Shadow Ledger Asset Inventory

Source manifest: `apps/game-client/public/assets/shadow-ledger/asset-manifest.json`

## Pipeline Rules

1. Generate project-bound raster assets with built-in `image_gen`.
2. Move final selected assets into `apps/game-client/public/assets/shadow-ledger/`.
3. Do not reference files that remain only under `$CODEX_HOME/generated_images`.
4. For transparent cutouts, generate on flat `#00ff00` chroma-key background and remove it locally.
5. Validate alpha channel, transparent corners, subject coverage and visible edge fringe before using a cutout.
6. Keep each final asset path stable and update the manifest status from `prompt-ready` to `generated`.

## Required Assets

| ID | Type | Status |
|---|---|---|
| null-district-tiles | tileset | prompt-ready |
| echo-sprite-concept | character | prompt-ready |
| echo-transparent-cutout-source | transparent-source | prompt-ready |
| lyra-vale-portrait | portrait | prompt-ready |
| orin-vesk-portrait | portrait | prompt-ready |
| auditor-hologram | portrait | prompt-ready |
| gate-k9 | isometric-object | prompt-ready |
| xray-gate | isometric-object | prompt-ready |
| neon-clinic | isometric-building | prompt-ready |
| blind-vault | isometric-object | prompt-ready |
| eidolon-drone | enemy | prompt-ready |
| ghost-signal-badge | badge | prompt-ready |

## Verification

- Manifest JSON parses.
- Every asset has `id`, `type`, `targetPath`, `status`, `qa` and `prompt`.
- No runtime code should reference a prompt-only target before the asset exists.
