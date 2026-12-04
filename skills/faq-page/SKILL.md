---
name: faq-page
description: |
  A Frequently Asked Questions (FAQ) page with collapsible accordion sections,
  search functionality, and category filtering. Use when the brief asks for
  "FAQ", "help center", "questions", or "support page".
triggers:
  - "faq"
  - "FAQ"
  - "frequently asked questions"
  - "help center"
  - "support page"
  - "Q&A"
  - "常见问题"
  - "帮助中心"
od:
  mode: prototype
  platform: desktop
  scenario: support
  preview:
    type: html
    entry: index.html
  design_system:
    requires: true
    sections: [color, typography, layout, components]
  craft:
    requires: [typography, accessibility-baseline, state-coverage]
---

# FAQ page

Use the active design system for the search input, category buttons and accordion. Choose questions specific to the brief. A full catalogue has 12–18 entries across 3–4 categories. If fewer than eight are available for a full catalogue, ask for more material or draft realistic questions for the domain. For a short list of 1–5 FAQs, omit search and category filters.

Order the page as a title, live search, category buttons with All selected, the accordion and a support contact. Search question and answer text case-insensitively. Filter categories using each entry’s `data-category`. Give the heading, disclosure list, contact and any search or category controls distinct `data-od-id` anchors.

Start answers collapsed. Use keyboard-operable `details`/`summary` or buttons with the appropriate ARIA state. Keep mobile controls tappable and use a short expand/collapse transition. Aim for 2–4 sentences per answer. Split answers over 100 words into paragraphs or bullets. A single-open accordion is optional.

Write one self-contained HTML document with inline CSS and JS. Put one sentence before the artifact and end the response at its closing tag.

```
<artifact identifier="faq-page" type="text/html" title="FAQ Page">
<!doctype html>
<html>...</html>
</artifact>
```
