// Points an already built site at one environment, so the same build goes to dev and prod.
// Usage: node configure-deployment.mjs <site folder> <API origin>
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const [siteFolder, apiUrl] = process.argv.slice(2);
if (!siteFolder || !apiUrl) {
  throw new Error('Usage: configure-deployment.mjs <site folder> <API origin>');
}

const { origin, protocol } = new URL(apiUrl);
if (protocol !== 'https:') {
  throw new Error(`The API origin must use https: ${apiUrl}`);
}

await writeFile(
  join(siteFolder, 'app-config.json'),
  `${JSON.stringify({ apiBaseUrl: origin }, null, 2)}\n`,
);

const hostingConfigPath = join(siteFolder, 'staticwebapp.config.json');
const hostingConfig = await readFile(hostingConfigPath, 'utf8');
const placeholder = 'https://api.invalid';
const configured = hostingConfig.replaceAll(placeholder, origin);
if (configured === hostingConfig) {
  throw new Error(`${placeholder} was not found in ${hostingConfigPath}`);
}
await writeFile(hostingConfigPath, configured);
