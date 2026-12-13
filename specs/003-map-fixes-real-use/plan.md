# Implementation Plan: Map fixes from real use

**Branch**: `claude/awesome-ride-5iab2i` | **Date**: 2026-12-13 | **Spec**: [spec.md](./spec.md)

## Summary

Fix what a hands-on session on the live 3D map turned up:

- **Pin drift**: a CSS rule overrode the marker's absolute positioning, so each pin stacked below the one before it.
- **Floating card**: it got in the way while moving around the map. It is replaced by a docked panel (bottom sheet on phones), and the camera frames the building in the part of the map the panel does not cover.
- **Click-to-select**: clicking a highlighted building selects its place.
- **Locations**: Columbus moves to the right buildings, a MACM entry is added at the Tamiami Park pool, and Riviera and Orangetheory move from a road and a parking lot onto their buildings, after a satellite check of every place.
- **Regression checks**: the issues above get automated checks.

## Technical Context

**Language/Version**: Plain HTML, CSS and ES5-style JavaScript (no build step)

**Primary Dependencies**: MapLibre GL 5.24.1 (vendored), OpenFreeMap dark vector style at runtime

**Storage**: Static files: `data/experience.js`, `data/footprints.js`

**Testing**: `tests/map.spec.mjs` (Playwright Chromium with software WebGL) plus a scripted click-around session reviewed by eye (`tests/explore.mjs`)

**Target Platform**: Evergreen desktop and mobile browsers; served by `serve` on Heroku behind Cloudflare

**Project Type**: Static website

**Performance Goals**: Pins track the map with no lag at 60 fps; card opens immediately on select

**Constraints**: No new dependencies; privacy rules (Principle III); the CDN caches assets for 4 hours, so versioned asset URLs must be bumped

**Scale/Scope**: 14 places, 15 entries, 1 page

## Constitution Check

| Principle | Status | Note |
|---|---|---|
| I. Static and self-contained | PASS | No new libraries; same vendored MapLibre |
| II. One visual language | PASS | Panel reuses the card styles |
| III. Privacy first | PASS | Tamiami Park is a public county park; Columbus and St. Brendan are institutions; no homes pinned |
| IV. Truthful content | PASS | MACM dates are not in the records, so the entry shows the high school years and the report flags them |
| V. Accessible, responsive, error-free | PASS | Panel is a labelled region, closable with Esc and ×; focus is not stolen; zero console errors gate |
| VI. Plain voice | PASS | MACM blurb in Daniel's voice, checked by the voice tests |

Post-design re-check: still PASS.

## Project Structure

### Documentation (this feature)

```text
specs/003-map-fixes-real-use/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/ui-contract.md
└── tasks.md
```

### Source Code (repository root)

```text
map.html                 # panel container; asset version bump (?v=3)
css/map.css              # pin positioning fix; panel and sheet styles; popup styles removed
js/map.js                # panel instead of popup; camera padding; building click; chip anchor
data/experience.js       # Columbus, Riviera, Orangetheory coordinates; MACM place
data/footprints.js       # Columbus, Riviera, Orangetheory, Tamiami outlines
tests/map.spec.mjs       # new regression checks
tests/explore.mjs        # scripted click-around with screenshots for human review
```

**Structure Decision**: Same single static site; no new folders.
