# Data model (delta from 002)

## Place changes

| id | Field | Old | New |
|---|---|---|---|
| columbus | lat, lon | 25.7407261, −80.3364759 (St. Brendan Church) | inside OSM way 264127052, beside the Explorers field |
| riviera | lat, lon | 25.7269764, −80.2744078 (Blue Road) | 25.727893, −80.27484 (club pool) |
| orangetheory | lat, lon | 25.7329764, −80.3148645 (parking lot) | 25.7325226, −80.3147442 (Bird 74 Plaza, west end) |

## New place

```
tamiami-pool
  name: "Tamiami Park Pool"
  area: "Tamiami Park · 11201 SW 24th St, Miami, FL"
  lat/lon: center of OSM pool 112775390
  campus: null
  experiences:
    macm-swim
      title: "Metro Aquatic Club of Miami (MACM)"
      role: "Competitive swimmer"
      category: highschool
      start: 2016-08, end: 2020-05, dates: "2016 – 2020"
      blurb: first person, plain voice
      links: SwimCloud rankings
```

Counts after the change: 14 places, 15 experiences, 9 categories, 3 online items.

## Footprints (`data/footprints.js`)

Feature properties stay `{place, osm, height, hsrc}`.

| Place | Change |
|---|---|
| columbus | Remove 435807717 (St. Brendan Church) and 264127005, 972097806, 972097808, 972097810 (St. Brendan). Add 264127052 and 640548563 |
| riviera | Add 956981252 (clubhouse) and 956981251 (pool building) |
| orangetheory | Add 435584288 |
| tamiami-pool | Add 435516652 (bathhouse) |

Validation:
- Every pin is inside or within 15 m of one of its place's outlines.
- No outline belongs to St. Brendan.
