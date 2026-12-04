import { expect, it } from 'vitest';
import { missingFaqAnchors } from '../scripts/check-faq-anchors.js';

const example = `
  <header data-od-id="club">Juniper Print Club</header>
  <main><h1>Frequently asked questions</h1>
    <section data-od-id="questions"><details><summary>Pickup?</summary>Friday.</details></section>
  </main>
  <footer data-od-id="help"><a href="mailto:prints@example.org">Contact</a></footer>`;

it('accepts an editable page header separate from the FAQ title', () => {
  expect(missingFaqAnchors(example)).toEqual([]);
});

it('requires separate editor targets for the three FAQ regions', () => {
  const withoutAnchors = example.replace(/ data-od-id="[^"]*"/g, '');
  expect(missingFaqAnchors(withoutAnchors)).toEqual(['heading', 'disclosure list', 'support contact']);
  expect(missingFaqAnchors(`<div data-od-id="page">${withoutAnchors}</div>`))
    .toEqual(['heading', 'disclosure list', 'support contact']);
});

it('rejects an ambiguous identifier reused across sections', () => {
  const ambiguous = example.replace(/data-od-id="[^"]*"/g, 'data-od-id="duplicate"');
  expect(missingFaqAnchors(ambiguous)).toEqual(['heading', 'disclosure list', 'support contact']);
});

it('distinguishes a support destination from general footer navigation', () => {
  const otherLink = example.replace('mailto:prints@example.org', '/privacy');
  expect(missingFaqAnchors(otherLink)).toEqual(['support contact']);
  expect(missingFaqAnchors(otherLink.replace('/privacy', '/help/contact'))).toEqual([]);
  const localized = otherLink.replace('/privacy', '/お問い合わせ');
  expect(missingFaqAnchors(localized, '/お問い合わせ')).toEqual([]);
});
