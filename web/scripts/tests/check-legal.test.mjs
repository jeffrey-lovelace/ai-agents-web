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

async function privacySite(sentence, rest = '') {
  const site = await siteWith('<p>Final</p>');
  await mkdir(join(site, 'privacidad'));
  await writeFile(
    join(site, 'privacidad', 'index.html'),
    `<main><p _ngcontent-a data-retention="">${sentence}</p>${rest}</main>`,
  );
  return site;
}

const problemsOf = async (sentence, months, rest) =>
  findUnfinishedLegalText(await privacySite(sentence, rest), [], months);

test('passes the period that the API applies, whatever other periods the page states', async () => {
  const other = '<p>Respondemos en 30 días.</p>';

  for (const sentence of ['Tras 12 meses.', 'After 12&nbsp;months.', 'Após 12\u00a0meses.']) {
    assert.deepEqual(await problemsOf(sentence, 12, other), [], sentence);
  }
  assert.deepEqual(await problemsOf('Guardamos tu mensaje.', 0, other), []);
});

test('fails when the sentence promises a period that nothing or something else executes', async () => {
  for (const sentence of ['12 meses', 'doce meses', 'un año', '12&nbsp;meses', 'two weeks']) {
    assert.match((await problemsOf(sentence, 0))[0], /deletes nothing/, sentence);
  }
  for (const sentence of ['6 meses', '112 meses', 'doce meses', '12 días', '12 meses y 30 días']) {
    assert.match((await problemsOf(sentence, 12))[0], /after 12 months/, sentence);
  }
});

test('fails when requests are deleted and the sentence does not say when', async () => {
  assert.match((await problemsOf('Final', 12))[0], /after 12 months/);
});

test('fails when the privacy page marks no retention sentence', async () => {
  const site = await privacySite('Final');
  await writeFile(join(site, 'privacidad', 'index.html'), '<main><p>12 meses</p></main>');

  assert.match((await findUnfinishedLegalText(site, [], 12))[0], /data-retention/);
});

test('reads the period of the prod API from its parameters, 0 when unset', async () => {
  const file = join(await mkdtemp(join(tmpdir(), 'legal-')), 'prod.bicepparam');
  await writeFile(file, "using 'main.bicep'\nparam contactRetentionMonths = 12\n");

  assert.equal(await prodRetentionMonths(file), 12);
  await writeFile(file, "using 'main.bicep'\n");
  assert.equal(await prodRetentionMonths(file), 0);
  assert.equal(await prodRetentionMonths(), 12);
});
