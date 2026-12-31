import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  findRepeatedMetadata,
  findSpanishLeaks,
  findTrailingSlashHomeLinks,
  findTranslationProblems,
  parseUnits,
  plainParts,
  readableText,
} from '../check-languages.mjs';

function xliff(units) {
  return units
    .map(
      ({ id, state = 'translated', source, target }) =>
        `<unit id="${id}"><segment state="${state}"><source>${source}</source>${
          target === undefined ? '<target/>' : `<target>${target}</target>`
        }</segment></unit>`,
    )
    .join('\n');
}

const SOURCE = parseUnits(
  xliff([
    { id: '1', source: 'Ver precios' },
    { id: '2', source: 'Respondemos en <ph id="0" equiv="answerTime"/> como máximo.' },
    { id: '3', source: 'Demos' },
  ]),
);

test('accepts translated, reviewed and final texts', () => {
  const target = parseUnits(
    xliff([
      { id: '1', source: 'Ver precios', target: 'See pricing' },
      { id: '2', state: 'reviewed', source: 'x', target: 'We reply within <ph id="0"/>.' },
      { id: '3', state: 'final', source: 'Demos', target: 'Demos' },
    ]),
  );
  assert.deepEqual(findTranslationProblems(SOURCE, target), []);
});

test('fails on a missing, empty or unreviewed target', () => {
  const target = parseUnits(
    xliff([
      { id: '1', state: 'initial', source: 'Ver precios', target: 'See pricing' },
      { id: '2', source: 'x' },
    ]),
  );
  const problems = findTranslationProblems(SOURCE, target);
  assert.equal(problems.length, 3);
  assert.match(problems[0], /^unreviewed 1/);
  assert.match(problems[1], /^empty 2/);
  assert.match(problems[2], /^missing 3/);
});

test('requires reviewed or final texts for a release', () => {
  const target = parseUnits(
    xliff([
      { id: '1', source: 'Ver precios', target: 'See pricing' },
      { id: '2', state: 'reviewed', source: 'x', target: 'We reply within <ph id="0"/>.' },
      { id: '3', state: 'final', source: 'Demos', target: 'Demos' },
    ]),
  );
  const problems = findTranslationProblems(SOURCE, target, { release: true });
  assert.deepEqual(problems, ['unreviewed 1 (state "translated") "Ver precios"']);
});

test('splits a message into its words around the placeholders', () => {
  assert.deepEqual(plainParts('Respondemos en <ph id="0"/> como&nbsp;máximo.'), [
    'Respondemos en',
    'como máximo.',
  ]);
});

test('reads the text and the readable attributes of a page, without scripts', () => {
  const text = readableText(
    '<head><title>Pricing</title><meta name="description" content="Prices &amp; plans"><script>var a = "Ver precios";</script></head><body><img alt="Logo"><p>Hello <b>there</b></p></body>',
  );
  assert.deepEqual(text.split('\n'), ['Pricing', 'Hello', 'there', 'Prices & plans', 'Logo']);
});

test('finds a Spanish text with another translation in a translated page', () => {
  const target = parseUnits(
    xliff([
      { id: '1', source: 'Ver precios', target: 'See pricing' },
      { id: '3', source: 'Demos', target: 'Demos' },
    ]),
  );
  assert.deepEqual(findSpanishLeaks('Demos\nVer precios', target), ['Ver precios']);
  assert.deepEqual(findSpanishLeaks('Demos\nSee pricing\nVer precioso', target), []);
});

test('finds links to a home with a trailing slash, but not the base address', () => {
  const html =
    '<base href="/en/"><a class="logo" href="/en/">Home</a><a href="/pt/">PT</a><a href="/en">Home</a><a href="/en/pricing">Pricing</a>';
  assert.deepEqual(findTrailingSlashHomeLinks(html), ['/en/', '/pt/']);
  assert.deepEqual(findTrailingSlashHomeLinks('<base href="/pt/"><a href="/pt">Início</a>'), []);
});

test('finds two pages with the same title or description', () => {
  const page = (file, title, description) => ({
    file,
    html: `<title>${title}</title><meta name="description" content="${description}">`,
  });

  assert.deepEqual(findRepeatedMetadata([page('a', 'One', 'x'), page('b', 'Two', 'y')]), []);
  assert.deepEqual(findRepeatedMetadata([page('a', 'One', 'x'), page('b', 'One', 'y')]), [
    'a, b: same title "One"',
  ]);
});
