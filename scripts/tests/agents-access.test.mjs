// The fixtures have the shape of the compiled infra/main.bicep and infra/agents.bicep. CI checks the real ones.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { findAgentsProblems, findWebsiteProblems } from '../agents-access.mjs';

const OWN_IDENTITY =
  "[reference(resourceId('Microsoft.ManagedIdentity/userAssignedIdentities', format('id-{0}', parameters('name'))), '2023-01-31').principalId]";
const API_IDENTITY = "[reference('app', '2024-04-01', 'full').identity.principalId]";
const VAULT = "[resourceId('Microsoft.KeyVault/vaults', parameters('vaultName'))]";
const role = (name, scope, principalId = OWN_IDENTITY) => ({
  type: 'Microsoft.Authorization/roleAssignments',
  scope,
  properties: {
    principalId,
    roleDefinitionId: `[subscriptionResourceId('Microsoft.Authorization/roleDefinitions', variables('${name}'))]`,
  },
});
const module = (resources, rest = {}) => ({
  type: 'Microsoft.Resources/deployments',
  properties: { template: { resources } },
  ...rest,
});

const website = () => ({
  resources: {
    api: module({
      app: { type: 'Microsoft.Web/sites', properties: {} },
      tableAccess: role(
        'tableDataContributorRoleId',
        "[resourceId('Microsoft.Storage/storageAccounts', parameters('storageAccountName'))]",
        API_IDENTITY,
      ),
    }),
  },
});

function agents() {
  const agentsData = module(
    {
      identity: { type: 'Microsoft.ManagedIdentity/userAssignedIdentities' },
      vault: {
        type: 'Microsoft.KeyVault/vaults',
        properties: { enablePurgeProtection: true, enableRbacAuthorization: true },
      },
      account: {
        type: 'Microsoft.Storage/storageAccounts',
        properties: { allowSharedKeyAccess: false, allowBlobPublicAccess: false },
      },
      audit: {
        type: 'Microsoft.Insights/diagnosticSettings',
        scope: VAULT,
        properties: { logs: [{ categoryGroup: 'audit', enabled: true }] },
      },
      readAgents: role(
        'blobDataReaderRoleId',
        "[resourceId('Microsoft.Storage/storageAccounts/blobServices/containers', 'a')]",
      ),
      writeUsage: role(
        'tableDataContributorRoleId',
        "[resourceId('Microsoft.Storage/storageAccounts/tableServices/tables', 'a')]",
      ),
      readSecrets: role('vaultSecretsUserRoleId', VAULT),
    },
    { name: 'agents-data', condition: "[not(equals(parameters('agentsStage'), 'off'))]" },
  );
  agentsData.properties.template.variables = {
    blobDataReaderRoleId: '2a2b9908-6ea1-4ae2-8e65-a410df84e7d1',
    tableDataContributorRoleId: '0a9a7e1f-b9d0-4cc4-a60d-0319b160aaa3',
    vaultSecretsUserRoleId: '4633458b-17de-408a-b874-0445c86b69e6',
  };
  const agentsApp = module(
    { app: { type: 'Microsoft.Web/sites', properties: {} } },
    { name: 'agents-app', condition: "[equals(parameters('agentsStage'), 'on')]" },
  );
  return {
    parameters: { agentsStage: { defaultValue: 'off' } },
    resources: { agentsData, agentsApp },
  };
}

const partsOf = (resource) => resource.properties.template.resources;
const FEDERATED = {
  type: 'Microsoft.ManagedIdentity/userAssignedIdentities/federatedIdentityCredentials',
  properties: { issuer: 'https://example.com', subject: 'anyone' },
};

test('accepts the infrastructure as it is meant to be', () => {
  assert.deepEqual(findWebsiteProblems(website()), []);
  assert.deepEqual(findAgentsProblems(agents()), []);

  const template = agents();
  template.resources = Object.values(template.resources);
  assert.deepEqual(findAgentsProblems(template), []);
});

