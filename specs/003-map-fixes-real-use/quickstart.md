# Quickstart: validate feature 003

1. `npm test`: all checks pass, including:
   - pin drift ≤ 2 px (overview, campus, tilted, rotated, phone)
   - drag and wheel with the panel open
   - building click
   - rapid clicks
   - chip/pin overlap
   - Columbus and Tamiami place checks
2. `node tests/explore.mjs` (local) or `BASE_URL=https://danielibarra.com node tests/explore.mjs` (live): writes `tests/screenshots/explore-*.png`. Look at each one:
   - every pin is on its building
   - the panel never covers the selected building
   - the map moved after each drag, rotate and zoom
   - phone sheet readable and closable
3. Satellite check: `research.md` R4 table; every place marked done.
4. Live: after deploy, `BASE_URL=https://danielibarra.com npm test` passes, and the live asset URLs carry `?v=3`.
