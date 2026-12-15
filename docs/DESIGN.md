---
name: Defence Entry Atlas
description: A field-manual reference for Indian armed-forces entries, in Army olive and khaki, with a radar scope for deadlines and unit patches for each entry.
colors:
  khaki-ground: "#d8cfb0"
  khaki-ground-deep: "#c5ba95"
  sand-tint: "#f1ecdc"
  sheet-cream: "#fffdf6"
  sheet-zebra: "#f8f5ec"
  panel-sand: "#f6f2e6"
  panel-sand-rule: "#ddd3b6"
  olive-ink: "#1e2614"
  ink-secondary: "#434b34"
  ink-tertiary: "#545a47"
  rule: "#e7e1cf"
  rule-strong: "#cfc5a5"
  field-olive: "#3b4721"
  field-olive-hover: "#4b5a2a"
  field-olive-deep: "#252e15"
  hero-olive: "#29331a"
  scope-dark: "#151b0c"
  brass: "#d0a441"
  cream: "#f4eed8"
  accent-olive: "#56661f"
  alarm-red: "#c8102e"
  alarm-red-on-dark: "#ff5a47"
  alarm-red-wash: "#fde3e7"
  status-yes: "#1f7a2c"
  status-yes-wash: "#e4f2e6"
  status-check: "#94560a"
  status-later: "#2f5f86"
  status-no: "#6d6f62"
  chapter-nda: "#c2551b"
  chapter-cds: "#1f6e78"
  chapter-tes: "#c99a12"
  chapter-tgc: "#4f6b1f"
  chapter-ssc: "#2f5f86"
  chapter-ncc: "#9a3558"
  chapter-jag: "#7d3a22"
  chapter-afcat: "#5b4a9a"
  series-men: "#556b1f"
  series-women: "#c2551b"
  series-combined: "#1f7a6a"
  line-1: "#5b7a24"
  line-2: "#c2551b"
  line-3: "#1f7a6a"
  line-4: "#c99a12"
  line-5: "#9a3558"
typography:
  display:
    fontFamily: "Bricolage, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(38px, 5.2vw, 68px)"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Bricolage, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(32px, 4.6vw, 54px)"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Bricolage, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(22px, 2.6vw, 28px)"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.015em"
  numeral:
    fontFamily: "Bricolage, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(64px, 8vw, 104px)"
    fontWeight: 800
    lineHeight: 0.9
    letterSpacing: "-0.04em"
  body:
    fontFamily: "Atkinson, Segoe UI, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.6
    fontFeature: "tnum"
  control:
    fontFamily: "Bricolage, Segoe UI, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 700
  stencil-label:
    fontFamily: "Bricolage, Segoe UI, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "0.07em"
    fontVariation: "'wdth' 80"
rounded:
  bar: "3px"
  tag: "4px"
  sheet: "6px"
  patch: "7px"
  control: "8px"
  field: "10px"
spacing:
  hair: "4px"
  tight: "10px"
  row: "18px"
  sheet-gap: "22px"
  view-top: "28px"
  sheet-pad: "clamp(22px, 3.4vw, 44px)"
  gutter: "24px"
components:
  button-primary:
    backgroundColor: "{colors.field-olive}"
    textColor: "#ffffff"
    typography: "{typography.control}"
    rounded: "{rounded.control}"
    padding: "12px 20px"
  button-hero:
    backgroundColor: "{colors.brass}"
    textColor: "{colors.olive-ink}"
  tab-current:
    backgroundColor: "{colors.brass}"
    textColor: "{colors.olive-ink}"
  tooltip:
    backgroundColor: "{colors.olive-ink}"
    textColor: "#ffffff"
    rounded: "{rounded.control}"
    padding: "10px 13px"
---

# Design System: Defence Entry Atlas

## Overview

**Creative North Star: "The Field Manual"**

The site reads like a well-made Army field manual: a khaki ground, cream pages set in dark olive ink, and a dark olive command band at the top with brass for whatever is selected. The first screen is the field itself: a dark olive sheet with the headline in cream, a scene of the three services (a tank on land, a submarine at sea, a jet in the sky) along its foot, and a radar scope beside it that plots every entry's next application window.

Owner's brief (Dec 2026): the content leans Army, so the colour leans Army. Olive, khaki, sand and brass replace the earlier inland-letter blue. Coast Guard is out of scope.

Reading still comes first. Body text is Atkinson Hyperlegible Next at 17px with tabular numerals, because the audience reads on phones, often in English as a second language, and compares figures against official PDFs. Bricolage Grotesque carries headings and, in its condensed widths, stencil-style data labels.

**Key Characteristics:**
- Khaki ground, cream sheets, olive ink; dark olive masthead and hero; brass for selection.
- Services shown only as silhouettes (tank, submarine, jet), with no frames and no captions.
- Entries shown as unit patches in their chapter colour, with a stitched inner edge.
- Red reserved for what is live or wrong.
- Every status carries an SVG icon and a word as well as a colour.

