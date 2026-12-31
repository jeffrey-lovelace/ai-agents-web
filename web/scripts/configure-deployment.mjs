// Points an already built site at one environment, so the same build goes to dev and prod.
// Usage: node configure-deployment.mjs <site folder> <API origin> <site origin> <environment>
// The build asks search engines not to index it. Only the prod environment takes that header away.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ORIGIN_PLACEHOLDER } from '../src/app/core/i18n/site-addresses.ts';

const API_PLACEHOLDER = 'https://api.invalid';

function httpsOrigin(url, name) {
  const { origin, protocol } = new URL(url);
  if (protocol !== 'https:') {
    throw new Error(`The ${name} origin must use https: ${url}`);
  }
  return origin;
}

async function replaceIn(path, placeholder, value, { required = true } = {}) {
  const text = await readFile(path, 'utf8');
  const replaced = text.replaceAll(placeholder, value);
  if (replaced === text && required) {
    throw new Error(`${placeholder} was not found in ${path}`);
  }
  await writeFile(path, replaced);
}

async function allowIndexing(path) {
  const config = JSON.parse(await readFile(path, 'utf8'));
  delete config.globalHeaders['X-Robots-Tag'];
  await writeFile(path, `${JSON.stringify(config, null, 2)}\n`);
}

export async function configureDeployment(siteFolder, apiUrl, siteUrl, environment) {
  const apiOrigin = httpsOrigin(apiUrl, 'API');
  const siteOrigin = httpsOrigin(siteUrl, 'site');

  await writeFile(
    join(siteFolder, 'app-config.json'),
    `${JSON.stringify({ apiBaseUrl: apiOrigin }, null, 2)}\n`,
  );
  const hostConfig = join(siteFolder, 'staticwebapp.config.json');
  await replaceIn(hostConfig, API_PLACEHOLDER, apiOrigin);
  if (environment === 'prod') {
    await allowIndexing(hostConfig);
  }

  // Canonical links, hreflang and the sitemap need absolute addresses, which only the deployment knows.
  // Some pages have none, such as the not-found one.
  const pages = (await readdir(siteFolder, { recursive: true })).filter((file) =>
    file.endsWith('.html'),
  );
  for (const page of pages) {
    await replaceIn(join(siteFolder, page), ORIGIN_PLACEHOLDER, siteOrigin, { required: false });
  }
  for (const file of ['sitemap.xml', 'robots.txt']) {
    await replaceIn(join(siteFolder, file), ORIGIN_PLACEHOLDER, siteOrigin);
  }
}

if (import.meta.main) {
  const [siteFolder, apiUrl, siteUrl, environment] = process.argv.slice(2);
  if (!siteFolder || !apiUrl || !siteUrl || !environment) {
    throw new Error(
      'Usage: configure-deployment.mjs <site folder> <API origin> <site origin> <environment>',
    );
  }
  await configureDeployment(siteFolder, apiUrl, siteUrl, environment);
}
