import { readFileSync } from 'node:fs';
import postcss from 'postcss';
import { expect, it } from 'vitest';

it('keeps the global cascade entry limited to stylesheet imports', () => {
  const entry = new URL('../../src/index.css', import.meta.url);
  const css = postcss.parse(readFileSync(entry, 'utf8'));
  const unexpected = css.nodes.filter((node) =>
    node.type !== 'comment'
    && !(node.type === 'atrule' && node.name.toLowerCase() === 'import' && !node.nodes),
  );
  expect(unexpected.map((node) => node.toString())).toEqual([]);
});
