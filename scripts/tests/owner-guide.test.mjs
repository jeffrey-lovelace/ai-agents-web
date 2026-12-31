// The owner copies these commands into a terminal that forgets its variables. An empty one once meant deleting the home
// folder, or the roles of everyone in the subscription.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const guide = readFileSync(new URL('../../docs/manual-steps.md', import.meta.url), 'utf8');
const steps = guide.slice(guide.indexOf('### 8.1'));

test('the commands for the agents stop when a variable is empty', () => {
  assert.match(steps, /az role assignment delete --assignee "\$\{ME:\?\}"/);
  assert.deepEqual(steps.match(/\$[A-Z]\w+|\$\{[A-Z]\w+\}/g) ?? [], []);
});
