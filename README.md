# Inferno — Illustrated parallel reader

A responsive static reader for all 34 cantos of Dante’s *Inferno*, with aligned English translations, annotations, illustrations, canto search, line navigation, bookmarks, reading progress, and themes.

## Read

The site automatically loads `json/manifest.json`, then fetches each individual canto as it is opened. The manifest contains the chapter index, cover, reading guide, and credits. The `json/canto-01.json` through `json/canto-34.json` files each contain their own passages, notes, and illustrations. The former single-file edition format remains supported for local imports. Open the deployed site to begin reading. Import edition is also available for locally supplied copies; those copies are cached on the device in IndexedDB. Settings and reading progress remain in localStorage.

## Deployment

Use Vercel's static/Other preset with `main` as the production branch. Commit the complete `json/` directory alongside `index.html`, `app.js`, and `styles.css`. The repository owner has authorized public distribution of the supplied edition. Preserve its source credits and do not commit personal or classroom identifiers. `extract.py` can recreate the combined edition from the supplied PDF using PyMuPDF and Pillow. Run `python split_edition.py edition.json json` to produce the published directory. The reader does not transmit locally imported files or reading progress.
