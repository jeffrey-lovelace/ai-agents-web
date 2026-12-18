// public/language.js decides where the home page opens, so each case runs it against a fake browser.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const script = readFileSync(new URL('../../public/language.js', import.meta.url), 'utf8');
const BROWSER = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140.0 Safari/537.36';

/** Runs the script and returns the address it moved to, or null when it stayed. */
function run({
  path = '/',
  languages = ['es-ES'],
  chosen = null,
  referrer = '',
  userAgent = BROWSER,
  storageBlocked = false,
} = {}) {
  let replacedWith = null;
  const location = {
    origin: 'https://example.test',
    pathname: path,
    search: '',
    hash: '',
    replace: (address) => {
      replacedWith = address;
    },
  };
  const navigator = { languages, language: languages[0], userAgent };
  const document = { referrer, documentElement: { style: {} } };
  const localStorage = {
    getItem: (key) => {
      if (storageBlocked) {
        throw new Error('SecurityError: The operation is insecure.');
      }
      return key === 'language' ? chosen : null;
    },
  };
  new Function('location', 'navigator', 'document', 'localStorage', script)(
    location,
    navigator,
    document,
    localStorage,
  );
  return { replacedWith, hidden: document.documentElement.style.visibility === 'hidden' };
}

test('opens the home in the language of the device', () => {
  assert.equal(run({ languages: ['en-US', 'es'] }).replacedWith, '/en');
  assert.equal(run({ languages: ['pt-BR'] }).replacedWith, '/pt');
  assert.equal(run({ languages: ['pt-PT'] }).replacedWith, '/pt');
  assert.equal(run({ languages: ['pt-BR'] }).hidden, true);
});

test('stays in Spanish for Spanish and for any other language', () => {
  for (const language of ['es-ES', 'es-BO', 'de-DE', 'fr', '']) {
    const result = run({ languages: [language] });
    assert.equal(result.replacedWith, null, language);
    assert.equal(result.hidden, false, language);
  }
});

test('lets the language chosen in the picker win over the device', () => {
  assert.equal(run({ languages: ['en-US'], chosen: 'es' }).replacedWith, null);
  assert.equal(run({ languages: ['es-ES'], chosen: 'pt' }).replacedWith, '/pt');
  assert.equal(run({ languages: ['de-DE'], chosen: 'en' }).replacedWith, '/en');
});

test('acts only on the Spanish home', () => {
  assert.equal(run({ path: '/servicios', languages: ['en-US'] }).replacedWith, null);
  assert.equal(run({ path: '/en', languages: ['pt-BR'] }).replacedWith, null);
});

test('leaves alone a visitor who comes from a page of the site', () => {
  const referrer = 'https://example.test/en/pricing';
  assert.equal(run({ languages: ['en-US'], referrer }).replacedWith, null);
  assert.equal(
    run({ languages: ['en-US'], referrer: 'https://search.test/?q=x' }).replacedWith,
    '/en',
  );
});

test('uses the device language when the browser blocks storage', () => {
  assert.equal(run({ languages: ['pt-BR'], storageBlocked: true }).replacedWith, '/pt');
  assert.equal(run({ languages: ['es-BO'], storageBlocked: true }).replacedWith, null);
});

test('leaves crawlers on the Spanish home', () => {
  for (const userAgent of [
    'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
    'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)',
    'Mozilla/5.0 (compatible; Google-InspectionTool/1.0;)',
    'Mozilla/5.0 (compatible; GoogleOther)',
    'Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) Chrome/140.0 Mobile Safari/537.36 (compatible; Googlebot/2.1)',
    'Mozilla/5.0 (compatible; some bot; +https://example.test)',
  ]) {
    assert.equal(run({ languages: ['en-US'], userAgent }).replacedWith, null, userAgent);
  }
});

test('does not take a phone named like a bot for a crawler', () => {
  const userAgent =
    'Mozilla/5.0 (Linux; Android 12; CUBOT KINGKONG 7) AppleWebKit/537.36 Chrome/140.0 Mobile Safari/537.36';
  assert.equal(run({ languages: ['en-US'], userAgent }).replacedWith, '/en');
});
