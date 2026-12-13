#!/usr/bin/env node
// Browser checks for the experience map and the home page hooks.
// Usage: npm test   (starts `serve` on :5077, runs Chromium via Playwright with software WebGL, writes tests/screenshots/)
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const shots = join(root, 'tests/screenshots');
mkdirSync(shots, { recursive: true });
const PORT = 5077;
const BASE = process.env.BASE_URL || `http://localhost:${PORT}`; // e.g. BASE_URL=https://danielibarra.com npm test
const OFFLINE_TILES = process.argv.includes('--offline-tiles');

const sandbox = { window: {} };
vm.runInNewContext(readFileSync(join(root, 'data/experience.js'), 'utf8'), sandbox);
const DATA = sandbox.window.EXPERIENCE_DATA;

let failures = 0;
const ok = (cond, msg) => { if (cond) console.log('ok   ' + msg); else { failures++; console.log('FAIL ' + msg); } };

function metres(a, b) {
  const R = 6371000, toR = (d) => d * Math.PI / 180;
  const dLat = toR(b[0] - a[0]), dLon = toR(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a[0])) * Math.cos(toR(b[0])) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// ---------- data checks (no browser) ----------
const allowed = ['case', 'green-library', 'innovation-1', 'graham-center', 'pg6', 'ocean-bank', 'business', 'pinecrest-prep', 'ktmb', 'riviera', 'milams', 'orangetheory', 'columbus', 'tamiami-pool'];
ok(JSON.stringify(DATA.places.map((p) => p.id).sort()) === JSON.stringify([...allowed].sort()), 'place ids equal the privacy allow-list');
const exps = DATA.places.flatMap((p) => p.experiences);
ok(DATA.places.length === 14 && exps.length === 15 && DATA.online.length === 3, '14 places, 15 experiences, 3 online items');
ok(new Set(exps.map((e) => e.id)).size === exps.length, 'experience ids unique');
const cats = new Set(DATA.categories.map((c) => c.id));
ok(exps.every((e) => cats.has(e.category)), 'every experience has a valid category');
const fiu = DATA.places.filter((p) => p.campus === 'fiu-mmc');
ok(fiu.length === 7, '7 FIU MMC buildings');
ok(fiu.every((p) => metres([p.lat, p.lon], [DATA.campus.lat, DATA.campus.lon]) > 50), 'no FIU pin on the campus centroid');
let minGap = Infinity;
for (let i = 0; i < fiu.length; i++) for (let j = i + 1; j < fiu.length; j++) minGap = Math.min(minGap, metres([fiu[i].lat, fiu[i].lon], [fiu[j].lat, fiu[j].lon]));
ok(minGap > 100, `FIU buildings at least 100 m apart (min ${Math.round(minGap)} m)`);
ok(DATA.places.every((p) => metres([p.lat, p.lon], [25.910, -80.139]) > 2000), 'nothing at FIU Biscayne Bay Campus');
const grouped = DATA.places.find((p) => p.id === 'innovation-1');
ok(grouped.experiences.map((e) => e.id).join() === 'cis-3590,init-build', 'Innovation 1 groups CIS 3590 + INIT Build');
const FP = (() => { const sb = { window: {} }; vm.runInNewContext(readFileSync(join(root, 'data/footprints.js'), 'utf8'), sb); return sb.window.EXPERIENCE_FOOTPRINTS; })();
function inRing(x, y, ring) { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [x1, y1] = ring[i], [x2, y2] = ring[j]; if ((y1 > y) !== (y2 > y) && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1) c = !c; } return c; }
function nearOutline(p) {
  const fs = FP.features.filter((f) => f.properties.place === p.id);
  if (!fs.length) return true; // pin-only places (KTMB)
  return fs.some((f) => { const ring = f.geometry.coordinates[0]; return inRing(p.lon, p.lat, ring) || ring.some(([x, y]) => metres([p.lat, p.lon], [y, x]) < 15); });
}
ok(DATA.places.every(nearOutline), 'every pin is on or within 15 m of its highlighted building' + DATA.places.filter((p) => !nearOutline(p)).map((p) => ' ' + p.id).join(''));
const stBrendan = ['way/435807717', 'way/264127005', 'way/264127001', 'way/264127004', 'way/264127007', 'way/972097806', 'way/972097807', 'way/972097808', 'way/972097809', 'way/972097810'];
ok(!FP.features.some((f) => stBrendan.includes(f.properties.osm)), 'no St. Brendan church or school building is highlighted');
const tam = DATA.places.find((p) => p.id === 'tamiami-pool');
ok(tam && /Metro Aquatic Club of Miami/.test(tam.experiences[0].title) && metres([tam.lat, tam.lon], [25.74834, -80.37709]) < 30, 'MACM entry is at the Tamiami Park pool');
const hs = DATA.places.find((p) => p.id === 'columbus');
ok(metres([hs.lat, hs.lon], [25.74155, -80.33858]) < 60 && metres([hs.lat, hs.lon], [25.7407, -80.33653]) > 150, 'Columbus pin is by the Explorers field, not on St. Brendan Church');
ok(hs && hs.experiences[0].category === 'highschool' && /1210/.test(hs.experiences[0].facts.join()) && /Medallion/.test(hs.experiences[0].facts.join()), 'Columbus High School entry with SAT and Bright Futures');
ok(!/charter (?:company|operator) (?:named|called)/i.test(JSON.stringify(DATA)), 'charter company stays unnamed');

