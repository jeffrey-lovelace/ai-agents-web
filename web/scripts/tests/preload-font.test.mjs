import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findMainFont, MAIN_FONT_PATTERN, withFontPreload } from '../preload-font.mjs';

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

test('finds the main font among the files of a media folder', () => {
  assert.equal(findMainFont(['other.woff2', FILE], 'media'), FILE);
});

test('fails with the folder in the message when the font is missing', () => {
  assert.throws(
    () => findMainFont(['archivo-latin-ext-wdth-normal-X.woff2'], 'dist/media'),
    /dist\/media/,
  );
  assert.throws(() => findMainFont([], 'dist/media'), /font was not built/);
});

test('the build step stops when the site has no media folder', async () => {
  const { execFileSync } = await import('node:child_process');
  const { mkdtempSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const site = mkdtempSync(join(tmpdir(), 'site-'));
  const script = join(import.meta.dirname, '..', 'finish-build.mjs');

  assert.throws(
    () => execFileSync('node', [script, site], { stdio: 'pipe' }),
    (error) => /font was not built/.test(String(error.stderr)),
  );
});
