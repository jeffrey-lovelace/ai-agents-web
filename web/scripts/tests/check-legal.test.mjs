import assert from 'node:assert/strict';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { findUnfinishedLegalText, prodRetentionMonths } from '../check-legal.mjs';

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

async function privacySite(html) {
  const site = await siteWith('<p>Final</p>');
  await mkdir(join(site, 'privacidad'));
  await writeFile(join(site, 'privacidad', 'index.html'), `<main>${html}</main>`);
  return site;
}

test('passes a period that the API applies, and a period only proposed', async () => {
  const stated = await privacySite('<p>Borramos tu mensaje 12 meses después.</p>');
  const proposed = await privacySite('<p>Final</p>');

  assert.deepEqual(await findUnfinishedLegalText(stated, [], 12), []);
  assert.deepEqual(await findUnfinishedLegalText(proposed, [], 0), []);
});

test('fails when the page promises a period that nothing or something else executes', async () => {
  const site = await privacySite('<p>Borramos tu mensaje 12 meses después.</p>');

  assert.match((await findUnfinishedLegalText(site, [], 0))[0], /with no limit/);
  assert.match((await findUnfinishedLegalText(site, [], 6))[0], /keeps contact requests 6 months/);
});

test('fails when requests are deleted and the page does not say when', async () => {
  const site = await privacySite('<p>Final</p>');

  assert.match((await findUnfinishedLegalText(site, [], 12))[0], /does not say/);
});

test('reads the period of the prod API from its parameters, unset by default', async () => {
  const file = join(await mkdtemp(join(tmpdir(), 'legal-')), 'prod.bicepparam');
  await writeFile(file, "using 'main.bicep'\nparam contactRetentionMonths = 12\n");

  assert.equal(await prodRetentionMonths(file), 12);
  assert.equal(await prodRetentionMonths(), 0);
});
