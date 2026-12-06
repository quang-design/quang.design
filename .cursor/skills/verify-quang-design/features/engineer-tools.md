# Engineer tools

The `/engineer` section indexes interactive engineering projects (`E1`–`E7`), including local client-side tools (`/engineer/minesweeper` and `/engineer/animation-vocabulary`) and AI-backed tools (`/engineer/telescopic` and `/engineer/microscopic`).

## Sub-features

- `minesweeper-play` reveals a guaranteed-safe opening cell on first click and flags/unflags hidden cells via right-click or pressing `F`.
- `animation-vocabulary-render` loads the interactive animation glossary under `/engineer/animation-vocabulary`.
- `external-api-tools` (`/engineer/telescopic`, `/engineer/microscopic`, and footer `/api/subscribe`) depend on external API credentials (`ANTHROPIC_API_KEY` and `RESEND_API_KEY`).

## How to get to it (user POV)

- Navigate to `/engineer` from `#site-index` and open `Minesweeper` or `Animation Vocabulary`.
- On `/engineer/minesweeper`, click any hidden cell to open the board and press `F` (or right-click) on a hidden cell to toggle a flag.
- On the site footer, enter an email in `Email` and activate `Subscribe`.

## Driving it with verify.mjs

Preconditions:

- Local preview server is healthy at `$URL` and `verify.mjs doctor` passed.

- **Drive Minesweeper and Animation Vocabulary.** Run `node .cursor/skills/verify-quang-design/scripts/verify.mjs drive --url "$URL" --feature engineer-tools --out "$EVIDENCE_DIR/engineer-tools"`. Observable result: `proof.json` confirms clicking `Row 1 column 1, hidden` transitions the cell to revealed (`empty` or `<n> nearby`), flagging a hidden cell via keyboard `f` updates its accessible label to `flagged`, `/engineer/animation-vocabulary` renders its H1 heading, and both screenshots are saved.

## Gotchas

- `/api/telescopic` and `/api/microscopic` require `ANTHROPIC_API_KEY`; `/api/subscribe` requires `RESEND_API_KEY`. Without those environment variables set, those endpoints fail at the provider boundary. Report them as unverified due to missing credentials rather than mocking or weakening the check.
- Minesweeper places mines only after the first click and keeps the first cell and its 8 neighbors mine-free, so clicking `Row 1 column 1, hidden` always succeeds on a fresh board.
