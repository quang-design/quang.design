# Blog and agent markdown

The `/blog` index lists published essays (`B1`–`B3`), individual posts render markdown with async Shiki code highlighting (`vitesse-light` / `night-owl`), and every post exposes `post.md` and `llms.txt` endpoints.

## Sub-features

- `blog-index` lists visible essays on `/blog` (`dev-is-strange`, `the-beauty-of-function`, `this-design-look-sad`) while keeping `unlisted` posts out of the public list.
- `blog-post-render` opens a visible essay from `/blog` and renders its title, date, and markdown body.
- `blog-agent-markdown` serves `/blog/posts/[slug]/post.md`, `/blog/posts/[slug]/llms.txt`, and root `/llms.txt`.
- `blog-shiki-highlight` asynchronously highlights fenced code blocks into `pre.shiki` with colored token spans (on `/blog/posts/security-headers-sveltekit` under `vite dev`).

## How to get to it (user POV)

- Open `/blog` from `#site-index` and select any visible essay (`dev-is-strange`, `the-beauty-of-function`, or `this-design-look-sad`).
- Activate the `post.md` or `llms.txt` badge at the top of a blog post.
- Under `vite dev`, visit `/blog/posts/security-headers-sveltekit` directly to inspect fenced Shiki code blocks.

## Driving it with verify.mjs

Preconditions:

- Local preview server is healthy at `$URL` and `verify.mjs doctor` passed (or a `vite dev` server when exercising the unlisted Shiki post).

- **Drive blog index, post page, agent endpoints, and Shiki check.** Run `node .cursor/skills/verify-quang-design/scripts/verify.mjs drive --url "$URL" --feature blog-and-agent-markdown --out "$EVIDENCE_DIR/blog-and-agent-markdown"`. Observable result: `proof.json` reports at least 3 visible blog rows, opens `/blog/posts/dev-is-strange`, confirms `200` on `post.md` and `llms.txt`, and saves `01-blog-index.png` and `02-blog-post.png`. Against `vite dev`, it also verifies `pre.shiki` colored spans on `/blog/posts/security-headers-sveltekit` and saves `03-blog-shiki-code.png`; against `vite preview`, it records `skipped: true` with the prerender precondition reason.

## Gotchas

- `/blog/posts/security-headers-sveltekit` is `unlisted: true`, so SvelteKit's prerender crawler does not build it into static `vite preview` output (it returns `404` on `vite preview` and `200` on `vite dev`). Never claim Shiki highlighting was verified from a `vite preview`-only run.
- Shiki loads asynchronously on the client; wait for `pre.shiki` rather than asserting immediately after `domcontentloaded`.
