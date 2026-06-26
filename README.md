# Shadow Ledger Pixi Prototype

Lightweight visual prototype for Shadow Ledger: The Chain Is Watching.

This repo intentionally excludes blockchain, wallets, databases, AI generation,
payments, marketplace, IPFS, and production auth.

## Start

```bash
pnpm install
pnpm dev
```

- Client: http://localhost:5173
- Server health: http://localhost:4174/health

## Scope

- Vite React game client with PixiJS v8.
- Express/ws mock server with in-memory state.
- Shared types, deterministic worldgen, and a small isometric engine.
- Mobile shell max-width 430px, centered on desktop.
