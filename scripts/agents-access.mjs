// Reads the compiled infrastructure and finds whoever could reach the customer agents' data besides the agent app.
const ROLE_ASSIGNMENT = 'Microsoft.Authorization/roleAssignments';
const DEPLOYMENT = 'Microsoft.Resources/deployments';

// What each module of agents.bicep may contain. Anything else, such as a federated credential on the identity, an
// access policy or a nested module, could open another way in, so it needs a change here that the owner reviews.
const MODULE_TYPES = {
  'agents-data': [
    'Microsoft.ManagedIdentity/userAssignedIdentities',
    'Microsoft.Storage/storageAccounts',
    'Microsoft.Storage/storageAccounts/blobServices',
    'Microsoft.Storage/storageAccounts/blobServices/containers',
    'Microsoft.Storage/storageAccounts/tableServices',
    'Microsoft.Storage/storageAccounts/tableServices/tables',
    'Microsoft.KeyVault/vaults',
    'Microsoft.OperationalInsights/workspaces',
    'Microsoft.Insights/diagnosticSettings',
    ROLE_ASSIGNMENT,
  ],
  'agents-app': [
    'Microsoft.Web/serverfarms',
    'Microsoft.Web/sites',
    'Microsoft.Web/sites/basicPublishingCredentialsPolicies',
  ],
};

// What the agent app may do, and on what: read its configurations and keys, and write its counts.
const ALLOWED_ROLES = [
  {
    role: 'blobDataReaderRoleId',
    id: '2a2b9908-6ea1-4ae2-8e65-a410df84e7d1',
    on: 'Microsoft.Storage/storageAccounts/blobServices/containers',
  },
  {
    role: 'tableDataContributorRoleId',
    id: '0a9a7e1f-b9d0-4cc4-a60d-0319b160aaa3',
    on: 'Microsoft.Storage/storageAccounts/tableServices/tables',
  },
  {
    role: 'vaultSecretsUserRoleId',
    id: '4633458b-17de-408a-b874-0445c86b69e6',
    on: 'Microsoft.KeyVault/vaults',
  },
];

const OWN_IDENTITY =
  /^\[reference\(resourceId\('Microsoft\.ManagedIdentity\/userAssignedIdentities', format\('id-\{0\}', parameters\('name'\)\)\), '[\d-]+'\)\.principalId\]$/;

/** The website's template: nothing in it, at any depth, may touch the agents or grant a role on the whole group. */
export function findWebsiteProblems(template) {
  const problems = [];
  for (const { path, resource } of walk(template)) {
    if (resource.type === ROLE_ASSIGNMENT && !isOnOneResource(resource.scope)) {
      problems.push(`${path}: a role is not limited to one resource, so it covers the agents too.`);
    }
    if (/^Microsoft\.(KeyVault|ManagedIdentity)\//.test(resource.type)) {
      problems.push(
        `${path}: the website has no vault or identity of this kind; only the agents do.`,
      );
    }
  }
  if (/kv-agents|stagents|id-agents|agents-data|agents-app/.test(JSON.stringify(template))) {
    problems.push('The website template names a resource of the agents.');
  }
  return problems;
}

/** The agents' own template. */
export function findAgentsProblems(template) {
  const problems = [];
  if (template.parameters.agentsStage?.defaultValue !== 'off') {
    problems.push('agentsStage is not off by default.');
  }
  const modules = listOf(template);
  for (const module of modules) {
    const { name } = module;
    const types = MODULE_TYPES[name];
    if (!types || module.type !== DEPLOYMENT) {
      problems.push(
        `${name}: agents.bicep has only the modules ${Object.keys(MODULE_TYPES).join(' and ')}.`,
      );
      continue;
    }
    if (!module.condition?.includes("parameters('agentsStage')")) {
      problems.push(`${name}: it does not depend on agentsStage.`);
    }
    for (const { path, resource } of walk(module.properties.template, name)) {
      if (!types.includes(resource.type)) {
        problems.push(`${path}: ${resource.type} is not expected here.`);
      }
    }
  }
  // A second site, also from a loop, could use the agents' identity.
  const sites = [...walk(template)].filter(({ resource }) => resource.type === 'Microsoft.Web/sites');
  if (sites.length !== 1 || sites[0].resource.copy) {
    problems.push('The agents need exactly one app.');
  }
  const data = modules.find(({ name }) => name === 'agents-data');
  return data
    ? [...problems, ...findDataProblems(data.properties.template)]
    : [...problems, 'agents-data is missing.'];
}

function findDataProblems(template) {
  const { variables = {} } = template;
  const problems = [];
  const parts = listOf(template);
  for (const { scope, properties } of parts.filter(({ type }) => type === ROLE_ASSIGNMENT)) {
    if (!OWN_IDENTITY.test(properties.principalId)) {
      problems.push(`A role goes to ${properties.principalId}, not to the agents' identity.`);
    }
    const isAllowed = ALLOWED_ROLES.some(
      ({ role, id, on }) =>
        properties.roleDefinitionId.includes(`variables('${role}')`) &&
        variables[role] === id &&
        scope?.startsWith(`[resourceId('${on}',`),
    );
    if (!isAllowed) {
      problems.push(`Role ${properties.roleDefinitionId} on ${scope} is not expected.`);
    }
  }

  const propertiesOf = (type) => parts.find((part) => part.type === type)?.properties;
  const vault = propertiesOf('Microsoft.KeyVault/vaults');
  if (!vault?.enablePurgeProtection || !vault.enableRbacAuthorization || vault.accessPolicies) {
    problems.push('The vault needs purge protection and access by roles only.');
  }
  const storage = propertiesOf('Microsoft.Storage/storageAccounts');
  if (storage?.allowSharedKeyAccess !== false || storage.allowBlobPublicAccess !== false) {
    problems.push('The storage allows keys or public blobs.');
  }
  const audit = parts.find(({ type }) => type === 'Microsoft.Insights/diagnosticSettings');
  const isAudited =
    audit?.scope?.includes('Microsoft.KeyVault/vaults') &&
    audit.properties.logs.some(
      ({ categoryGroup, enabled }) => categoryGroup === 'audit' && enabled,
    );
  if (!isAudited) {
    problems.push('The vault has no audit log.');
  }
  return problems;
}

// A resource of its own type and name, not a group, a subscription or an expression that could be one.
function isOnOneResource(scope) {
  return /^\[resourceId\('Microsoft\.(?!Resources\/)\w+\/\w+/.test(scope ?? '');
}

// Bicep writes a list or an object by name, depending on the features the file uses.
function listOf({ resources = {} }) {
  return Object.values(resources);
}

/** Every resource, also those of modules inside modules. */
function* walk(template, prefix = 'main') {
  for (const resource of listOf(template)) {
    const path = `${prefix}/${resource.name}`;
    yield { path, resource };
    if (resource.type === DEPLOYMENT) {
      yield* walk(resource.properties.template ?? {}, path);
    }
  }
}
