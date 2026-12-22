import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findBlockedScripts } from '../find-blocked-scripts.mjs';

test('blocks an inline script that runs', () => {
  assert.equal(findBlockedScripts('<head><script>alert(1)</script></head>').length, 1);
  assert.equal(findBlockedScripts('<script type="module">run()</script>').length, 1);
});

test('blocks an inline event handler', () => {
  assert.equal(findBlockedScripts('<a href="/" onclick="x()">link</a>').length, 1);
});

test('allows a script from a file', () => {
  assert.deepEqual(findBlockedScripts('<script src="main.js" type="module"></script>'), []);
});

test('allows the data blocks that the browser never runs', () => {
  assert.deepEqual(findBlockedScripts('<script type="application/json">{}</script>'), []);
  assert.deepEqual(findBlockedScripts('<script type="application/ld+json">{}</script>'), []);
});

test('does not take another type for a data block', () => {
  assert.equal(findBlockedScripts('<script type="text/javascript">x()</script>').length, 1);
  assert.equal(findBlockedScripts('<script data-type="application/json">x()</script>').length, 1);
  assert.equal(findBlockedScripts('<script type="application/ld+json+x">x()</script>').length, 1);
});
