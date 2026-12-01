# Inferno — Illustrated parallel reader

A complete illustrated digital edition of Dante Alighieri's *Inferno*, with Allen Mandelbaum's verse, a passage-aligned plain-English prose retelling, historical artwork, and explanatory annotations.

## Development

Uses Next.js App Router (React Server Components and static export), TypeScript, Bun, Tailwind CSS v4, Biome, and customized shadcn/New York controls. The existing paper/sepia/dark palettes and EB Garamond reading typography are retained; the font is self-hosted.

```sh
bun install
bun dev              # Next.js development server, http://localhost:3000
bun run build        # prepare search/glossary, export all pages, version offline assets
bun test             # edition integrity and verse alignment
bun run check:export # check the exported routes and offline files
bun run start        # serve out/ locally at http://localhost:8000
bun run lint
bun run format
```

The first install generates the Bun lockfile if it is not present; commit it after a successful install. Do not commit `out/`, `.next/`, generated indexes, or environment files.

## Architecture

- `src/app/`: typed Next.js pages and shared layout. The home, 34 canto pages, map, glossary, gallery, study, guide and offline page are statically generated.
- `src/components/`: reusable reading UI and customized shadcn-style primitives.
- `src/lib/edition.ts`: typed, server-side edition loader, canonical routes, glossary, search index and region definitions.
- `json/`: the authoritative edition manifest and 34 aligned canto files. JSON retains the strict verse/annotation structure; Markdown/MDX is not needed to render React pages.
- `public/assets/art/`: original immutable WebP artwork, unchanged.
- `src/reader/`: lightweight progressive enhancement and service worker. The existing reader's local-storage settings, notes, search, speech, bookmarks and offline behavior remain compatible. Internal navigation uses Next.js Link and selective next-canto prefetch. The reader runtime reinitializes on pathname changes and disposes listeners, speech and timers. Offline links fall back to normal document navigation. Verse content remains server-rendered in the exported HTML.
- `scripts/`: Bun-based preparation, offline manifest generation and static preview; optional original PDF import/restoration scripts are retained.
- `tests/`: Bun edition tests and optional Playwright browser checks.

## Reading checkpoints

The public reading recap data is in `src/lib/recaps.ts`. Each recap summarizes only its preceding canto block. Canto VII, XIII and XIX show the preceding six-canto recap, and Study contains all three for cumulative review. No private assignment information is included.

## Editing the edition

All 34 cantos use an original plain-English prose reading aid in Plain English mode, keyed to the same numbered passages in `json/plain-english.json`. It draws on Dante’s public-domain poem via [Longfellow’s public-domain translation](https://www.ccel.org/d/dante/inferno/infer09.htm). Mandelbaum, numbered passage anchors, and artwork are preserved. An optional `cue` on a passage displays “Keep reading” without spoiling the reveal; explanations follow the relevant passage.

Edit `json/canto-XX.json`. Each passage has inclusive start/end line numbers, paired original/modern arrays of equal length, and optional annotations. Artwork references are immutable paths in public/assets/art. The manifest contains the canto index and front/back matter. The reading guide preserves the source and editorial credits.

The ordinary build does not need Python, a PDF, external font requests, or any secrets. The optional source-import scripts use Python only when recovering the book from the original material.

## Deployment

Vercel uses `bun install`, `bun run build`, and `out/` as static output (the Next.js export). All routes remain unchanged: e.g. /canto/05/#line-103. The fully static output needs no server runtime or database. After updating the dependency lockfile, prefer `bun install --frozen-lockfile` in CI. A push to main is the production source. Vercel's linked Git integration builds pushes automatically; do not manually deploy routine updates.

For a full local browser test, build first, install Python Playwright and Chromium, then run `python3 tests/browser_test.py`. Offline installation is available in a production export served over HTTPS or localhost, not in the development server.

## Sources and rights

See /guide/ for source credits and the editorial approach. The plain-English prose is a study retelling based on Longfellow’s public-domain translation, not a critical translation from Italian. Decorative editorial mottos are labeled separately from Dante's verses. The owner authorized redistribution of the supplied edition. Do not add personal or classroom identifiers, source PDFs, or private keys. Reader notes and progress stay on the device.

### Reading time

Canto, reading block, whole-book and recap estimates use actual word counts. The default is 150 words per minute, adjustable from 80 to 300 in reading settings. Parallel mode counts both translations; single-translation modes count only that translation. Editorial notes are counted when shown. Recap estimates include question and answer text; illustration viewing, reflection, and answering questions are not timed. Counts are computed at build time and only small numeric metadata is sent for display.

### Performance architecture

The static export remains the fastest path for this immutable book: the CDN serves generated HTML and RSC payloads without per-request compute. Intent-based Next.js route prefetch warms hovered/focused links and the next canto after page load, with a bounded 60-second cache and data-saver/2G checks. Build-time Sharp generates responsive WebP variants while keeping original images for zoom; the offline package saves originals only, and the worker serves them as fallbacks for responsive requests. Latin EB Garamond is loaded with next/font/local, preloading only the regular variable face. Search code is dynamically imported and its index is fetched on first query, normalized once, and searched in a Web Worker; a main-thread fallback supports browsers without workers. Offscreen gallery layout is deferred and scroll progress performs logarithmic rather than linear passage lookups. Run `bun run check:performance` after the build to report compressed page sizes, actual image bytes, and search/font assets. These are build measurements, not real-user Core Web Vitals.

Initial paint also applies saved translation, annotation and artwork visibility from local storage before hydration. The link intent handler is shared across the whole document, including dynamically generated search links, rather than allocating one timer per link.
