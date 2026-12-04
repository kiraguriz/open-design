import { readFile, realpath } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { load } from 'cheerio';

function isSupportLink(href: string, rel: string, expectedHref?: string): boolean {
  if (expectedHref !== undefined) return href === expectedHref;
  if (/^(mailto|tel):[^\s?#]+/i.test(href)) return true;
  if (!href || href.startsWith('#')) return false;
  try {
    const url = new URL(href, 'https://faq.invalid');
    return /^https?:$/.test(url.protocol) && (
      rel.toLowerCase().split(/\s+/).includes('help')
      || /^(help|support|contact)\./i.test(url.hostname)
      || /(?:^|\/)(?:contact(?:-us)?|support|help)(?:\/|$)/i.test(url.pathname)
    );
  } catch {
    return false;
  }
}

export function missingFaqAnchors(html: string, expectedContactHref?: string): string[] {
  const $ = load(html);
  const ids = new Map<string, number>();
  const anchors = $('[data-od-id]').toArray();
  for (const node of anchors) {
    const id = $(node).attr('data-od-id')?.trim();
    if (id) ids.set(id, (ids.get(id) ?? 0) + 1);
  }
  const questions = 'summary, .faq-question, button[aria-expanded], button[aria-controls]';
  const questionCount = $(questions).length;
  const supportLinks = $('a[href]').filter((_, node) =>
    isSupportLink($(node).attr('href') ?? '', $(node).attr('rel') ?? '', expectedContactHref),
  ).toArray();
  const missing = new Set(['heading', 'disclosure list', 'support contact']);
  for (const node of anchors) {
    const region = $(node);
    const id = region.attr('data-od-id')?.trim();
    if (!id || ids.get(id) !== 1) continue;

    const heading = region.is('header, h1') || region.find('header, h1').length > 0;
    const disclosures = region.find(questions).length;
    const contact = supportLinks.some((link) => link === node || $.contains(node, link));
    if (heading && !disclosures && !contact) missing.delete('heading');
    if (questionCount > 0 && disclosures === questionCount && !heading) missing.delete('disclosure list');
    if (contact && !heading && !disclosures) missing.delete('support contact');
  }
  return [...missing];
}

export async function checkFaqAnchors(filename: string, expectedContactHref?: string): Promise<boolean> {
  const missing = missingFaqAnchors(await readFile(filename, 'utf8'), expectedContactHref);
  if (missing.length) {
    console.error(`${filename}: missing unique FAQ editor targets for ${missing.join(', ')}`);
    return false;
  }
  return true;
}

const entry = process.argv[1] && await realpath(process.argv[1]).catch(() => undefined);
if (entry && import.meta.url === pathToFileURL(entry).href) {
  const filename = process.argv[2];
  if (!filename) {
    console.error('Usage: check-faq-anchors.ts <rendered-faq.html> [support-href]');
    process.exitCode = 2;
  } else if (!await checkFaqAnchors(filename, process.argv[3])) {
    process.exitCode = 1;
  }
}
