# Inferno — illustrated parallel reader

A complete, statically generated reading edition of Dante Alighieri's *Inferno*, with the Allen Mandelbaum translation, the supplied modern-English study adaptation, 87 historical illustrations, and editorial notes. All 34 cantos are available as independent HTML pages; no upload/import step, backend, runtime framework, API key, or package installation is required.

## Quick start

Requires Python 3.9+ and Node.js for JavaScript syntax checks. From the repository root:

```sh
npm run dev
```

Open http://localhost:8000. The full generated website is included in `public/`.

```sh
npm run build   # regenerate HTML, search index, offline manifest, and assets
npm test        # content integrity, all links, verse counts, JS syntax, offline manifest
```

To publish edits: run the build and tests, commit the changed source **and generated `public/` files**, then push. The GitHub Actions workflow checks reproducibility and content integrity.

## Repository layout

```text
json/                  Editable edition (manifest + 34 canto files)
src/                   Shared CSS, JavaScript, service worker, glossary, app icons
scripts/build.py        Static HTML generator (Python standard library only)
scripts/import_edition.py  Optional importer for the former combined edition JSON
scripts/extract_pdf.py     Optional extraction helper for the supplied edition PDF
scripts/restore_verse.py   Optional source archive/PDF verse-break restoration
public/                Ready-to-deploy static website
  canto/01/ … 34/      Individual reading pages
  assets/art/          Content-addressed WebP historical artwork
  data/                Public JSON and lightweight search index
  map/ glossary/ gallery/ study/ guide/
  sw.js                Versioned offline service worker
  manifest.webmanifest Installable web app metadata
tests/                 Static validation and optional browser integration tests
vercel.json            Static hosting configuration
```

## Editing the edition

Edit `json/canto-XX.json`. Each passage has an inclusive `start` and `end`, paired `original` and `modern` arrays, and an optional `note` string. Each array must have exactly `end - start + 1` entries. Artwork references point to immutable files in `public/assets/art/`. The manifest contains titles, geography, cover, front matter, and source credits. `src/glossary.json` connects selected terms to existing source annotations. The build also derives several later-canto entries.

JSON is intentional rather than MDX: alignment, inclusive verse ranges, both translations, notes, and artwork can be checked programmatically. The generated HTML is readable without JavaScript; the enhancement layer adds search, reading settings, bookmarks, highlights and notes, audio, and offline storage. Text data is under 1 MB, and artwork is loaded separately and lazily. There are no base64-encoded images in the deployed JSON.

For an optional future re-import, install `pymupdf pillow beautifulsoup4 scikit-learn`. `extract_pdf.py` reads the original edition PDF, `import_edition.py` splits the resulting JSON and separates artwork, and `restore_verse.py` recovers the exact Mandelbaum verse boundaries from the supplied archive and reconstructs modern-English line wrapping. The original words and passage ranges are unchanged; the modern line boundaries are inferred from the PDF wraps. These scripts do not need to run in ordinary development or deployment. Original source PDFs and archives are not included.

## Reading features

- Parallel, modern-only and Mandelbaum-only views, with mobile stacking and soft-wrap hanging indents.
- Search across all 798 passages, including notes; numbered verse links and line jumps.
- Linked map of Hell, glossary sourced from the editorial notes, study flashcards, artwork gallery.
- Persistent personal highlights, notes, bookmarks, completion and reading position; export personal notes to JSON.
- Adjustable text size, line spacing, reading width, themes, focus mode, optional illustrations and editorial notes.
- Browser-provided text-to-speech, using the selected translation (modern English by default in parallel mode). Voice availability depends on the browser and operating system.
- Installable PWA manifest, offline service worker, and explicit complete-book download in reading settings. Offline saving needs HTTPS or localhost, browser storage support, and sufficient space. Fonts fall back to a locally available serif when the optional Google Fonts stylesheet is unavailable.

## Deploy to Vercel

Import the GitHub repository as a static / Other project, use `main` for production, and leave root directory at the repository root. The included `vercel.json` specifies the already-generated `public` output directory; no build or install command is required. If overriding project settings, set Output Directory to `public`. A push to the connected GitHub repository should trigger a deployment. The existing custom domain can be preserved. Never put private information, secrets or the original source PDFs in the repo.

## Tests

`npm test` is dependency-free apart from Python and Node. For optional full Chromium integration tests:

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tests/browser_test.py
```

If using an installed Chromium, set `CHROMIUM_PATH`. Set `PREVIEW_DIR` to a directory to save screenshots. The test launches its own local server. `tests/isolated_ui.py` also exercises the rendered DOM in a restricted browser using mocked local storage and search data; this is not a substitute for the full HTTP/offline integration test.

## Sources and rights

See `/guide/` for the original source credits, adaptation description, and editorial notes. The supplied edition is included under the repository owner's stated redistribution authorization. The modern-English text is a reading adaptation of the supplied translation, not an independent translation from Italian. Decorative editorial mottos are explicitly labeled. A few classroom-specific editorial references have been generalized to keep the published edition free of personal or classroom identifying information. Personal reading notes stay in the reader's browser.
