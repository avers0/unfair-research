# Unfair research

Static site: research on how Unfair (unfair.so) grows on X.

- `index.html` - home page and data downloads
- `research.html` - research dashboard
- `map.html` - creator map
- `data/` - CSVs the pages read; `data/raw/` - full SQLite database and table exports

Pages load data with d3 (from jsDelivr) and a small runtime in `assets/dash.js`. Serve the folder with any static server, e.g. `python -m http.server`.

Alt-account verdicts are unconfirmed guesses from public data.
