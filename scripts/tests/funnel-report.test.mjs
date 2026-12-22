import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { EVENTS, formatReport, parseArguments, readRows } from '../funnel-report.mjs';

const range = { account: 'staccount', from: '2026-11-30', to: '2026-12-01' };

function page(value, headers = {}) {
  return { ok: true, headers: new Headers(headers), json: async () => ({ value }) };
}

test('accepts an account and two days in order, and nothing else', () => {
  assert.deepEqual(parseArguments(['staccount', '2026-11-30', '2026-12-01']), range);
  for (const bad of [
    [],
    ['staccount', '2026-12-01', '2026-11-30'],
    ['staccount', '2026-02-30', '2026-03-01'],
    ['evil.example/', '2026-11-30', '2026-12-01'],
    ['staccount', "2026-11-30' or 1", '2026-12-01'],
  ]) {
    assert.throws(() => parseArguments(bad), /Usage/);
  }
});

test('reads every page of the range with the token', async () => {
  const calls = [];
  const pages = [
    page([{ RowKey: 'a' }], {
      'x-ms-continuation-NextPartitionKey': 'p',
      'x-ms-continuation-NextRowKey': 'r',
    }),
    page([{ RowKey: 'b' }]),
  ];

  const rows = await readRows(range, 'token', async (url, options) => {
    calls.push({ url, options });
    return pages.shift();
  });

  assert.deepEqual(
    rows.map((row) => row.RowKey),
    ['a', 'b'],
  );
  assert.equal(calls[0].url.host, 'staccount.table.core.windows.net');
  assert.equal(
    calls[0].url.searchParams.get('$filter'),
    "PartitionKey ge '2026-11' and PartitionKey le '2026-12' and RowKey ge '2026-11-30' and RowKey le '2026-12-01~'",
  );
  assert.equal(calls[0].options.headers.Authorization, 'Bearer token');
  assert.equal(calls[1].url.searchParams.get('NextPartitionKey'), 'p');
  assert.equal(calls[1].url.searchParams.get('NextRowKey'), 'r');
});

test('says why a refused read failed', async () => {
  await assert.rejects(
    readRows(range, 'token', async () => ({ ok: false, status: 403 })),
    /403.*Reader/,
  );
});

test('adds the counts of each event by language and by source', () => {
  const report = formatReport([
    { RowKey: '2026-11-30_es_search', formSent: '2', homeViewed: '10' },
    { RowKey: '2026-12-01_es_direct', formSent: '1' },
    { RowKey: '2026-12-01_pt_search', formSent: '4' },
  ]);
  const [byLanguage, bySource] = report.split('\n\n').map((table) => table.split('\n'));
  const cells = (table, label) =>
    table
      .find((line) => line.startsWith(label))
      .trim()
      .split(/\s+/);

  assert.deepEqual(cells(byLanguage, 'by language'), ['by', 'language', 'es', 'en', 'pt', 'total']);
  assert.deepEqual(cells(byLanguage, 'formSent'), ['formSent', '3', '0', '4', '7']);
  assert.deepEqual(cells(bySource, 'formSent'), ['formSent', '1', '6', '0', '0', '7']);
  assert.deepEqual(cells(byLanguage, 'homeViewed'), ['homeViewed', '10', '0', '0', '10']);
});

test('knows the events that the API and the site know', () => {
  const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
  const listOf = (text, pattern, quote) =>
    [...text.match(pattern)[1].matchAll(quote)].map((match) => match[1]).sort();

  const api = read('api/src/AiAgentsWeb.Api/Funnel/FunnelEventRequest.cs');
  const web = read('web/src/app/core/funnel/funnel-event.ts');

  assert.deepEqual(
    listOf(api, /AllowedValues\(([^)]*"homeViewed"[^)]*)\)/, /"(\w+)"/g),
    [...EVENTS].sort(),
  );
  assert.deepEqual(listOf(web, /type FunnelEvent =([^;]*);/, /'(\w+)'/g), [...EVENTS].sort());
});
