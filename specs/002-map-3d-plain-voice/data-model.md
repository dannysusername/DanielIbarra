# Data Model delta (feature 002)

Base model: [001 data-model](../001-experience-map/data-model.md).

- **Category** += `{ id: "highschool", label: "HIGH SCHOOL", color: "#ffe9a8" }` (9 total).
- **Place** += `columbus` (Christopher Columbus High School, 3000 SW 87th Ave; 25.7407261, -80.3364759).
  Allow-list becomes 13 ids. `campus` stays null.
- **Experience** += `columbus-hs` (Aug 2016 – May 2020). `facts?: string[]` (short lines such as
  "SAT 1210") rendered as a compact list in the card. Total 14 experiences.
- **Footprint** (new, `window.EXPERIENCE_FOOTPRINTS`, GeoJSON FeatureCollection): properties
  `place` (Place.id), `osm` ("way/<id>"), `height` (m), `hsrc` (provenance). Several features may
  share a place (Columbus). Places without footprints are allowed.
- All `blurb`/`title`/`role`/`facts` strings MUST pass the voice rules (Constitution VI).
