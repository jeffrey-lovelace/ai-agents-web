// The fixture has the shape of the compiled infra/main.bicep. CI runs the same check on the real one.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { findAccessProblems } from '../agents-access.mjs';

const OWN_IDENTITY =
  "[reference(resourceId('Microsoft.ManagedIdentity/userAssignedIdentities', 'id'), '2023-01-31').principalId]";
const role = (name, scope, principalId = OWN_IDENTITY) => ({
  type: 'Microsoft.Authorization/roleAssignments',
  scope,
  properties: {
    principalId,
    roleDefinitionId: `[subscriptionResourceId('Microsoft.Authorization/roleDefinitions', variables('${name}'))]`,
  },
});
const VAULT = "[resourceId('Microsoft.KeyVault/vaults', parameters('vaultName'))]";

function compiled() {
  return {
    parameters: { agentsStage: { defaultValue: 'off' } },
    resources: {
      api: {
        properties: {
          parameters: {
            storageAccountName: { value: "[reference('storage').outputs.name.value]" },
          },
          template: {
            resources: {
              tableAccess: role(
                'tableDataContributorRoleId',
                "[resourceId('Microsoft.Storage/storageAccounts', parameters('storageAccountName'))]",
                "[reference('app', '2024-04-01', 'full').identity.principalId]",
              ),
            },
          },
        },
      },
      agentsData: {
        condition: "[not(equals(parameters('agentsStage'), 'off'))]",
        properties: {
          template: {
            variables: {
              blobDataReaderRoleId: '2a2b9908-6ea1-4ae2-8e65-a410df84e7d1',
              tableDataContributorRoleId: '0a9a7e1f-b9d0-4cc4-a60d-0319b160aaa3',
              vaultSecretsUserRoleId: '4633458b-17de-408a-b874-0445c86b69e6',
            },
            resources: {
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
          },
        },
      },
      agentsApp: {
        condition: "[equals(parameters('agentsStage'), 'on')]",
        properties: {
          parameters: { vaultUri: { value: "[reference('agentsData').outputs.vaultUri.value]" } },
          template: { resources: {} },
        },
      },
    },
  };
}

test('accepts the infrastructure as it is meant to be', () => {
  assert.deepEqual(findAccessProblems(compiled()), []);
});

const mistakes = {
  'the website API gets the agents vault': ({ resources: { api } }) =>
    (api.properties.parameters.vault = {
      value: "[reference('agentsData').outputs.vaultUri.value]",
    }),
  'the website API gets the agents storage by its name': ({ resources: { api } }) =>
    (api.properties.parameters.storageAccountName.value = "[format('stagents{0}', 'dev')]"),
  'the website API gets a role on the whole group': ({ resources: { api } }) =>
    delete api.properties.template.resources.tableAccess.scope,
  'a role on the group next to the modules': ({ resources }) =>
    (resources.extra = role('any', undefined, "[reference('api').outputs.principalId.value]")),
  'another identity in the module of the agents': ({ resources: { agentsData } }) =>
    (agentsData.properties.template.resources.readSecrets.properties.principalId =
      "[parameters('apiPrincipalId')]"),
  'a stronger role on the vault': ({ resources: { agentsData } }) =>
    (agentsData.properties.template.variables.vaultSecretsUserRoleId =
      'b86a8fe4-44ce-4948-aee5-eccb2c155cd7'),
  'a role on the whole storage account': ({ resources: { agentsData } }) =>
    (agentsData.properties.template.resources.readAgents.scope =
      "[resourceId('Microsoft.Storage/storageAccounts', 'a')]"),
  'a role in the module of the app': ({ resources: { agentsApp } }) =>
    (agentsApp.properties.template.resources.more = role('vaultSecretsUserRoleId', VAULT)),
  'a vault without purge protection': ({ resources: { agentsData } }) =>
    delete agentsData.properties.template.resources.vault.properties.enablePurgeProtection,
  'a vault without audit log': ({ resources: { agentsData } }) =>
    delete agentsData.properties.template.resources.audit,
  'storage that accepts keys': ({ resources: { agentsData } }) =>
    delete agentsData.properties.template.resources.account.properties.allowSharedKeyAccess,
  'resources that do not wait for the stage': ({ resources: { agentsData } }) =>
    delete agentsData.condition,
  'a stage that is on by default': ({ parameters }) => (parameters.agentsStage.defaultValue = 'on'),
};
for (const [mistake, make] of Object.entries(mistakes)) {
  test(`finds ${mistake}`, () => {
    const template = compiled();
    make(template);
    assert.equal(findAccessProblems(template).length > 0, true);
  });
}

test('CI checks the compiled infrastructure', () => {
  const ci = readFileSync(new URL('../../.github/workflows/ci.yml', import.meta.url), 'utf8');
  assert.match(
    ci,
    /bicep build --file infra\/main\.bicep --outfile (\S+)[\s\S]*check-agents-access\.mjs \1/,
  );
});
