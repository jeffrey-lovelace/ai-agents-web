import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { readsComments } from '../../.claude/hooks/reads-comments.mjs';
import { keepOwnerComments } from '../owner-comments.mjs';

const hook = fileURLToPath(
  new URL('../../.claude/hooks/block-outside-comments.mjs', import.meta.url),
);

const reads = [
  'gh issue view 9 --comments',
  'gh issue view 9 -c',
  'gh -R owner/repo pr view 12 --comments',
  'gh issue view 9 --json title,comments',
  'gh pr view 12 --json "reviews,title"',
  'gh api repos/o/r/issues/9/comments',
  'gh api "repos/o/r/issues/9/comments?per_page=100" --jq ".[].body"',
  'gh api repos/o/r/issues/comments/123',
  'gh api repos/o/r/pulls/12/reviews',
  'gh api --paginate repos/o/r/issues/9/timeline',
  'curl -s https://api.github.com/repos/o/r/issues/9/comments',
  "gh api graphql -f query='{ repository { issue(number: 9) { comments(first: 5) { nodes { body } } } } }'",
  'git status && gh issue view 9 --comments',
];
const others = [
  'gh issue view 9 --json title,body,labels',
  'gh pr view 12',
  'gh issue comment 9 --body "I read the comments"',
  'gh pr comment 12 --body-file report.md',
  'gh api -X POST repos/o/r/issues/9/comments -f body=Done',
  'gh api --paginate repos/o/r/issues/9/events',
  "gh api graphql -f query='{ repository { issue(number: 9) { lastEditedAt } } }'",
  'git commit -m "docs: explain gh issue view 9 --comments"',
  'node scripts/owner-comments.mjs 9',
];

for (const command of reads) {
  test(`reads comments: ${JSON.stringify(command)}`, () =>
    assert.equal(readsComments(command), true));
}
for (const command of others) {
  test(`does not read comments: ${JSON.stringify(command)}`, () =>
    assert.equal(readsComments(command), false));
}

const runHook = (input) => spawnSync(process.execPath, [hook], { input, encoding: 'utf8' }).status;

test('blocks the command', () => {
  const command = 'gh issue view 9 --comments';
  assert.equal(runHook(JSON.stringify({ tool_input: { command } })), 2);
});
test('lets other commands run', () => {
  assert.equal(runHook(JSON.stringify({ tool_input: { command: 'git status' } })), 0);
});
test('blocks when it cannot read the command', () => assert.equal(runHook('not json'), 2));

test('keeps only the comments of the owner, oldest first', () => {
  const comments = [
    { user: { login: 'jeffrey-lovelace' }, body: 'second', created_at: '2026-01-02' },
    { user: { login: 'someone-else' }, body: 'outside', created_at: '2026-01-01' },
    { user: { login: 'jeffrey-lovelace-2' }, body: 'lookalike', created_at: '2026-01-01' },
    { user: null, body: 'deleted account', created_at: '2026-01-01' },
    { user: { login: 'jeffrey-lovelace' }, body: 'first', submitted_at: '2026-01-01' },
    { user: { login: 'jeffrey-lovelace' }, body: '', submitted_at: '2026-01-03' },
  ];
  assert.deepEqual(
    keepOwnerComments(comments).map(({ body }) => body),
    ['first', 'second'],
  );
});
