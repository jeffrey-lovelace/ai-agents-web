// Unit tests do not lay out a page, so these keep the style rules that were measured in a browser.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (file) => readFileSync(new URL(`../../src/app/${file}`, import.meta.url), 'utf8');

test('the Portuguese header keeps the brand name from 360px up', () => {
  const styles = read('core/layout/site-header.css');

  assert.match(styles, /max-width: 22\.4375rem[\s\S]*\.wordmark \{\s*display: none/);
  assert.doesNotMatch(styles, /:lang\(pt\) \.wordmark/);
});

test('a phone on its side gets a smaller first screen', () => {
  assert.match(
    read('features/home/home-page.css'),
    /max-height: 35\.9375rem\) and \(min-width: 35rem/,
  );
});
