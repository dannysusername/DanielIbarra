# Daniel Ibarra Portfolio Constitution

## Core Principles

### I. Static and Self-Contained

The site MUST stay plain HTML, CSS and JavaScript served as static files (`serve .` on Heroku,
fronted by Cloudflare). No build step, bundler or framework is required to run it. Third-party
libraries MUST be vendored into the repo (e.g. `vendor/`) rather than loaded from a CDN, so the
page keeps working if a CDN is down. Runtime network calls are limited to map tiles and the
existing Aviary stats endpoint.

Rationale: the deployment is `git push` of static files; anything else adds failure points.

### II. One Visual Language

Every new section or page MUST reuse the existing look: `#07070d` background, JetBrains Mono,
magenta `#ff2bd6` and cyan `#1fe5ff` accents, `#38ffb3` status green, bracketed `[X]` labels,
clipped-corner panels and the scanline/grid atmosphere. New colors MUST be justified by a new
meaning (e.g. a category) and stay in the same neon-on-black family.

Rationale: the site was designed in Figma/Claude Design as one system; additions must not look
bolted on.

### III. Privacy First (NON-NEGOTIABLE)

The site MUST NOT reveal Daniel's home, neighborhood, or any family address, directly or by
inference (no "home" pins, no centroid of personal places, no geolocation of the visitor).
Employer names that Daniel asks to keep private MUST NOT appear in markup, data, comments or
alt text. Pins mark public institutions and businesses only.

Rationale: a portfolio is public and permanently indexed.

### IV. Truthful, First-Person Content

Facts on the site (places, dates, roles, credentials) MUST come from Daniel's own words or
verifiable public records. Coordinates MUST come from a geocoder (OpenStreetMap Nominatim) or
a documented manual correction, never invented. Blurbs are written in the first person.

Rationale: recruiters read this as a résumé; an error costs credibility.

### V. Accessible, Responsive, Error-Free

Every interactive element MUST be keyboard reachable with visible focus, labelled for screen
readers, and usable at 360px wide. A page MUST load with zero console errors in Chromium.
Motion MUST respect `prefers-reduced-motion`. Mobile visitors MUST get a usable non-map
alternative (a list) for map content.

Rationale: the audience is recruiters on phones and laptops; a broken page is worse than none.

## Source of Truth and Editing Constraints

- `Portfolio.dc.html` is the design canvas and `index.html` is generated from it by the
  career-sync exporter. Changes to the home page MUST be applied to both files identically
  (minimal, marker-delimited edits) so a re-export does not lose them.
- Large features SHOULD live in their own files (`map.html`, `css/`, `js/`, `data/`) so the
  generated `index.html` only needs small hook edits (nav link, teaser section).
- Content data (places, coordinates, callouts) MUST live in one data file, separate from code.

## Development Workflow and Quality Gates

- Work follows Spec Kit: constitution → specify → clarify → plan → tasks → analyze → implement.
- Before any deploy, a backup branch of the live `main` MUST exist.
- A feature is done only when a headless Chromium run shows: the page renders, zero console
  errors, desktop and 390px mobile screenshots reviewed, and core interactions exercised.
- Production deploys from `main`. Feature work happens on a `claude/*` branch, then merges to
  `main`.

## Governance

This constitution overrides ad-hoc preferences for this repository. Amendments are made by
editing this file with a version bump (MAJOR: principle removed or redefined; MINOR: principle
or section added; PATCH: wording) and a note in the commit message. Every plan's Constitution
Check MUST list each principle with pass/fail, and any violation MUST be justified in the plan's
Complexity Tracking table.

**Version**: 1.0.0 | **Ratified**: 2026-12-13 | **Last Amended**: 2026-12-13
