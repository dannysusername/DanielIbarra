# Feature Specification: Interactive Experience Map

**Feature Branch**: `claude/awesome-ride-5iab2i` (spec dir `001-experience-map`)

**Created**: 2026-12-13

**Status**: Clarified

**Input**: User description: "Add an interactive experience map to my portfolio site. A map section or
page visitors can explore with a dark tile style that fits the site. Each pin opens a card with the
place, dates, role and a short first-person blurb. Category filters or a timeline, smooth fly-to
between pins, a list view on mobile. Group pins that share a building. Real building-level
coordinates from OpenStreetMap Nominatim for every place, especially each FIU building, so pins
don't stack on the campus center. A small 'learned online' callout for non-map items. Never pin my
home, my neighborhood or any family address." Followed by 13 places (SyLab/CASE, Green Library,
INV 302 class, INIT Build Demo Day, ShellHacks 2025, Pinecrest Preparatory Academy, Tech Station
PG6, FIU Career Expo, FIU Tech Talent Summit, Miami Executive Airport, Riviera Country Club,
Milam's Markets on Bird Road, Orangetheory Fitness on Bird Road) and 3 online items (Helsinki Java
MOOC I & II, AWS Academy Cloud Foundations, BoxLang LSP pull request).

## Clarifications

### Session 2026-12-13

The user asked not to be asked questions, so each question was answered with the recommended option.

- Q: Should the map be a section of the long home page or its own page? → A: Its own page
  (`/map.html`) with the full experience, plus a compact teaser section and nav link on the home
  page. Rationale: a full-height map with filters, timeline and list is too heavy for the
  single-page scroll, and `index.html` is generated, so small hook edits are safer.
- Q: Should the Tech Station (PG6) IGNITE training be its own pin? → A: Yes, its own pin at Parking
  Garage 6 on campus, cross-referenced from the Pinecrest card ("trained at Tech Station, PG6").
  Rationale: it is a real distinct place on campus and shows the IGNITE story end to end.
- Q: Category filters, a timeline, or both? → A: Both: category chips plus a chronological timeline
  rail with previous/next and arrow-key control. Rationale: filters answer "what", the timeline
  answers "how it grew".
- Q: Where does the FIU Tech Talent Summit pin go with no known room? → A: At the College of
  Business complex (geocoded), labelled "College of Business area" so it is not presented as a
  specific room.
- Q: How should the map behave if the tile server is unreachable? → A: Keep pins, cards and list
  working over the site's dark grid background and show a one-line "map tiles unavailable" notice.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Explore where Daniel has worked and studied (Priority: P1)

A recruiter on a laptop opens the experience map from the portfolio nav. They see a dark map of
Miami with glowing pins colored by category. Clicking a pin opens a card showing the place, the
dates, Daniel's role and a short first-person blurb.

**Why this priority**: This is the feature. Without pins and cards nothing else matters.

**Independent Test**: Open the map page, click each pin, confirm each card shows the right place,
dates, role and blurb.

**Acceptance Scenarios**:

1. **Given** the map page has loaded, **When** the visitor looks at it, **Then** every place in the
   data set is visible within the initial view as a pin, a building group, or the "FIU MMC" campus
   chip that expands to separate building pins.
2. **Given** a pin, **When** the visitor clicks or presses Enter on it, **Then** a card opens with
   place name, dates, role, category and blurb.
3. **Given** two entries in the same building (INV 302 class and INIT Build Demo Day), **When**
   the visitor opens that building's pin, **Then** one card lists both entries.
4. **Given** the FIU campus, **When** zoomed to campus level, **Then** CASE, Green Library,
   Innovation 1, PG6, Ocean Bank Convocation Center and the College of Business area are separate
   pins at their own buildings, not stacked at one point.

---

### User Story 2 - Jump between experiences by category or time (Priority: P2)

The visitor filters to just "teaching" or "work", or steps through a timeline from 2020 to today,
and the map flies smoothly to each place.

**Why this priority**: Turns a static map into a story of Daniel's path; key to the "explore" feel.

**Independent Test**: Toggle each category filter and confirm only matching pins remain; press
"next" on the timeline and confirm the map animates to the next place in date order and opens it.

**Acceptance Scenarios**:

1. **Given** all categories on, **When** the visitor turns off all but "work", **Then** only work
   pins are shown and the map fits them.
2. **Given** the timeline, **When** the visitor presses next/previous (buttons or arrow keys),
   **Then** the map flies to the next/previous entry in chronological order and opens its card.
3. **Given** reduced-motion preference, **When** moving between pins, **Then** the map jumps
   without a long animation.

---

### User Story 3 - Read it on a phone (Priority: P2)

A visitor on a phone gets a list view of all experiences (grouped, filterable) and can switch to
the map. Tapping a list item shows it on the map.

**Why this priority**: Many recruiters open portfolios on phones; maps are clumsy there.

**Independent Test**: At 390px width, the page defaults to the list; each entry shows place,
dates, role and blurb; "show on map" switches to the map focused on that place.

**Acceptance Scenarios**:

