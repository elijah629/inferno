# Inferno — Illustrated parallel reader

A responsive static reader for all 34 cantos of Dante’s *Inferno*, with aligned English translations, annotations, illustrations, canto search, line navigation, bookmarks, reading progress, and themes.

## Read

The site automatically loads `edition.json` when it is present at the repository root. Open the deployed site to begin reading. Import edition is also available for locally supplied copies; those copies are cached on the device in IndexedDB. Settings and reading progress remain in localStorage.

## Deployment

Use Vercel's static/Other preset with `main` as the production branch. Commit `edition.json` alongside `index.html`, `app.js`, and `styles.css`. The repository owner has authorized public distribution of the supplied edition. Preserve its source credits and do not commit personal or classroom identifiers. `extract.py` can recreate the data from the supplied PDF using PyMuPDF and Pillow. The reader does not transmit locally imported files or reading progress.
