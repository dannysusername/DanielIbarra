# Feature Specification: 3D Experience Map, Plain Voice and High School

**Feature Branch**: `claude/awesome-ride-5iab2i` (spec dir `002-map-3d-plain-voice`)

**Created**: 2026-12-13

**Status**: Clarified

**Input**: User description: "Reduce the amount of text; some text is unnecessary (e.g. 'No pin for
these: they happened in a browser tab'). I want my page to be simple along with the app. Remove text
that is unnecessary to read. I hate the way AI sounds, it's corny and goofy (e.g. 'two years of
staying calm, staying alert and owning a responsibility'). Humanize it using my style: 'My first job
here I learned about customer service, being on time and working with a team. I gained experience in
maintaining a businesses needs and working with managers to operate the pool smoothly. I learned how
to build inter personal relationships with club members.' Add Christopher Columbus High School: a
programming course, Blue Missions in the Dominican Republic, athlete at MACM (Metro Aquatic Club of
Miami), 1210 SAT, 3.5+ GPA, Bright Futures Medallion scholarship at FIU. Use the info file in my
private tailoring-application repo. Make the map 3D to see the actual buildings. Deploy to the site."

## Clarifications

### Session 2026-12-13

Daniel gave full approval overnight, so each question was answered with the recommended option.

- Q: Keep Dr. Raju Rangaswami's name on the SyLab card, given the registry note from 2026-09-28
  asking to leave it off? → A: Keep it. Today's brief (2026-12-13) supplies the sentence with the
  name, and it is newer than the registry note, which was about the OURS organization card. Flagged
  in the final report so Daniel can remove it with a one-word edit.
- Q: Should high school get its own category? → A: Yes, `HIGH SCHOOL` with a new amber-white color,
  so filters can show or hide it.
