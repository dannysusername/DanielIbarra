# Tasks: Map fixes from real use

**Input**: [spec.md](./spec.md), [plan.md](./plan.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/ui-contract.md](./contracts/ui-contract.md)

**Tests**: Requested (spec FR-010 and "do extensive testing").

## Phase 1: Setup

- [X] T001 Bump asset version query strings from `?v=2` to `?v=3` in `map.html` so the CDN serves the new files

## Phase 2: Foundational

- [X] T002 Add `tests/explore.mjs`: a scripted visitor session (desktop and phone) that saves numbered screenshots and prints pin drift, map center/zoom/bearing changes and console errors (research R7)

## Phase 3: User Story 1 - Pins sit on their buildings (P1)

**Goal**: Every pin is drawn at its own coordinate and can be clicked.

**Independent test**: Pin drift ≤ 2 px in overview, campus, tilted, rotated and phone views.

- [X] T003 [US1] Add a pin-drift check across five views and a click-every-FIU-pin check in `tests/map.spec.mjs` (fails before T004)
- [X] T004 [US1] Remove `position:relative` from `.xm-pin` (keep size and reset) and drop `position` from `.xm-campus` in `css/map.css` (research R1)
- [X] T005 [US1] Anchor the campus chip at `bottom` in `js/map.js`, and add a chip/pin overlap check to `tests/map.spec.mjs` (research R6)

## Phase 4: User Story 2 - The card stays out of the way (P1)

**Goal**: A docked panel (bottom sheet on phones) replaces the floating popup; the map stays fully movable.

**Independent test**: With the panel open, a drag pans the map and a wheel zooms it; the selected building is not covered.

- [X] T006 [US2] Add checks for drag and wheel with the panel open, rapid pin clicks (only one panel, showing the last place) and Esc to close, in `tests/map.spec.mjs`
- [X] T007 [US2] Add the `#xm-card` panel container (`role="region"`, close button) in the map stage of `map.html`, per contracts/ui-contract.md
- [X] T008 [US2] Replace `maplibregl.Popup` with the panel in `js/map.js`: `openCard` fills and shows `#xm-card`, `closeCard` hides it; the panel opens at once on select (no close/reopen around `moveend`); expose `__xm.selected`
- [X] T009 [US2] Use camera `padding` in `js/map.js` instead of `offset`, for selection, campus and reset: on desktop, left = panel width + margin when open; on phones, bottom = sheet height. Reset padding to the default when the panel closes (research R2)
- [X] T010 [US2] Panel and sheet styles in `css/map.css`: docked top-left 360 px on desktop, bottom sheet above the timeline at most 45% height on phones; remove `.xm-popup` / `maplibregl-popup` rules

## Phase 5: User Story 3 - The right buildings (P1)

**Goal**: Columbus and MACM are correct; every pin passes the satellite check.

**Independent test**: Satellite overlays in research R4; data checks in `tests/map.spec.mjs`.

- [X] T011 [P] [US3] Update `data/experience.js`: Place.lat/lon for columbus, riviera and orangetheory; new place `tamiami-pool` with experience `macm-swim` (data-model.md Place, New place)
- [X] T012 [P] [US3] Rebuild `data/footprints.js` per data-model.md Footprints, with heights from tile `render_height` + 0.5 m (research R5)
- [X] T013 [US3] Update counts (14 places, 15 entries, 15 stops, 7 off-campus pins), the privacy allow-list (`tamiami-pool`), a pin-inside-outline check and a no-St. Brendan-outline check in `tests/map.spec.mjs`; run `npm run build:map`
- [X] T014 [US3] Re-render the satellite overlays for all 14 places and record the results in research.md R4

## Phase 6: User Story 4 - Click a building (P2)

- [X] T015 [US4] In `js/map.js`, `click` on the `xm-fp` layer selects that place; pointer cursor on `mouseenter`/`mouseleave`
- [X] T016 [US4] Add a building-click check in `tests/map.spec.mjs`

## Phase 7: Polish

- [X] T017 Run `npm test` and `node tests/explore.mjs`; review every screenshot by eye (desktop and phone); fix what is wrong
- [X] T018 [P] Regenerate the home teaser preview with `hooks.py` so it includes Tamiami (`index.html`, `Portfolio.dc.html`)
- [X] T019 [P] Update `README.md` (panel, building click, explore script)
- [ ] T020 Commit, push the branch and `main`, deploy to Heroku, run `npm test` and `tests/explore.mjs` against production, and review the live screenshots

## Dependencies

- T001 and T002 come first.
- US1 (T003–T005) and US3 data (T011, T012) are independent.
- US2 (T006–T010) builds on US1, because panel placement is checked by pin position.
- US4 needs T008, which provides the select path.
- Polish runs last.

## Parallel examples

- T011 and T012 (different data files) can run alongside T004.
- T018 and T019 can run together.

## Implementation strategy

MVP = US1 (pin fix alone removes the worst bug), then US2, US3, US4. All ship together in one deploy, because the user asked for everything to be working before deploying.
