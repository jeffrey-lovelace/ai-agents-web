import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MAIN_FONT_PATTERN, withFontPreload } from '../preload-font.mjs';

const FILE = 'archivo-latin-wdth-normal-ABC123.woff2';
const PAGE = '<head><link rel="stylesheet" href="styles.css"></head>';

test('puts the preload before the stylesheet', () => {
  const html = withFontPreload(PAGE, FILE);
  assert.ok(html.indexOf('rel="preload"') < html.indexOf('rel="stylesheet"'));
  assert.match(html, /href="media\/archivo-latin-wdth-normal-ABC123\.woff2"/);
  assert.match(html, /crossorigin/);
});

test('does not add it twice', () => {
  const once = withFontPreload(PAGE, FILE);
  assert.equal(withFontPreload(once, FILE), once);
});

test('leaves a page without a stylesheet as it is', () => {
  assert.equal(withFontPreload('<head></head>', FILE), '<head></head>');
});

test('picks the Latin subset only', () => {
  assert.ok(MAIN_FONT_PATTERN.test(FILE));
  assert.ok(!MAIN_FONT_PATTERN.test('archivo-latin-ext-wdth-normal-ABC123.woff2'));
  assert.ok(!MAIN_FONT_PATTERN.test('archivo-vietnamese-wdth-normal-ABC123.woff2'));
});
