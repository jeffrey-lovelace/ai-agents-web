// The price guide compares ranges only: no provider of the pricing study may be named in what ships.
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';

const study = await readFile(
  new URL('../../../docs/business/pricing-study.md', import.meta.url),
  'utf8',
);
const market = study.slice(study.indexOf('## 1.'), study.indexOf('### Market reference'));

/** Every provider the study links: by the name in the link and by the name of its domain. */
function providerNames() {
  const names = new Set();
  for (const [, text, url] of market.matchAll(/\[([^\]]+)\]\((https?:[^)]+)\)/g)) {
    names.add(text.split(',')[0]);
    names.add(new URL(url).hostname.replace(/^www\./, '').split('.')[0]);
  }
  names.delete('same');
  names.delete('developers');
  return [...names].filter((name) => name.length > 3);
}

const escape = (name) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function shippedFiles() {
  const roots = ['../../src', '../../public'].map(
    (path) => new URL(path, import.meta.url).pathname,
  );
  const found = await Promise.all(
    roots.map(async (root) =>
      (await readdir(root, { recursive: true, withFileTypes: true }))
        .filter((entry) => entry.isFile() && !entry.name.endsWith('.spec.ts'))
        .filter((entry) => /\.(ts|html|xlf|json|txt|xml|scss|css)$/.test(entry.name))
        .map((entry) => join(entry.parentPath, entry.name)),
    ),
  );
  return found.flat();
}

test('reads the providers of the pricing study', () => {
  const names = providerNames();
  assert.ok(names.length > 40, `only ${names.length} names`);
  assert.ok(names.includes('duotach'));
});

test('no provider of the pricing study is named in the site', async () => {
  const pattern = new RegExp(`\\b(${providerNames().map(escape).join('|')})\\b`, 'i');
  const named = [];
  for (const file of await shippedFiles()) {
    const match = pattern.exec(await readFile(file, 'utf8'));
    if (match) {
      named.push(`${file}: ${match[0]}`);
    }
  }
  assert.deepEqual(named, []);
});
