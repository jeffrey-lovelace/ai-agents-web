// PostToolUse hook: formats the web file that was just written, so no agent spends a turn on it.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const input = JSON.parse(readFileSync(0, 'utf8'));
const file = input.tool_input?.file_path;
const web = join(process.env.CLAUDE_PROJECT_DIR ?? input.cwd, 'web');
const prettier = join(web, 'node_modules', 'prettier', 'bin', 'prettier.cjs');

if (file && existsSync(prettier)) {
  const path = relative(web, resolve(file));
  if (!path.startsWith('..') && /\.(ts|mjs|html|css|json)$/.test(path)) {
    const result = spawnSync(process.execPath, [prettier, '--write', path], {
      cwd: web,
      encoding: 'utf8',
    });
    if (result.status !== 0) {
      console.error(`Not formatted: ${result.stderr.trim().split('\n')[0]}`);
      process.exit(1);
    }
  }
}
