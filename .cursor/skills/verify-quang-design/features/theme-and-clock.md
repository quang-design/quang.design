# Theme and clock

The status bar shows Quang's live local time in Nha Trang, Vietnam (`Asia/Ho_Chi_Minh`, 24-hour `HH:MM:SS`) and a `Toggle theme` button that switches light and dark mode and locks the user's choice across reloads.

## Sub-features

- `clock-live-tick` replaces the initial `--:--:--` placeholder on mount and increments every second in 24-hour `HH:MM:SS` format.
- `theme-manual-toggle` flips `document.documentElement.classList.contains('dark')` when `Toggle theme` is activated.
- `theme-reload-persist` keeps the user-chosen theme across a full page reload instead of resetting to the time-of-day default.

## How to get to it (user POV)

- Load any route and read the `Local time` cell in the top status bar.
- Activate the `Toggle theme` button at the top right of the status bar, then reload the page.

## Driving it with verify.mjs

Preconditions:

- Local preview server is healthy at `$URL` and `verify.mjs doctor` passed.

- **Drive clock tick, theme toggle, and reload persistence.** Run `node .cursor/skills/verify-quang-design/scripts/verify.mjs drive --url "$URL" --feature theme-and-clock --out "$EVIDENCE_DIR/theme-and-clock"`. Observable result: `proof.json` shows two distinct `HH:MM:SS` timestamps 1.2s apart, `hadDarkAfter !== hadDarkBefore`, and `hadDarkReload === hadDarkAfter`. Before and after PNG screenshots are written to `$EVIDENCE_DIR/theme-and-clock`.

## Gotchas

- On a fresh browser context with no stored theme preference, `+layout.svelte` picks light mode between 06:00 and 18:00 local browser time and dark mode otherwise. Always assert that toggling flips the observed initial state rather than hardcoding light as the starting state.
- The clock uses `hour12: false` (`en-GB`), never AM/PM.
- Expect benign console messages in local dev/preview for `/_vercel/insights/script.js` and `/_vercel/speed-insights/script.js` because Vercel Analytics scripts are only served on deployed Vercel domains.
