// Fails when anyone but the agent app gets access to the customer agents' data. Takes the compiled main.bicep and
// agents.bicep.
import { readFileSync } from 'node:fs';
import { findAgentsProblems, findWebsiteProblems } from './agents-access.mjs';

const [website, agents] = process.argv
  .slice(2)
  .map((path) => JSON.parse(readFileSync(path, 'utf8')));
const problems = [...findWebsiteProblems(website), ...findAgentsProblems(agents)];
if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('Only the agent app reaches the data of the agents.');
