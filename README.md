# Daniel Ibarra — Portfolio

**It's live — just open it in your browser:**

### 👉 https://danielibarra.com

A single-page portfolio: who I am, the projects I've built, my stack, and how to reach me. No install, nothing to download — the link above is the whole thing.

---

## About me

Hello! My name is Daniel Ibarra. I am a student at Florida International University pursuing a Bachelor of Science in Computer Science, with an expected graduation in Fall 2027. My main experience is in Java, Spring, PostgreSQL, HTML, CSS, and JavaScript. I love building things that are useful for myself and others, so I have dabbled in tons of other languages and technologies.

My main focus is to become a backend software engineer, with a goal of working at SpaceX because their goal of going to Mars fascinates me. I am specializing in backend web development using Java, Spring, PostgreSQL, and CI/CD. I have built multiple Spring Boot applications and deployed them on Heroku.

I enjoy all sorts of outdoor and indoor activities like sailing, hiking, and swimming. I like building home automation projects for my family using Raspberry Pis.

## What it is

A self-contained personal portfolio for Daniel Ibarra, a backend developer and computer-science student. One page, with:

- **About** — short intro and a profile card.
- **Skills** — animated proficiency meters (Java, Python, JavaScript, PostgreSQL) plus categorized tech chips grounded in real project work.
- **Projects** — Aviary, Deadhead, RapidAid, Compass, Pit Stop, and Photo Frame, each with its app icon (screenshots for Photo Frame), description, tech tags, and live + GitHub links.
- **Aviary live stats** — a `[ LIVE STATS ]` panel under Aviary (deep link `#aviary-stats`) with live user, aircraft, flight, hours, and alert totals and a recent-signups feed, read from Aviary's public `GET /api/public/stats` when the panel is opened. If Aviary can't be reached, it shows the last numbers it loaded.
- **Certifications** — each credential with a verify link.
- **Work experience** — each job with its logo (linked to the company's LinkedIn), plus an "open to opportunities" panel.
- **Education** — FIU and Christopher Columbus High School, each linked to its LinkedIn page.
- **Organizations** — INIT, the student tech community at FIU, with its Ignite Program mentorship listed under it.
- **Experience map** — a teaser on the home page (`#experience-map`) and a full interactive page at **[/map.html](https://danielibarra.com/map.html)** (see below).
- **Contact** — email, GitHub, LinkedIn, and a downloadable résumé.

The top nav collapses to a hamburger menu on screens 1040px and narrower, so it reads well on mobile.

## Featured projects

| Project | What it is | Live | Code |
|---|---|---|---|
| **Aviary** | Aircraft maintenance & flight-hours tracker for general-aviation owners | [open](https://aviary.danielibarra.com) | [repo](https://github.com/dannysusername/Aviary) |
| **Deadhead** | Charter trip optimizer: the cheapest way to fly a week of client trips | [open](https://deadhead.danielibarra.com) | [repo](https://github.com/dannysusername/Deadhead) |
| **RapidAid** | Disaster-relief aid-matching app with AI request categorization | [open](https://main.d2h3lh72uw4b1b.amplifyapp.com) | [repo](https://github.com/dannysusername/RapidAId) |
| **Compass** | School task tracker that parses syllabus PDFs into a calendar | [open](https://compass.danielibarra.com) | [repo](https://github.com/dannysusername/Compass) |
| **Pit Stop** | Team capstone: collaborative car maintenance tracker with vehicle sharing | [open](https://pitstop.danielibarra.com) | [repo](https://github.com/team-PitStop/PitStop) |
| **Photo Frame** | Raspberry Pi photo frame and household kiosk, run from a phone on the home wi-fi | runs on a home Pi | [repo](https://github.com/dannysusername/photoframe) |
| **Theater Scheduler** | INIT Build team desktop app that schedules servers for a movie theater | [download](https://github.com/Davbp24/advanced-web-dev/releases/latest) | [repo](https://github.com/Davbp24/advanced-web-dev) |
| **Ask-Your-Database** | CIS 3590 class project built on IBM Research's Mellea: plain-English questions to SQL, with a benchmark | — | [repo](https://github.com/dannysusername/mellea-nl2sql-group3/tree/issue-14-benchmark) |
| **BoxLang Expand Selection** | Pull request adding Expand Selection to the BoxLang language server | — | [PR](https://github.com/ortus-boxlang/boxlang-lsp/pull/76) |
| **Biscayne Bay Water Quality** | Streamlit dashboard for an underwater-vehicle water-quality survey | [open](https://danielibarra.streamlit.app) | [repo](https://github.com/dannysusername/StreamlitDataApp) |

## Experience map (`/map.html`)

An explorable map of where I've studied, researched, taught, hacked and worked around Miami.

- **3D buildings**: a tilted MapLibre GL map where every building in view is extruded, and the buildings I spent time in light up in their category color.
- **Pins** at building-level coordinates from OpenStreetMap Nominatim, so each FIU building (CASE, Green Library, Innovation 1, Graham Center, PG6, Ocean Bank Convocation Center, College of Business) gets its own pin instead of stacking on the campus center. Zoomed out, FIU collapses to one `FIU MMC ×7` chip.
- **Info panel** with place, dates, role and a first-person blurb. It docks to the top left on desktop and slides up as a bottom sheet on phones, so it never covers the building or blocks dragging, rotating or zooming. The camera frames the building beside the panel. Entries in the same building share one pin (Innovation 1: CIS 3590 + INIT Build Demo Day).
- **Click a lit building** to open its panel, same as clicking its pin.
- **Category filters**, a **timeline** (◀ ▶ or ← →, plus an auto **tour**), smooth fly-to, deep links like `/map.html#shellhacks-2025`.
- **List view**: sidebar on desktop, the default view on phones, with a LIST/MAP toggle.
- **Learned online** list for things with no place (Helsinki Java MOOC, AWS Academy).
- **Christopher Columbus High School** (2016 to 2020) with GPA, SAT, Bright Futures and swim results, plus **MACM** club swimming at the Tamiami Park pool next to FIU.
- **Pin positions checked on satellite imagery** (Esri World Imagery) for every place; see `specs/003-map-fixes-real-use/research.md`.
- **Privacy**: only public institutions and businesses are pinned; no home, neighborhood or family address. The tests enforce an allow-list of places.

| File | What it is |
|---|---|
| [data/experience.js](data/experience.js) | All places, entries, categories and online items, with each coordinate's geocoding source. **Edit content here.** |
| [map.html](map.html), [css/map.css](css/map.css), [js/map.js](js/map.js) | The page, its styles and its app code |
| [data/footprints.js](data/footprints.js) | OpenStreetMap outlines and heights of the highlighted buildings |
| [vendor/maplibre/](vendor/maplibre/) | MapLibre GL 5, vendored (no CDN) |
| [tools/build-static-list.mjs](tools/build-static-list.mjs) | After editing data or the home nav: `npm run build:map` refreshes the nav copy and the no-JS fallback list in `map.html` |
| [tests/map.spec.mjs](tests/map.spec.mjs) | `npm test`: headless Chromium checks (zero console errors, 3D layers, pins, cards, filters, timeline, mobile, map failure, privacy, writing voice) and screenshots in `tests/screenshots/` |
| [tests/explore.mjs](tests/explore.mjs) | `node tests/explore.mjs`: a scripted visitor session in 3D (click every pin, drag, rotate, zoom and tilt with the panel open, timeline, tour, phone sheet) that checks pins stay on their buildings and saves `tests/screenshots/explore-*.png` to look at |
| [specs/001-experience-map/](specs/001-experience-map/), [specs/002-map-3d-plain-voice/](specs/002-map-3d-plain-voice/), [specs/003-map-fixes-real-use/](specs/003-map-fixes-real-use/) | Spec Kit specs, plans, research and tasks |

Basemap: OpenFreeMap `dark` vector style (keyless), recolored in `js/map.js`. Without WebGL the page falls back to the list. The home page hooks (nav link, teaser, nav-fit CSS) are in both `index.html` and `Portfolio.dc.html` between `experience-map` comment markers, so a re-export keeps them.

---

## Editing

The design source is **[Portfolio.dc.html](Portfolio.dc.html)**, a Claude Design canvas: markup with inline styles, a `<helmet>` style block, and a small component script run by the design tool. Browsers can't run that file directly, so the page actually served is **[index.html](index.html)**, generated from it:

```bash
npm run export     # runs career-sync's export_portfolio.py
```

- **Never hand-edit `index.html`.** Change `Portfolio.dc.html`, then re-export.
- **Certifications, work experience, education, and organizations** are generated from the career-sync registry: `sync_profile.py` writes them into the canvas between `career-sync` markers.
- **Assets** — images in [images/](images/), résumé at [Daniel_Ibarra_Resume.pdf](Daniel_Ibarra_Resume.pdf) (a copy of the approved résumé).

**Preview locally:**

```bash
npm install
npm start          # http://localhost:5050
```

## Deployment

Hosted on **Heroku** as a static site: `npm start` runs [serve](https://github.com/vercel/serve) on the port Heroku assigns. No build step.

| Environment | App | URL |
|---|---|---|
| Production | `portfoliosite` (eco dyno) | https://danielibarra.com |

- **Deploy:** export, commit, then `git push heroku main` (remote `https://git.heroku.com/portfoliosite.git`).
- ⚠️ Eco dynos sleep when idle, so the first visit after a quiet spell takes a few seconds.

---

© Daniel Ibarra — personal project.
