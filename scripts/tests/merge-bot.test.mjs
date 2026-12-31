// Tests the rule that decides which changes wait for the owner, as it is written in the workflow.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const workflow = readFileSync(
  new URL('../../.github/workflows/merge-bot.yml', import.meta.url),
  'utf8',
);
const [, pattern] = workflow.match(/grep -qE '(\^\([^']+)' <<< "\$files"/);
const isSensitive = (file) => new RegExp(pattern).test(file);

const sensitive = [
  '.claude/agents/lead.md',
  '.github/workflows/ci.yml',
  'infra/main.bicep',
  'scripts/check-no-emoji.mjs',
  'web/package.json',
  'web/angular.json',
  'web/scripts/configure-deployment.mjs',
  'web/public/staticwebapp.config.json',
  'api/Directory.Build.props',
  'api/src/AiAgentsWeb.Api/AiAgentsWeb.Api.csproj',
  'api/src/AiAgentsWeb.Api/Contact/ContactRequest.cs',
  'api/src/AiAgentsWeb.Api/Configuration/CorsServiceCollectionExtensions.cs',
  'api/src/AiAgentsWeb.Api/Program.cs',
  'api/src/AiAgentsWeb.Api/appsettings.json',
  'api/src/AiAgentsWeb.Agents/Chat/ConversationSigner.cs',
  'api/src/AiAgentsWeb.Agents/wwwroot/test-page.js',
  'api/src/AiAgentsWeb.AgentCore/SpendGuard.cs',
  'api/tests/AiAgentsWeb.Agents.Tests/IsolationTests.cs',
  'web/src/app/features/contact/contact-form.ts',
  'AGENTS.md',
  'CLAUDE.md',
  'LICENSE',
  'SECURITY.md',
];
const ordinary = [
  'web/src/app/app.ts',
  'web/src/app/features/home/home-page.html',
  'web/public/favicon.svg',
  'api/src/AiAgentsWeb.Api/Demo/DemoReply.cs',
  'docs/contributing.md',
];

for (const file of sensitive) {
  test(`waits for the owner: ${file}`, () => assert.equal(isSensitive(file), true));
}
for (const file of ordinary) {
  test(`can be merged by the bot: ${file}`, () => assert.equal(isSensitive(file), false));
}

test('never checks out code, because it runs with write permissions', () => {
  assert.doesNotMatch(workflow, /actions\/checkout|git (clone|fetch|checkout)|gh pr checkout/);
});

test('leaves releases to the owner', () => {
  assert.match(workflow, /pull_request\.base\.ref == 'develop'/);
  assert.doesNotMatch(workflow, /'main'|--ref main/);
});
