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
    '{"globalHeaders": {"X-Robots-Tag": "noindex", "csp": "connect-src https://api.invalid"}}',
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
  // Only pages to index, and no date that nobody keeps true.
  assert.doesNotMatch(sitemap, /no-encontrada|lastmod|privacidad|terminos|privacy|terms|termos/);
});

test('writes the origins of the environment', async () => {
  const site = await builtSite();

  await configureDeployment(
    site,
    'https://api.example.test/x',
    'https://www.example.test/',
    'prod',
  );

  const read = (file) => readFile(join(site, file), 'utf8');
  assert.match(await read('staticwebapp.config.json'), /connect-src https:\/\/api\.example\.test"/);
  assert.equal(JSON.parse(await read('app-config.json')).apiBaseUrl, 'https://api.example.test');
  assert.match(await read('en/services/index.html'), /https:\/\/www\.example\.test\/en\/services/);
  assert.doesNotMatch(await read('sitemap.xml'), /site\.invalid/);
  assert.equal(await read('robots.txt'), 'Sitemap: https://www.example.test/sitemap.xml\n');
});

async function headersAfterDeployingTo(environment) {
  const site = await builtSite();
  await configureDeployment(
    site,
    'https://api.example.test',
    'https://www.example.test',
    environment,
  );
  const config = await readFile(join(site, 'staticwebapp.config.json'), 'utf8');
  return JSON.parse(config).globalHeaders;
}

test('lets search engines index prod only', async () => {
  assert.equal((await headersAfterDeployingTo('prod'))['X-Robots-Tag'], undefined);
  assert.equal((await headersAfterDeployingTo('dev'))['X-Robots-Tag'], 'noindex');
});

test('asks not to be indexed as built, which is what previews publish', async () => {
  const config = await readFile(
    new URL('../../public/staticwebapp.config.json', import.meta.url),
    'utf8',
  );
  const robots = await readFile(new URL('../../public/robots.txt', import.meta.url), 'utf8');

  assert.equal(JSON.parse(config).globalHeaders['X-Robots-Tag'], 'noindex');
  // A crawler that robots.txt blocks never reads the noindex.
  assert.doesNotMatch(robots, /Disallow/);
});

test('refuses an origin without https', async () => {
  const site = await builtSite();
  await assert.rejects(
    configureDeployment(site, 'https://api.example.test', 'http://www.example.test', 'prod'),
    /site origin must use https/,
  );
});
