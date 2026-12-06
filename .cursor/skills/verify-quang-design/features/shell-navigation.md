# Shell and navigation

The three-column desktop shell pairs a left index rail (`#site-index`), the center content canvas, and a right detail preview pane. Below `1024px`, the index collapses behind an `Open menu` button in the status bar.

## Sub-features

- `nav-desktop-rail` renders top-level `H`, `D`, `E`, and `B` in `#site-index` and expands child codes (`D1`–`D17`, `E1`–`E7`, `B1`–`B3`) when visiting a child route.
- `nav-hover-preview` updates the right detail pane when hovering or focusing an index row on section pages or in the expanded rail.
- `nav-mobile-drawer` opens the index overlay via `Open menu` below `1024px` and closes on `Escape` or navigation.
- `nav-scroll-reset` resets the shell scroll position to the top when moving between design articles and restores scroll on browser back/forward.
- `nav-geometry-lock` keeps every row, badge, rail background, and hairline on the 24px grid with zero overlaps.

## How to get to it (user POV)

- Load `/` at desktop width (`1440x900`) and hover or click rows in `#site-index`.
- Click `Go home` in the top-left of the status bar from any subpage.
- Resize below `1024px` (for example `390x844`), activate `Open menu`, and press `Escape` or choose a destination.
- Use `Skip to content` via keyboard `Tab` on page load.

## Driving it with verify.mjs

Preconditions:

- Local preview server is healthy at `$URL` and `verify.mjs doctor` passed.

- **Drive desktop rail, hover preview, navigation, and mobile drawer.** Run `node .cursor/skills/verify-quang-design/scripts/verify.mjs drive --url "$URL" --feature shell-navigation --out "$EVIDENCE_DIR/shell-navigation"`. Observable result: `proof.json` records `"ok": true`, the reading pane previews `Doppio`, navigation lands on `/design/doppio`, and `Open menu` sets `data-menu-open` while `Escape` clears it. Three PNG screenshots are written to `$EVIDENCE_DIR/shell-navigation`.
- **Verify scroll reset on article switch.** Run `pnpm test:e2e`. Observable result: `tests/design-scroll.spec.ts` passes against `http://127.0.0.1:4173`.
- **Verify 24px geometry lock.** With a dev server on `http://127.0.0.1:5173`, run `pnpm test:lock`. Observable result: exit code `0`, `tests/lock-design/report.json` has zero geometry, row-grid, chrome, or hairline-overlap failures, and `/redesign` and `/anh-nhi` return `404`.

## Gotchas

- `pnpm test:lock` connects strictly to `http://127.0.0.1:5173` and launches headless `google-chrome` on CDP port `9334` (`LOCK_CDP_PORT` overrides the CDP port).
- `.shell` is the scroll container, not `window`. Scroll assertions must read `.shell` (`scrollTop`).
- The mobile menu toggle is hidden at `lg` (`>=1024px`); test mobile drawer flows at `390x844`.
