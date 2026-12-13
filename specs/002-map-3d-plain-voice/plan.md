# Implementation Plan: 3D Experience Map, Plain Voice and High School

**Branch**: `claude/awesome-ride-5iab2i` → `main` → Heroku | **Date**: 2026-12-13 | **Spec**: [spec.md](./spec.md)

## Summary

Swap Leaflet for MapLibre GL with OpenFreeMap vector tiles: 3D extruded buildings, pitched camera
flights, and the pinned buildings glowing in category color. Rewrite every blurb in Daniel's voice
from the career-sync registry, add a Christopher Columbus High School pin, and strip nonessential
UI copy on the map page and the home teaser. Tests gain voice checks and 3D checks.

## Technical Context

**Language/Version**: HTML5, CSS3, ES2019 · **Primary Dependencies**: MapLibre GL JS 5.24.1 (vendored);
OpenFreeMap style/tiles/glyphs/sprites at runtime · **Storage**: `data/experience.js`,
`data/footprints.js` · **Testing**: Playwright Chromium with SwiftShader WebGL ·
**Target**: evergreen browsers with WebGL; list fallback otherwise · **Project Type**: static site ·
**Performance**: interactive < 3 s broadband · **Constraints**: no build step, no API keys ·
**Scale**: 13 places, 14 entries, 9 categories, 14 footprints

## Constitution Check (v1.1.0)

| Principle | Status | How |
|---|---|---|
| I. Static, self-contained | PASS | MapLibre vendored; runtime calls are map data only; list fallback without WebGL |
| II. One visual language | PASS | Style recolored to site palette; neon pins/cards kept |
| III. Privacy | PASS | Columbus is a public school; no MACM/park pin; allow-list updated |
| IV. Truthful content | PASS | Facts from registry + Daniel's message; heights documented |
| V. Accessible, error-free | PASS | Keyboard markers (button elements), reduced motion, zero-error test gate |
| VI. Plain voice | PASS | Rewritten copy; automated voice check |

Leaflet is removed from the page (kept out of `vendor/` to avoid dead code).

## Project Structure

```text
map.html            # trimmed copy, MapLibre includes
css/map.css         # MapLibre chrome overrides, trimmed UI
js/map.js           # MapLibre engine: style recolor, 3D layers, markers, popups, camera
data/experience.js  # rewritten blurbs, + highschool category and Columbus place
data/footprints.js  # OSM building polygons for pinned places
vendor/maplibre/    # maplibre-gl.js/.css + LICENSE
index.html, Portfolio.dc.html   # teaser trimmed (marker-delimited)
tests/map.spec.mjs  # + voice checks, 3D checks, updated counts
```

## Complexity Tracking

| Item | Why | Simpler alternative rejected |
|---|---|---|
| 1.1 MB vendored WebGL library | Real 3D buildings need WebGL vector rendering | Leaflet can't tilt or extrude |