1. **Given** a viewport 760px wide or narrower, **When** the page loads, **Then** the list view is shown first
   and a toggle switches between list and map.
2. **Given** the list, **When** the visitor taps "show on map" on an entry, **Then** the map view
   opens, flies to that place and opens its card.

---

### User Story 4 - See what was learned online (Priority: P3)

Next to the map, a small "learned online" callout lists items that have no physical place.

**Why this priority**: Rounds out the story without polluting the map.

**Independent Test**: The callout shows the Helsinki Java MOOC (I & II, Mar–Apr 2024), AWS Academy
Cloud Foundations (Sep 2026) and the BoxLang LSP pull request, none of which has a pin.

**Acceptance Scenarios**:

1. **Given** the map page, **When** it loads, **Then** the callout lists the three online items with
   dates, and none of them appears on the map.

---

### Edge Cases

- Map tiles fail to load (offline, tile host down): pins, cards, list and filters still work over a
  plain dark background, and a short notice says the map tiles are unavailable.
- Mapping library fails to load or JavaScript is disabled: a static, readable list of all
  experiences is still present in the page.
- All category filters turned off: the map shows no pins and a message offers "show all".
- A deep link to a specific place (e.g. `map.html#shellhacks-2025`) opens with that place focused.
- Window resized across the mobile breakpoint: the view switches cleanly without a reload.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The site MUST offer an experience map reachable from the main navigation (desktop and
  mobile menus) and from a teaser on the home page.
- **FR-002**: The map MUST use a dark basemap consistent with the site's neon-on-black style.
- **FR-003**: Each place MUST appear as a pin colored by category; categories are research, study,
  open source, project, hackathon, teaching, career, work.
- **FR-004**: Opening a pin MUST show a card with place, address-level location label, dates, role,
  category and first-person blurb; the Green Library card MUST also list the FIU Blockchain (Dec
  2022) and Cryptocurrencies (May 2023) certificates.
- **FR-005**: Entries sharing a building MUST share one pin whose card lists all entries in it.
- **FR-006**: Coordinates MUST be building-level and come from OpenStreetMap Nominatim (with the
  query and result recorded), with any manual correction documented.
- **FR-007**: Visitors MUST be able to filter by category, and step through a chronological
  timeline with previous/next controls; moving between pins MUST animate smoothly (fly-to).
- **FR-008**: On narrow screens the experience MUST default to a list view with a map toggle.
- **FR-009**: A "learned online" callout MUST list the three online items and they MUST NOT be pinned.
- **FR-010**: The map MUST NOT show Daniel's home, neighborhood or any family address, and MUST NOT
  name the charter operator at Miami Executive Airport.
- **FR-011**: Nothing MUST be pinned at FIU's Biscayne Bay Campus.
- **FR-012**: All controls MUST be keyboard operable and labelled for assistive technology.
- **FR-013**: The home page and the map page MUST load with zero console errors.
- **FR-014**: The map MUST live on its own page (`/map.html`); the home page MUST get a compact
  "experience map" teaser section linking to it.
- **FR-015**: The Tech Station (PG6) IGNITE training entry MUST be its own pin at Parking Garage 6,
  and the Pinecrest card MUST reference it.
- **FR-016**: The page MUST offer both category filters and a chronological timeline; the two
  combine (the timeline steps only through entries in enabled categories).
- **FR-017**: If basemap tiles fail, pins, cards, list and filters MUST keep working and a one-line
  notice MUST say the map tiles are unavailable.

### Key Entities

- **Place**: a physical building with a name, location label, latitude/longitude, geocode source,
  and one or more experiences.
- **Experience**: an entry at a place with title, role, start/end dates (sortable), display date
  text, category, blurb, optional attachments (certificates, links).
- **Category**: id, label, color.
- **Online item**: title, provider, dates, optional link; never has coordinates.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A first-time visitor can open any experience's card within 2 interactions from the map
  page (click pin → card, or click list item).
- **SC-002**: At FIU campus zoom, no two different buildings' pins overlap; every FIU pin is within
  60 m of its building's footprint centroid.
- **SC-003**: The map page is fully interactive in under 3 seconds on a typical broadband connection
  and works at 360px width with no horizontal scrolling.
- **SC-004**: Zero console errors on the home page and the map page in a headless Chromium run.
- **SC-005**: 100% of the 13 provided places and 3 online items are represented exactly once (with
  the PG6 entry pinned at its own building).

## Assumptions

- Visitors are recruiters, engineers and classmates on modern browsers; IE is out of scope.
- The dark basemap is Esri's World Dark Gray Canvas (keyless, attribution required; CARTO now
  needs an API key, see research R2); tiles are the only third-party runtime request.
- Dates in the future relative to some readers (e.g. Apr 2027 poster) are shown as given.
- "Present" entries (Green Library, Miami Executive Airport) are sorted as ongoing.
- The FIU Tech Talent Summit's exact room is unknown; the pin goes at the College of Business
  complex as described.
- Milam's Markets and Orangetheory Fitness on Bird Road are identified by geocoding; the result
  that is actually on Bird Road (SW 40th St) is used.
