# Prototype QA Checklist

Date: 2026-06-25

## Environment

- Client: http://localhost:5173
- Server: http://localhost:4174
- Browser path: Playwright fallback. Browser/IAB callable tool was not available in this session.
- Viewports checked: 1440x900 desktop, 390x844 mobile.

## Checklist

| Check | Result | Evidence |
| --- | --- | --- |
| Desktop shell stays vertical and centered | Pass | `.mobile-shell` box: x 505, width 430 at 1440x900 |
| Mobile shell fills viewport | Pass | 390x844 Playwright project passed |
| Canvas renders nonblank Pixi world | Pass | `canvas[data-testid="pixi-canvas"]` visible and sized |
| Top status bar and bottom action bar fit | Pass | Mobile screenshot shows single-line `Shadow Ledger` |
| Quest bottom sheet opens | Pass | Playwright `Quest` flow passed |
| Inventory bottom sheet opens | Pass | Playwright `Bag` flow passed |
| Two browser tabs connect to WS | Pass | Both tabs reached `ONLINE` |
| Refresh/reconnect recovers UI | Pass | Reload returned action buttons |
| Slow `/api/world` response still loads | Pass | Delayed route still reached action buttons |
| Console page errors | Pass | No `pageerror` or `console.error` in QA script |
| Known browser warnings | Non-blocking | WebGL `ReadPixels` warning during screenshot capture |
| TypeScript check | Pass | `pnpm check` |
| Unit/integration tests | Pass | `pnpm test` |
| E2E smoke | Pass | `pnpm test:e2e`, 4 passed |
| Build | Pass | `pnpm build` |

## Blocking Bugs Fixed

- Pixi v8 lifecycle crash during React dev remount: removed client `StrictMode` and added safe Pixi destroy.
- Desktop shell was left-aligned: centered `#root`.
- Mobile top bar wrapped old game title: tightened grid and locked brand text to one line.
- Vitest picked Playwright specs: separated unit and e2e scripts.

## Screenshots

- `docs/assets/implementation-desktop.png`
- `docs/assets/implementation-mobile-inventory.png`
- `docs/assets/implementation-mobile-quest.png`
