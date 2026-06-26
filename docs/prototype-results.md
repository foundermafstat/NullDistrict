# Prototype Results

Date: 2026-06-25

## Result

Go for the next prototype iteration. The PixiJS vertical mobile approach is viable for a visual Shadow Ledger world prototype, but it should not be moved into the main product yet.

## Architecture

- `apps/game-client`: Vite React app, vertical mobile shell, PixiJS v8 world view, HUD, bottom sheets.
- `apps/game-server`: Express API, in-memory world/player/quest state, `ws` position broadcast.
- `packages/shared`: world, player, NPC, quest, combat, inventory, UI types.
- `packages/worldgen`: deterministic seeded map generation.
- `packages/isometric-engine`: iso math, chunking, tile renderer, entity renderer, input, pathfinding, movement, camera.
- `packages/game-ui`: reusable shell/buttons/sheets/status primitives.

## Implemented Prototype Scope

- Vertical mobile shell max-width 430px, centered on desktop.
- Deterministic 96x96 world with water, grass, dirt, stone, road, ruins, tree blockers, objects, NPCs.
- Chunk rendering at 16x16 with bounded visible chunks.
- PixiJS v8 renderer inside React lifecycle.
- Player spawn, camera follow, click/tap tile selection, path preview, pathfinding, smooth movement.
- Chest/campfire/door/resource/enemy object rendering and interaction entry points.
- NPC dialogue with mock quest accept.
- Inventory bottom sheet and mock item equip.
- Combat bottom sheet and mock enemy HP/damage flow.
- Server `/health`, `/api/world`, `/api/player`, `/api/player/position`, `/api/npcs`, `/api/quest/accept`.
- WebSocket `/ws` with position broadcast and fake remote player.

## Metrics

- Desktop shell: width 430 at 1440x900, centered.
- Runtime debug overlay: 25 visible chunks, 60-61 fps on desktop check.
- Unit/integration: 16 meaningful tests passed across worldgen, isometric engine, and server.
- E2E: 4 Playwright tests passed across desktop and mobile projects.
- Build: Vite production bundle passed.

## Screenshots

Concept reference:

![Visual concept](assets/visual-concept.png)

Desktop implementation:

![Desktop implementation](assets/implementation-desktop.png)

Mobile inventory:

![Mobile inventory](assets/implementation-mobile-inventory.png)

Mobile quest:

![Mobile quest](assets/implementation-mobile-quest.png)

## Known Issues

- Visual assets are prototype-quality code/Pixi graphics, not final licensed PixelCraft sprite sheets.
- Server state is in-memory only by design.
- Combat, quest, inventory, and NPC dialogue are mock UX loops only.
- No blockchain, wallet, marketplace, AI, IPFS, payments, database, or production auth included.
- Browser console can show WebGL `ReadPixels` warnings during screenshot capture; no app page errors were observed.

## Recommendation

Continue with a second visual-art pass before moving modules into the main product:

- Replace code-drawn terrain/entities with a licensed or generated sprite sheet.
- Add stronger fog/lighting and tile variation.
- Add a small collision/debug overlay toggle.
- Keep production systems out until visual gameplay is approved.
