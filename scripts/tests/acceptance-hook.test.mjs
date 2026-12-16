import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { isAcceptance } from '../../.claude/hooks/is-acceptance.mjs';

const hook = fileURLToPath(new URL('../../.claude/hooks/block-acceptance.mjs', import.meta.url));

const acceptances = [
  "gh api graphql -f query=@'\nmutation { addLabelsToLabelable(input: {}) { clientMutationId } }\n'@",
  'gh api graphql -f query=@"\nmutation { addLabelsToLabelable(input: {}) { clientMutationId } }\n"@',
  'gh api graphql -f query="$(cat <<\'EOF\'\nmutation { addLabelsToLabelable(input: {}) { clientMutationId } }\nEOF\n)"',
  'gh api graphql -f query="$(cat <<EOF\nmutation { addLabelsToLabelable(input: {}) { clientMutationId } }\nEOF\n)"',
  'cat <<\'EOF\' | gh api graphql --input -\n{"query":"mutation { addLabelsToLabelable(input: {}) { clientMutationId } }"}\nEOF',
  '@\'\n{"labels":["accepted"]}\n\'@ | gh api -X POST repos/o/r/issues/8/labels --input -',
  'gh api repos/o/r/issues/8/labels --input - <<\'EOF\'\n{"labels":["accepted"]}\nEOF',
  'curl https://api.github.com/repos/o/r/issues/8/labels -d "$(cat <<\'EOF\'\n{"labels":["accepted"]}\nEOF\n)"',
  "cat > a.md <<'EOF'\n```\nnpm test\n```\nEOF\ngh issue edit 8 --add-label accepted\ncat > b.md <<'EOF'\nfoo\nEOF",
  'cat > a.md <<EOF\nuse `x`\nEOF\ngh issue edit 8 --add-label accepted\ncat > b.md <<EOF\nfoo\nEOF',
  'cat <<< "foo"\ngh issue edit 8 --add-label accepted\nfoo',
  'x="$(gh issue edit 8 --add-label accepted)"',
  'echo "$(gh api repos/o/r/issues/8/labels -f "labels[]=accepted")"',
  'gh issue edit 8 --add-label accepted',
  'gh issue edit 8 --add-label "requirement,accepted"',
  'gh issue edit 8 \\\n  --add-label=accepted',
  'gh issue create --label requirement --label accepted --title x',
  'gh issue create -l accepted --title x',
  'gh issue edit 8 --add-label Accepted',
  'git status && gh issue edit 8 --add-label accepted',
  'echo \'["accepted"]\' | gh api repos/o/r/issues/8/labels --input -',
  'gh -R owner/repo issue edit 8 --add-label accepted',
  "gh api repos/o/r/issues/8/labels -f 'labels[]=accepted'",
  'gh api -X PUT repos/o/r/issues/8/labels --input - <<< \'{"labels":["accepted"]}\'',
  'curl -X POST https://api.github.com/repos/o/r/issues/8/labels -d \'["accepted"]\'',
  "gh api graphql -f query='mutation { addLabelsToLabelable(input: {}) { clientMutationId } }'",
];
const others = [
  "cat > a.md <<'EOF'\n```\ngh issue edit 8 --add-label accepted\n```\nEOF",
  "cat > note.md <<'EOF'\nUse gh issue edit 8 --add-label accepted\nEOF",
  "git commit -F - <<'EOF'\nUse gh issue edit 8 --add-label accepted\nEOF",
  'gh issue list --label requirement --label accepted --state open',
  'gh issue edit 8 --add-label in-progress',
  'gh issue edit 8 --remove-label accepted',
  'gh issue edit 8 --remove-label=accepted',
  'gh issue list --label accepted; gh issue edit 8 --add-label in-progress',
  'gh issue list --label accepted\ngh issue edit 8 --add-label in-progress',
  'gh api repos/o/r/issues/8/timeline --jq \'.[] | select(.label.name == "accepted")\' && gh api graphql -F n=8',
  'git commit -m "docs: explain gh issue edit 8 --add-label accepted"',
  'gh issue create --label requirement --title "Show accepted payment methods"',
  'gh api --paginate repos/o/r/issues/8/timeline --jq \'.[] | select(.label.name == "accepted")\'',
  'git commit -m "docs: explain the label accepted"',
];

for (const command of acceptances) {
  test(`accepts a requirement: ${JSON.stringify(command)}`, () =>
    assert.equal(isAcceptance(command), true));
}
for (const command of others) {
  test(`does not accept a requirement: ${JSON.stringify(command)}`, () =>
    assert.equal(isAcceptance(command), false));
}

const runHook = (input) => spawnSync(process.execPath, [hook], { input, encoding: 'utf8' }).status;

test('blocks the command', () => {
  const command = 'gh issue edit 8 --add-label accepted';
  assert.equal(runHook(JSON.stringify({ tool_input: { command } })), 2);
});
test('lets other commands run', () => {
  assert.equal(runHook(JSON.stringify({ tool_input: { command: 'git status' } })), 0);
});
test('blocks when it cannot read the command', () => assert.equal(runHook('not json'), 2));
