// The owner's funnel report: reads the anonymous counters of the site from Table Storage with your Azure
// sign-in, so nothing public exposes them. How to run it: docs/manual-steps.md, "Read the funnel".
import { execSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const TABLE = 'FunnelCounts';

// In the order of the funnel. They are the names that FunnelEventRequest in the API accepts.
export const EVENTS = [
  'homeViewed',
  'packagesViewed',
  'guideViewed',
  'guideStarted',
  'guideFinished',
  'packageSelected',
  'contactViewed',
  'formStarted',
  'formSent',
  'formFailed',
];

// Each row is one day, language and source: its key is "yyyy-MM-dd_language_source".
const DIMENSIONS = [
  { title: 'language', values: ['es', 'en', 'pt'], keyPart: 1 },
  { title: 'source', values: ['direct', 'search', 'social', 'other'], keyPart: 2 },
];

const USAGE =
  'Usage: node scripts/funnel-report.mjs <storage account> <from yyyy-mm-dd> <to yyyy-mm-dd>';

export function parseArguments([account, from, to]) {
  const isDay = (day) =>
    /^\d{4}-\d{2}-\d{2}$/.test(day ?? '') &&
    !Number.isNaN(Date.parse(day)) &&
    new Date(day).toISOString().startsWith(day);
  if (!/^[a-z0-9]{3,24}$/.test(account ?? '') || !isDay(from) || !isDay(to) || from > to) {
    throw new Error(USAGE);
  }
  return { account, from, to };
}

/** Every row of the range, following the continuation that the Table service sends for long results. */
export async function readRows({ account, from, to }, token, request = fetch) {
  // "~" sorts after the "_" that follows the date in a row key, so the last day is included.
  const filter =
    `PartitionKey ge '${from.slice(0, 7)}' and PartitionKey le '${to.slice(0, 7)}'` +
    ` and RowKey ge '${from}' and RowKey le '${to}~'`;
  const rows = [];
  let next = {};
  do {
    const url = new URL(`https://${account}.table.core.windows.net/${TABLE}()`);
    url.search = new URLSearchParams({ $filter: filter, ...next }).toString();
    const response = await request(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json;odata=nometadata',
        'x-ms-version': '2020-12-06',
      },
    });
    if (!response.ok) {
      throw new Error(
        `The table answered ${response.status}. You need the role "Storage Table Data Reader".`,
      );
    }
    rows.push(...(await response.json()).value);
    next = continuationOf(response.headers);
  } while (Object.keys(next).length > 0);
  return rows;
}

function continuationOf(headers) {
  const next = {};
  for (const name of ['NextPartitionKey', 'NextRowKey']) {
    const value = headers.get(`x-ms-continuation-${name}`);
    if (value) {
      next[name] = value;
    }
  }
  return next;
}

/** One table per dimension: a line per event, a column per value and the total. */
export function formatReport(rows) {
  return DIMENSIONS.map((dimension) => formatTable(rows, dimension)).join('\n\n');
}

function formatTable(rows, { title, values, keyPart }) {
  const line = (label, cells) =>
    label.padEnd(18) + cells.map((cell) => String(cell).padStart(9)).join('');
  const lines = EVENTS.map((event) => {
    const counts = values.map((value) =>
      rows
        .filter((row) => row.RowKey.split('_')[keyPart] === value)
        // The service writes 64-bit numbers as text.
        .reduce((sum, row) => sum + Number(row[event] ?? 0), 0),
    );
    return line(event, [...counts, counts.reduce((sum, count) => sum + count, 0)]);
  });
  return [line(`by ${title}`, [...values, 'total']), ...lines].join('\n');
}

function accessToken() {
  return execSync(
    'az account get-access-token --resource https://storage.azure.com/ --query accessToken -o tsv',
    {
      encoding: 'utf8',
    },
  ).trim();
}

async function main() {
  const range = parseArguments(process.argv.slice(2));
  const rows = await readRows(range, accessToken());
  console.log(`Anonymous counts from ${range.from} to ${range.to} (UTC days)\n`);
  console.log(formatReport(rows));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
