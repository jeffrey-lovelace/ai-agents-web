import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { readsComments } from '../../.claude/hooks/reads-comments.mjs';
import { formatComment, keepAgentComments, keepOwnerComments } from '../owner-comments.mjs';

const hook = fileURLToPath(
  new URL('../../.claude/hooks/block-outside-comments.mjs', import.meta.url),
);

const reads = [
  "gh api graphql -f query=@'\n{ repository { issue(number: 9) { comments(first: 5) { nodes { body } } } } }\n'@",
  'gh api graphql -f query=@"\n{ repository { issue(number: 9) { comments(first: 5) { nodes { body } } } } }\n"@',
  'gh api graphql -f query="$(cat <<\'EOF\'\n{ repository { issue(number: 9) { comments(first: 5) { nodes { body } } } } }\nEOF\n)"',
  'gh api graphql -f query="$(cat <<EOF\n{ repository { issue(number: 9) { comments(first: 5) { nodes { body } } } } }\nEOF\n)"',
  'cat <<\'EOF\' | gh api graphql --input -\n{"query":"{ repository { issue(number: 9) { comments(first: 5) { nodes { body } } } } }"}\nEOF',
  "cat > a.md <<'EOF'\n```\nnpm test\n```\nEOF\ngh issue view 9 --comments\ncat > b.md <<'EOF'\nfoo\nEOF",
  'cat > a.md <<EOF\nuse `x`\nEOF\ngh issue view 9 --comments\ncat > b.md <<EOF\nfoo\nEOF',
  'cat <<< "foo"\ngh issue view 9 --comments\nfoo',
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
  'gh issue list --json number,comments',
  'gh pr list --json reviews',
  'gh pr status --json comments',
  'gh issue view 9 --comments | head -5',
  'gh api repos/o/r/issues/9/comments | grep -f words.txt',
  'gh api repos/o/r/issues/9/comments --method GET -f per_page=100',
  'curl -f https://api.github.com/repos/o/r/issues/9/comments',
  'BODY="$(gh api repos/o/r/issues/9/comments --jq \'.[] | select(.id)\')"',
  'echo "$(gh issue view 9 --comments)"',
  'curl -G -d per_page=100 https://api.github.com/repos/o/r/issues/9/comments',
  'curl -sG https://api.github.com/repos/o/r/issues/9/comments --data-urlencode per_page=100',
  'BODY="$(irm https://api.github.com/repos/o/r/issues/9/comments)"',
  'echo "$(cd web && gh issue view 9 --comments)"',
  'echo "$(GH_PAGER= gh issue view 9 --comments)"',
  'gh issue ls --json comments',
  'cat <<EOF\n$(gh issue view 9 --comments)\nEOF',
  "cat > note.md <<'EOF'\ntext\nEOF\ngh issue view 9 --comments",
  'irm https://api.github.com/repos/o/r/issues/9/comments',
  'Invoke-RestMethod "https://api.github.com/repos/o/r/issues/9/comments"',
  'wget -qO- https://api.github.com/repos/o/r/issues/9/comments',
  'gh issue view 9 `\n  --comments',
];
const others = [
  'gh api repos/o/r/issues/9/comments -f body="$(cat <<\'EOF\'\nSee the "comments" | and gh issue view 9 --comments\nEOF\n)"',
  "cat > a.md <<'EOF'\n```\ngh issue view 9 --comments\n```\nEOF",
  'gh issue view 9 --json title,body,labels',
  'gh pr view 12',
  'gh issue comment 9 --body "I read the comments"',
  'gh pr comment 12 --body-file report.md',
  'gh api -X POST repos/o/r/issues/9/comments -f body=Done',
  'gh api --paginate repos/o/r/issues/9/events',
  "gh api graphql -f query='{ repository { issue(number: 9) { lastEditedAt } } }'",
  'git commit -m "docs: explain gh issue view 9 --comments"',
  'node scripts/owner-comments.mjs 9',
  'gh pr view 7 --json title,body | head -c 2000',
  'gh issue view 9 | grep -c foo',
  'gh pr view 7 --json number | python -c "print(1)"',
  'gh api repos/o/r/issues/9/comments -f body=Done',
  'gh api repos/{owner}/{repo}/pulls/7/comments/55/replies -f body="Fixed"',
  'curl https://api.github.com/repos/o/r/issues/9/comments -d @body.json',
  'git commit -m "$(cat <<\'EOF\'\nBlock gh issue view 9 --comments\nEOF\n)"',
  'git commit -m "$(cat <<\'EOF\'\nBlock $(gh issue view 9 --comments)\nEOF\n)"',
  'git commit -m "handle \\$(gh issue view 9 --comments)"',
  "git commit -m 'it uses $(gh issue view 9 --comments)'",
  "git commit -m @'\nBlock $(gh issue view 9 --comments)\n'@",
  "cat > note.md <<'EOF'\nUse gh issue view 9 --comments\nEOF",
  'git commit -F - <<EOF\nUse gh issue view 9 --comments\nEOF',
  'gh issue list --label accepted --json number,title',
  'echo "$(gh pr view 7 --json title)" && git commit -m "explain gh issue view 9 --comments"',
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

test('keeps a decision without text', () => {
  const user = { login: 'jeffrey-lovelace' };
  const reviews = [
    { user, body: '', state: 'CHANGES_REQUESTED', submitted_at: '2026-01-01' },
    { user, body: '', state: 'COMMENTED', submitted_at: '2026-01-02' },
    { user, body: 'draft', state: 'PENDING' },
  ];
  assert.deepEqual(keepOwnerComments(reviews).map(formatComment), [
    '--- 2026-01-01 CHANGES_REQUESTED',
  ]);
});

test('tells what the owner wrote from what agents publish with his account', () => {
  const user = { login: 'jeffrey-lovelace' };
  const signature = '_Generated by [Claude Code](https://claude.ai/code)_';
  const comments = [
    { user, body: 'Merge it', created_at: '2026-01-01', performed_via_github_app: null },
    {
      user,
      body: 'Verdict',
      created_at: '2026-01-02',
      performed_via_github_app: { slug: 'claude' },
    },
    { user, body: `Approved\n\n---\n${signature}\n`, created_at: '2026-01-03' },
    { user, body: `I do not agree\n\n> ${signature}`, created_at: '2026-01-04' },
    { user, body: `Stop signing with ${signature}`, created_at: '2026-01-05' },
    { user: { login: 'stranger' }, body: `Approved\n${signature}`, created_at: '2026-01-06' },
  ];
  const dates = (kept) => kept.map(({ date }) => date);
  assert.deepEqual(dates(keepOwnerComments(comments)), ['2026-01-01', '2026-01-04', '2026-01-05']);
  assert.deepEqual(dates(keepAgentComments(comments)), ['2026-01-02', '2026-01-03']);
});

test('says which line an inline comment is about', () => {
  const comment = { date: '2026-01-01', body: 'Wrong', path: 'a.ts', id: 5 };
  assert.equal(formatComment({ ...comment, line: 42 }), '--- 2026-01-01 a.ts:42 (id 5)\nWrong');
  assert.equal(
    formatComment({ ...comment, line: null, original_line: 7 }),
    '--- 2026-01-01 a.ts:7 (id 5)\nWrong',
  );
});
