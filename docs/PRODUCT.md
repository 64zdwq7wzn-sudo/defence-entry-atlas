# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Indian aspirants aged roughly 16 to 27 deciding which armed-forces officer entry to apply for: Class 11–12 students (NDA, TES), graduates and final-year students (CDS, TGC, SSC Tech, NCC Special, JAG), and the parents and coaching mentors who advise them. Most read on a phone, often in Hindi-medium or English-second-language households, comparing against dense UPSC and Army PDFs.

## Product Purpose
A free public site that tells an aspirant, from a few answers, which officer entries they can apply for, why the others are closed, when each one opens, and what the selection numbers looked like in past cycles. Success: an aspirant leaves knowing which notices to apply to and when, without reading twelve PDFs. It is also the owner's portfolio project for IT business-analyst roles.

## Positioning
Every rule and number is read off the page image of the official UPSC or Army PDF and cited to page and paragraph, including errors found in the notices themselves. Coaching sites and aggregators summarise; this one checks, and shows its sources.

## Operating Context
Used alongside upsc.gov.in and joinindianarmy.nic.in notices; around notification windows (May–June, December for UPSC; January, February, May, July, October for Army direct entries). Goes live publicly in 2027.

## Capabilities and Constraints
- Eligibility checker over 12 entries (NDA & NA, CDS IMA/INA/AFA/OTA, TES, TGC, SSC Tech men/women, NCC Special men/women, JAG), driven by a rules JSON and a tested engine (91 hand-worked profiles).
- Entries explorer, application calendar, seat/cut-off/selection charts, NCC bonus-marks calculator, selection-stage walkthrough, sources.
- Single self-contained HTML file hosted on Vercel; no backend; answers stored only in localStorage; feedback delivered by Formspree.
- Medical/physical standards, special categories (wards of battle casualties, defence widows) are not checked.
- Not an official site; the notice always wins.

## Brand Commitments
Name: Officer Entry Navigator. Owner rejects generic "AI-made" dark dashboard looks and wants the site aesthetic and visually appealing. Never use militarism, weapons, or supremacy imagery as ornament.

## Evidence on Hand
Official PDFs under sources/ (UPSC notices, cut-off files, marks lists, CDS I 2026 result; 14 Army notifications of 2026). No testimonials, user counts, or endorsements exist: do not invent any. UPSC annual reports (applicant counts) are not used; the latest covers 2023–24.

## Product Principles
1. The notice wins: every claim traceable to a page of an official document.
2. Answer first, detail on demand.
3. Show the reason, not just the verdict.
4. Honest gaps: say what is not published rather than estimating it.

## Accessibility & Inclusion
Phone-first readability, colour never the only carrier of status (icon + label), keyboard reachable, reduced-motion respected.
