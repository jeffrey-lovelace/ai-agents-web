// A wrong branch here would publish unfinished work, so the workflow is checked as it is written.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (name) =>
  readFileSync(new URL(`../../.github/workflows/${name}`, import.meta.url), 'utf8');
const jobs = read('deploy.yml').split(/^  (?=\w+:\r?$)/m);
const findJob = (name) => jobs.find((job) => job.startsWith(`${name}:`));

for (const [environment, branch] of [
  ['dev', 'develop'],
  ['prod', 'main'],
]) {
  test(`only ${branch} reaches ${environment}`, () => {
    const job = findJob(environment);
    assert.match(job, new RegExp(`&& github\\.ref == 'refs/heads/${branch}'\\r?\\n`));
    assert.match(job, new RegExp(`environment: ${environment}\\r?\\n`));
    assert.match(job, /needs: ci\r?\n/);
  });
}

test('publishes the site itself and not a preview of it', () => {
  assert.match(read('deploy-environment.yml'), /production_branch: \$\{\{ github\.ref_name \}\}/);
});

test('requires reviewed translations in prod only', () => {
  const step = read('deploy-environment.yml')
    .split(/^      - /m)
    .find((part) => part.includes('check-languages.mjs'));
  assert.match(step, /if: inputs\.environment == 'prod'\r?\n/);
  assert.match(step, /check-languages\.mjs --release web\/src\/locale artifacts\/web/);
});
