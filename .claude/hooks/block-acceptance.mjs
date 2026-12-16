// PreToolUse hook: agents share the owner's account, so GitHub cannot tell who accepted a requirement.
// It stops a mistake or a manipulated agent, not a determined one. Exit code 2 blocks the command.
import { readFileSync } from 'node:fs';

try {
  const { isAcceptance } = await import('./is-acceptance.mjs');
  const input = JSON.parse(readFileSync(0, 'utf8'));
  if (isAcceptance(input.tool_input?.command ?? '')) {
    console.error('Blocked. Only the owner accepts a requirement, by adding the label on GitHub.');
    process.exit(2);
  }
} catch (error) {
  console.error(`Blocked. The acceptance check could not run: ${error.message}`);
  process.exit(2);
}