// ---------- voice checks (ported from tailor-application/assets/voicecheck.py) ----------
const VOICE = [
  ['dash', /—|–| -- /],
  ['not-X-but-Y', /\bnot (?:just |only |merely )?[^.;]{1,40}?,? (?:but|it'?s|it was|rather)\b|\bisn'?t just\b|\brather than\b/i],
  ['ai-word', /\b(?:delve|leverag\w*|spearhead\w*|passionate|thrilled|robust|seamless\w*|tapestry|testament|pivotal|foster\w*|synerg\w*|cutting[- ]edge|innovative|showcas\w*|underscor\w*|navigat\w* the|landscape|realm|journey|meticulous\w*|honed|unwavering|invaluable|resonat\w*|keen|harness\w*|elevat\w*|streamlin\w*|empower\w*|dynamic|intricac\w*|multifaceted|vibrant|commitment to excellence|deeply)\b/i],
  ['cliche', /meaningful impact|hit the ground running|unique blend|valuable asset|strong foundation|proven track record|make a difference|bring to the table|fast-paced/i],
  ['aphorism', /(?:^|\.\s)(?:That(?:'s| is)|This is) (?:why|what|the (?:habit|kind|mindset))/],
  ['crafted', /where \w+ meets \w+|has always (?:been|fascinated)|ever since I was|from a young age|staying calm|owning a responsibility/i],
];
const prose = [];
for (const e of exps) { prose.push(e.blurb, e.role, ...(e.facts || [])); }
for (const o of DATA.online) prose.push(o.title, o.note || '');
const hits = [];
for (const t of prose) for (const [name, re] of VOICE) { const m = t && t.match(re); if (m) hits.push(`[${name}] "${m[0]}" in "${t.slice(0, 50)}"`); }
ok(hits.length === 0, 'voice: no AI tells in blurbs, roles and facts' + (hits.length ? ' → ' + hits.join(' | ') : ''));
ok(exps.every((e) => /\bI\b/.test(e.blurb)), 'voice: every blurb is first person');

// ---------- server ----------
const server = spawn(join(root, 'node_modules/.bin/serve'), ['.', '--listen', String(PORT), '--no-clipboard'], { cwd: root, stdio: 'ignore' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 0; i < 50; i++) { try { const r = await fetch(BASE + '/map.html'); if (r.ok) break; } catch { /* not up yet */ } await wait(200); }

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function newPage(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, ...opts });
  if (OFFLINE_TILES || opts.blockTiles) await ctx.route(/openfreemap\.org/, (r) => r.abort());
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  return { ctx, page, errors };
}
// tile failures from an offline sandbox are network noise, not page bugs; record them separately
const isTileNoise = (t) => /Failed to load resource/.test(t) && (OFFLINE_TILES || /net::ERR/.test(t));
const pinDrift = (page) => page.evaluate(() => {
  const m = window.__xm.map, r = m.getContainer().getBoundingClientRect(), D = window.EXPERIENCE_DATA.places;
  let worst = 0;
  document.querySelectorAll('.xm-pin').forEach((n) => { const p = D.find((q) => q.id === n.dataset.place), pt = m.project([p.lon, p.lat]), b = n.getBoundingClientRect(); worst = Math.max(worst, Math.hypot(b.x + b.width / 2 - r.x - pt.x, b.y + b.height / 2 - r.y - pt.y)); });
  return Math.round(worst * 10) / 10;
});
const mapReady = (page) => page.waitForFunction(() => window.__xm && window.__xm.ready, null, { timeout: 30000 }).catch(() => {});

try {
  // ---------- home page ----------
  {
    const { ctx, page, errors } = await newPage();
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    ok(await page.locator('nav .nav-links a[href="./map.html"]').count() === 1, 'home: desktop nav has MAP link');
    ok(await page.locator('nav .nav-mobile-menu a[href="./map.html"]').count() === 1, 'home: mobile nav has MAP link');
    ok(await page.locator('#experience-map a[href="./map.html"]').count() >= 1, 'home: teaser section links to map');
    await page.locator('#experience-map').scrollIntoViewIfNeeded();
    await wait(900);
    await page.locator('#experience-map').screenshot({ path: join(shots, 'home-teaser.png') });
    await page.screenshot({ path: join(shots, 'home-nav.png'), clip: { x: 0, y: 0, width: 1440, height: 64 } });
    const navOverflow = await page.evaluate(() => document.querySelector('nav').scrollWidth > window.innerWidth);
    ok(!navOverflow, 'home: nav fits at 1440px');
    const real = errors.filter((t) => !isTileNoise(t));
    ok(real.length === 0, 'home: zero console errors' + (real.length ? ' → ' + real.join(' | ') : ''));
    await ctx.close();
  }
  {
    const { ctx, page } = await newPage({ viewport: { width: 1280, height: 800 } });
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await page.screenshot({ path: join(shots, 'home-nav-1280.png'), clip: { x: 0, y: 0, width: 1280, height: 64 } });
    const wraps = await page.evaluate(() => { const l = document.querySelector('.nav-links'); return l.getBoundingClientRect().height > 40 || document.querySelector('nav').scrollWidth > innerWidth; });
    ok(!wraps, 'home: nav does not wrap or overflow at 1280px');
    await ctx.close();
  }

  // ---------- map page, desktop ----------
  {
    const { ctx, page, errors } = await newPage();
    await page.goto(BASE + '/map.html', { waitUntil: 'load' });
    await mapReady(page);
    await wait(800);
    ok(await page.locator('.xm-static').count() === 0, 'map: static fallback replaced by app');
    ok(await page.locator('.xm-pin').count() === 7, 'map: 7 off-campus pins at overview zoom');
    ok((await pinDrift(page)) <= 2, `map: overview pins sit on their coordinates (drift ${await pinDrift(page)}px)`);
    const chipBox = await page.locator('.xm-campus').boundingBox(), tamBox = await page.locator('.xm-pin[data-place="tamiami-pool"]').boundingBox();
    ok(!(tamBox.x < chipBox.x + chipBox.width && tamBox.x + tamBox.width > chipBox.x && tamBox.y < chipBox.y + chipBox.height && tamBox.y + tamBox.height > chipBox.y), 'map: FIU chip does not cover the Tamiami pin');
    ok(await page.locator('.xm-campus').count() === 1, 'map: FIU campus chip at overview zoom');
    ok(await page.locator('.xm-online__list li').count() === 3, 'map: learned-online callout lists 3 items');
    ok(await page.locator('.xm-dot').count() === 15, 'map: timeline has 15 stops');
    ok(await page.locator('.xm-chip[data-cat]').count() === 9, 'map: 9 category chips');
    ok(await page.evaluate(() => { const m = window.__xm.map; return !!(m.getLayer('xm-3d') && m.getLayer('xm-fp')) && m.getLayer('xm-3d').type === 'fill-extrusion'; }), 'map: 3D building layers present');
    const ui = await page.evaluate(() => document.querySelector('.xm-side').innerText + ' ' + document.querySelector('.xm-timeline').innerText);
    ok(!/browser tab|use ← →|\/\/ FILTER|\/\/ PLACES|0x7B/.test(ui), 'map: extra UI text removed');
    await page.screenshot({ path: join(shots, 'map-desktop.png') });

    await page.locator('.xm-campus').click();
    await wait(3500);
    ok(await page.locator('.xm-pin').count() === 14, 'map: campus click shows all 14 pins (7 FIU separate)');
    ok((await pinDrift(page)) <= 2, `map: campus pins sit on their buildings (drift ${await pinDrift(page)}px)`);
    ok(await page.evaluate(() => window.__xm.map.getPitch()) > 20, 'map: campus view is tilted (3D)');
    const boxes = await page.$$eval('.xm-pin', (els) => els.map((e) => e.getBoundingClientRect()).map((r) => [r.x, r.y]));
    let overlap = false;
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) if (Math.abs(boxes[i][0] - boxes[j][0]) < 16 && Math.abs(boxes[i][1] - boxes[j][1]) < 16) overlap = true;
    ok(!overlap, 'map: no two pins overlap at campus zoom');
    await page.screenshot({ path: join(shots, 'map-campus.png') });

    // grouped building card
    const inv = page.locator('.xm-pin', { has: page.locator('.xm-pin__badge') });
    ok(await inv.count() === 1 && (await inv.locator('.xm-pin__badge').textContent()) === '2', 'map: Innovation 1 pin shows a "2" badge');
    await inv.click();
    await wait(1500);
    const card = page.locator('.xm-card');
    ok(await card.locator('.xm-card__exp').count() === 2, 'map: Innovation 1 card lists 2 experiences');
    const ctext = await card.textContent();
    ok(/CIS 3590/.test(ctext) && /INIT Build Demo Day/.test(ctext) && /Dec 4, 2026/.test(ctext), 'map: grouped card content');
    await page.screenshot({ path: join(shots, 'map-card-grouped.png') });

    // Green Library card with certificates
    await page.goto(BASE + '/map.html#green-library', { waitUntil: 'load' });
    await mapReady(page);
    await wait(3000);
    const g = await page.locator('.xm-card').textContent();
    ok(/Steven & Dorothea Green Library/.test(g) && /Technical Principles/.test(g) && /Applications/.test(g) && /Dec 2022/.test(g) && /May 2023/.test(g), 'map: deep link opens Green Library card with both certificates');

    // deep link
    await page.goto(BASE + '/map.html#shellhacks-2025', { waitUntil: 'load' });
    await mapReady(page);
    await wait(3000);
    const s = await page.locator('.xm-card').textContent().catch(() => '');
    ok(/Ernest R. Graham Center/.test(s) && /RapidAid/.test(s), 'map: #shellhacks-2025 opens the Graham Center card');
    ok(await page.locator('.xm-dot.is-active[data-id="shellhacks-2025"]').count() === 1, 'map: timeline marks the deep-linked stop');
    await page.screenshot({ path: join(shots, 'map-deeplink.png') });

    // filters
    await page.locator('#xm-reset').click();
    await wait(1400);
    for (const c of ['research', 'study', 'opensource', 'project', 'hackathon', 'teaching', 'career', 'highschool']) await page.locator(`.xm-chip[data-cat="${c}"]`).click();
    await wait(1600);
    const workPlaces = await page.$$eval('.xm-place', (els) => els.map((e) => e.getAttribute('data-place')).sort());
    ok(JSON.stringify(workPlaces) === JSON.stringify(['ktmb', 'milams', 'orangetheory', 'riviera']), 'map: WORK filter leaves the 4 work places');
    ok(await page.locator('.xm-campus').count() === 0, 'map: campus chip hidden when no FIU place matches');
    ok(await page.locator('.xm-dot').count() === 4, 'map: timeline filtered to 4 work stops');
    await page.screenshot({ path: join(shots, 'map-filter-work.png') });
    await page.locator('.xm-chip[data-cat="work"]').click();
    await wait(300);
    ok(await page.locator('#xm-status').isVisible() && /No categories/.test(await page.locator('#xm-status').textContent()), 'map: empty-state message when all filters off');
    await page.locator('#xm-all').click();
    await wait(1400);
    ok(await page.locator('.xm-dot').count() === 15, 'map: ALL restores every stop');

    // timeline keyboard
    await page.locator('body').click({ position: { x: 5, y: 300 } });
    await page.keyboard.press('ArrowRight');
    await wait(3000);
    ok(await page.locator('.xm-dot.is-active').getAttribute('data-id') === 'columbus-hs', 'map: → starts the timeline at Columbus (2016)');
    ok(/Christopher Columbus High School/.test(await page.locator('.xm-card').textContent().catch(() => '')), 'map: timeline step opens the card');
    await page.keyboard.press('ArrowRight');
    await wait(3000);
    ok(await page.locator('.xm-dot.is-active').getAttribute('data-id') === 'macm-swim', 'map: → then MACM (2016)');
    ok(page.url().endsWith('#macm-swim'), 'map: hash follows the selection');
    await page.locator('#xm-prev').click();
    await wait(3000);
    ok(await page.locator('.xm-dot.is-active').getAttribute('data-id') === 'columbus-hs', 'map: ◀ goes back');

    // related link Pinecrest -> PG6
    await page.goto(BASE + '/map.html#ignite-pinecrest', { waitUntil: 'load' });
    await mapReady(page);
    await wait(3000);
    await page.locator('.xm-card__rel').click();
    await wait(3500);
    ok(/Tech Station, Parking Garage 6/.test(await page.locator('.xm-card').textContent().catch(() => '')), 'map: Pinecrest card links to the PG6 training pin');

    // keyboard on a marker
    await page.locator('#xm-reset').click();
    await wait(2000);
    await page.locator('.xm-pin').first().focus();
    await page.keyboard.press('Enter');
    await wait(3500);
    ok(await page.locator('.xm-card').count() === 1, 'map: Enter on a focused pin opens its card');

    // panel stays out of the way: drag and wheel move the map, no text selected, one panel on rapid clicks
    await page.locator('#xm-reset').click(); await wait(2000);
    await page.locator('.xm-campus').click(); await wait(2800);
    await page.locator('.xm-pin[data-place="ocean-bank"]').click(); await wait(1800);
    const c0 = await page.evaluate(() => window.__xm.map.getCenter().toArray());
    await page.mouse.move(1050, 450); await page.mouse.down(); await page.mouse.move(850, 400, { steps: 12 }); await page.mouse.up(); await wait(600);
    const c1 = await page.evaluate(() => window.__xm.map.getCenter().toArray());
    ok(c0[0] !== c1[0] && await page.locator('#xm-card').isVisible(), 'panel open: drag pans the map and the panel stays');
    ok(await page.evaluate(() => String(getSelection()).length === 0), 'panel open: dragging selects no text');
    const z0 = await page.evaluate(() => window.__xm.map.getZoom());
    await page.mouse.move(1050, 450); for (let i = 0; i < 3; i++) { await page.mouse.wheel(0, -300); await wait(120); } await wait(900);
    ok(await page.evaluate(() => window.__xm.map.getZoom()) > z0 + 0.2, 'panel open: wheel zooms the map');
    ok((await pinDrift(page)) <= 2, 'panel open: pins still on their coordinates after drag and zoom');
    const focusBefore = await page.evaluate(() => document.activeElement && document.activeElement.id);
    await page.locator('#xm-reset').click(); await wait(1800); await page.locator('.xm-campus').click(); await wait(2800);
    // three quick clicks while the camera is still flying; dispatched on the pin itself because a moving pin can slide under the sidebar
    for (const id of ['case', 'pg6', 'business']) { await page.locator(`.xm-pin[data-place="${id}"]`).dispatchEvent('click'); await wait(150); }
    await wait(2200);
    ok(await page.locator('#xm-card:not([hidden])').count() === 1 && await page.evaluate(() => window.__xm.selected) === 'business', 'rapid pin clicks: one panel showing the last place');
    ok(!/xm-card/.test(await page.evaluate(() => document.activeElement && document.activeElement.closest && (document.activeElement.closest('#xm-card') ? 'xm-card' : '')) || ''), 'panel does not steal keyboard focus');
    void focusBefore;
    await page.mouse.click(1100, 300); await wait(300); // click the map first: Esc must still work with the map focused
    if (await page.locator('#xm-card').isHidden()) { await page.locator('.xm-pin[data-place="business"]').dispatchEvent('click'); await wait(1500); }
    await page.locator('.maplibregl-canvas').focus();
    await page.keyboard.press('Escape'); await wait(200);
    ok(await page.locator('#xm-card').isHidden(), 'Esc closes the panel, even with the map focused');
    // building click (from the campus view, where every lit building is on screen)
    await page.locator('#xm-reset').click(); await wait(1800); await page.locator('.xm-campus').click(); await wait(2800);
    const hit = await page.evaluate(() => {
      const m = window.__xm.map, c = m.getCanvas().getBoundingClientRect();
      for (let y = 80; y < c.height - 120; y += 6) for (let x = 40; x < c.width - 80; x += 6) {
        const f = m.queryRenderedFeatures([x, y], { layers: ['xm-fp'] }), top = document.elementFromPoint(c.x + x, c.y + y);
        if (f.length && f[0].properties.place === 'graham-center' && top && top.classList.contains('maplibregl-canvas')) return { x: c.x + x, y: c.y + y };
      }
      return null;
    });
    if (hit) { await page.mouse.click(hit.x, hit.y); await wait(1500); }
    ok(hit && await page.evaluate(() => window.__xm.selected) === 'graham-center', 'clicking a highlighted building selects it');

    // privacy text checks on rendered page
    const body = (await page.content()).toLowerCase();
    ok(!/\b(my home(?! base)|my house|neighborhood|neighbourhood)\b/.test(body), 'map: no home/neighborhood wording');
    ok(!/biscayne bay campus/.test(body), 'map: no Biscayne Bay Campus');

    const real = errors.filter((t) => !isTileNoise(t));
    ok(real.length === 0, 'map desktop: zero console errors' + (real.length ? ' → ' + real.join(' | ') : ''));
    await ctx.close();
  }

  // ---------- map page, mobile ----------
  {
    const { ctx, page, errors } = await newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    await page.goto(BASE + '/map.html', { waitUntil: 'load' });
    await mapReady(page);
    await wait(600);
    ok(await page.locator('#xm').getAttribute('data-view') === 'list', 'mobile: list view by default');
    ok(await page.locator('.xm-item__blurb').first().isVisible(), 'mobile: list shows blurbs');
    const hScroll = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth || document.querySelector('.xm-side').scrollWidth > document.querySelector('.xm-side').clientWidth);
    ok(!hScroll, 'mobile: no horizontal scrolling');
    await page.screenshot({ path: join(shots, 'mobile-list.png') });
    await page.locator('.xm-online').scrollIntoViewIfNeeded();
    await page.screenshot({ path: join(shots, 'mobile-online.png') });
    await page.locator('.xm-item[data-id="ignite-pinecrest"] .xm-item__main').tap();
    await wait(3500);
    ok(await page.locator('#xm').getAttribute('data-view') === 'map', 'mobile: "show on map" switches to map view');
    ok(/Pinecrest Preparatory Academy/.test(await page.locator('.xm-card').textContent().catch(() => '')), 'mobile: card open after show on map');
    await page.screenshot({ path: join(shots, 'mobile-map-card.png') });
    await page.locator('#xm-view-list').tap();
    ok(await page.locator('#xm').getAttribute('data-view') === 'list', 'mobile: toggle back to list');
    const real = errors.filter((t) => !isTileNoise(t));
    ok(real.length === 0, 'mobile: zero console errors' + (real.length ? ' → ' + real.join(' | ') : ''));
    await ctx.close();
  }

  // ---------- 360px ----------
  {
    const { ctx, page } = await newPage({ viewport: { width: 360, height: 740 } });
    await page.goto(BASE + '/map.html', { waitUntil: 'domcontentloaded' });
    await wait(400);
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), '360px: no horizontal overflow');
    await ctx.close();
  }

  // ---------- tile failure ----------
  {
    const { ctx, page, errors } = await newPage({ blockTiles: true });
    await page.goto(BASE + '/map.html', { waitUntil: 'load' });
    await wait(2500);
    ok(/didn't load/i.test(await page.locator('#xm-status').textContent()), 'tiles blocked: notice shown');
    ok(await page.locator('.xm-item').count() === 15, 'tiles blocked: list still works');
    const pageErrors = errors.filter((t) => !/Failed to load resource|ERR_FAILED/.test(t));
    ok(pageErrors.length === 0, 'tiles blocked: no script errors');
    await page.screenshot({ path: join(shots, 'map-no-tiles.png') });
    await ctx.close();
  }

  // ---------- reduced motion ----------
  {
    const { ctx, page, errors } = await newPage({ reducedMotion: 'reduce' });
    await page.goto(BASE + '/map.html#sylab', { waitUntil: 'load' });
    await mapReady(page);
    await wait(1200);
    ok(/SyLab/.test(await page.locator('.xm-card').textContent().catch(() => '')), 'reduced motion: deep link opens without long animation');
    ok(errors.filter((t) => !isTileNoise(t)).length === 0, 'reduced motion: zero console errors');
    await ctx.close();
  }
} finally {
  await browser.close();
  server.kill();
}

console.log(failures ? `\n${failures} check(s) failed` : '\nall checks passed');
process.exit(failures ? 1 : 0);
