// PreToolUse hook: before "git push", runs the checks of the areas that changed. Exit code 2 blocks the push.
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const input = JSON.parse(readFileSync(0, 'utf8'));
const root = process.env.CLAUDE_PROJECT_DIR ?? input.cwd;

function run(command, folder = '.') {
  return execSync(command, { cwd: join(root, folder), encoding: 'utf8', stdio: 'pipe' });
}

function listChangedFiles() {
  // Uncommitted files count too: the same command may commit them right before the push.
  return [
    run('git diff --name-only origin/develop'),
    run('git ls-files --others --exclude-standard'),
  ]
    .join('\n')
    .split('\n')
    .filter(Boolean);
}

function findFailure(checks) {
  for (const [folder, command] of checks) {
    try {
      run(command, folder);
    } catch (error) {
      const output = `${error.stdout ?? ''}${error.stderr ?? ''}`.trim().split('\n').slice(-40);
      return `"${command}" failed in ${folder}:\n${output.join('\n')}`;
    }
  }
  return null;
}

function block(reason) {
  console.error(`Push blocked. ${reason}`);
  process.exit(2);
}

const command = input.tool_input?.command ?? '';
if (!command.includes('push')) {
  process.exit(0);
}

try {
  // Loaded here because a failed static import would exit with code 1, which does not block.
  const { isPush } = await import('./is-push.mjs');
  if (!isPush(command)) {
    process.exit(0);
  }

  const changed = listChangedFiles();
  const touches = (folder) => changed.some((file) => file.startsWith(folder));

  const checks = [
    ['.', 'node scripts/check-no-emoji.mjs'],
    ['.', 'node scripts/check-context-size.mjs'],
  ];
  if (touches('.claude/hooks/') || touches('scripts/') || touches('.github/')) {
    checks.push(['.', 'node --test scripts/tests/*.test.mjs']);
  }
  if (touches('web/')) {
    checks.push(['web', 'npm run lint'], ['web', 'npm run format:check'], ['web', 'npm test']);
  }
  if (touches('api/')) {
    checks.push(['api', 'dotnet format --verify-no-changes'], ['api', 'dotnet test']);
  }

  const failure = findFailure(checks);
  if (failure) {
    block(failure);
  }

  if ((touches('web/') || touches('api/') || touches('infra/')) && !touches('docs/context/')) {
    const additionalContext =
      'Checks passed. docs/context/ has no changes in this branch: if the work changed the system or taught us something, follow .claude/rules/learning.md.';
    console.log(
      JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', additionalContext } }),
    );
  }
} catch (error) {
  // Only exit code 2 blocks, so an unexpected error must not let the push through unchecked.
  block(`The checks could not run: ${error.message}`);
}
