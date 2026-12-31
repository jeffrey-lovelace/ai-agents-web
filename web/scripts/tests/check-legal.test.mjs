import assert from 'node:assert/strict';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { findUnfinishedLegalText } from '../check-legal.mjs';

async function siteWith(html) {
  const site = await mkdtemp(join(tmpdir(), 'legal-'));
  await writeFile(join(site, 'index.html'), html);
  return site;
}

test('passes finished pages', async () => {
  const site = await siteWith('<p>Final</p><script type="application/json">[[1]]</script>');

  assert.deepEqual(await findUnfinishedLegalText(site, []), []);
});

test('fails on a placeholder left in a page', async () => {
  const site = await siteWith('<p>[[Name]]</p>');

  assert.match((await findUnfinishedLegalText(site, []))[0], /placeholder/);
});

test('fails while a page is a draft', async () => {
  const site = await siteWith('<p>Final</p>');

  assert.match((await findUnfinishedLegalText(site, ['privacy']))[0], /still a draft/);
});

test('fails without a built site', async () => {
  const site = await mkdtemp(join(tmpdir(), 'legal-'));

  assert.match((await findUnfinishedLegalText(site, []))[0], /Build the site/);
});
