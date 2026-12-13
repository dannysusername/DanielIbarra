/* Experience map for /map.html. MapLibre GL + OpenFreeMap vector tiles, 3D buildings.
 * Data: data/experience.js (window.EXPERIENCE_DATA), data/footprints.js (window.EXPERIENCE_FOOTPRINTS). */
(function () {
  'use strict';

  var DATA = window.EXPERIENCE_DATA;
  if (!DATA) return;
  var FOOTPRINTS = window.EXPERIENCE_FOOTPRINTS || { type: 'FeatureCollection', features: [] };

  var STYLE_URL = 'https://tiles.openfreemap.org/styles/dark';
  var CAMPUS_ZOOM = 14;          // below this, FIU pins collapse into the campus chip
  var TOUR_MS = 5000;
  var PITCH = 55;

  var $ = function (id) { return document.getElementById(id); };
  var root = $('xm');
  var mqMobile = window.matchMedia('(max-width: 760px)');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var hook = window.__xm = { map: null, ready: false, selected: null };

  /* ---------- indexes ---------- */
  var catById = {};
  DATA.categories.forEach(function (c) { catById[c.id] = c; });
  var expById = {}, placeOfExp = {}, placeById = {}, timeline = [];
  DATA.places.forEach(function (p) {
    placeById[p.id] = p;
    p.experiences.forEach(function (e) { expById[e.id] = e; placeOfExp[e.id] = p; timeline.push(e); });
  });
  function sortKey(d) { return d === 'present' ? '9999-99' : d; }
  timeline.sort(function (a, b) {
    if (a.start !== b.start) return a.start < b.start ? -1 : 1;
    if (a.end !== b.end) return sortKey(a.end) < sortKey(b.end) ? -1 : 1;
    return a.id < b.id ? -1 : 1;
  });

  var enabled = {};
  DATA.categories.forEach(function (c) { enabled[c.id] = true; });
  var current = null;
  var tourTimer = null;

  /* ---------- DOM helper (text only) ---------- */
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'class') n.className = v;
      else if (k === 'text') n.textContent = v;
      else if (k === 'style') n.setAttribute('style', v);
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    });
    (kids || []).forEach(function (c) {
      if (c == null) return;
      n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return n;
  }
  function linkBtn(l) { return el('a', { class: 'xm-link', href: l.href, target: '_blank', rel: 'noopener', text: l.label + ' ↗' }); }
  function catStyle(id) { return '--c:' + catById[id].color; }
  function visibleExps(p) { return p.experiences.filter(function (e) { return enabled[e.category]; }); }
  function placeVisible(p) { return visibleExps(p).length > 0; }
  function visiblePlaces() { return DATA.places.filter(placeVisible); }
  function visibleTimeline() { return timeline.filter(function (e) { return enabled[e.category]; }); }
  function leadCat(p) { var v = visibleExps(p); return (v[0] || p.experiences[0]).category; }

  /* ---------- status line ---------- */
  var statusEl = $('xm-status'), statusKind = null;
  function setStatus(kind, text, action) {
    statusKind = kind;
    statusEl.textContent = text;
    if (action) statusEl.appendChild(el('button', { type: 'button', text: action.label, onclick: action.fn }));
    statusEl.hidden = false;
  }
  function clearStatus(kind) {
    if (!kind || statusKind === kind) { statusEl.hidden = true; statusEl.textContent = ''; statusKind = null; }
  }

  /* ---------- color helpers ---------- */
  function hexToRgb(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function mix(h, toward, t) {
    var a = hexToRgb(h), b = hexToRgb(toward);
    return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }).join(',') + ')';
  }

  /* ---------- map ---------- */
  var map = null, markers = {}, campusMarker = null;
  var panel = $('xm-card'), panelBody = panel.querySelector('.xm-panel__body'), cardPlace = null;

  function hasWebGL() {
    try {
      var c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch (e) { return false; }
  }

  // Recolor OpenFreeMap's dark style toward the site palette and drop flat buildings.
  function tuneStyle(style) {
    style.layers = style.layers.filter(function (l) { return l.id !== 'building'; });
    style.layers.forEach(function (l) {
      var p = l.paint || (l.paint = {});
      var sl = l['source-layer'] || '';
      if (l.type === 'background') p['background-color'] = '#07070d';
      else if (sl === 'water' && l.type === 'fill') p['fill-color'] = '#0a1020';
      else if (sl === 'waterway') p['line-color'] = '#0a1020';
      else if ((sl === 'landcover' || sl === 'landuse') && l.type === 'fill') { p['fill-color'] = '#0c0e17'; }
      else if (sl === 'transportation' && l.type === 'line') {
        if (/casing/.test(l.id)) p['line-color'] = 'rgba(70,80,120,.35)';
        else if (/motorway|major|trunk|primary/.test(l.id)) p['line-color'] = '#1c2138';
        else if (/rail/.test(l.id)) p['line-color'] = '#141726';
        else p['line-color'] = '#151829';
      } else if (sl === 'aeroway') {
        if (l.type === 'fill') p['fill-color'] = '#0f1220';
        else p['line-color'] = '#1d2238';
      } else if (l.type === 'symbol') {
        if (p['text-color'] !== undefined || (l.layout && l.layout['text-field'])) {
          p['text-color'] = '#6c7090';
          p['text-halo-color'] = '#07070d';
          p['text-halo-width'] = 1.2;
        }
      }
    });
    return style;
  }

  function firstSymbolId() {
    var ls = map.getStyle().layers;
    for (var i = 0; i < ls.length; i++) if (ls[i].type === 'symbol') return ls[i].id;
    return undefined;
  }

  function footprintColorExpr() {
    var expr = ['match', ['get', 'place']];
    DATA.places.forEach(function (p) {
      var c = catById[leadCat(p)].color;
      var active = current && placeOfExp[current] === p;
      expr.push(p.id, !placeVisible(p) ? '#191c2c' : active ? c : mix(c, '#0b0d18', 0.45));
    });
    expr.push('#191c2c');
    return expr;
  }
  function refreshFootprints() {
    if (!map || !map.getLayer('xm-fp')) return;
    map.setPaintProperty('xm-fp', 'fill-extrusion-color', footprintColorExpr());
  }

  function addLayers() {
    var before = firstSymbolId();
    map.addLayer({
      id: 'xm-3d', type: 'fill-extrusion', source: 'openmaptiles', 'source-layer': 'building', minzoom: 13,
      paint: {
        'fill-extrusion-color': ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 6], 0, '#12152a', 40, '#1d2240', 120, '#2a3160'],
        'fill-extrusion-height': ['interpolate', ['linear'], ['zoom'], 13, 0, 14.5, ['coalesce', ['get', 'render_height'], 6]],
        'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
        'fill-extrusion-opacity': 0.92
      }
    }, before);
    map.addSource('xm-footprints', { type: 'geojson', data: FOOTPRINTS });
    map.addLayer({
      id: 'xm-fp', type: 'fill-extrusion', source: 'xm-footprints', minzoom: 12,
      paint: {
        'fill-extrusion-color': footprintColorExpr(),
        'fill-extrusion-height': ['interpolate', ['linear'], ['zoom'], 13, 0, 14.5, ['get', 'height']],
        'fill-extrusion-opacity': 0.95
      }
    }, before);
    map.addLayer({
      id: 'xm-fp-glow', type: 'line', source: 'xm-footprints', minzoom: 12,
      paint: { 'line-color': footprintColorExpr(), 'line-width': 2, 'line-blur': 3, 'line-opacity': 0.9 }
    }, 'xm-fp');
  }

  function initMap(style) {
    map = hook.map = new maplibregl.Map({
      container: 'xm-map',
      style: tuneStyle(style),
      bounds: overviewBounds(),
      fitBoundsOptions: { padding: fitPadding() },
      pitch: 40,
      maxPitch: 70,
      minZoom: 8.5,
      maxZoom: 19,
      maxBounds: [[-81.4, 25.2], [-79.8, 26.3]],
      attributionControl: { compact: true },
      dragRotate: true,
      pitchWithRotate: true,
      cooperativeGestures: false
    });
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right');
    map.on('styleimagemissing', function (e) {
      if (!map.hasImage(e.id)) map.addImage(e.id, { width: 1, height: 1, data: new Uint8Array(4) });
    });
    map.on('error', function (e) {
      var msg = (e && e.error && e.error.message) || '';
      if (/Failed to fetch|NetworkError|AJAXError|404|403/.test(msg)) setStatus('tiles', "Map didn't load. The list still works.");
    });
    map.on('load', function () {
      addLayers();
      buildMarkers();
      syncLayers();
      map.once('idle', function () { hook.ready = true; });
      var initial = decodeURIComponent(location.hash.slice(1));
      if (!expById[initial] && placeById[initial]) initial = placeById[initial].experiences[0].id;
      if (expById[initial]) setTimeout(function () { select(initial, { fly: true, hash: false }); }, 300);
    });
    map.on('zoomend', syncLayers);
    map.on('click', 'xm-fp', function (ev) {
      var f = ev.features && ev.features[0];
      var p = f && placeById[f.properties.place];
      if (!p || !placeVisible(p)) return;
      stopTour();
      select(firstVisibleId(p), { fly: 'soft', source: 'building' });
    });
    map.on('mouseenter', 'xm-fp', function () { map.getCanvas().style.cursor = 'pointer'; });
    map.on('mouseleave', 'xm-fp', function () { map.getCanvas().style.cursor = ''; });
    map.on('dragstart', stopTour);
    map.on('wheel', stopTour);
    map.on('rotatestart', stopTour);
  }

  function buildMarkers() {
    DATA.places.forEach(function (p) {
      var btn = el('button', { type: 'button', class: 'xm-pin', 'data-place': p.id }, [
        el('span', { class: 'xm-pin__ring', 'aria-hidden': 'true' }),
        el('span', { class: 'xm-pin__core', 'aria-hidden': 'true' }),
        el('span', { class: 'xm-pin__label', 'aria-hidden': 'true', text: p.name })
      ]);
      btn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        stopTour();
        select(firstVisibleId(p), { fly: map.getZoom() < 15 ? true : 'soft', source: 'pin' });
      });
      markers[p.id] = new maplibregl.Marker({ element: btn, anchor: 'center' }).setLngLat([p.lon, p.lat]);
    });
    var fiuCount = DATA.places.filter(function (p) { return p.campus === 'fiu-mmc'; }).length;
    var chip = el('button', { type: 'button', class: 'xm-campus', 'aria-label': 'FIU Modesto A. Maidique Campus, ' + fiuCount + ' places. Zoom in.' }, [
      el('span', { class: 'xm-campus__chip' }, ['FIU MMC ', el('b', { text: '×' + fiuCount })])
    ]);
    chip.addEventListener('click', function (ev) { ev.stopPropagation(); stopTour(); flyToCampus(); });
    campusMarker = new maplibregl.Marker({ element: chip, anchor: 'bottom', offset: [0, -4] }).setLngLat([DATA.campus.lon, DATA.campus.lat]);
  }

  function firstVisibleId(p) { var v = visibleExps(p); return (v[0] || p.experiences[0]).id; }

  function decorateMarker(p) {
    var node = markers[p.id].getElement();
    var vis = visibleExps(p);
    node.style.setProperty('--c', catById[leadCat(p)].color);
    var badge = node.querySelector('.xm-pin__badge');
    if (vis.length > 1) {
      if (!badge) { badge = el('b', { class: 'xm-pin__badge', 'aria-hidden': 'true' }); node.appendChild(badge); }
      badge.textContent = String(vis.length);
    } else if (badge) badge.remove();
    node.setAttribute('aria-label', p.name + ': ' + vis.map(function (e) { return e.title; }).join('; '));
    node.classList.toggle('is-active', !!(current && placeOfExp[current] === p));
  }

  var shown = {};
  function syncLayers() {
    if (!map || !campusMarker) return;
    var z = map.getZoom();
    var showCampusPins = z >= CAMPUS_ZOOM;
    var campusVisible = 0;
    DATA.places.forEach(function (p) {
      var vis = placeVisible(p);
      if (p.campus === 'fiu-mmc' && vis) campusVisible++;
      var show = vis && (p.campus !== 'fiu-mmc' || showCampusPins);
      if (show && !shown[p.id]) { markers[p.id].addTo(map); shown[p.id] = true; }
      else if (!show && shown[p.id]) { markers[p.id].remove(); shown[p.id] = false; }
      if (!vis && cardPlace === p.id) closeCard();
      if (show) decorateMarker(p);
    });
    var chipOn = !showCampusPins && campusVisible > 0;
    if (chipOn && !shown.__campus) { campusMarker.addTo(map); shown.__campus = true; }
    else if (!chipOn && shown.__campus) { campusMarker.remove(); shown.__campus = false; }
    if (chipOn) campusMarker.getElement().querySelector('b').textContent = '×' + campusVisible;
    map.getContainer().classList.toggle('xm-labels', z >= 16);
    refreshFootprints();
  }

  function fitPadding() {
    return mqMobile.matches ? { top: 60, bottom: 160, left: 40, right: 60 } : { top: 90, bottom: 140, left: 80, right: 110 };
  }
  // Padding that keeps the focused building out from under the open panel and the timeline.
  function focusPadding() {
    var tl = document.querySelector('.xm-timeline').offsetHeight;
    var open = !panel.hidden;
    if (mqMobile.matches) {
      return { top: 50, left: 30, right: 50, bottom: (open ? panel.offsetHeight + 16 : 0) + tl + 24 };
    }
    return { top: 60, right: 70, bottom: tl + 30, left: open ? panel.offsetWidth + 40 : 70 };
  }
  function overviewBounds() {
    var b = null;
    visiblePlaces().forEach(function (p) {
      if (!b) b = [[p.lon, p.lat], [p.lon, p.lat]];
      b[0][0] = Math.min(b[0][0], p.lon); b[0][1] = Math.min(b[0][1], p.lat);
      b[1][0] = Math.max(b[1][0], p.lon); b[1][1] = Math.max(b[1][1], p.lat);
    });
    return b || [[-80.44, 25.64], [-80.27, 25.77]];
  }
  function moveCamera(opts) {
    if (reduceMotion.matches) map.jumpTo(opts);
    else map.flyTo(Object.assign({ essential: false, curve: 1.3 }, opts));
  }
  function resetView() {
    if (!map) return;
    var cam = map.cameraForBounds(overviewBounds(), { padding: fitPadding(), maxZoom: 15, pitch: 40, bearing: 0 });
    if (!cam) return;
    moveCamera({ center: cam.center, zoom: cam.zoom - 0.3, pitch: 40, bearing: 0, padding: fitPadding(), duration: 1600 });
  }
  function flyToCampus() {
    var pts = DATA.places.filter(function (p) { return p.campus === 'fiu-mmc' && placeVisible(p); });
    if (!pts.length) return;
    var b = [[180, 90], [-180, -90]];
    pts.forEach(function (p) { b[0][0] = Math.min(b[0][0], p.lon); b[0][1] = Math.min(b[0][1], p.lat); b[1][0] = Math.max(b[1][0], p.lon); b[1][1] = Math.max(b[1][1], p.lat); });
    var cam = map.cameraForBounds(b, { padding: fitPadding(), maxZoom: 16.4, pitch: PITCH, bearing: -20 });
    if (!cam) return;
    moveCamera({ center: cam.center, zoom: Math.min(cam.zoom, 16.4), pitch: PITCH, bearing: -20, padding: fitPadding(), duration: 2200 });
  }

  /* ---------- card ---------- */
  function buildCard(place, focusId) {
    var vis = visibleExps(place);
    if (!vis.length) vis = place.experiences;
    var head = el('div', { class: 'xm-card__head' }, [
      el('h3', { class: 'xm-card__name', text: place.name }),
      el('div', { class: 'xm-card__area', text: place.area })
    ]);
    var body = vis.map(function (e) {
      var kids = [
        el('span', { class: 'xm-tag', style: catStyle(e.category), text: catById[e.category].label }),
        el('h4', { class: 'xm-card__title', text: e.title }),
        el('div', { class: 'xm-card__role', text: e.role }),
        el('div', { class: 'xm-card__dates', text: e.dates }),
        el('p', { class: 'xm-card__blurb', text: e.blurb })
      ];
      if (e.facts && e.facts.length) kids.push(el('ul', { class: 'xm-card__facts' }, e.facts.map(function (f) { return el('li', { text: f }); })));
      if (e.attachments && e.attachments.length) {
        kids.push(el('div', { class: 'xm-card__att' }, e.attachments.map(function (a) {
          return el('a', { href: a.href, target: '_blank', rel: 'noopener' }, [el('span', { text: a.label + ' ↗' }), el('span', { text: a.issued })]);
        })));
      }
      if (e.links && e.links.length) kids.push(el('div', { class: 'xm-card__links' }, e.links.map(linkBtn)));
      if (e.related && expById[e.related]) {
        var rp = placeOfExp[e.related];
        kids.push(el('button', {
          type: 'button', class: 'xm-card__rel', text: rp.name + ' →',
          onclick: function () { stopTour(); select(e.related, { fly: true, source: 'card' }); }
        }));
      }
      return el('section', { class: 'xm-card__exp' + (e.id === focusId ? ' is-focus' : ''), style: catStyle(e.category), 'data-id': e.id }, kids);
    });
    return el('div', { class: 'xm-card' }, [head].concat(body));
  }

  function closeCard() {
    if (!cardPlace) return;
    cardPlace = hook.selected = null;
    panel.hidden = true;
    panelBody.textContent = '';
    setActiveMarker(null);
  }
  function openCard(place, focusId) {
    var card = buildCard(place, focusId);
    panelBody.textContent = '';
    panelBody.appendChild(card);
    panel.setAttribute('aria-label', place.name);
    panel.hidden = false;
    cardPlace = hook.selected = place.id;
    panelBody.scrollTop = 0;
    var focus = card.querySelector('.is-focus');
    if (focus && focus.previousElementSibling && focus.previousElementSibling.classList.contains('xm-card__exp')) panelBody.scrollTop = focus.offsetTop - 8;
  }

  function setActiveMarker(place) {
    Object.keys(markers).forEach(function (id) {
      markers[id].getElement().classList.toggle('is-active', !!place && place.id === id);
    });
    refreshFootprints();
  }

  /* ---------- selection ---------- */
  function select(id, opts) {
    opts = opts || {};
    var e = expById[id];
    if (!e) return;
    var place = placeOfExp[id];
    if (!enabled[e.category]) { enabled[e.category] = true; refreshFilters(false); }
    current = id;
    if (opts.hash !== false) { try { history.replaceState(null, '', '#' + id); } catch (err) { /* ignore */ } }
    markActive();
    if (!map) return;
    if (mqMobile.matches && root.getAttribute('data-view') !== 'map') setView('map');
    setActiveMarker(place);
    openCard(place, id);
    if (opts.fly === false) return;
    flyToPlace(place, opts.fly === 'soft');
  }

  function flyToPlace(place, soft) {
    var targetZoom = place.campus === 'fiu-mmc' ? 17 : place.id === 'ktmb' ? 14.6 : 16.4;
    var opts = {
      center: [place.lon, place.lat],
      zoom: soft ? Math.max(map.getZoom(), targetZoom - 0.4) : targetZoom,
      pitch: PITCH,
      bearing: soft ? map.getBearing() : -18,
      padding: focusPadding()
    };
    if (reduceMotion.matches) { map.jumpTo(opts); syncLayers(); return; }
    var dist = map.getCenter().distanceTo(new maplibregl.LngLat(place.lon, place.lat));
    opts.duration = dist > 12000 ? 2600 : dist > 1500 ? 2000 : 1100;
    map.flyTo(Object.assign({ essential: false, curve: 1.3 }, opts));
  }

  function markActive() {
    var items = document.querySelectorAll('.xm-item');
    for (var i = 0; i < items.length; i++) items[i].classList.toggle('is-active', items[i].getAttribute('data-id') === current);
    var dots = document.querySelectorAll('.xm-dot');
    for (var j = 0; j < dots.length; j++) {
      var on = dots[j].getAttribute('data-id') === current;
      dots[j].classList.toggle('is-active', on);
      if (on) dots[j].setAttribute('aria-current', 'step'); else dots[j].removeAttribute('aria-current');
    }
    var ro = $('xm-tl-readout');
    var vt = visibleTimeline();
    var idx = vt.findIndex(function (e) { return e.id === current; });
    ro.textContent = '';
    if (idx >= 0) {
      ro.appendChild(el('b', { text: vt[idx].title }));
      ro.appendChild(document.createTextNode('  ' + vt[idx].dates));
    } else {
      ro.textContent = 'TIMELINE';
    }
    var active = document.querySelector('.xm-item.is-active');
    if (active && !mqMobile.matches) {
      var side = document.querySelector('.xm-side');
      var r = active.getBoundingClientRect(), s = side.getBoundingClientRect();
      if (r.top < s.top + 60 || r.bottom > s.bottom - 20) side.scrollTo({ top: side.scrollTop + r.top - s.top - 120, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    }
  }

  function step(dir) {
    var vt = visibleTimeline();
    if (!vt.length) return;
    var idx = vt.findIndex(function (e) { return e.id === current; });
    var next = idx === -1 ? (dir > 0 ? 0 : vt.length - 1) : (idx + dir + vt.length) % vt.length;
    select(vt[next].id, { fly: true, source: 'timeline' });
  }

  /* ---------- tour ---------- */
  function startTour() {
    var b = $('xm-tour');
    b.setAttribute('aria-pressed', 'true');
    b.textContent = 'STOP';
    var vt = visibleTimeline();
    if (!current || vt.findIndex(function (e) { return e.id === current; }) === vt.length - 1) current = null;
    step(1);
    tourTimer = setInterval(function () {
      var v = visibleTimeline();
      if (v.findIndex(function (e) { return e.id === current; }) >= v.length - 1) { stopTour(); return; }
      step(1);
    }, TOUR_MS);
  }
  function stopTour() {
    if (!tourTimer) return;
    clearInterval(tourTimer);
    tourTimer = null;
    var b = $('xm-tour');
    b.setAttribute('aria-pressed', 'false');
    b.textContent = 'TOUR';
  }

  /* ---------- filters ---------- */
  function renderChips() {
    var box = $('xm-chips');
    box.textContent = '';
    DATA.categories.forEach(function (c) {
      box.appendChild(el('button', {
        type: 'button', class: 'xm-chip', 'data-cat': c.id, style: '--c:' + c.color,
        'aria-pressed': String(!!enabled[c.id]),
        onclick: function () { stopTour(); enabled[c.id] = !enabled[c.id]; refreshFilters(true); }
      }, [el('i', { 'aria-hidden': 'true' }), c.label]));
    });
    box.appendChild(el('button', {
      type: 'button', id: 'xm-all', class: 'xm-chip xm-chip--all', 'aria-label': 'Show all categories',
      onclick: function () { stopTour(); setAll(true); }
    }, [el('i', { 'aria-hidden': 'true' }), 'ALL']));
  }
  function setAll(on) {
    DATA.categories.forEach(function (c) { enabled[c.id] = on; });
    refreshFilters(true);
  }
  function refreshFilters(refit) {
    var chips = document.querySelectorAll('.xm-chip[data-cat]');
    for (var i = 0; i < chips.length; i++) chips[i].setAttribute('aria-pressed', String(!!enabled[chips[i].getAttribute('data-cat')]));
    if (current && !enabled[expById[current].category]) {
      current = null;
      closeCard();
      try { history.replaceState(null, '', location.pathname + location.search); } catch (err) { /* ignore */ }
    }
    renderList();
    renderRail();
    syncLayers();
    var any = visiblePlaces().length > 0;
    if (!any) setStatus('empty', 'No categories selected.', { label: 'SHOW ALL', fn: function () { setAll(true); } });
    else clearStatus('empty');
    if (refit && any) resetView();
    markActive();
  }

  /* ---------- list ---------- */
  function lastActivity(p) {
    return p.experiences.reduce(function (m, e) { var k = sortKey(e.end); return k > m ? k : m; }, '');
  }
  function renderList() {
    var box = $('xm-list');
    box.textContent = '';
    var places = visiblePlaces().slice().sort(function (a, b) { return lastActivity(a) < lastActivity(b) ? 1 : -1; });
    if (!places.length) {
      box.appendChild(el('div', { class: 'xm-empty' }, [el('button', { type: 'button', text: 'SHOW ALL', onclick: function () { setAll(true); } })]));
      return;
    }
    places.forEach(function (p) {
      var items = visibleExps(p).map(function (e) {
        var kids = [
          el('button', {
            type: 'button', class: 'xm-item__main', 'aria-label': e.title + ', ' + e.dates + '. Show on map',
            onclick: function () { stopTour(); select(e.id, { fly: true, source: 'list' }); }
          }, [
            el('span', { class: 'xm-tag', style: catStyle(e.category), text: catById[e.category].label }),
            el('span', { class: 'xm-item__title', text: e.title }),
            el('span', { class: 'xm-item__meta', text: e.role + ' · ' + e.dates }),
            el('span', { class: 'xm-item__go', 'aria-hidden': 'true', text: 'SHOW ON MAP ↗' })
          ]),
          el('p', { class: 'xm-item__blurb', text: e.blurb })
        ];
        if (e.facts && e.facts.length) kids.push(el('ul', { class: 'xm-item__facts' }, e.facts.map(function (f) { return el('li', { text: f }); })));
        var links = (e.links || []).concat((e.attachments || []).map(function (a) { return { label: a.label.replace('Blockchain and Cryptocurrencies: ', 'Blockchain ') + ' ' + a.issued, href: a.href }; }));
        if (links.length) kids.push(el('div', { class: 'xm-item__links' }, links.map(linkBtn)));
        return el('li', { class: 'xm-item', 'data-id': e.id, style: catStyle(e.category) }, kids);
      });
      box.appendChild(el('article', { class: 'xm-place', 'data-place': p.id }, [
        el('div', { class: 'xm-place__head' }, [
          el('h3', { class: 'xm-place__name', text: p.name }),
          el('div', { class: 'xm-place__area', text: p.area })
        ]),
        el('ul', { class: 'xm-items' }, items)
      ]));
    });
  }

  /* ---------- timeline rail ---------- */
  function renderRail() {
    var rail = $('xm-rail');
    rail.textContent = '';
    var lastYear = null;
    visibleTimeline().forEach(function (e) {
      var yr = e.start.slice(0, 4);
      rail.appendChild(el('button', {
        type: 'button', class: 'xm-dot', 'data-id': e.id, style: catStyle(e.category),
        'aria-label': e.title + ', ' + e.dates, title: e.title + ' · ' + e.dates,
        onclick: function () { stopTour(); select(e.id, { fly: true, source: 'dot' }); }
      }, [yr !== lastYear ? el('span', { class: 'xm-dot__yr', 'aria-hidden': 'true', text: "'" + yr.slice(2) }) : null]));
      lastYear = yr;
    });
  }

  /* ---------- online ---------- */
  function renderOnline() {
    var ul = $('xm-online-list');
    ul.textContent = '';
    DATA.online.forEach(function (o) {
      ul.appendChild(el('li', null, [
        el('strong', { text: o.title }),
        el('span', { text: o.provider + ' · ' + o.dates }),
        o.links && o.links.length ? el('div', { class: 'xm-online__links' }, o.links.map(linkBtn)) : null
      ]));
    });
  }

  /* ---------- view ---------- */
  function setView(v) {
    root.setAttribute('data-view', v);
    $('xm-view-list').setAttribute('aria-pressed', String(v === 'list'));
    $('xm-view-map').setAttribute('aria-pressed', String(v === 'map'));
    if (v === 'map' && map) setTimeout(function () { map.resize(); }, 0);
  }

  /* ---------- wiring ---------- */
  $('xm-prev').addEventListener('click', function () { stopTour(); step(-1); });
  $('xm-next').addEventListener('click', function () { stopTour(); step(1); });
  $('xm-tour').addEventListener('click', function () { if (tourTimer) stopTour(); else startTour(); });
  $('xm-reset').addEventListener('click', function () {
    stopTour();
    current = null;
    closeCard();
    setActiveMarker(null);
    try { history.replaceState(null, '', location.pathname + location.search); } catch (err) { /* ignore */ }
    markActive();
    resetView();
  });
  panel.querySelector('.xm-panel__close').addEventListener('click', function () { stopTour(); closeCard(); });
  $('xm-view-list').addEventListener('click', function () { stopTour(); setView('list'); });
  $('xm-view-map').addEventListener('click', function () { setView('map'); });

  document.addEventListener('keydown', function (ev) {
    if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
    var t = ev.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (ev.key === 'Escape') { stopTour(); closeCard(); return; }
    if (map && t && t.classList && t.classList.contains('maplibregl-canvas')) return; // map pans with arrows when focused
    if (ev.key === 'ArrowRight') { ev.preventDefault(); stopTour(); step(1); }
    else if (ev.key === 'ArrowLeft') { ev.preventDefault(); stopTour(); step(-1); }
  });

  var onMq = function () {
    setView(mqMobile.matches ? 'list' : 'map');
    if (map) setTimeout(function () { map.resize(); }, 50);
  };
  if (mqMobile.addEventListener) mqMobile.addEventListener('change', onMq); else mqMobile.addListener(onMq);

  window.addEventListener('hashchange', function () {
    var id = decodeURIComponent(location.hash.slice(1));
    if (expById[id] && id !== current) select(id, { fly: true, hash: false });
  });

  /* ---------- boot ---------- */
  renderChips();
  renderOnline();
  renderList();
  renderRail();
  markActive();

  function noMap(msg) {
    root.classList.add('xm-nomap');
    setStatus('nomap', msg);
    setView('list');
  }

  if (typeof window.maplibregl === 'undefined') { noMap("Map didn't load. The list still works."); return; }
  if (!hasWebGL()) { noMap('3D map needs WebGL. Showing the list.'); return; }
  setView(mqMobile.matches ? 'list' : 'map');
  fetch(STYLE_URL).then(function (r) {
    if (!r.ok) throw new Error('style ' + r.status);
    return r.json();
  }).then(initMap).catch(function () {
    setStatus('tiles', "Map didn't load. The list still works.");
  });
})();
