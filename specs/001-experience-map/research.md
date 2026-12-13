# Research: Interactive Experience Map

## R1. Map library

- **Decision**: Leaflet 1.9.4, vendored from npm into `vendor/leaflet/`.
- **Rationale**: ~42 KB gzipped, raster tiles, `flyTo` built in, DOM-based `divIcon` markers that we
  can style with the site's CSS (glow, clipped corners), mature keyboard support for markers.
  Vendoring satisfies Constitution I (no CDN dependency).
- **Alternatives**: MapLibre GL (vector, prettier at fractional zoom, but ~220 KB gzipped plus
  WebGL, and a dark vector style still needs a hosted style/tiles); Google Maps (API key,
  branding clash).

## R2. Dark basemap

- **Decision**: Esri **World Dark Gray Canvas** raster tiles (`World_Dark_Gray_Base` +
  `World_Dark_Gray_Reference` labels in a separate pane), from `server.arcgisonline.com`, native to
  z16 and upscaled to z19. A CSS filter tints them toward the site's blue-black. Attribution:
  Esri, HERE, Garmin, © OpenStreetMap contributors.
- **Rationale**: No API key, dark neutral style, campus building footprints visible at z16.
- **Alternatives tested on 2026-12-13**:
  - CARTO Dark Matter (`basemaps.cartocdn.com`): the original choice, but every tile now returns
    HTTP 200 with an "API KEY REQUIRED" placeholder image, so it can't be used without a CARTO key.
    Found during implementation from the first screenshot.
  - Stadia Alidade Smooth Dark: HTTP 401 without a key.
  - OpenStreetMap standard tiles + CSS invert: HTTP 418 "Access blocked" (tile usage policy).
- **Risk**: Esri may require an ArcGIS key for these legacy tile endpoints in the future. Swapping
  providers is a two-line change in `js/map.js`; the page keeps working with pins over the grid
  background if tiles fail.

## R3. Geocoding (Nominatim) — results

All queries were run on 2026-12-13 against `nominatim.openstreetmap.org/search` (format jsonv2),
1 request/second, generic User-Agent. FIU queries used `viewbox=-80.3880,25.7630,-80.3640,25.7490`
with `bounded=1` (Modesto A. Maidique Campus). The MMC campus centroid returned by Nominatim is
25.75539, -80.37628 — **no FIU pin uses it**.

| Pin id | Query | Result (OSM object) | Lat, Lon used | Notes |
|---|---|---|---|---|
| case | `CASE` (bounded) | Computing, Arts, Sciences and Education — way 112682385 | 25.7589678, -80.3739010 | SyLab |
| green-library | `Green Library` (bounded) | Steven and Dorothea Green Library — way 112681081 | 25.7570983, -80.3737528 | |
| innovation-1 | `800 SW 107th Ave, Miami, FL 33199` | address point 25.7611730, -80.3684930 (on the street) | 25.7606050, -80.3693662 | **Manual correction**: Innovation 1 (opened fall 2025, FIU facilities list: INV1, 800 SW 107 Ave) is not yet named in OSM. Nominatim's address point falls on SW 107th Ave; the pin is moved to the unnamed campus building footprint at that corner (OSM way 1288079720, `building=yes`, check_date 2024-05-30). Nominatim `Innovation 1` / `INV` returned nothing. |
| graham-center | `Ernest R. Graham Center` (bounded) | way 112682396 | 25.7562162, -80.3726972 | ShellHacks 2025 venue per the organizers' Hacker Guide |
| pg6 | `Parking Garage 6` (bounded) | way 112781054 | 25.7599863, -80.3745533 | Tech Station (PG6 114) |
| ocean-bank | `Ocean Bank Convocation Center, Miami` | way (sports_centre) | 25.7569142, -80.3798000 | Career Expo |
| business | `College of Business` (bounded) | College of Business Complex — way 112681031 | 25.7579767, -80.3773620 | Tech Talent Summit; labelled "College of Business area" |
| pinecrest-prep | `Pinecrest Preparatory Academy, Miami` | amenity=school | 25.7295316, -80.4263044 | Matches `14301 SW 42nd St` (25.7295523, -80.4260595) |
| ktmb | `Miami Executive Airport` | aeroway=aerodrome | 25.6481009, -80.4320204 | Operator not named |
| riviera | `1155 Blue Rd, Coral Gables, FL 33146` | address point | 25.7269764, -80.2744078 | Clubhouse/pool side; golf course polygon centroid (25.72587, -80.27660) rejected as less precise |
| milams | `Milam's Market` | shop=supermarket, 5767 SW 40th St | 25.7348316, -80.2884203 | The Bird Road store is at SW 57th Ave (not near the Palmetto). Other Milam's are in Miami Springs, SW 32nd Ave, Pinecrest, Sunny Isles. |
| orangetheory | `7396 SW 40th St, Miami, FL 33155` | address point | 25.7329764, -80.3148645 | The "Orangetheory Fitness – Bird Road" studio (address from its listing). Near SW 74th Ave, i.e. the Palmetto side of Bird Road, not 57th. Not in OSM as a POI; address-level accuracy. |

Minimum spacing between different FIU pins: Green Library ↔ Graham Center ≈ 140 m; CASE ↔ PG6
≈ 130 m — distinct at zoom ≥ 16.

## R4. Grouping pins that share a building

- **Decision**: Data model is Place → Experiences[]. Innovation 1 holds two experiences (CIS 3590
  and INIT Build Demo Day). Its marker shows a "2" badge; the card lists both entries stacked,
  and the timeline/list address each experience but fly to the shared place.
- **Alternatives**: Leaflet.markercluster (clusters by pixel distance, not by building; would
  also merge distinct campus buildings at low zoom, which the user explicitly doesn't want).

## R5. Campus density at low zoom

- **Decision**: No clustering. At zoom < 15 the seven FIU pins collapse visually, so the map
  shows a single "FIU MMC ×7" chip at the campus centroid **only at zoom < 14** that, when
  clicked, flies to campus zoom 17. Individual pins are hidden below zoom 14 and shown at ≥ 14.
- **Rationale**: Clean overview of Miami; still never stacks FIU pins at the center.

## R6. Mobile list view

- **Decision**: `matchMedia('(max-width: 760px)')`. Default view on mobile is LIST; a segmented
  `[ LIST | MAP ]` control switches. "Show on map" in a list item switches to MAP, calls
  `invalidateSize()`, then flies. On desktop the list lives in the sidebar next to the map.

## R7. Failure modes

- Tiles: listen for `tileerror` (note: placeholder images returned with HTTP 200 can't be detected); after 4 errors with zero `tileload`, show a notice. Container
  background is the site grid, so pins remain readable.
- Leaflet missing: `typeof L === 'undefined'` → hide map pane, show list only with a notice.
- No JS: `<noscript>` block plus a static fallback list generated into `map.html` from the data
  file (`tools/build-static-list.mjs`, run manually when data changes; not needed at runtime).

## R8. Testing approach

- Playwright (pre-installed Chromium) script `tests/map.spec.mjs` run with `node`: loads home and
  map pages via the local `serve`, asserts zero console errors/page errors, pin count, card
  contents, filter behaviour, timeline next, deep link, mobile list default, privacy checks
  (no forbidden strings), and saves desktop/mobile screenshots.
