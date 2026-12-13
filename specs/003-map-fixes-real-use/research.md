# Research: Map fixes from real use

## R1. Why the pins drift

- **Finding**: In `css/map.css`, `.xm-pin{position:relative}` loads after `maplibre-gl.css` and overrides `.maplibregl-marker{position:absolute;top:0;left:0}`. Each marker then sits in normal flow, below the previous one (28 px each), before MapLibre's transform is applied. Measured on the live site: pin *n* is off by 28·(n−1) px.
- **Decision**: Leave positioning to MapLibre. The pin's inner parts are already absolutely positioned, and an absolutely positioned marker root is their containing block.
- **Check**: For every pin, the screen center minus `map.project(lngLat)` must be within 2 px in every view.

## R2. Card: floating popup vs docked panel

- **Finding**: The popup is pinned to the ground point. It covers the building, takes over drag and wheel input over most of the map, and is re-created after every fly (close, wait for `moveend`, open). This caused the flicker and the "buggy" feel. If the visitor dragged during a fly, `moveend` fired early and the card opened in an odd place.
- **Decision**: Use one persistent panel element in the map stage:
  - **Desktop**: docked top-left, 360 px wide, scrolls inside.
  - **Phones**: a bottom sheet above the timeline, at most 45% of the map height.
  - **Opening**: the panel opens the moment a place is selected. The camera passes `padding` (panel width on the left on desktop; panel height at the bottom on phones) so the building lands in the uncovered area.
- **Alternatives**: Keep the popup but add `pointer-events:none` (can't scroll or click links). A side drawer in the list column (hides the list the visitor came from).

## R3. Click on a highlighted building

- **Decision**: `map.on('click', 'xm-fp', …)` selects the feature's `place`, and the cursor becomes a pointer on hover. If a pin is clicked, the pin handler runs and stops propagation.

## R4. Satellite check of every place (Esri World Imagery with OSM outlines and our pins)

| Place | Result | Action |
|---|---|---|
| CASE, Green Library, Graham Center, Ocean Bank, PG6, College of Business | Pin and outline on the right building | none |
| Innovation 1 | New building at SW 8th St and SW 107th Ave; FIU lists INV1 at 800 SW 107 Ave | none |
| Pinecrest Prep, Milam's | Pin inside the right building | none |
| KTMB | Pin at the terminal and hangar area; company not named | none |
| Columbus | **Wrong.** The pin was on St. Brendan Church (8725 SW 32nd St, octagonal roof). The highlighted south-row buildings are St. Brendan's parish school. The north-middle block is St. Brendan High School (Wikipedia: 25.7425, −80.3372; "SABRES" painted on the track) | Move to the Columbus buildings beside the "COLUMBUS EXPLORERS" field: OSM way 264127052, where Apple Maps puts the school (25.74155, −80.33858), and the long building west of it, way 640548563 |
| Riviera | **Off.** Pin on Blue Road in front of the club | Pin on the pool (lifeguard job), OSM pool 989698897. Highlight clubhouse 956981252 and pool building 956981251 |
| Orangetheory | **Off.** Pin on a parking lot. Odd numbers are on the north side of Bird Road (Milam's 5767), so 7396 is on the south side, just east of SW 74th Ave, next to IHOP (7376) | Pin on the west part of the Bird 74 Plaza retail strip, OSM way 435584288 |
| MACM (new) | Tamiami Park pool, 11201 SW 24th St, south of FIU's stadium (OSM pool 112775390, bathhouse 435516652). The county lists Metro Aquatic Club as the club tied to this pool | Add place `tamiami-pool` |

**Re-check after the fix (2026-12-13):** I rendered the four changed pins on the same imagery. The Columbus pin sits on way 264127052, right beside the "COLUMBUS EXPLORERS" field, with St. Brendan's field to the northwest. The Tamiami pin is on the 50 m pool, and the pool outline (way 112775390) is now highlighted as well as the bathhouse. The Riviera pin is on the club pool between the clubhouse and the pool building. The Orangetheory pin is on the west half of the Bird 74 Plaza strip, south of SW 40th St and east of SW 74th Ct. All four pass.

Sources: Esri World Imagery; OpenStreetMap via Overpass; Apple Maps place page for Columbus; [St. Brendan High School (Wikipedia)](https://en.wikipedia.org/wiki/St._Brendan_High_School); [Tamiami Park (Miami-Dade)](https://www.miamidade.gov/parks/tamiami.asp); [FIU buildings list](https://facilities.fiu.edu/Planning/Documents/FIU_Buildings_GSF_and_Year_Occupied_Revised_7-21-2026.pdf); [Orangetheory Bird Road (Wellhub)](https://wellhub.com/en-us/search/partners/orangetheory-fitness-bird-road); [Bird 74 Plaza (Crexi)](https://www.crexi.com/lease/properties/1029038/florida-bird-road-7376-sw-40th-st-miami-fl-33155).

## R5. Highlight heights

- **Decision**: Each highlight must be at least as tall as the basemap's own extrusion of the same building, or it hides inside it. Read `render_height` from the rendered tile features at each outline and add 0.5 m. Where the tile has none, use the OSM `height` tag plus 0.5 m.

## R6. Campus chip vs Tamiami pin at overview zoom

- **Finding**: The pool is about 800 m south of the campus centroid, about 16 px at overview zoom. The 30 px chip would cover the pin.
- **Decision**: Anchor the chip at its bottom so it sits above the campus point, which keeps it clear of the pin. Verify by screenshot and with a bounding-box overlap test.

## R7. How "real use" is tested

- **Decision**: `tests/explore.mjs` drives the page like a visitor and saves numbered screenshots that I review by eye:
  - **Desktop**: overview → campus → click every pin → drag, rotate and wheel with the card open → click a building → rapid pin clicks → tour → filters.
  - **Phone**: list → show on map → sheet → drag → close.
- Measurable parts become checks in `tests/map.spec.mjs`: pin drift, drag and wheel with the card open, building click, rapid clicks, chip/pin overlap.
