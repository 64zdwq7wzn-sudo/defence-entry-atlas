# Defence Entry Atlas (DEA)

A free public guide for Indian Army, Navy and Air Force aspirants. You answer a few questions and it shows which entries you can apply for, why the others are closed and when each one opens next. It also covers seats, cut-offs, the selection stages, ranks, pay and pensions, with every rule checked against the official notice.

**Live site:** https://defence-entry-atlas.vercel.app

## What it covers

- **Officer entries (13):** NDA & NA, CDS (IMA, INA, AFA, OTA), AFCAT, TES, TGC, SSC Tech (men and women), NCC Special Entry (men and women) and JAG.
- **Soldier, sailor and airman entries (20):** Army, Navy and Air Force Agniveer, Army regular-cadre and JCO direct entries, and the Navy's regular SSR (Medical Assistant).
- **Eligibility check:** age, sex, marital status, education and stream, NCC, CPL and LLB rules, with the reason behind every verdict. Once a notified window has closed, the person is checked against the next course; its birth-date window moves on by the gap between courses.
- **Deadline radar and calendar:** every entry's next application window.
- **Numbers:** seats, cut-offs, candidates per seat and the NCC bonus, from UPSC and Army data for 2016–2026.
- **Selection:** a stage-by-stage funnel for each route.
- **Ranks and pay:** a 7th CPC pay calculator, career pay by year with promotions, and retirement and pension.
- **Services:** leadership, history, chain of command, arms, regiments and mottos, and special forces.
- **Feedback form,** delivered by Formspree.

Data marked `*` comes from unofficial sources and is footnoted where it appears.

## Tech

- Plain HTML, CSS and JavaScript. There is no framework and no run-time dependency.
- `build.py` inlines the scripts, data, fonts and logo into one self-contained `public/index.html`, which works offline and from a file.
- The eligibility engines (`site/js/engine.js`, `site/js/soldier.js`) are pure functions shared by the browser and the Node test runner.
- Tests:
  - Node unit tests for the rules engines;
  - Playwright browser tests at phone and desktop widths, with a fixed clock for date-dependent behaviour;
  - axe-core accessibility checks;
  - a layout and contrast audit at ten screen widths.

## Project structure

```
build.py              builds public/index.html from site/
public/               what gets deployed (built page, share image, touch icon)
site/
  template.html       markup, styles and app script, with build placeholders
  js/
    engine.js         officer eligibility engine
    soldier.js        Agniveer / other-rank engine, PFT marks, pay matrix, pensions
    insights.js       plain-language takeaways computed from the data
    views2.js         soldiers, services, ranks, radar, compare, tracker, feedback
    art.js            tank, submarine and jet silhouettes
  data/               rules, cycles, army, afcat, soldiers, ranks and services JSON
  fonts/              Bricolage Grotesque, Atkinson Hyperlegible Next (woff2)
  brand/              logo generator (make_mark.py), mark.svg, og.png, apple-touch-icon.png
tests/                Node unit tests, Playwright UI tests, accessibility and layout audit
tools/                screenshot scripts and helpers used to read the notice PDFs
docs/
  DESIGN.md           design system: palette, type, components, rules
  PRODUCT.md          users, purpose, positioning
vercel.json           Vercel settings: build command, output folder public/, headers
```

## Build and test

Requires Python 3.10+, Node 18+ and Playwright for Python (`pip install playwright && playwright install chromium`).

```bash
npm install          # axe-core, for the accessibility test
npm run build        # writes public/index.html
npm test             # rules engines (Node)
npm run test:ui      # browser, accessibility and layout tests
```

To regenerate the logo after editing it, run `python3 site/brand/make_mark.py`, then build.

## Updating for a new notification cycle

1. Read the new notice and update the matching file in `site/data/`: dates, birth-date windows, seats and education rules. Keep the page and paragraph references in the `cite` fields.
2. Add or adjust test cases in `tests/` for the new windows.
3. Run `npm run build`, then `npm test` and `npm run test:ui`.
4. Commit `public/` with the source; Vercel redeploys on push.

## Deploy

Vercel builds and serves `public/` using the settings in `vercel.json`. It runs `python3 build.py`; if Python is not available there, it serves the `public/` folder committed with the source. So always commit `public/` after building.

## Feedback

The form posts to Formspree (form `xjyrrjoa`). The endpoint is set in `site/js/views2.js` (`FEEDBACK`).

## Analytics

PostHog (US Cloud) counts visits and a few named events: `view_opened`, `checker_started`, `checker_completed` (entry counts by verdict), `entry_opened`, `tracker_added`, `tracker_removed`, `soldier_checked` and `feedback_sent`. It loads only on the live domain, so local copies and tests send nothing. Session recording is off, autocapture keeps no element text, and the questionnaire and results are marked `ph-no-capture`, so no answers are sent. The snippet is at the top of `site/template.html`; `tests/ui_analytics.py` checks it.

## Disclaimer

Defence Entry Atlas is not an official site of UPSC, the Ministry of Defence, the Ministry of Home Affairs, or the Army, Navy or Air Force. Always confirm with the official notice before applying.

© 2026 Defence Entry Atlas. All rights reserved.
