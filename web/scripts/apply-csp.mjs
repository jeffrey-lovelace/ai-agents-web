// Genera la cabecera Content-Security-Policy del build y la escribe en
// dist/web/browser/staticwebapp.config.json.
//
// Angular agrega scripts en línea (event replay de la hidratación) a las páginas
// prerenderizadas. En lugar de permitir 'unsafe-inline', calculamos el hash
// SHA-256 de cada script en línea y lo agregamos a script-src.
//
// Variables de entorno:
//   API_BASE_URL  URL pública de la API (se agrega a connect-src). Por defecto http://localhost:5080
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const outDir = new URL('../dist/web/browser/', import.meta.url).pathname;
const configPath = join(outDir, 'staticwebapp.config.json');
const apiOrigin = new URL(process.env.API_BASE_URL ?? 'http://localhost:5080').origin;

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return htmlFiles(full);
    return name.endsWith('.html') ? [full] : [];
  });
}

const hashes = new Set();
const inlineScript = /<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/gi;
for (const file of htmlFiles(outDir)) {
  for (const [, attrs, body] of readFileSync(file, 'utf8').matchAll(inlineScript)) {
    if (/type=["']?application\/json/i.test(attrs) || body.trim() === '') continue;
    hashes.add(`'sha256-${createHash('sha256').update(body, 'utf8').digest('base64')}'`);
  }
}

const csp = [
  "default-src 'self'",
  `script-src 'self' ${[...hashes].sort().join(' ')}`.trim(),
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  `connect-src 'self' ${apiOrigin}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ');

const config = readFileSync(configPath, 'utf8');
if (!config.includes('__CSP__')) {
  throw new Error(`No se encontró el marcador __CSP__ en ${configPath}`);
}
writeFileSync(configPath, config.replace('__CSP__', csp));
console.log(`CSP aplicada (${hashes.size} hash(es) de scripts en línea, API: ${apiOrigin}).`);
