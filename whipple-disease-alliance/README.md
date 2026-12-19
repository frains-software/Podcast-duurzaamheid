# Whipple Disease Alliance website

Phase 1 of the website for the Whipple Disease Alliance: a static, bilingual (English and Dutch) information site about Whipple's disease for patients and healthcare professionals.

## Build

```
npm install
npm run build     # writes the site to dist/
npm run serve     # builds and serves dist/ locally
```

`dist/` contains plain HTML, CSS and one small script. It can be hosted on any static host.

## Structure

| Path | Purpose |
| --- | --- |
| `content/en/`, `content/nl/` | One Markdown file per page. Both languages use the same file names. |
| `src/site.mjs` | Site name, navigation order, interface texts and the "last updated" date. |
| `src/assets/` | Stylesheet, favicon and the PubMed feed script. |
| `build.mjs` | Generator: Markdown to HTML, layout, navigation, internal link check. |

## Writing pages

Each page starts with front matter:

```
---
title: Page title
nav_title: Short title for the side navigation (optional)
description: One-sentence summary shown under the title
section: patients | professionals | general | general-about | general-involved
medical: true          # shows the review notice and the disclaimer
layout: home | letter | literature   # optional
---
```

- Link to other pages with `@/section/page`, for example `[Symptoms](@/patients/symptoms)`. The link stays within the current language.
- Cite sources with `[1]` in the text and list them under `## Sources` (`## Bronnen` in Dutch).
- New pages appear in the side navigation after adding them to `nav` in `src/site.mjs`.

## Before going live

- All medical pages are marked "Awaiting medical review". Change the review texts in `src/site.mjs` once a reviewer has signed off.
- The contact address `info@whippledisease.org` is a placeholder until the domain and mailbox exist.
