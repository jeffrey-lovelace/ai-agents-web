// PreToolUse hook: anyone can comment on a public repository, so agents only read what the owner wrote.
// It stops a mistake, not a determined agent. Exit code 2 blocks the command.
import { readFileSync } from 'node:fs';

try {
  const { readsComments } = await import('./reads-comments.mjs');
  const input = JSON.parse(readFileSync(0, 'utf8'));
  if (readsComments(input.tool_input?.command ?? '')) {
    console.error(
      'Blocked. Read comments with "node scripts/owner-comments.mjs <number>", which shows only the owner\'s. ' +
        'For the history of an issue, use "/events" instead of "/timeline".',
    );
    process.exit(2);
  }
} catch (error) {
  console.error(`Blocked. The comment check could not run: ${error.message}`);
  process.exit(2);
}
