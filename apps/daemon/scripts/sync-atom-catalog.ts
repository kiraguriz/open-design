import { readFile, writeFile } from 'node:fs/promises';
import { FIRST_PARTY_ATOMS } from '../src/plugins/atoms.ts';

const file = new URL('../../../docs/atoms.md', import.meta.url);
const document = await readFile(file, 'utf8');
const start = '<!-- atom-catalog:start -->';
const end = '<!-- atom-catalog:end -->';
const [before, body, after] = document.split(/<!-- atom-catalog:(?:start|end) -->/);
if (before === undefined || body === undefined || after === undefined || `${before}${start}${body}${end}${after}` !== document) {
  throw new Error('Expected one marked catalog in docs/atoms.md');
}

// Editors own the descriptions. The registry owns membership, status and applicability.
const descriptions = new Map<string, string>();
const ids = new Set(FIRST_PARTY_ATOMS.map(atom => atom.id));
for (const line of body.split('\n')) {
  if (!line || /^## (Implemented atoms(?: \(v1\))?|Planned atoms(?: \(reserved ids\))?)$/.test(line)
      || line === '| id | label | task kinds |' || line === '| --- | --- | --- |') continue;
  const row = /^\| (`[\w-]+`(?: \/ `[\w-]+`)*) \| (.+) \| [^|]+ \|$/.exec(line);
  if (!row) throw new Error(`Unrecognized catalog row: ${line}`);
  const [, identifiers, description] = row;
  if (!identifiers || !description) throw new Error(`Incomplete catalog row: ${line}`);
  for (const match of identifiers.matchAll(/`([\w-]+)`/g)) {
    const id = match[1]!;
    if (!ids.has(id) || descriptions.has(id)) throw new Error(`Unknown or duplicate documented atom: ${id}`);
    descriptions.set(id, description);
  }
}

const allKinds = new Set(FIRST_PARTY_ATOMS.flatMap(atom => atom.taskKinds));
const sections: string[] = [];
for (const status of ['implemented', 'planned'] as const) {
  const groups = new Map<string, string[]>();
  for (const atom of FIRST_PARTY_ATOMS.filter(entry => entry.status === status)) {
    const kinds = allKinds.size === new Set(atom.taskKinds).size
      ? 'all'
      : atom.taskKinds.map(kind => `\`${kind}\``).join(', ');
    const cells = `${descriptions.get(atom.id) ?? atom.description} | ${kinds}`;
    const group = groups.get(cells) ?? [];
    group.push(`\`${atom.id}\``);
    groups.set(cells, group);
  }
  if (!groups.size) continue;
  const title = status === 'implemented' ? 'Implemented atoms' : 'Planned atoms';
  sections.push([`## ${title}`, '', '| id | label | task kinds |', '| --- | --- | --- |',
    ...Array.from(groups, ([cells, group]) => `| ${group.join(' / ')} | ${cells} |`),
  ].join('\n'));
}

const expected = `${before}${start}\n\n${sections.join('\n\n')}\n\n${end}${after}`;
if (process.argv[2] === '--write') {
  if (expected !== document) await writeFile(file, expected);
} else if (expected !== document) {
  console.error('Atom catalog differs from the daemon registry. Run node apps/daemon/scripts/sync-atom-catalog.ts --write.');
  process.exitCode = 1;
}
