# Implementation Plan: Interactive Experience Map

> Superseded in part by [002-map-3d-plain-voice](../002-map-3d-plain-voice/plan.md): the map engine is now MapLibre GL with OpenFreeMap vector tiles; Leaflet and Esri are gone.

**Branch**: `claude/awesome-ride-5iab2i` → `main` | **Date**: 2026-12-13 | **Spec**: [spec.md](./spec.md)

## Summary

A dedicated `/map.html` page in the site's neon-terminal style: a Leaflet map on Esri Dark Gray
Canvas tiles with category-colored glowing pins at building-level coordinates (Nominatim, see
[research.md](./research.md)), a card per place (grouped when entries share a building), category
filter chips, a chronological timeline rail with prev/next/tour playback and smooth `flyTo`, a
list view (sidebar on desktop, default view on mobile), a "learned online" callout, and deep links
(`map.html#<experience-id>`). The home page gets a nav link and a small teaser section.

## Technical Context

**Language/Version**: HTML5, CSS3, ES2019 JavaScript (no transpile)

**Primary Dependencies**: Leaflet 1.9.4 (vendored); Esri World Dark Gray Canvas raster tiles at runtime

**Storage**: Static data file `data/experience.js` (exposes `window.EXPERIENCE_DATA`); works under
`file://` and `serve`

**Testing**: Playwright (pre-installed Chromium) Node script `tests/map.spec.mjs` against
`npx serve`

**Target Platform**: Evergreen desktop and mobile browsers; static hosting (Heroku `serve`
behind Cloudflare)

**Project Type**: Static website (single project)

**Performance Goals**: Map page interactive < 3 s on broadband; < 120 KB of first-party +
vendored JS/CSS (excluding tiles)

**Constraints**: No build step at runtime; no CDN; privacy rules (Constitution III); zero console
errors; usable at 360 px

**Scale/Scope**: 12 places, 13 experiences, 3 online items, 8 categories

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | How |
|---|---|---|
| I. Static and self-contained | PASS | Plain files; Leaflet vendored to `vendor/leaflet/`; only tiles are remote |
| II. One visual language | PASS | Reuses palette, JetBrains Mono, `[X]` labels, clipped panels, grid/scanlines; 8 category colors stay in the neon family |
| III. Privacy first | PASS | Only public institutions/businesses pinned; no home/neighborhood; charter operator unnamed; no visitor geolocation; test greps for forbidden strings |
| IV. Truthful content | PASS | Text from the user's brief; coordinates from Nominatim with one documented manual correction (Innovation 1) |
| V. Accessible, responsive, error-free | PASS | Keyboard markers/buttons, ARIA labels, list view on mobile, reduced-motion support, Playwright zero-error gate |
| Source-of-truth constraint | PASS | Home page hook edits applied identically to `Portfolio.dc.html` and `index.html`, wrapped in `experience-map` comment markers |

Post-design re-check: PASS (no violations; Complexity Tracking empty).

## Project Structure

### Documentation (this feature)

```text
specs/001-experience-map/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── experience-data.schema.md
│   └── ui-contract.md
├── checklists/requirements.md
└── tasks.md
```

### Source Code (repository root)

```text
map.html                 # experience map page (static fallback list between markers)
css/map.css              # page + Leaflet theme
js/map.js                # app: render, filters, timeline, list, deep links
data/experience.js       # places, experiences, categories, online items
vendor/leaflet/          # leaflet.js, leaflet.css (1.9.4, BSD-2)
tools/build-static-list.mjs  # regenerates the no-JS fallback list in map.html
tests/map.spec.mjs       # Playwright checks + screenshots
index.html               # + nav link [M] MAP, + teaser section (marker-delimited)
Portfolio.dc.html        # same hook edits as index.html
README.md                # document the map, data file, test command
```

**Structure Decision**: Single static project; feature isolated in its own page and folders so
the generated `index.html` only receives two small marker-delimited hooks.

## Complexity Tracking

No constitution violations.
