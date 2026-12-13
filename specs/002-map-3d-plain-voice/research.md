# Research: 3D Experience Map, Plain Voice and High School

## R1. 3D map engine
- **Decision**: MapLibre GL JS 5.24.1, vendored in `vendor/maplibre/` (~1.1 MB min, ~300 KB gzip).
- **Rationale**: WebGL vector map with `fill-extrusion` (3D buildings), pitch/bearing camera, `flyTo`
  with pitch, DOM markers and popups (keeps the v1 neon pin/card CSS). Verified in headless
  Chromium with SwiftShader on 2026-12-13.
- **Alternatives**: Leaflet + OSM Buildings plugin (pseudo-3D, no camera tilt, unmaintained);
  CesiumJS (photoreal 3D Tiles need a Google/Cesium ion key; 3+ MB).

## R2. Map data
- **Decision**: OpenFreeMap `dark` style (`tiles.openfreemap.org/styles/dark`), keyless,
  OpenMapTiles schema; `building` layer has `render_height`/`render_min_height`. The style is
  fetched at runtime and recolored in code (background `#07070d`, roads/water toward the site's
  blue-black, labels dimmed); a `fill-extrusion` layer is added for buildings from zoom 13.
- **Alternatives**: Esri raster (v1; flat only, no 3D); MapTiler/Stadia/Mapbox (API key).

## R3. Pinned-building highlight
- **Decision**: `data/footprints.js` holds OSM polygons for the 14 building ways of 9 pinned places,
  fetched via Overpass (`way(id:…); out geom`). Rendered as a second `fill-extrusion` layer in the
  category color, slightly taller than the base building (heights read from the vector tiles'
  `render_height`, see table). Active place's footprint is brighter; others dimmed.
- Point-in-polygon checks: CASE, Innovation 1 (way 1288079720), Pinecrest Prep (way 435584129) and
  Milam's (way 639822398) contain their pins. Riviera (1155 Blue Rd) and Orangetheory (7396 SW 40th
  St) address points fall in no mapped building → pin only. KTMB → pin only (aerodrome area).

| Place | OSM ways | Height used |
|---|---|---|
| CASE | 112682385 | 12.5 m (no OSM height; estimate) |
| Green Library | 112681081 | 12.5 m (a 30 m tower part shows above) |
| Innovation 1 | 1288079720 | 21.5 m (six stories per FIU) |
| Graham Center | 112682396 | 12.5 m |
| PG6 | 112781054 | 26.5 m (7 levels) |
| Ocean Bank Convocation Center | 112681024 | 15.5 m |
| College of Business | 112681031 | 8.5 m |
| Christopher Columbus HS | 435807717 (main), 264127005, 972097806/808/810 | 15.5 m / 5.5 m |
| Pinecrest Prep | 435584129 | 10.5 m |
| Milam's Markets | 639822398 | 12.5 m |

## R4. Christopher Columbus High School location
- Nominatim `Christopher Columbus High School, Miami` → node 358729811 (25.7412541, -80.3360468),
  3000 SW 87th Ave. The node sits between buildings; the pin uses the area centroid of the main
  school building, way 435807717 (25.7407261, -80.3364759, 15 m tall).
- MACM (Metro Aquatic Club of Miami) currently lists Miami Dade College Kendall and Tropical Estates
  Park; the 2016–2020 pool is unconfirmed and a neighborhood park conflicts with Constitution III →
  no pin. Blue Missions (Dominican Republic) → in the Columbus card, no pin.

## R5. Facts source
- `dannysusername/job-workflow` → `skills/career-sync/registry.json` (education, experience,
  organizations) and `skills/tailor-application` voice rules + `assets/voicecheck.py`.
- Columbus: Aug 2016 – May 2020, 3.5 GPA, SAT 1210, Bright Futures Medallion Scholar, competitive
  swimmer for MACM and CCHS (district champions several years running, state qualifier, top 10 at
  regionals), 100+ community service hours through Blue Missions, CS electives where he was
  introduced to programming, 12 college credits via Barry/St. Thomas.
- Riviera, Milam's, Orangetheory details from the registry bullets (CPR/AED is historical: not shown).

## R6. Voice
- Rules from the tailor-application skill: plain verbs, no em/en dashes in prose, no "not X but Y",
  no aphorisms or crafted lines, no AI words. Tests port voicecheck's regexes to JS and run them on
  every blurb, title and visible UI string.

## R7. WebGL fallback
- `maplibregl.supported()` is removed in v5; detect with a throwaway canvas `getContext('webgl2'||'webgl')`.
  No WebGL → list view, map toggle hidden, notice. Map style fetch failure → notice, list still works.
