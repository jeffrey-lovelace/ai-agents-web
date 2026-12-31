// Fails when anyone but the agent app gets access to the customer agents' data. Takes the compiled main.bicep.
import { readFileSync } from 'node:fs';
import { findAccessProblems } from './agents-access.mjs';

const problems = findAccessProblems(JSON.parse(readFileSync(process.argv[2], 'utf8')));
if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('Only the agent app reaches the data of the agents.');
