# Data Model: Interactive Experience Map

Source: `data/experience.js` → `window.EXPERIENCE_DATA = { categories, campus, places, online }`
(`campus` = FIU MMC centroid, used only for the zoomed-out campus chip, never as a pin).
Experiences may carry `related` (id of another experience) for cross-links such as Pinecrest ↔ PG6.

## Category

| Field | Type | Rules |
|---|---|---|
| id | string | one of `research, study, opensource, project, hackathon, teaching, career, work` |
| label | string | uppercase display label |
| color | string | hex, neon family, distinct from the other seven |

## Place (a pin)

| Field | Type | Rules |
|---|---|---|
| id | string | kebab-case, unique |
| name | string | building / venue name |
| area | string | public location label (campus or street-level business address); never a residence |
| lat, lon | number | from Nominatim (see research R3); 6+ decimals |
| geo | string | provenance: query + OSM object, or "manual: reason" |
| campus | `"fiu-mmc"` \| null | FIU pins hide below zoom 14 behind the campus chip |
| experiences | Experience[] | ≥ 1; > 1 means grouped building pin |

## Experience

| Field | Type | Rules |
|---|---|---|
| id | string | kebab-case, unique across all places; used for deep links |
| title | string | e.g. "SyLab, Systems Research Laboratory" |
| room | string? | e.g. "INV 302", "PG6 114" |
| role | string | |
| category | Category.id | |
| start | `YYYY-MM[-DD]` | sort key |
| end | `YYYY-MM[-DD]` \| `"present"` | ≥ start |
| dates | string | display text exactly as given by the user |
| blurb | string | first person |
| links | {label, href}[]? | public URLs only |
| attachments | {label, issued, href}[]? | e.g. certificates |

Derived: `timeline` = all experiences sorted by `start` (ties by `end`), filtered by enabled
categories. A place is visible if any of its experiences' categories are enabled; its marker color
is the category of its first visible experience; badge = number of visible experiences when > 1.

## OnlineItem

| Field | Type | Rules |
|---|---|---|
| title, provider, dates | string | |
| links | {label, href}[]? | verify / PR links |
| note | string? | one line |

No lat/lon; never rendered on the map.

## Validation (enforced by tests)

- 12 places, 13 experiences, 3 online items.
- Every experience id unique; every category valid.
- Place ids MUST equal the allow-list: case, green-library, innovation-1, graham-center, pg6,
  ocean-bank, business, pinecrest-prep, ktmb, riviera, milams, orangetheory.
- Page text MUST NOT contain the charter operator's name or words like "home", "house" or
  "neighborhood" as place labels.
- No FIU place equals the MMC centroid (25.75539, -80.37628) within 50 m.
- No place lies at FIU Biscayne Bay Campus (~25.910, -80.139) within 2 km.
