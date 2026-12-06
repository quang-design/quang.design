# quang.design verification map

This directory is the maintained source for verifying the user-facing behavior of `quang.design`. Read this index before driving the site, then follow the matching feature file.

## Baseline preconditions

- Build and start the local preview server on an isolated port (default `http://127.0.0.1:4179`) as shown in `../SKILL.md`.
- Run `verify.mjs doctor --url "$URL" --pid "$(cat "$PID_FILE")"` and require `"ok": true`.
- Never drive an instance not started by the current verification run.
- Use `http://127.0.0.1:5173` via `vite dev` only when running `pnpm test:lock`.

## Driving conventions

- Start each recipe from a clean browser context against the baseline preview server.
- Prefer ARIA roles, accessible names, and stable landmarks (`#site-index`, `Open menu`, `Toggle theme`, `Go home`) over DOM positions.
- Keep quoted flags and commands literal.
- Do not delete proof artifacts during cleanup.

## Proof and skip reporting

- Capture both the action and the resulting state (`proof.json` plus screenshots with the `quang.design` shell visible).
- Report any unreachable path (such as external API routes without `ANTHROPIC_API_KEY` or `RESEND_API_KEY`) with the unmet precondition; never weaken assertions to make a journey pass.
- Do not claim a skipped entry point was verified through another path.

## Feature entry contract

Each feature file starts with an H1 title and one summary paragraph, followed by four H2 sections in order:

1. `Sub-features` lists short IDs and one line per behavior.
2. `How to get to it (user POV)` lists every user entry point.
3. `Driving it with verify.mjs` starts with `Preconditions:` and pairs each action with an exact command and observable result.
4. `Gotchas` lists known traps and environment boundaries.

## Features

- [Shell and navigation](./shell-navigation.md) covers the desktop index rail, hover preview pane, mobile drawer, scroll reset, and 24px geometry lock.
- [Theme and clock](./theme-and-clock.md) covers the live 24-hour Vietnam status-bar clock and manual theme toggle with persistence.
- [Design case studies](./design-case-studies.md) covers the 17-project index, stacked/split/flat gallery layouts, credit links, and design `post.md`.
- [Blog and agent markdown](./blog-and-agent-markdown.md) covers visible essays, async Shiki syntax highlighting, and agent markdown endpoints.
- [Engineer tools](./engineer-tools.md) covers Minesweeper, Animation Vocabulary, and external-API tool preconditions.
