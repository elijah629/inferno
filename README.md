# Inferno — Illustrated parallel reader

A responsive static reading interface for all 34 cantos of Dante’s *Inferno*, with parallel and single-translation modes, study notes, canto search, line navigation, bookmarks, reading progress, themes, and illustrations.

## Read

Open `index.html` (or the deployed site), select **Import edition**, and choose `edition.json` from the private edition bundle. The book remains in IndexedDB on your device. Settings and reading progress remain in localStorage. No edition data is sent to a server. To serve locally, use `python -m http.server 8000`.

## Deployment

Use Vercel's static/Other preset. The public repository intentionally contains no private book data, PDFs, or ZIP archives. Do not publish the licensed translation or derived edition without appropriate redistribution rights. `extract.py` can recreate the data from the supplied PDF using PyMuPDF and Pillow. The public source contains no personal or classroom identifiers.
