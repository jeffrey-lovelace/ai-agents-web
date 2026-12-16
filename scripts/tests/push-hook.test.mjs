import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { isPush } from '../../.claude/hooks/is-push.mjs';

const hook = fileURLToPath(new URL('../../.claude/hooks/check-before-push.mjs', import.meta.url));

const pushes = [
  'git push',
  'git add . && git commit -m "x" && git push',
  'git \\\n push origin x',
  'git -C "C:/a&b" push',
  'git --no-pager push --force',
  'cd x; git push',
  'git.exe push',
  'git --git-dir /x push',
  "git commit -F - <<'EOF'\nfix: don't fail\nEOF\ngit push && gh pr create --title 'x'",
  "git commit -F - <<'EOF' && git push\nfix: don't\nEOF\n",
];
const others = [
  'git status',
  'git stash push',
  'git push-x',
  'git commit -m "feat: add push hook"',
  'gh pr create --title "gate git push"',
  "git commit -m @'\ndon't git push\n'@",
];

for (const command of pushes) {
  test(`is a push: ${JSON.stringify(command)}`, () => assert.equal(isPush(command), true));
}
for (const command of others) {
  test(`is not a push: ${JSON.stringify(command)}`, () => assert.equal(isPush(command), false));
}

test('blocks the push when the checks cannot run', () => {
  const { status, stderr } = spawnSync(process.execPath, [hook], {
    input: JSON.stringify({ tool_input: { command: 'git push' } }),
    encoding: 'utf8',
    env: { ...process.env, CLAUDE_PROJECT_DIR: fileURLToPath(new URL('missing', import.meta.url)) },
  });
  assert.equal(status, 2);
  assert.match(stderr, /Push blocked/);
});

test('blocks the push when push detection cannot load', () => {
  const folder = mkdtempSync(join(tmpdir(), 'push-hook-'));
  try {
    const lonelyHook = join(folder, 'check-before-push.mjs');
    copyFileSync(hook, lonelyHook);
    const { status } = spawnSync(process.execPath, [lonelyHook], {
      input: JSON.stringify({ tool_input: { command: 'git push' } }),
      encoding: 'utf8',
    });
    assert.equal(status, 2);
  } finally {
    rmSync(folder, { recursive: true });
  }
});
