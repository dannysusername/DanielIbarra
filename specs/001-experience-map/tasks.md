# Tasks: Interactive Experience Map

**Input**: Design documents from `specs/001-experience-map/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Included — Constitution V and the user's "tested in a browser and error free" require a
browser test gate.

## Phase 1: Setup

- [x] T001 Add `leaflet@1.9.4` as a devDependency and copy `leaflet.js`, `leaflet.css` and its LICENSE into `vendor/leaflet/`
- [x] T002 [P] Add `playwright` resolution + `"test": "node tests/map.spec.mjs"` script in `package.json`
- [x] T003 [P] Create folders `css/`, `js/`, `data/`, `tools/`, `tests/` and ignore `tests/screenshots/` in `.gitignore`

## Phase 2: Foundational (blocks all stories)

- [x] T004 Write `data/experience.js` with 8 categories, 12 places, 13 experiences and 3 online items using coordinates from research.md R3 (Pinecrest card references Tech Station PG6 training, FR-015)
- [x] T005 Create `map.html` shell: head/meta/fonts/favicons, site atmosphere layers, nav matching the home page (links back to `index.html#…`), sidebar + map containers, timeline rail, status region, script/style includes
- [x] T006 [P] Create `css/map.css` with page layout (sidebar + map grid, full-height below the 64 px nav), Leaflet dark theme overrides, and responsive breakpoint at 760 px
- [x] T007 Create `js/map.js` bootstrap: read `EXPERIENCE_DATA`, build indexes (place by id, experience by id, sorted timeline), guard for missing Leaflet, init map with CARTO dark tiles + attribution, tile-error notice

## Phase 3: User Story 1 — Explore pins and cards (P1) 🎯 MVP

**Goal**: Glowing category pins at building coordinates; card per place, grouped when shared.
**Independent test**: Quickstart scenarios 1, 2, 5.

- [x] T008 [US1] Render `divIcon` markers per place in `js/map.js` (category color, glow, badge for > 1 experience, keyboard focusable, `aria-label`)
- [x] T009 [US1] Build the card DOM safely (textContent) in `js/map.js`: place header, per-experience blocks, links, certificate attachments; bind as styled Leaflet popup
- [x] T010 [US1] Implement FIU campus chip + zoom-based visibility of campus pins (< 14 chip, ≥ 14 pins) in `js/map.js`
- [x] T011 [US1] Deep links: open `#<experience-id>` on load, update hash on selection via `replaceState` in `js/map.js`
- [x] T012 [P] [US1] Card, marker, chip and popup styles in `css/map.css`

## Phase 4: User Story 2 — Filters and timeline (P2)

**Goal**: Category chips + chronological timeline with smooth fly-to.
**Independent test**: Quickstart scenarios 3, 4.

- [x] T013 [US2] Category chips (`aria-pressed`), "all" reset, empty-state message, refit on change in `js/map.js`
- [x] T014 [US2] Timeline rail: year ticks 2020–2027, dots per experience, prev/next, ←/→ keys, tour mode with auto-stop in `js/map.js`
- [x] T015 [US2] `flyTo` helper honoring `prefers-reduced-motion` and opening the card after the move in `js/map.js`
- [x] T016 [P] [US2] Chip and timeline styles in `css/map.css`

## Phase 5: User Story 3 — Mobile list view (P2)

**Goal**: List-first on narrow screens with a map toggle.
**Independent test**: Quickstart scenario 6.

- [x] T017 [US3] Render the experience list (sidebar on desktop, full view on mobile), grouped by place, filtered with the chips, "Show on map" buttons in `js/map.js`
- [x] T018 [US3] LIST/MAP segmented toggle, `matchMedia` switching, `invalidateSize` on reveal in `js/map.js`
- [x] T019 [P] [US3] Mobile layout styles in `css/map.css`
- [x] T020 [US3] `tools/build-static-list.mjs` generating the no-JS fallback list into `map.html` between `xm-static` markers; run it

## Phase 6: User Story 4 — Learned online callout (P3)

- [x] T021 [US4] Render the "learned online" callout from `EXPERIENCE_DATA.online` in `js/map.js` with styles in `css/map.css`

## Phase 7: Home page hooks

- [x] T022 Add `[M] MAP` link to desktop and mobile nav in `index.html` and `Portfolio.dc.html` (marker-delimited, identical)
- [x] T023 Add the `#experience-map` teaser section (before Contact) in `index.html` and `Portfolio.dc.html`

## Phase 8: Polish & verification

- [x] T024 Write `tests/map.spec.mjs`: zero console errors on `/` and `/map.html`, counts, card contents, grouping, filters, timeline, deep link, mobile list default, tile-failure notice, privacy string checks, FIU spacing checks, screenshots
- [x] T025 Run tests; review desktop and 390 px screenshots; fix issues
- [x] T026 [P] Update `README.md` (map section, data file, test command, featured list)
- [x] T027 Commit on `claude/awesome-ride-5iab2i`, merge to `main`, push both; verify https://danielibarra.com/map.html

## Dependencies

- Phase 1 → Phase 2 → US1 → (US2, US3, US4 in any order) → Phase 7 → Phase 8.
- T012/T016/T019 are CSS-only and can run in parallel with the JS task in the same phase.

## Implementation strategy

MVP = Phases 1–3 (pins + cards). Then filters/timeline, mobile list, callout, home hooks, tests.
