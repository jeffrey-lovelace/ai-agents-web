import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { configureDeployment } from '../configure-deployment.mjs';
import { buildSitemap } from '../sitemap.mjs';

async function builtSite() {
  const site = await mkdtemp(join(tmpdir(), 'site-'));
  await mkdir(join(site, 'en', 'services'), { recursive: true });
  await mkdir(join(site, 'no-encontrada'));
  await writeFile(
    join(site, 'staticwebapp.config.json'),
    '{"csp": "connect-src https://api.invalid"}',
  );
  await writeFile(
    join(site, 'en', 'services', 'index.html'),
    '<link href="https://site.invalid/en/services">',
  );
  await writeFile(join(site, 'no-encontrada', 'index.html'), '<h1>No encontramos esta página</h1>');
  await writeFile(join(site, 'sitemap.xml'), buildSitemap());
  await writeFile(join(site, 'robots.txt'), 'Sitemap: https://site.invalid/sitemap.xml\n');
  return site;
}

test('lists every page of the three sites with its translations', () => {
  const sitemap = buildSitemap('https://example.test');
  assert.equal(sitemap.match(/<loc>/g).length, 21);
  assert.match(sitemap, /<loc>https:\/\/example\.test\/pt\/o-que-automatizar<\/loc>/);
  assert.match(sitemap, /hreflang="x-default" href="https:\/\/example\.test\/que-automatizar"/);
});

test('writes the origins of the environment', async () => {
  const site = await builtSite();

  await configureDeployment(site, 'https://api.example.test/x', 'https://www.example.test/');

  const read = (file) => readFile(join(site, file), 'utf8');
  assert.match(await read('staticwebapp.config.json'), /connect-src https:\/\/api\.example\.test"/);
  assert.equal(JSON.parse(await read('app-config.json')).apiBaseUrl, 'https://api.example.test');
  assert.match(await read('en/services/index.html'), /https:\/\/www\.example\.test\/en\/services/);
  assert.doesNotMatch(await read('sitemap.xml'), /site\.invalid/);
  assert.equal(await read('robots.txt'), 'Sitemap: https://www.example.test/sitemap.xml\n');
});

test('refuses an origin without https', async () => {
  const site = await builtSite();
  await assert.rejects(
    configureDeployment(site, 'https://api.example.test', 'http://www.example.test'),
    /site origin must use https/,
  );
});