- Q: Which buildings get a glowing extrusion? → A: Places whose Nominatim result is an OSM building
  way (FIU buildings, Columbus, Milam's if a building). Address points and the airport get a pin only.
- Q: How tall is an extruded footprint when OSM has no height? → A: Use OSM `height` or
  `building:levels` × 3.5 m; otherwise 12 m.
- Q: Should swimming and Blue Missions get pins? → A: No. They go in the Columbus card (privacy: the
  MACM practice pool for 2016–2020 is not confirmed, and a trip abroad would zoom the map out of Miami).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Read entries that sound like Daniel (Priority: P1)

A recruiter opens a card and reads two or three plain sentences in Daniel's voice: what he did and
what he learned. Nothing sounds like marketing or AI.

**Why this priority**: Content credibility is the reason the page exists.

**Independent Test**: Run the voice check over every blurb and all visible UI text; zero flags.
Daniel's own Riviera text appears with only spelling/grammar fixes.

**Acceptance Scenarios**:

1. **Given** any card, **When** it is read, **Then** it contains no em/en dashes in prose, no
   "not X but Y", no aphorisms, and none of the flagged AI words.
2. **Given** the Riviera card, **Then** it uses Daniel's own sentences.

---

### User Story 2 - A simpler page (Priority: P1)

The map page and the home teaser show only what a visitor needs: title, filters, places, cards,
timeline controls. No ledes, taglines, captions or decorative readouts.

**Independent Test**: Compare visible text before/after: the removed items (sidebar lede, online
callout lede, coordinate HUD, card kicker lines, teaser paragraph and stat tiles, "use ← →" hint)
are gone; every remaining control still has an accessible name.

**Acceptance Scenarios**:

1. **Given** the map page, **When** it loads, **Then** the sidebar shows a short title, the filter
   chips, the places list and the online list, with no explanatory paragraphs.
2. **Given** the home page teaser, **Then** it shows a heading, a one-line description at most, the
   preview and one button.

---

### User Story 3 - See the real buildings in 3D (Priority: P2)

The visitor sees Miami in 3D: buildings are extruded from map data, the camera tilts when flying to
a place, and the pinned building itself glows in its category color so it stands out.

**Independent Test**: Fly to Innovation 1 or CASE; the camera is pitched, surrounding campus
buildings are extruded, and the pinned building's footprint is highlighted. Drag with right mouse
/ two fingers to rotate and tilt.

**Acceptance Scenarios**:

1. **Given** a place with a building footprint, **When** selected, **Then** the camera flies to it
   pitched (about 55°) and its footprint is extruded in its category color.
2. **Given** a device without WebGL, **When** the page loads, **Then** the list view works and a
   short notice says the 3D map can't run on this device.
3. **Given** reduced motion, **Then** camera moves jump instead of flying.

---

### User Story 4 - High school on the map (Priority: P2)

Christopher Columbus High School appears as a pin with its dates, academics, swimming and service.

**Acceptance Scenarios**:

1. **Given** the Columbus pin, **Then** its card shows Aug 2016 – May 2020, the CS electives where
   Daniel was introduced to programming, 3.5 GPA, 1210 SAT, the Bright Futures Medallion
   Scholarship, swimming for MACM and Columbus, and Blue Missions service in the Dominican Republic.
2. No pin is added for a MACM practice pool or for the Dominican Republic.

### Edge Cases

- Vector tile, style or font host down: pins, cards, list and filters still work; a notice says the
  map is unavailable.
- Places whose footprint is unknown (address points, the airport) get a pin without an extrusion.
- Visitor rotates/tilts the map, then presses Reset: view returns to north-up overview.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: All blurbs MUST be rewritten in Daniel's voice (Constitution VI), keeping every fact
  from the first version; the Riviera blurb MUST use Daniel's own text.
- **FR-002**: Facts MUST match the career-sync registry in `dannysusername/job-workflow`
  (`skills/career-sync/registry.json`) where the two overlap.
- **FR-003**: Remove nonessential UI copy listed in User Story 2 from the map page and teaser.
- **FR-004**: The map MUST render 3D extruded buildings from vector map data, with pitch and rotation.
- **FR-005**: Pinned buildings with a known OSM footprint MUST be extruded in their category color.
- **FR-006**: Selecting a place MUST fly the camera to it with pitch; Reset MUST return north-up.
- **FR-007**: Without WebGL the page MUST fall back to the list with a notice.
- **FR-008**: Add a Christopher Columbus High School pin and card (User Story 4), geocoded with
  Nominatim, with a new category for high school.
- **FR-009**: The home page education section and other sections are unchanged except the teaser.
- **FR-010**: Everything from feature 001 keeps working (filters, timeline, tour, list, deep links,
  grouping, privacy allow-list, zero console errors).
- **FR-011**: Voice and UI-text rules MUST be enforced by the automated tests.

### Key Entities

- **Footprint**: a building polygon for a pinned place (from OSM via Nominatim), with a height.
- Place, Experience, Category, OnlineItem: as in feature 001, plus a `highschool` category.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Zero voice-check flags across all data text and visible UI strings.
- **SC-002**: Visible text on the map page at load is at least 40% shorter than v1 (word count of
  the sidebar header + callout + HUD + timeline hint + card chrome).
- **SC-003**: At campus zoom, at least 7 pinned buildings are visibly extruded and highlighted.
- **SC-004**: Zero console errors on home and map pages; all feature 001 checks still pass.

## Assumptions

- Daniel's voice: plain, first-person, "I learned / I gained experience in / I built"; spelling
  and grammar fixes to his own sentences are acceptable.
- "3.5+ GPA" is shown as "3.5 GPA" (the registry value).
- The Green Library entry keeps Daniel's "2022 – present" (time at the library); the registry's
  FIU degree dates (Aug 2020 – expected Fall 2027) are not shown on the map.
- The registry says Daniel asked to leave the SyLab professor's name off (2026-09-28), but today's
  blurb names Dr. Raju Rangaswami. Kept (see Clarifications).
- Map data: OpenFreeMap (keyless, OpenStreetMap data, OpenMapTiles schema with building heights).
