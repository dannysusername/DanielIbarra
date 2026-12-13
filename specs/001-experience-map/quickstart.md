# Quickstart: validate the experience map

## Prerequisites

- Node 22, repo dependencies: `npm install`
- Chromium + Playwright (pre-installed in the dev container; elsewhere `npx playwright install chromium`)

## Run locally

```bash
npm start                 # http://localhost:5050
open http://localhost:5050/map.html
```

## Automated checks

```bash
npm test                  # node tests/map.spec.mjs — starts serve on :5077, runs checks, writes screenshots to tests/screenshots/
```

Expected: every check prints `ok`, the script exits 0, zero console errors on `/` and `/map.html`.

## Manual scenarios

1. Desktop: open `/map.html`; 5 off-campus pins + the "FIU MMC" chip are visible. Click the chip →
   flies to campus; 7 separate building pins (Innovation 1 shows a "2" badge).
2. Click Innovation 1 → one card lists CIS 3590 and INIT Build Demo Day.
3. Turn off every chip except WORK → only Miami Executive Airport, Riviera, Milam's, Orangetheory.
4. Press → repeatedly → map flies through entries in date order from Riviera (2020) onward.
5. Open `/map.html#shellhacks-2025` → Graham Center card open.
6. 390 px wide: list view first; "Show on map" on Pinecrest → map view with the card open.
7. Block `server.arcgisonline.com` in devtools → notice appears; pins still work.

## Regenerate the no-JS fallback after editing data

```bash
node tools/build-static-list.mjs
```
