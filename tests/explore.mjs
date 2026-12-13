#!/usr/bin/env node
// Scripted visitor session for the experience map: clicks around like a person would,
// saves numbered screenshots to tests/screenshots/explore-*.png for a human to look at,
// and prints what moved, what opened, pin drift and console errors.
// Usage: node tests/explore.mjs            (local, starts serve on :5078)
//        BASE_URL=https://danielibarra.com node tests/explore.mjs
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const shots = join(root, 'tests/screenshots');
mkdirSync(shots, { recursive: true });
const PORT = 5078;
const BASE = process.env.BASE_URL || `http://localhost:${PORT}`;
const sandbox = { window: {} };
vm.runInNewContext(readFileSync(join(root, 'data/experience.js'), 'utf8'), sandbox);
const DATA = sandbox.window.EXPERIENCE_DATA;

let server = null;
if (!process.env.BASE_URL) {
  server = spawn(join(root, 'node_modules/.bin/serve'), ['.', '--listen', String(PORT), '--no-clipboard'], { cwd: root, stdio: 'ignore' });
  for (let i = 0; i < 50; i++) { try { if ((await fetch(BASE + '/map.html')).ok) break; } catch { /* wait */ } await new Promise((r) => setTimeout(r, 200)); }
}

let fails = 0, n = 0;
const log = (ok, msg) => { if (!ok) fails++; console.log((ok ? 'ok   ' : 'FAIL ') + msg); };
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

async function open(ctxOpts) {
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(BASE + '/map.html', { waitUntil: 'load' });
  await page.waitForFunction(() => window.__xm && window.__xm.ready, null, { timeout: 60000 });
  return { ctx, page, errors };
}
const settle = (page) => page.waitForFunction(() => { const m = window.__xm.map; return m && !m.isMoving() && m.loaded(); }, null, { timeout: 20000 }).then(() => page.waitForTimeout(250)).catch(() => {});
const shot = async (page, name) => { n++; await page.screenshot({ path: join(shots, `explore-${String(n).padStart(2, '0')}-${name}.png`) }); };
const cam = (page) => page.evaluate(() => { const m = window.__xm.map, c = m.getCenter(); return { lng: c.lng, lat: c.lat, zoom: m.getZoom(), bearing: m.getBearing(), pitch: m.getPitch() }; });
// largest distance between a pin's drawn center and where its coordinate projects
const drift = (page) => page.evaluate((places) => {
  const m = window.__xm.map, r = m.getContainer().getBoundingClientRect();
  let worst = 0, who = '';
  document.querySelectorAll('.xm-pin').forEach((n) => {
    const p = places.find((q) => q.id === n.dataset.place), pt = m.project([p.lon, p.lat]), b = n.getBoundingClientRect();
    const d = Math.hypot(b.x + b.width / 2 - r.x - pt.x, b.y + b.height / 2 - r.y - pt.y);
    if (d > worst) { worst = d; who = p.id; }
  });
  return { worst: Math.round(worst * 10) / 10, who };
}, DATA.places);
// is the selected place's point visible and not under the panel?
const framed = (page) => page.evaluate((places) => {
  const m = window.__xm.map, id = window.__xm.selected, p = places.find((q) => q.id === id);
  if (!p) return { ok: false, why: 'nothing selected' };
  const r = m.getContainer().getBoundingClientRect(), pt = m.project([p.lon, p.lat]);
  const x = r.x + pt.x, y = r.y + pt.y;
  const panel = document.getElementById('xm-card').getBoundingClientRect();
  const tl = document.querySelector('.xm-timeline').getBoundingClientRect();
  const inMap = x > r.x && x < r.right && y > r.y && y < tl.top;
  const underPanel = x > panel.left && x < panel.right && y > panel.top && y < panel.bottom;
  return { ok: inMap && !underPanel, why: `x=${Math.round(x)} y=${Math.round(y)} inMap=${inMap} underPanel=${underPanel}` };
}, DATA.places);

// a person who can't see a pin zooms back out to the campus first
async function reachable(page, id) {
  const inView = () => page.evaluate((id) => {
    const n = document.querySelector(`.xm-pin[data-place="${id}"]`); if (!n) return false;
    const b = n.getBoundingClientRect(), r = window.__xm.map.getContainer().getBoundingClientRect();
    const pan = document.getElementById('xm-card').getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2;
    const top = document.elementFromPoint(x, y);
    return x > r.x + 10 && x < r.right - 60 && y > r.y + 10 && y < document.querySelector('.xm-timeline').getBoundingClientRect().top - 10 && top && n.contains(top);
  }, id);
  if (await inView()) return;
  await page.locator('#xm-reset').click(); await settle(page);
  if (DATA.places.find((p) => p.id === id).campus) { await page.locator('.xm-campus').click(); await settle(page); }
}