## Colors

A warm field palette: khaki and sand neutrals, olive ink, brass accent, and a set of earthy chapter colours used only as identity. All text pairs were checked at 4.5:1 or better (olive ink on khaki 9.8:1, secondary ink on cream 9.0:1, tertiary ink on cream 7.0:1 and on khaki 4.6:1, cream on masthead olive 11.8:1, olive ink on brass 6.8:1).

### Primary
- **Olive Ink** (#1e2614): body text, headings, selected chips, table top rules, tooltips.
- **Field Olive** (#3b4721): primary buttons (hover #4b5a2a). **Field Olive Deep** (#252e15): masthead, with faint map-contour lines.
- **Brass** (#d0a441): current tab, hero buttons, the DEA badge, the radar's soldier-entry rings, hover state of the service silhouettes, focus ring on dark grounds.
- **Accent Olive** (#56661f): dates that are not live, the active Numbers tab underline, numbered takeaways, the focus ring on light grounds.
- **Alarm Red** (#c8102e; #ff5a47 on dark): live deadlines, open-now blips and their ping, the `OPEN NOW` tag, the closing-soon line, form errors.

### Neutral
- **Khaki Ground** (#d8cfb0), **Khaki Deep** (#c5ba95), **Sand Tint** (#f1ecdc) for hover fills, segmented tracks and info boxes.
- **Sheet Cream** (#fffdf6) for every reading surface; zebra rows #f8f5ec; inset panels #f6f2e6 with #ddd3b6 border.
- **Secondary Ink** (#434b34), **Tertiary Ink** (#545a47, 4.6:1 on khaki); **Rule** (#e7e1cf), **Rule Strong** (#cfc5a5).

### The field (hero and radar)
- Hero sheet #29331a; land #1e2612; sea #182118; wave lines #56694a; silhouettes #d6c9a0 with detail strokes in the hero colour.
- Radar scope: panel gradient #212b15 to #151b0c; face #1c2611 to #10160a with an olive rim (#5f7a2b); rings and sector lines #3c5121; phosphor sweep #a8d46a; officer blips cream (#efe6c8); soldier blips as brass rings; open blips alarm red with a ping.
- Ticker band #1a2110 with cream labels and red for live windows.

### Status
- **Can apply** (#1f7a2c, wash #e4f2e6), **Yes, if you confirm** (#94560a), **Later / too young** (#2f5f86), **Not eligible** (#6d6f62, dashed border).

### Chapter colours (entry identity)
NDA burnt orange (#c2551b), CDS teal (#1f6e78), TES brass-yellow (#c99a12, carries olive ink), TGC olive (#4f6b1f), SSC Tech steel (#2f5f86), NCC maroon (#9a3558), JAG brick (#7d3a22), AFCAT violet (#5b4a9a). Service colours reuse them: Army = TGC olive, Navy = SSC steel, Air Force = CDS teal.

### Chart series
Gender: men #556b1f, women #c2551b, combined #1f7a6a. Multi-line: #5b7a24, #c2551b, #1f7a6a, #c99a12, #9a3558; the brass-yellow line is always relieved by direct labels and the table fallback. Pay levels use two ramps: officers olive (#c3cd94 to #273511), other ranks ochre (#e6cf8c to #694f12).

### Named Rules
**The Red Alarm Rule.** Red marks only a live deadline, an open-now blip, the `OPEN NOW` tag, or an error. If nothing is closing or broken, nothing on the screen is red.

**The Chapter Colour Rule.** A chapter colour identifies one entry family (unit patch, drawer header) and nothing else. It never signals status.

**The Speaks Twice Rule.** Status is never colour alone: every rubber stamp and reason line carries an SVG icon and a word.

## Typography

**Display Font:** Bricolage Grotesque (variable, embedded as "Bricolage"). Heavy (800), tightly tracked headings; condensed widths (75–85%) for dates, tags and table heads.

**Body Font:** Atkinson Hyperlegible Next (variable, embedded as "Atkinson"), tabular numerals throughout.

### Hierarchy
- **Display** (800, clamp 38–68px, 0.98, -0.035em, max 13ch): the hero H1, in cream on the dark field.
- **Headline** (800, clamp 32–54px): view titles. **Title** (800, clamp 22–28px): section heads, wizard questions.
- **Numeral** (800, clamp 64–104px): result counts and gauges.
- **Body** (400, 17px/1.6; 16.5px under 680px), max 66–84ch. **Lede** 18–18.5px in Secondary Ink (#cfc7aa on the hero).
- **Stencil label** (Bricolage 800, 11–13px, condensed, uppercase, 0.05–0.1em): dates, tags, table heads, the ticker label. It labels data only.

## Layout

A centred 1200px column with 24px gutters (12px under 680px). Views stack cream sheets with 22px between them under a sticky masthead with the application-window ticker.

The first viewport is the hero sheet split 7:5: copy and the service scene on the left, the radar scope on the right. Under 980px the radar drops below. Then the wizard sheet, split 7:5 with the live-deadline seal on the right.

## Elevation & Depth

Mostly flat. One neutral shadow (`0 1px 2px rgba(0,0,0,.09), 0 8px 24px -10px rgba(0,0,0,.28)`) lifts sheets. Unit patches get a tight neutral drop shadow. The tooltip and the drawer are the only things that float.

## Shapes

Sheets 6px, buttons and tabs 8px, unit patches 7px with a dashed stitch line inset 5px and a 2px darker inner edge, fields 10px, tags 4px, bars rounded on the value end. Rubber stamps for status are 2px bordered and tilted -3deg. The deadline seal is a double ring with text on arcs. Dividers are 1px Rule; ledgers and tables open with a 2px olive-ink rule.

## Components

**Logo (Dec 2026).** A shield split into the three service colours (Army red #b3242c, Navy blue #16295c, Air Force sky blue #3b8bcc) with a cream eight-point compass star whose north point is brass, a brass rim and a dark olive edge. Source: `site/brand/make_mark.py` (writes `mark.svg`); build.py inlines it in the masthead and as the favicon; exports in `out/brand`. The service colours belong to the logo only and never enter the page palette. It must never include or imitate the National Flag, the Ashoka Chakra, the State Emblem or any service crest (Emblems and Names Act 1950; State Emblem Act 2005).

**Footer.** Disclaimer and "Data last checked" on the left; "Send feedback" and "© 2026 Defence Entry Atlas. All rights reserved." on the right content edge, on every view.

**Feedback form.** Opens in the drawer from the footer, or from an entry ("Tell us", prefilled with the entry name). Fields: I am (select), Did the site help you (Yes, Partly, No), Your feedback (required, 10+ characters), Email (optional). Errors under their fields, focus to the first; a success line only after the form service answers. `FEEDBACK.endpoint` in views2.js takes a JSON form service; empty, it falls back to a mailto to `FEEDBACK.email`.

**Masthead.** Field Olive Deep band with faint contour lines, cream brand with a brass compass mark, tabs in #d9d1b5; current tab is a brass pill with olive ink.

**Ticker.** A static, swipeable row of application windows, soonest first, on #1a2110; live windows in red with a dot.

**Service scene (signature).** One SVG: land with the tank, sea with the surfaced submarine and a bow wave, the jet climbing with a fading contrail. Each vehicle is a link to its Services page, with an aria-label and tooltip giving its entry counts. No frames, no captions. Hover and focus turn a silhouette brass.

**Radar scope (signature).** Each entry appears once, at its most immediate window: distance from the centre is time to the next window (square-root scale, capped at 400 days); open entries sit on the core ring in red and ping. Three service silhouettes sit on the bezel at the middle of their sectors (tank upper right, submarine bottom, jet upper left) and link to the Services page. No ring labels and no legend: tooltips and aria-labels carry the meaning. The sweep is a phosphor-green wedge; it stops under reduced motion.

**Unit patch (entry identity).** Chapter-colour patch with the family abbreviation and seats, stitched edge. 92x112px in the entries grid and drawer, 66x76px in the ledger, 48x58px on phones.

**Buttons.** Primary Field Olive with white text; on the hero, brass with olive ink, and a cream outline secondary.

**Charts.** Direct labels, Tertiary Ink axes, gridlines #ece6d4, an olive-ink tooltip, and a table for every chart.

## Do's and Don'ts

### Do:
- **Do** keep the ground khaki and all reading on cream sheets in olive ink.
- **Do** use brass for selection and hover on dark grounds, and accent olive for focus on light ones.
- **Do** show the services only as the three silhouettes (tank, submarine, jet), unframed and uncaptioned.
- **Do** show each entry once on the radar, at its most immediate window.
- **Do** give every status an SVG icon and a word.
- **Do** honour reduced motion: the sweep, ping, stamp thunk and drawer slide switch off.

### Don't:
- **Don't** use red for emphasis, branding or headings.
- **Don't** put boxes, frames, captions or labels around the service silhouettes, or add an infantry figure.
- **Don't** add ring labels or a legend under the radar.
- **Don't** use full camouflage patterns, real insignia, regimental crests or emblems as ornament.
- **Don't** add Coast Guard content.
- **Don't** use blue grounds or blue tints; navy blue appears only as the steel SSC chapter colour and the "later" status.
- **Don't** use text glyphs or emoji as icons; icons are inline SVG strokes at 2px.
