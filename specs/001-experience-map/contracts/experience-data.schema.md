# Contract: `data/experience.js`

The file assigns one global and nothing else:

```js
window.EXPERIENCE_DATA = {
  categories: [{ id, label, color }],          // 8 entries, order = chip order
  campus: { id, name, lat, lon },              // FIU MMC centroid for the zoomed-out chip only
  places: [{ id, name, area, lat, lon, geo, campus, experiences: [
    { id, title, room?, role, category, start, end, dates, blurb, links?, attachments?, related? }
  ]}],
  online: [{ title, provider, dates, note?, links?: [{ label, href }] }]
};
```

Field rules are in [data-model.md](../data-model.md). `js/map.js` must treat every string as
text (set via `textContent`, never `innerHTML`) so data edits cannot inject markup.
