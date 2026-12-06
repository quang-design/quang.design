---
name: verify-quang-design
description: Verify the quang.design SvelteKit portfolio end to end against a local production preview or dev server. Use when testing UI changes, layout geometry, navigation, theme/clock state, design case studies, blog posts, engineer tools, or agent markdown endpoints.
---

# Verify quang.design

Drive the built `quang.design` site like a real user, capture verifiable artifacts, and clean up the server instance without touching the evidence.

## Launch

Run the production preview on an isolated port so concurrent runs do not collide. No secrets or database are required for browsing, navigation, theme/clock, case studies, blog posts, Minesweeper, Animation Vocabulary, or agent markdown routes.

```bash
PORT="${VERIFY_PORT:-4179}"
URL="http://127.0.0.1:${PORT}"
PID_FILE="/tmp/verify-quang-design-${PORT}.pid"
LOG_FILE="/tmp/verify-quang-design-${PORT}.log"

pnpm build
pnpm exec vite preview --host 127.0.0.1 --port "$PORT" --strictPort >"$LOG_FILE" 2>&1 &
echo $! >"$PID_FILE"

for _ in $(seq 1 40); do
  curl -sf "$URL/" >/dev/null && break
  sleep 0.25
done
```

For the 24px geometry lock (`pnpm test:lock`), `scripts/lock-design.mjs` hardcodes `http://127.0.0.1:5173`. Start a dev server on `5173` only when running `pnpm test:lock`, and record its PID separately:

```bash
pnpm exec vite dev --host 127.0.0.1 --port 5173 --strictPort >/tmp/verify-quang-design-5173.log 2>&1 &
echo $! >/tmp/verify-quang-design-5173.pid
```

Two instances can run side by side on different ports (`--port "$PORT"`). Do not reuse an instance you did not start.

## Doctor

Run this read-only check before driving any feature. It checks that the recorded PID is alive, `GET /` serves the `quang.design` shell, `GET /llms.txt` serves `text/markdown`, retired routes `/redesign` and `/anh-nhi` return `404`, and headless Chromium/Chrome launches cleanly.

```bash
node .cursor/skills/verify-quang-design/scripts/verify.mjs doctor \
  --url "$URL" \
  --pid "$(cat "$PID_FILE")"
```

Exit code `0` and `"ok": true` confirm the instance is worth driving.

## Drive

Read the feature map in [features/README.md](features/README.md) first, then run the matching feature recipe:

```bash
EVIDENCE_DIR="${VERIFY_OUT:-/opt/cursor/artifacts/verify-quang-design}"

node .cursor/skills/verify-quang-design/scripts/verify.mjs drive \
  --url "$URL" \
  --feature shell-navigation \
  --out "$EVIDENCE_DIR/shell-navigation"
```

Supported `--feature` values:

- `shell-navigation`
- `theme-and-clock`
- `design-case-studies`
- `blog-and-agent-markdown`
- `engineer-tools`

Existing repo harnesses you can run alongside `verify.mjs`:

- `pnpm test:lock` (against `http://127.0.0.1:5173`) checks the 24px grid geometry, rail backgrounds, and zero hairline overlaps across 9 viewports.
- `pnpm test:e2e` runs Playwright specs in `tests/` against `http://127.0.0.1:4173`.

## Evidence

`verify.mjs drive` writes proof artifacts into `--out` (defaulting to `/opt/cursor/artifacts/verify-quang-design/<feature>` when called as above):

- `proof.json` records the feature ID, URL, timestamp, each user action, and before/after assertions.
- One or more `.png` screenshots show the rendered state with the `quang.design` shell visible.

Proof standards:

- Exercise the real user path (clicks, hover/focus, keyboard, real routes), not internal state setters or test-only endpoints.
- Capture both the action and the resulting state, including persistence across reload where applicable (`theme-and-clock`, scroll restoration).
- External API routes (`/api/telescopic`, `/api/microscopic`, `/api/subscribe`) require `ANTHROPIC_API_KEY` or `RESEND_API_KEY`; report missing credentials as an unmet precondition instead of faking success.

## Cleanup

Stop only the exact PID(s) started by this run, and remove temporary PID/log files. Never kill by process name (`pkill`), and never delete `EVIDENCE_DIR`:

```bash
kill "$(cat "$PID_FILE")" 2>/dev/null || true
rm -f "$PID_FILE" "$LOG_FILE"
ls -la "$EVIDENCE_DIR"
```

Confirm the proof files still exist after cleanup.

## Helpers

- `.cursor/skills/verify-quang-design/scripts/verify.mjs` (executable Node ESM script using `@playwright/test` with system Chrome `channel: 'chrome'` and automatic fallback to bundled Chromium):
  - `verify.mjs doctor --url <url> [--pid <pid>]`
  - `verify.mjs drive --url <url> --feature <name> --out <dir>`
