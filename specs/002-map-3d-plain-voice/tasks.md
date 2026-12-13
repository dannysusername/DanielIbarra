# Tasks: 3D Experience Map, Plain Voice and High School

**Input**: spec.md, plan.md, research.md, data-model.md, contracts/

## Phase 1: Setup
- [x] T001 Vendor MapLibre GL 5.24.1 into `vendor/maplibre/` and add `maplibre-gl` devDependency in `package.json`
- [x] T002 [P] Write `data/footprints.js` from Overpass geometry with heights from research R3

## Phase 2: Foundational
- [x] T003 Rewrite `js/map.js` map engine on MapLibre: fetch OpenFreeMap dark style, recolor to site palette, add 3D buildings layer, WebGL/style-failure fallbacks, `window.__xm` hook
- [x] T004 Update `map.html` includes (MapLibre instead of Leaflet) and preconnect to `tiles.openfreemap.org`

## Phase 3: US1 Plain voice (P1)
- [x] T005 [US1] Rewrite every blurb/title/role in `data/experience.js` in Daniel's voice using registry facts; Riviera uses Daniel's own text
- [x] T006 [US1] Port voicecheck rules to `tests/map.spec.mjs` and check all data strings + visible UI text

## Phase 4: US2 Simpler page (P1)
- [x] T007 [US2] Remove lede, HUD, online lede, card kicker, timeline hint from `map.html` / `js/map.js`; title "Experience Map"
- [x] T008 [US2] Trim the home teaser in `index.html` and `Portfolio.dc.html` (heading, preview, one button)

## Phase 5: US3 3D buildings (P2)
- [x] T009 [US3] Footprint highlight layer in `js/map.js` (category color, active brighter) from `data/footprints.js`
- [x] T010 [US3] Pitched `flyTo` on select, north-up Reset, navigation control; reduced motion jumps
- [x] T011 [P] [US3] MapLibre marker/popup/control styles in `css/map.css`
- [x] T012 [US3] Re-implement markers (button elements), campus chip, popups, timeline/tour/list/deep links on MapLibre in `js/map.js`

## Phase 6: US4 High school (P2)
- [x] T013 [US4] Add `highschool` category and `columbus` place/experience with `facts` in `data/experience.js`; render facts in card and list
- [x] T014 [US4] Update privacy allow-list and counts in `tests/map.spec.mjs`; regenerate static list with `node tools/build-static-list.mjs`

## Phase 7: Polish
- [x] T015 Remove Leaflet from `vendor/` and `package.json`
- [x] T016 Run tests locally; review desktop, campus 3D and mobile screenshots; fix issues
- [x] T017 [P] Update `README.md` and feature 001 docs that mention Leaflet/Esri
- [ ] T018 Commit, push branch + `main`, deploy to Heroku, run tests against production

## Dependencies
T001–T004 → US1/US2/US3/US4 (any order; all touch `js/map.js` so run sequentially) → T015–T018.