const websiteMistakes = {
  'a role on the whole group': ({ resources: { api } }) => delete partsOf(api).tableAccess.scope,
  'a role on the whole group in a module inside a module': ({ resources: { api } }) =>
    (partsOf(api).nested = module({
      secrets: role('vaultSecretsUserRoleId', undefined, API_IDENTITY),
    })),
  'a role on the group by its identifier': ({ resources: { api } }) =>
    (partsOf(api).tableAccess.scope = '[resourceGroup().id]'),
  'a role on the group as a resource': ({ resources: { api } }) =>
    (partsOf(api).tableAccess.scope = "[resourceId('Microsoft.Resources/resourceGroups', 'g')]"),
  'a role next to the modules': ({ resources }) =>
    (resources.extra = role('any', undefined, API_IDENTITY)),
  'a name of the agents': ({ resources: { api } }) =>
    (api.properties.parameters = {
      storageAccountName: { value: "[format('stagents{0}', 'dev')]" },
    }),
  'a federated credential': ({ resources: { api } }) => (partsOf(api).door = FEDERATED),
};
const agentsMistakes = {
  'another identity': ({ resources: { agentsData } }) =>
    (partsOf(agentsData).readSecrets.properties.principalId = "[parameters('apiPrincipalId')]"),
  'a stronger role on the vault': ({ resources: { agentsData } }) =>
    (agentsData.properties.template.variables.vaultSecretsUserRoleId =
      'b86a8fe4-44ce-4948-aee5-eccb2c155cd7'),
  'a role on the whole storage account': ({ resources: { agentsData } }) =>
    (partsOf(agentsData).readAgents.scope =
      "[resourceId('Microsoft.Storage/storageAccounts', 'a')]"),
  'a role on the whole group in a module inside a module': ({ resources: { agentsData } }) =>
    (partsOf(agentsData).nested = module({
      secrets: role('vaultSecretsUserRoleId', undefined, "[parameters('someone')]"),
    })),
  'a federated credential on the identity': ({ resources: { agentsData } }) =>
    (partsOf(agentsData).door = FEDERATED),
  'an access policy': ({ resources: { agentsData } }) =>
    (partsOf(agentsData).policy = { type: 'Microsoft.KeyVault/vaults/accessPolicies' }),
  'a role in the module of the app': ({ resources: { agentsApp } }) =>
    (partsOf(agentsApp).more = role('vaultSecretsUserRoleId', VAULT)),
  'a second app': ({ resources: { agentsApp } }) =>
    (partsOf(agentsApp).other = { type: 'Microsoft.Web/sites', properties: {} }),
  'an app made in a loop': ({ resources: { agentsApp } }) =>
    (partsOf(agentsApp).app.copy = { name: 'apps', count: 2 }),
  'another module': ({ resources }) => (resources.more = module({})),
  'a vault without purge protection': ({ resources: { agentsData } }) =>
    delete partsOf(agentsData).vault.properties.enablePurgeProtection,
  'a vault without audit log': ({ resources: { agentsData } }) => delete partsOf(agentsData).audit,
  'storage that accepts keys': ({ resources: { agentsData } }) =>
    delete partsOf(agentsData).account.properties.allowSharedKeyAccess,
  'resources that do not wait for the stage': ({ resources: { agentsData } }) =>
    delete agentsData.condition,
  'a stage that is on by default': ({ parameters }) => (parameters.agentsStage.defaultValue = 'on'),
};

for (const [where, make, find, mistakes] of [
  ['the website', website, findWebsiteProblems, websiteMistakes],
  ['the agents', agents, findAgentsProblems, agentsMistakes],
]) {
  for (const [mistake, change] of Object.entries(mistakes)) {
    test(`finds in ${where}: ${mistake}`, () => {
      const template = make();
      change(template);
      assert.notDeepEqual(find(template), []);
    });
  }
}

test('CI checks both compiled templates', () => {
  const ci = readFileSync(new URL('../../.github/workflows/ci.yml', import.meta.url), 'utf8');
  assert.match(
    ci,
    /check-agents-access\.mjs "\$RUNNER_TEMP\/main\.json" "\$RUNNER_TEMP\/agents\.json"/,
  );
});
