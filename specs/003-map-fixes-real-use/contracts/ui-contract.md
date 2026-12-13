# UI contract (delta from 002)

## Place panel (replaces the map popup)

| Element | Selector | Behavior |
|---|---|---|
| Panel | `#xm-card` (`.xm-panel`, `role="region"`, `aria-label` = place name) | Hidden until a place is selected. Stays open while the map moves |
| Close | `.xm-panel__close` | Closes the panel and clears the active pin; Esc does the same |
| Card body | `.xm-card` inside the panel | Same content as before (`.xm-card__exp`, `.xm-card__rel`, links, facts) |

- **Desktop (>760 px)**: top-left of the map stage, 360 px wide, max height down to the timeline, scrolls inside.
- **Phones**: bottom sheet above the timeline, max 45% of the stage height.
- **Map input**: dragging, wheel and pinch on the map are never captured by the panel outside its own box.

## Map

| Action | Result |
|---|---|
| Click a pin | Select its place: the panel opens at once, then the camera flies with padding so the building sits in the uncovered area |
| Click a highlighted building (`xm-fp` layer) | Same as clicking its pin; pointer cursor on hover |
| Drag, rotate or zoom with the panel open | The map moves; the panel stays |
| Select another place during a fly | The fly is replaced; the panel shows the new place; never two panels |

## Pins

- `.xm-pin` is a `maplibregl-marker`; its screen center equals `map.project([lon, lat])` within 2 px.
- The campus chip `.xm-campus` is anchored at its bottom edge.

## Test hook

`window.__xm = { map, ready, selected }`, where `selected` is the current place id.
