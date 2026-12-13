# UI Contract: `/map.html`

## URLs

| URL | Behaviour |
|---|---|
| `/map.html` | Overview fitted to all visible places (desktop: map + sidebar; ≤ 760 px: list view) |
| `/map.html#<experience-id>` | Opens with that experience's place focused and its card open (mobile: map view) |
| `/#experience-map` | Home page teaser section |

Selecting a pin/list item/timeline step updates the hash with `history.replaceState` (no history
spam, no scroll jump).

## Controls (all keyboard reachable)

| Control | Selector | Behaviour |
|---|---|---|
| Category chip | `.xm-chip[data-cat]` (`aria-pressed`) | Toggle category; map fits remaining pins; timeline/list re-filter |
| All / none | `#xm-all` | Re-enable all categories |
| Timeline prev / next | `#xm-prev`, `#xm-next` | Step chronologically; fly to place; open card |
| Tour | `#xm-tour` (`aria-pressed`) | Auto-advance every 4.5 s; stops on any user interaction |
| Timeline dot | `.xm-dot[data-id]` | Jump to that experience |
| Keyboard | `←` / `→` on page (not in inputs) | Same as prev/next |
| View toggle (mobile) | `#xm-view-list`, `#xm-view-map` | Switch list ↔ map |
| List item | `.xm-item[data-id]` button "Show on map" | Fly to place, open card (switches to map on mobile) |
| Marker | `.xm-pin` (Leaflet marker, focusable) | Open card |
| Campus chip | `.xm-campus` | Visible at zoom < 14; flies to fit the FIU buildings (max zoom 16.75) |
| Reset view | `#xm-reset` | Fit all visible places |

## Card (Leaflet popup, class `xm-card`)

Header: place name + area. For each experience at the place (grouped when > 1): category tag,
title (+ room), role, dates, blurb, optional links/attachments. FIU entries show "FIU MMC".

## Status messages (`#xm-status`, `role="status"`)

- "Map tiles unavailable — pins and cards still work."
- "No categories selected." + "show all" button.
- "Map failed to load — showing the list."
