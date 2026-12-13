# UI Contract delta (feature 002)

Base: [001 ui-contract](../../001-experience-map/contracts/ui-contract.md). Changes:

- Removed: sidebar lede, coordinate HUD, online lede, card kicker line, timeline "use ← →" hint,
  teaser paragraph and stat tiles. Sidebar title is "Experience Map".
- Markers are `<button class="xm-pin">` elements (MapLibre `Marker`), focusable, Enter/Space opens.
- Camera: selecting flies with `pitch: 55` and a slight bearing; Reset flies to the overview with
  `pitch: 40, bearing: 0`. Right-drag / two-finger drag rotates and tilts. Navigation control
  (zoom + compass) bottom-right.
- `#xm-status` new message: "3D map needs WebGL. Showing the list." / "Map didn't load. The list still works."
- `window.__xm` (test hook): `{ map, ready: boolean }`.
