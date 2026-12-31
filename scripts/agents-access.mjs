// Reads the compiled infrastructure and finds whoever could reach the customer agents' data besides the agent app.
const ROLE_ASSIGNMENT = 'Microsoft.Authorization/roleAssignments';
const DATA_MODULE = 'agentsData';
const APP_MODULE = 'agentsApp';

// What the agent app may do, and on what: read its configurations and keys, and write its counts.
const ALLOWED = [
  {
    role: 'blobDataReaderRoleId',
    id: '2a2b9908-6ea1-4ae2-8e65-a410df84e7d1',
    on: 'storageAccounts/blobServices/containers',
  },
  {
    role: 'tableDataContributorRoleId',
    id: '0a9a7e1f-b9d0-4cc4-a60d-0319b160aaa3',
    on: 'storageAccounts/tableServices/tables',
  },
  {
    role: 'vaultSecretsUserRoleId',
    id: '4633458b-17de-408a-b874-0445c86b69e6',
    on: 'Microsoft.KeyVault/vaults',
  },
];

export function findAccessProblems(template) {
  const modules = Object.entries(template.resources);
  const problems = [];
  for (const [name, resource] of modules) {
    const parts = Object.values(resource.properties?.template?.resources ?? {});
    const assignments = [resource, ...parts].filter(({ type }) => type === ROLE_ASSIGNMENT);
    // Without a scope it covers the whole resource group, agents included.
    for (const { scope } of assignments) {
      if (!scope) {
        problems.push(`${name}: a role covers the whole resource group.`);
      }
    }

    if (name === DATA_MODULE) {
      problems.push(...findDataProblems(resource, parts, assignments));
    } else if (name === APP_MODULE) {
      if (assignments.length > 0) {
        problems.push(`${name}: roles of the agents belong in ${DATA_MODULE}.`);
      }
    } else if (/agentsData|kv-agents|stagents/.test(JSON.stringify(resource))) {
      problems.push(`${name}: it is given the agents' storage, vault or identity.`);
    }
  }

  for (const name of [DATA_MODULE, APP_MODULE]) {
    if (!template.resources[name]?.condition?.includes("parameters('agentsStage')")) {
      problems.push(`${name}: it does not depend on agentsStage.`);
    }
  }
  if (template.parameters.agentsStage?.defaultValue !== 'off') {
    problems.push('agentsStage is not off by default.');
  }
  return problems;
}

function findDataProblems(module, parts, assignments) {
  const problems = [];
  const { variables = {} } = module.properties.template;
  for (const { scope = '', properties } of assignments) {
    const isOwnIdentity =
      /^\[reference\(resourceId\('Microsoft\.ManagedIdentity\/userAssignedIdentities'/.test(
        properties.principalId,
      );
    if (!isOwnIdentity) {
      problems.push(
        `${DATA_MODULE}: a role goes to ${properties.principalId}, not to the agents' identity.`,
      );
    }
    const allowed = ALLOWED.some(
      ({ role, id, on }) =>
        properties.roleDefinitionId.includes(`variables('${role}')`) &&
        variables[role] === id &&
        scope.includes(`${on}'`),
    );
    if (!allowed) {
      problems.push(
        `${DATA_MODULE}: role ${properties.roleDefinitionId} on ${scope} is not expected.`,
      );
    }
  }

  const vault = parts.find(({ type }) => type === 'Microsoft.KeyVault/vaults')?.properties;
  if (!vault?.enablePurgeProtection || !vault.enableRbacAuthorization || vault.accessPolicies) {
    problems.push(`${DATA_MODULE}: the vault needs purge protection and access by roles only.`);
  }
  const storage = parts.find(
    ({ type }) => type === 'Microsoft.Storage/storageAccounts',
  )?.properties;
  if (storage?.allowSharedKeyAccess !== false || storage.allowBlobPublicAccess !== false) {
    problems.push(`${DATA_MODULE}: the storage allows keys or public blobs.`);
  }
  const audit = parts.find(
    ({ type, scope = '' }) =>
      type === 'Microsoft.Insights/diagnosticSettings' &&
      scope.includes('Microsoft.KeyVault/vaults'),
  );
  if (
    !audit?.properties.logs.some(
      ({ categoryGroup, enabled }) => categoryGroup === 'audit' && enabled,
    )
  ) {
    problems.push(`${DATA_MODULE}: the vault has no audit log.`);
  }
  return problems;
}
