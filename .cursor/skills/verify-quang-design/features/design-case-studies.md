# Design case studies

The `/design` section lists all 17 portfolio projects newest first and renders each project under `/design/[slug]` using its frontmatter layout (`split`, `flat`, or default stacked) plus machine-readable `/post.md` and `/llms.txt` endpoints.

## Sub-features

- `design-index` lists all 17 design projects with `D1`–`D17` index codes.
- `design-layout-split` renders `powder-therapy` in the split gallery layout.
- `design-layout-flat-credit` renders `dream-sweets` in the flat gallery layout with the external `Luong Doo` illustration credit link.
- `design-agent-markdown` serves `/design/[slug]/post.md` with absolute `<origin>/design/posts/<slug>/...` image URLs.

## How to get to it (user POV)

- Navigate to `/design` from `#site-index` and choose a project row.
- Open `/design/powder-therapy`, `/design/dream-sweets`, or `/design/doppio` directly or from `#site-index`.
- Activate the `post.md` or `llms.txt` badges at the top of a case study.

## Driving it with verify.mjs

Preconditions:

- Local preview server is healthy at `$URL` and `verify.mjs doctor` passed.

- **Drive design index, split/flat layouts, credit link, and `post.md`.** Run `node .cursor/skills/verify-quang-design/scripts/verify.mjs drive --url "$URL" --feature design-case-studies --out "$EVIDENCE_DIR/design-case-studies"`. Observable result: `proof.json` reports at least 17 design rows, captures `01-split-powder-therapy.png` and `02-flat-dream-sweets.png`, confirms the `Luong Doo` link points to `https://luongdoo.com`, and confirms `/design/dream-sweets/post.md` returns `200` with absolute image URLs.

## Gotchas

- `pnpm test` (`src/lib/content/design-flags.test.ts` and `src/lib/content/content-images.test.ts`) validates all 17 projects' frontmatter and image paths, while `verify.mjs` proves real rendering and HTTP responses in the browser.
- Design case-study images load from `static/design/posts/<slug>/`; broken image paths surface during `pnpm build` prerender or in `content-images.test.ts`.