try {
  // ---------------- desktop ----------------
  {
    const { ctx, page, errors } = await open({ viewport: { width: 1440, height: 900 } });
    await settle(page); await shot(page, 'overview');
    let d = await drift(page); log(d.worst <= 2, `overview: pin drift ${d.worst}px (${d.who})`);
    const chip = await page.locator('.xm-campus').boundingBox();
    const tam = await page.locator('.xm-pin[data-place="tamiami-pool"]').boundingBox();
    log(chip && tam && !(tam.x < chip.x + chip.width && tam.x + tam.width > chip.x && tam.y < chip.y + chip.height && tam.y + tam.height > chip.y), 'overview: FIU chip does not cover the Tamiami pin');

    await page.locator('.xm-campus').click(); await settle(page); await shot(page, 'campus');
    d = await drift(page); log(d.worst <= 2, `campus: pin drift ${d.worst}px (${d.who})`);

    // click every pin that is on screen at campus zoom
    const fiu = DATA.places.filter((p) => p.campus === 'fiu-mmc').map((p) => p.id);
    for (const id of fiu) {
      await reachable(page, id);
      await page.locator(`.xm-pin[data-place="${id}"]`).click();
      await settle(page);
      const sel = await page.evaluate(() => window.__xm.selected);
      const title = await page.locator('#xm-card .xm-card__name').textContent().catch(() => '');
      const f = await framed(page);
      log(sel === id && f.ok, `click ${id}: panel "${title}", building framed (${f.why})`);
      d = await drift(page); log(d.worst <= 2, `after ${id}: pin drift ${d.worst}px`);
      await shot(page, 'pin-' + id);
    }

    // with the panel open: drag, rotate, zoom
    let a = await cam(page);
    await page.mouse.move(1000, 450); await page.mouse.down(); await page.mouse.move(800, 380, { steps: 15 }); await page.mouse.up();
    await settle(page); let b = await cam(page);
    const sel = await page.evaluate(() => window.__xm.selected);
    log((a.lng !== b.lng || a.lat !== b.lat) && sel, `drag with panel open: map moved, panel still shows ${sel}`);
    log(await page.evaluate(() => String(window.getSelection())).then((t) => t.length === 0), 'drag did not select text');
    await shot(page, 'drag');
    a = b;
    await page.mouse.move(1000, 450); await page.mouse.down({ button: 'right' }); await page.mouse.move(1180, 420, { steps: 15 }); await page.mouse.up({ button: 'right' });
    await settle(page); b = await cam(page);
    log(Math.abs(b.bearing - a.bearing) > 5, `right-drag rotates: bearing ${a.bearing.toFixed(1)} → ${b.bearing.toFixed(1)}`);
    d = await drift(page); log(d.worst <= 2, `rotated: pin drift ${d.worst}px`);
    await shot(page, 'rotate');
    a = b;
    await page.mouse.move(1000, 450); for (let i = 0; i < 4; i++) { await page.mouse.wheel(0, -240); await page.waitForTimeout(120); }
    await settle(page); b = await cam(page);
    log(b.zoom > a.zoom + 0.3, `wheel zooms in: ${a.zoom.toFixed(2)} → ${b.zoom.toFixed(2)}`);
    await shot(page, 'zoom');
    // ctrl+drag tilt
    a = b;
    await page.keyboard.down('Control'); await page.mouse.move(1000, 500); await page.mouse.down(); await page.mouse.move(1000, 420, { steps: 12 }); await page.mouse.up(); await page.keyboard.up('Control');
    await settle(page); b = await cam(page);
    d = await drift(page); log(d.worst <= 2, `tilt ${a.pitch.toFixed(0)}° → ${b.pitch.toFixed(0)}°: pin drift ${d.worst}px`);

    // click a highlighted building, away from its pin
    await page.locator('#xm-reset').click(); await settle(page);
    await page.locator('.xm-campus').click(); await settle(page);
    const hit = await page.evaluate(() => {
      const m = window.__xm.map, c = m.getCanvas().getBoundingClientRect();
      for (let y = 80; y < c.height - 120; y += 6) for (let x = 420; x < c.width - 80; x += 6) {
        const f = m.queryRenderedFeatures([x, y], { layers: ['xm-fp'] });
        const top = document.elementFromPoint(c.x + x, c.y + y);
        if (f.length && f[0].properties.place === 'green-library' && top && top.classList.contains('maplibregl-canvas')) return { x: c.x + x, y: c.y + y };
      }
      return null;
    });
    if (hit) { await page.mouse.click(hit.x, hit.y); await settle(page); }
    log(hit && (await page.evaluate(() => window.__xm.selected)) === 'green-library', 'clicking the Green Library building selects it');
    await shot(page, 'building-click');

    // rapid clicks on three pins
    await page.locator('#xm-reset').click(); await settle(page); await page.locator('.xm-campus').click(); await settle(page);
    for (const id of ['case', 'pg6', 'business']) { await page.locator(`.xm-pin[data-place="${id}"]`).click({ force: true }).catch(() => {}); await page.waitForTimeout(150); }
    await settle(page);
    log((await page.locator('#xm-card:not([hidden])').count()) === 1 && (await page.evaluate(() => window.__xm.selected)) === 'business', 'rapid clicks: one panel, last place (business)');
    await shot(page, 'rapid');

    // timeline through every stop, checking framing
    for (let i = 0; i < DATA.places.flatMap((p) => p.experiences).length; i++) {
      await page.locator('#xm-next').click(); await settle(page);
      const f = await framed(page); const s = await page.evaluate(() => window.__xm.selected);
      log(f.ok, `timeline stop ${i + 1} (${s}): building framed (${f.why})`);
      if (['columbus', 'tamiami-pool', 'riviera', 'orangetheory', 'ktmb', 'milams', 'pinecrest-prep'].includes(s)) await shot(page, 'tl-' + s);
    }
    // drag during a fly
    await page.locator('.xm-dot').first().click(); await page.waitForTimeout(300);
    await page.mouse.move(1000, 450); await page.mouse.down(); await page.mouse.move(900, 450, { steps: 6 }); await page.mouse.up();
    await settle(page);
    log((await page.evaluate(() => window.__xm.selected)) === 'columbus', 'dragging mid-fly keeps the selected panel');
    // filter hides the selected place
    await page.locator('.xm-chip[data-cat="highschool"]').click(); await settle(page);
    log(await page.locator('#xm-card').isHidden(), 'filtering out the selected place closes the panel');
    await page.locator('#xm-all').click(); await settle(page);
    // Esc closes
    await reachable(page, 'milams');
    await page.locator('.xm-pin[data-place="milams"]').click(); await settle(page);
    await page.keyboard.press('Escape');
    log(await page.locator('#xm-card').isHidden(), 'Esc closes the panel');
    // resize with panel open
    await page.locator('.xm-pin[data-place="milams"]').click(); await settle(page);
    await page.setViewportSize({ width: 1024, height: 760 }); await settle(page); await shot(page, 'resize-1024');
    d = await drift(page); log(d.worst <= 2, `resized: pin drift ${d.worst}px`);
    // tour runs, drag stops it
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.locator('#xm-tour').click(); await page.waitForTimeout(6000); await shot(page, 'tour');
    await page.mouse.move(1000, 450); await page.mouse.down(); await page.mouse.move(950, 430, { steps: 5 }); await page.mouse.up();
    log((await page.locator('#xm-tour').getAttribute('aria-pressed')) === 'false', 'dragging stops the tour');
    log(errors.length === 0, 'desktop: zero console errors' + (errors.length ? ' → ' + errors.slice(0, 3).join(' | ') : ''));
    await ctx.close();
  }

  // ---------------- phone ----------------
  {
    const { ctx, page, errors } = await open({ ...devices['iPhone 13'] });
    await shot(page, 'phone-list');
    await page.locator('.xm-item[data-id="macm-swim"] .xm-item__main').tap();
    await settle(page); await shot(page, 'phone-sheet-macm');
    let f = await framed(page); log(f.ok, `phone: MACM pool framed above the sheet (${f.why})`);
    let d = await drift(page); log(d.worst <= 2, `phone: pin drift ${d.worst}px`);
    const a = await cam(page);
    await page.mouse.move(195, 200); await page.mouse.down(); await page.mouse.move(120, 230, { steps: 10 }); await page.mouse.up();
    await settle(page); const b = await cam(page);
    log(a.lng !== b.lng && (await page.locator('#xm-card').isVisible()), 'phone: drag moves the map, sheet stays');
    await page.locator('.xm-panel__close').tap(); await settle(page);
    log(await page.locator('#xm-card').isHidden(), 'phone: × closes the sheet');
    await page.locator('#xm-view-list').tap();
    await page.locator('.xm-item[data-id="columbus-hs"] .xm-item__main').tap(); await settle(page);
    f = await framed(page); log(f.ok, `phone: Columbus framed (${f.why})`); await shot(page, 'phone-sheet-columbus');
    log(errors.length === 0, 'phone: zero console errors' + (errors.length ? ' → ' + errors.slice(0, 3).join(' | ') : ''));
    await ctx.close();
  }
} finally {
  await browser.close();
  if (server) server.kill();
}
console.log(fails ? `\n${fails} problem(s); screenshots in tests/screenshots/explore-*` : `\nsession clean; ${n} screenshots in tests/screenshots/explore-*`);
process.exit(fails ? 1 : 0);
