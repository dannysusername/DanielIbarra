# Feature Specification: Map fixes from real use

**Feature Branch**: `claude/awesome-ride-5iab2i`

**Created**: 2026-12-13

**Status**: Clarified

**Input**: User description: "MACM is Tamiami pool next to FIU in Tamiami Park. The Columbus building you picked is the wrong one. The pins are all bugged out because of the 3D map and moving around with the info tiles gets buggy. Do extensive testing and make sure everything works, confirm building locations by looking at pictures. Use the site and click around the map in 3D mode like a real user. Run the Spec Kit workflow, then deploy."

## Clarifications

### Session 2026-12-13

- Q: Which category does MACM go under? → A: The existing HIGH SCHOOL category. It was his swim club during high school, and a separate category for one entry adds a chip and more text.
- Q: Where does the card sit on desktop? → A: A panel docked to the top-left of the map area, about 360 px wide and at most the map's height minus the timeline. The camera shifts the selected building into the uncovered right part.
- Q: Does the pin sit on the ground or on the roof of the highlighted building? → A: On the ground at the building's center, as now. With pins in the right place, a ground pin reads as the building's base.
- Q: What happens to the card while the map moves? → A: Nothing. It stays open and in place until the visitor closes it, selects another place, or hides the place with a filter.
- Q: How do the two old Columbus outline sets change? → A: Remove both (St. Brendan Church and St. Brendan's school). Highlight the outlined Columbus buildings next to the Explorers field (OSM ways 264127052 and 640548563).

## Observed problems (hands-on session on the live site, 2026-12-13)

- P1. Every pin is drawn lower than its building, and the error grows down the list: the 1st pin is exact, the 6th is 140 px off, the 13th 336 px off. In the FIU campus view some pins land on the wrong building or under the zoom buttons, where they can't be clicked.
- P2. The info card is attached to the ground point and floats over the middle of the map. It covers the building it describes. Dragging on it selects card text instead of moving the map, and the mouse wheel scrolls the card instead of zooming. As the map moves, the card moves, clips at the edges and jumps when it is re-opened after a fly.
- P3. The Columbus pin sits on St. Brendan Church (SW 32nd St and 87th Ave), and the highlighted south-row buildings belong to St. Brendan's parish school.
- P4. MACM has no place. Daniel trained at the Tamiami Park pool, next to FIU.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Pins sit on their buildings (Priority: P1)

A visitor sees each pin on the building it names, at every zoom, tilt and rotation, and can click every pin.

**Why this priority**: Wrong pins make the whole map untrustworthy.

**Independent Test**: For every pin, compare where it is drawn with where its coordinate projects on screen, at overview, campus, tilted and rotated views.

**Acceptance Scenarios**:

1. **Given** any view, **When** the map is idle, **Then** every pin is within 2 px of its coordinate's screen position.
2. **Given** the FIU campus view, **When** the visitor clicks each of the 7 FIU pins, **Then** each one opens its own card.
3. **Given** the map is rotated 90° and tilted 60°, **When** the visitor clicks a pin, **Then** it opens the right card.

---

### User Story 2 - The card stays out of the way (Priority: P1)

A visitor opens a place and can keep moving around the map (drag, rotate, tilt, zoom) while reading its card. The card never covers the building it describes.

**Why this priority**: This is the "moving around with the info tiles is buggy" complaint.

**Independent Test**: Open a card, then drag, right-drag rotate, wheel zoom and pinch on the map. The map moves; the card stays readable and still shows the same place.

**Acceptance Scenarios**:

1. **Given** a card is open on desktop, **When** the visitor drags anywhere on the map, **Then** the map pans and no card text is selected.
2. **Given** a card is open, **When** the visitor zooms with the wheel over the map, **Then** the map zooms.
3. **Given** a card is open, **When** the camera flies to the place, **Then** the selected building is visible and not covered by the card.
4. **Given** a phone, **When** a place is selected, **Then** the card appears as a sheet at the bottom that can be closed, and the building stays visible above it.
5. **Given** a card is open, **When** the visitor clicks another pin or a highlighted building, **Then** the card switches to that place without flicker or a second card.
6. **Given** a card is open, **When** the visitor presses Esc or ×, **Then** it closes and the pin is no longer active.

---

### User Story 3 - The right buildings (Priority: P1)

Columbus points at Columbus, and the MACM entry points at the Tamiami Park pool. Every other pin is re-checked against satellite photos.

**Why this priority**: The user named both mistakes directly.

**Independent Test**: For each place, a satellite image with the pin and highlighted outline drawn over it shows the right building.

**Acceptance Scenarios**:

1. **Given** the Columbus card, **When** the visitor looks at the map, **Then** the pin and highlight are on the Columbus buildings beside the Columbus Explorers field, not on St. Brendan Church or St. Brendan's school.
2. **Given** the map, **When** the visitor opens MACM, **Then** the pin is on the Tamiami Park pool and the card names Metro Aquatic Club of Miami.

---

### User Story 4 - Clicking a building works like clicking its pin (Priority: P2)

A visitor clicks a glowing building and gets that place's card.

**Independent Test**: Click the middle of each highlighted footprint in the campus view.

**Acceptance Scenarios**:

1. **Given** a highlighted building, **When** it is clicked, **Then** that place is selected. The pointer shows a hand over it.

### Edge Cases

- A pin hidden by a filter while its card is open: the card closes.
- The visitor drags during the fly animation: the fly stops, and the card still opens for the place that was selected.
- The visitor clicks pins quickly one after another: only the last card is shown.
- The window is resized or rotated (phone) with a card open: the card stays usable.
- The tour runs while the visitor drags: the tour stops.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Each pin MUST be drawn at its own coordinate, independent of the other pins.
- **FR-002**: The place card MUST be shown in a panel docked to the top-left of the map (desktop) or as a bottom sheet (phones), not attached to a ground point. It stays put while the map moves.
- **FR-003**: When a place is selected, the camera MUST frame the building in the part of the map the card does not cover.
- **FR-004**: The map MUST stay fully draggable, rotatable and zoomable while a card is open.
- **FR-005**: Clicking a highlighted building MUST select its place.
- **FR-006**: Columbus MUST point at the Columbus buildings next to the Columbus Explorers field (source: Apple Maps place point and satellite imagery); St. Brendan buildings MUST NOT be highlighted.
- **FR-007**: A MACM entry in the HIGH SCHOOL category MUST exist at the Tamiami Park pool (11201 SW 24th St), with Metro Aquatic Club of Miami named in the card.
- **FR-008**: Every place MUST be checked against a satellite image, and the result recorded in research.
- **FR-009**: The privacy rules still hold (no home, neighborhood or family address; nothing at Biscayne Bay Campus; the charter company stays unnamed).
- **FR-010**: Automated checks MUST cover pin position against coordinates, dragging and zooming with a card open, building click, and rapid pin clicks.

### Key Entities

- **Place**: gains MACM / Tamiami Park Pool; Columbus coordinates change.
- **Footprint**: Columbus outlines replaced; the Tamiami pool bathhouse added.

## Success Criteria *(mandatory)*

- **SC-001**: 100% of pins within 2 px of their true screen position in every tested view (overview, campus, tilted 60°, rotated 90°, phone).
- **SC-002**: With a card open, a 200 px drag moves the map by about 200 px, and a wheel zoom changes the zoom, in 100% of trials.
- **SC-003**: Every place passes the satellite check: 14 of 14.
- **SC-004**: Zero console errors during a scripted 3-minute click-around session on desktop and phone.

## Assumptions

- MACM dates are not in Daniel's records; the entry uses his high school years (2016 to 2020) and is flagged in the report.
- Columbus's main academic building in the middle of campus is not outlined in OpenStreetMap, so it can't be extruded. The highlight uses the outlined Columbus buildings next to the field, where Apple Maps puts the school.
- Tamiami Park is a public county park, so pinning its pool does not conflict with the privacy rule.
