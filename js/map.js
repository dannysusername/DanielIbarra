/* Experience map for /map.html. Data: data/experience.js (window.EXPERIENCE_DATA). */
(function () {
  'use strict';

  var DATA = window.EXPERIENCE_DATA;
  if (!DATA) return;

  var $ = function (id) { return document.getElementById(id); };
  var root = $('xm');
  var mqMobile = window.matchMedia('(max-width: 760px)');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var CAMPUS_ZOOM = 14;          // below this, FIU pins collapse into the campus chip
  var TOUR_MS = 4500;

  /* ---------- indexes ---------- */
  var catById = {};
  DATA.categories.forEach(function (c) { catById[c.id] = c; });
  var expById = {};
  var placeOfExp = {};
  var timeline = [];
  DATA.places.forEach(function (p) {
    p.experiences.forEach(function (e) {
      expById[e.id] = e;
      placeOfExp[e.id] = p;
      timeline.push(e);
    });
  });
  function sortKey(d) { return d === 'present' ? '9999-99' : d; }
  timeline.sort(function (a, b) {
    return a.start < b.start ? -1 : a.start > b.start ? 1 :
      (sortKey(a.end) < sortKey(b.end) ? -1 : 1);
  });

  var enabled = {};
  DATA.categories.forEach(function (c) { enabled[c.id] = true; });
  var current = null;            // selected experience id
  var tourTimer = null;

  /* ---------- tiny DOM helper (text only, never innerHTML for data) ---------- */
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
  function linkBtn(l) {
    return el('a', { class: 'xm-link', href: l.href, target: '_blank', rel: 'noopener', text: '[ ' + l.label + ' ↗ ]' });
  }
  function catStyle(id) { return '--c:' + catById[id].color; }

  function visibleExps(place) {
    return place.experiences.filter(function (e) { return enabled[e.category]; });
  }
  function visibleTimeline() {
    return timeline.filter(function (e) { return enabled[e.category]; });
  }

  /* ---------- status line ---------- */
  var statusEl = $('xm-status');
  var statusKind = null;
  function setStatus(kind, text, action) {
    statusKind = kind;
    statusEl.textContent = text;
    if (action) statusEl.appendChild(el('button', { type: 'button', text: action.label, onclick: action.fn }));
    statusEl.hidden = false;
  }
  function clearStatus(kind) {
    if (!kind || statusKind === kind) { statusEl.hidden = true; statusEl.textContent = ''; statusKind = null; }
  }

  /* ---------- map ---------- */
  var map = null;
  var markers = {};             // place id -> L.marker
  var campusMarker = null;
  var hasLeaflet = typeof window.L !== 'undefined';

  if (hasLeaflet) {
    map = L.map('xm-map', {
      zoomControl: false,
      minZoom: 9,
      maxZoom: 19,
      zoomSnap: 0.25,
      worldCopyJump: false,
      maxBounds: L.latLngBounds([24.9, -81.6], [26.6, -79.4]),
      maxBoundsViscosity: 0.8
    });
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    map.attributionControl.setPrefix(false);

    map.createPane('labels');
    map.getPane('labels').style.zIndex = 350;
    map.getPane('labels').style.pointerEvents = 'none';

    // Esri World Dark Gray Canvas: keyless raster tiles, native to z16 (upscaled beyond).
    // (CARTO Dark Matter now serves an "API key required" placeholder without a key.)
    var ESRI = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/';
    var tileOpts = { maxNativeZoom: 16, maxZoom: 19, crossOrigin: true };
    var base = L.tileLayer(ESRI + 'World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', L.extend({
      attribution: 'Tiles &copy; <a href="https://www.esri.com" target="_blank" rel="noopener">Esri</a> &mdash; Esri, HERE, Garmin, &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'
    }, tileOpts)).addTo(map);
    L.tileLayer(ESRI + 'World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}', L.extend({ pane: 'labels' }, tileOpts)).addTo(map);

    var tileOk = 0, tileErr = 0;
    base.on('tileload', function () { tileOk++; clearStatus('tiles'); });
    base.on('tileerror', function () {
      tileErr++;
      if (tileErr >= 4 && tileOk === 0) setStatus('tiles', 'Map tiles unavailable — pins and cards still work.');
    });

    DATA.places.forEach(function (p) {
      var icon = L.divIcon({
        className: 'xm-pin',
        iconSize: [28, 28],
        iconAnchor: [14, 14],
        popupAnchor: [0, -12],
        html: '<span class="xm-pin__ring"></span><span class="xm-pin__core"></span><span class="xm-pin__label"></span>'
      });
      var m = L.marker([p.lat, p.lon], { icon: icon, keyboard: true, title: p.name, alt: p.name, riseOnHover: true });
      m.on('click', function () { select(firstVisibleId(p), { fly: false, source: 'pin' }); });
      m.on('add', function () { decorateMarker(p); });
      markers[p.id] = m;
    });

    var fiuCount = DATA.places.filter(function (p) { return p.campus === 'fiu-mmc'; }).length;
    campusMarker = L.marker([DATA.campus.lat, DATA.campus.lon], {
      keyboard: true,
      title: 'FIU Modesto A. Maidique Campus — zoom in',
      icon: L.divIcon({ className: 'xm-campus', iconSize: [112, 30], iconAnchor: [56, 15], html: '<span class="xm-campus__chip">FIU MMC <b>×' + fiuCount + '</b></span>' }),
      zIndexOffset: 500
    });
    campusMarker.on('click', function () { stopTour(); flyToCampus(); });

    map.on('zoomend', syncLayers);
    map.on('move', updateHud);
    map.on('popupclose', function (e) {
      if (e.popup && e.popup._xmPlace && current && placeOfExp[current] && placeOfExp[current].id === e.popup._xmPlace) {
        setActiveMarker(null);
      }
    });
    map.getContainer().addEventListener('pointerdown', stopTour, { passive: true });
    map.getContainer().addEventListener('wheel', stopTour, { passive: true });
  } else {
    setStatus('nomap', 'Map failed to load — showing the list.');
    setView('list');
  }

  function firstVisibleId(p) {
    var v = visibleExps(p);
    return (v[0] || p.experiences[0]).id;
  }

  function decorateMarker(p) {
    var m = markers[p.id];
    var node = m && m.getElement();
    if (!node) return;
    var vis = visibleExps(p);
    var lead = vis[0] || p.experiences[0];
    node.style.setProperty('--c', catById[lead.category].color);
    var label = node.querySelector('.xm-pin__label');
    if (label) label.textContent = p.name;
    var badge = node.querySelector('.xm-pin__badge');
    if (vis.length > 1) {
      if (!badge) { badge = document.createElement('b'); badge.className = 'xm-pin__badge'; node.appendChild(badge); }
      badge.textContent = String(vis.length);
    } else if (badge) badge.remove();
    node.setAttribute('aria-label', p.name + ' — ' + vis.map(function (e) { return e.title; }).join('; ') + '. Press Enter to open.');
    node.classList.toggle('is-active', !!(current && placeOfExp[current] === p));
  }

  function placeVisible(p) { return visibleExps(p).length > 0; }

  function syncLayers() {
    if (!map) return;
    var z = map.getZoom();
    var showCampusPins = z >= CAMPUS_ZOOM;
    var campusVisible = 0;
    DATA.places.forEach(function (p) {
      var m = markers[p.id];
      var show = placeVisible(p) && (p.campus !== 'fiu-mmc' || showCampusPins);
      if (p.campus === 'fiu-mmc' && placeVisible(p)) campusVisible++;
      if (show && !map.hasLayer(m)) m.addTo(map);
      else if (!show && map.hasLayer(m)) { if (m.isPopupOpen()) m.closePopup(); map.removeLayer(m); }
      else if (show) decorateMarker(p);
    });
    var showChip = !showCampusPins && campusVisible > 0;
    if (showChip) {
      if (!map.hasLayer(campusMarker)) campusMarker.addTo(map);
      var b = campusMarker.getElement() && campusMarker.getElement().querySelector('b');
      if (b) b.textContent = '×' + campusVisible;
    } else if (map.hasLayer(campusMarker)) map.removeLayer(campusMarker);
    map.getContainer().classList.toggle('xm-labels', z >= 16);
  }

  function updateHud() {
    if (!map) return;
    var c = map.getCenter();
    $('xm-hud').textContent = 'LAT ' + c.lat.toFixed(4) + ' · LON ' + c.lng.toFixed(4) + ' · Z ' + map.getZoom().toFixed(1).replace('.0', '');
  }

  function visiblePlaces() { return DATA.places.filter(placeVisible); }

  function overviewBounds() {
    var pts = [];
    visiblePlaces().forEach(function (p) { pts.push([p.lat, p.lon]); });
    return pts.length ? L.latLngBounds(pts) : null;
  }
  function fitPadding() {
    return mqMobile.matches ? { paddingTopLeft: [30, 50], paddingBottomRight: [30, 150] }
      : { paddingTopLeft: [60, 70], paddingBottomRight: [60, 120] };
  }
  function resetView(animate) {
    if (!map) return;
    var b = overviewBounds();
    if (!b) return;
    var opts = L.extend({ maxZoom: 15 }, fitPadding());
    if (animate && !reduceMotion.matches) map.flyToBounds(b, L.extend({ duration: 1.1 }, opts));
    else map.fitBounds(b, opts);
  }
  function flyToCampus() {
    var pts = DATA.places.filter(function (p) { return p.campus === 'fiu-mmc' && placeVisible(p); })
      .map(function (p) { return [p.lat, p.lon]; });
    if (!pts.length) return;
    var opts = L.extend({ maxZoom: 16.75 }, fitPadding());
    if (reduceMotion.matches) map.fitBounds(pts, opts);
    else map.flyToBounds(pts, L.extend({ duration: 1.4 }, opts));
  }

  /* ---------- card ---------- */
  function buildCard(place, focusId) {
    var vis = visibleExps(place);
    if (!vis.length) vis = place.experiences;
    var grouped = vis.length > 1;
    var head = el('div', { class: 'xm-card__head' }, [
      el('div', { class: 'xm-card__kicker', text: grouped ? '// ' + vis.length + ' EXPERIENCES · SAME BUILDING' : '// ' + catById[vis[0].category].label }),
      el('h3', { class: 'xm-card__name', text: place.name }),
      el('div', { class: 'xm-card__area', text: place.area })
    ]);
    var body = vis.map(function (e) {
      var kids = [
        el('span', { class: 'xm-tag', style: catStyle(e.category), text: catById[e.category].label }),
        el('h4', { class: 'xm-card__title', text: e.title + (e.room && place.area.indexOf(e.room) === -1 ? ' · ' + e.room : '') }),
        el('div', { class: 'xm-card__role', text: e.role }),
        el('div', { class: 'xm-card__dates', text: e.dates }),
        el('p', { class: 'xm-card__blurb', text: e.blurb })
      ];
      if (e.attachments && e.attachments.length) {
        kids.push(el('div', { class: 'xm-card__att' }, [el('div', { class: 'xm-card__att-h', text: '// CERTIFICATES' })].concat(
          e.attachments.map(function (a) {
            return el('a', { href: a.href, target: '_blank', rel: 'noopener' }, [el('span', { text: a.label + ' ↗' }), el('span', { text: a.issued })]);
          }))));
      }
      if (e.links && e.links.length) kids.push(el('div', { class: 'xm-card__links' }, e.links.map(linkBtn)));
      if (e.related && expById[e.related]) {
        var r = expById[e.related], rp = placeOfExp[e.related];
        kids.push(el('button', {
          type: 'button', class: 'xm-card__rel',
          text: '↳ ' + (e.related === 'ignite-training' ? 'Trained at ' : 'Taught at ') + rp.name,
          onclick: function () { stopTour(); select(r.id, { fly: true, source: 'card' }); }
        }));
      }
      return el('section', { class: 'xm-card__exp' + (e.id === focusId ? ' is-focus' : ''), style: catStyle(e.category), 'data-id': e.id }, kids);
    });
    return el('div', { class: 'xm-card', role: 'dialog', 'aria-label': place.name }, [head].concat(body));
  }

  function openCard(place, focusId) {
    if (!map) return;
    var m = markers[place.id];
    if (!map.hasLayer(m)) return;
    var card = buildCard(place, focusId);
    var popup = L.popup({
      className: 'xm-popup',
      maxWidth: 400,
      minWidth: 260,
      autoPanPaddingTopLeft: mqMobile.matches ? [16, 60] : [40, 70],
      autoPanPaddingBottomRight: mqMobile.matches ? [16, 140] : [40, 110],
      closeButton: true
    }).setContent(card);
    popup._xmPlace = place.id;
    m.unbindPopup();
    m.bindPopup(popup).openPopup();
    var focus = card.querySelector('.is-focus');
    if (focus && focus.previousElementSibling && focus.previousElementSibling.classList.contains('xm-card__exp')) {
      card.scrollTop = focus.offsetTop - 8;
    }
  }

  function setActiveMarker(place) {
    Object.keys(markers).forEach(function (id) {
      var n = markers[id].getElement();
      if (n) n.classList.toggle('is-active', !!place && place.id === id);
    });
  }

  /* ---------- selection ---------- */
  function select(id, opts) {
    opts = opts || {};
    var e = expById[id];
    if (!e) return;
    var place = placeOfExp[id];
    if (!enabled[e.category]) { enabled[e.category] = true; refreshFilters(); }
    current = id;
    if (opts.hash !== false) {
      try { history.replaceState(null, '', '#' + id); } catch (err) { /* file:// in some browsers */ }
    }
    markActive();
    if (!map) return;
    if (mqMobile.matches && root.getAttribute('data-view') !== 'map') setView('map');
    setActiveMarker(place);
    if (opts.fly === false) { openCard(place, id); return; }
    flyToPlace(place, function () { openCard(place, id); });
  }

  function flyToPlace(place, done) {
    var targetZoom = place.campus === 'fiu-mmc' ? 16.75 : 15;
    var ll = L.latLng(place.lat, place.lon);
    map.closePopup();
    var afterMove = function () {
      syncLayers();
      done && done();
    };
    var dist = map.getCenter().distanceTo(ll);
    if (reduceMotion.matches || (dist < 30 && Math.abs(map.getZoom() - targetZoom) < 0.3)) {
      map.setView(ll, targetZoom, { animate: false });
      afterMove();
      return;
    }
    map.once('moveend', afterMove);
    map.flyTo(ll, targetZoom, { duration: dist > 15000 ? 2.0 : 1.4, easeLinearity: 0.2 });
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
      var e = vt[idx];
      ro.appendChild(document.createTextNode(pad(idx + 1) + '/' + pad(vt.length) + ' · '));
      ro.appendChild(el('b', { text: e.title }));
      ro.appendChild(document.createTextNode(' · ' + e.dates));
    } else {
      ro.textContent = 'TIMELINE · ' + vt.length + ' STOPS · 2020 → NOW · use ← →';
    }
    var active = document.querySelector('.xm-item.is-active');
    if (active && !mqMobile.matches) {
      var side = document.querySelector('.xm-side');
      var r = active.getBoundingClientRect(), s = side.getBoundingClientRect();
      if (r.top < s.top + 60 || r.bottom > s.bottom - 20) side.scrollTo({ top: side.scrollTop + r.top - s.top - 120, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    }
  }
  function pad(n) { return n < 10 ? '0' + n : String(n); }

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
      var n = timeline.filter(function (e) { return e.category === c.id; }).length;
      box.appendChild(el('button', {
        type: 'button', class: 'xm-chip', 'data-cat': c.id, style: '--c:' + c.color,
        'aria-pressed': String(!!enabled[c.id]),
        onclick: function () { stopTour(); enabled[c.id] = !enabled[c.id]; refreshFilters(true); }
      }, [el('i', { 'aria-hidden': 'true' }), c.label + ' ', el('b', { text: String(n) })]));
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
      if (map) map.closePopup();
      try { history.replaceState(null, '', location.pathname + location.search); } catch (err) { /* ignore */ }
    }
    renderList();
    renderRail();
    syncLayers();
    var any = visiblePlaces().length > 0;
    if (!any) setStatus('empty', 'No categories selected.', { label: 'SHOW ALL', fn: function () { setAll(true); } });
    else clearStatus('empty');
    if (refit && any) resetView(true);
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
    var nExp = places.reduce(function (n, p) { return n + visibleExps(p).length; }, 0);
    $('xm-count').textContent = '· ' + places.length + ' places · ' + nExp + ' entries';
    if (!places.length) {
      box.appendChild(el('div', { class: 'xm-empty' }, ['Nothing selected. ', el('button', { type: 'button', text: 'SHOW ALL', onclick: function () { setAll(true); } })]));
      return;
    }
    places.forEach(function (p) {
      var vis = visibleExps(p);
      var items = vis.map(function (e) {
        var kids = [
          el('button', {
            type: 'button', class: 'xm-item__main',
            'aria-label': e.title + ', ' + e.dates + ' — show on map',
            onclick: function () { stopTour(); select(e.id, { fly: true, source: 'list' }); }
          }, [
            el('span', { class: 'xm-tag', style: catStyle(e.category), text: catById[e.category].label }),
            el('span', { class: 'xm-item__title', text: e.title }),
            el('span', { class: 'xm-item__meta', text: e.role + ' · ' + e.dates }),
            el('span', { class: 'xm-item__go', text: '[ SHOW ON MAP ↗ ]' })
          ]),
          el('p', { class: 'xm-item__blurb', text: e.blurb })
        ];
        var links = (e.links || []).concat((e.attachments || []).map(function (a) { return { label: a.label.replace('Blockchain and Cryptocurrencies', 'Cert') + ' · ' + a.issued, href: a.href }; }));
        if (links.length) kids.push(el('div', { class: 'xm-item__links' }, links.map(linkBtn)));
        return el('li', { class: 'xm-item', 'data-id': e.id, style: catStyle(e.category) }, kids);
      });
      box.appendChild(el('article', { class: 'xm-place', 'data-place': p.id }, [
        el('div', { class: 'xm-place__head' }, [
          el('h3', { class: 'xm-place__name', text: p.name }),
          el('div', { class: 'xm-place__area', text: p.area }),
          vis.length > 1 ? el('span', { class: 'xm-place__group', text: '◆ ' + vis.length + ' IN THIS BUILDING' }) : null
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
      var dot = el('button', {
        type: 'button', class: 'xm-dot', 'data-id': e.id, style: catStyle(e.category),
        'aria-label': e.title + ', ' + e.dates,
        title: e.title + ' · ' + e.dates,
        onclick: function () { stopTour(); select(e.id, { fly: true, source: 'dot' }); }
      }, [yr !== lastYear ? el('span', { class: 'xm-dot__yr', 'aria-hidden': 'true', text: "'" + yr.slice(2) }) : null]);
      lastYear = yr;
      rail.appendChild(dot);
    });
  }

  /* ---------- online callout ---------- */
  function renderOnline() {
    var ul = $('xm-online-list');
    ul.textContent = '';
    DATA.online.forEach(function (o) {
      ul.appendChild(el('li', null, [
        el('strong', { text: o.title }),
        el('span', { text: o.provider + ' · ' + o.dates }),
        o.note ? el('p', { text: o.note }) : null,
        o.links && o.links.length ? el('div', { class: 'xm-online__links' }, o.links.map(linkBtn)) : null
      ]));
    });
  }

  /* ---------- view (mobile list/map) ---------- */
  function setView(v) {
    root.setAttribute('data-view', v);
    $('xm-view-list').setAttribute('aria-pressed', String(v === 'list'));
    $('xm-view-map').setAttribute('aria-pressed', String(v === 'map'));
    if (v === 'map' && map) setTimeout(function () { map.invalidateSize(); }, 0);
  }

  /* ---------- wiring ---------- */
  $('xm-prev').addEventListener('click', function () { stopTour(); step(-1); });
  $('xm-next').addEventListener('click', function () { stopTour(); step(1); });
  $('xm-tour').addEventListener('click', function () { if (tourTimer) stopTour(); else startTour(); });
  $('xm-reset').addEventListener('click', function () {
    stopTour();
    current = null;
    if (map) map.closePopup();
    setActiveMarker(null);
    try { history.replaceState(null, '', location.pathname + location.search); } catch (err) { /* ignore */ }
    markActive();
    resetView(true);
  });
  $('xm-view-list').addEventListener('click', function () { stopTour(); setView('list'); });
  $('xm-view-map').addEventListener('click', function () { setView('map'); });

  document.addEventListener('keydown', function (ev) {
    if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
    var t = ev.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (map && map.getContainer().contains(t)) return;   // Leaflet pans with arrows when the map has focus
    if (ev.key === 'ArrowRight') { ev.preventDefault(); stopTour(); step(1); }
    else if (ev.key === 'ArrowLeft') { ev.preventDefault(); stopTour(); step(-1); }
    else if (ev.key === 'Escape' && map) { stopTour(); map.closePopup(); }
  });

  var onMq = function () {
    setView(mqMobile.matches ? 'list' : 'map');
    if (map) setTimeout(function () { map.invalidateSize(); }, 50);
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
  if (hasLeaflet) setView(mqMobile.matches ? 'list' : 'map');

  if (map) {
    resetView(false);
    syncLayers();
    updateHud();
    var initial = decodeURIComponent(location.hash.slice(1));
    if (!expById[initial]) {
      DATA.places.forEach(function (p) { if (p.id === initial) initial = p.experiences[0].id; });
    }
    if (expById[initial]) {
      setTimeout(function () { select(initial, { fly: true, hash: false }); }, 350);
    }
  }
  markActive();
})();
