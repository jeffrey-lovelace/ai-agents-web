// PreToolUse hook: before "git push", runs the checks of the areas that changed. Exit code 2 blocks the push.
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const input = JSON.parse(readFileSync(0, 'utf8'));
if (!/\bgit\b[^|;&\n]*\spush\b/.test(input.tool_input?.command ?? '')) {
  process.exit(0);
}

const root = process.env.CLAUDE_PROJECT_DIR ?? input.cwd;
const run = (command, folder = '.') =>
  execSync(command, { cwd: join(root, folder), encoding: 'utf8', stdio: 'pipe' });

const changed = run('git diff --name-only origin/main...HEAD').split('\n').filter(Boolean);
const touches = (folder) => changed.some((file) => file.startsWith(folder));

const checks = [
  ['.', 'node scripts/check-no-emoji.mjs'],
  ['.', 'node scripts/check-context-size.mjs'],
];
if (touches('web/')) {
  checks.push(['web', 'npm run lint'], ['web', 'npm run format:check'], ['web', 'npm test']);
}
if (touches('api/')) {
  checks.push(['api', 'dotnet format --verify-no-changes'], ['api', 'dotnet test']);
}

for (const [folder, command] of checks) {
  try {
    run(command, folder);
  } catch (error) {
    const output = `${error.stdout ?? ''}${error.stderr ?? ''}`.trim().split('\n').slice(-40).join('\n');
    console.error(`Push blocked. "${command}" failed in ${folder}:\n${output}`);
    process.exit(2);
  }
}

if ((touches('web/') || touches('api/') || touches('infra/')) && !touches('docs/context/')) {
  const additionalContext =
    'Checks passed. docs/context/ has no changes in this branch: if the work changed the system or taught us something, follow .claude/rules/learning.md.';
  console.log(
    JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', additionalContext } }),
  );
}
