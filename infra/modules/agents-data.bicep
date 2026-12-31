// What the customer agents keep (ADR 13), apart from the website: a storage account, a vault and the identity of the
// agent app, which is the only one with a role on them. Nobody else is given access here: see check-agents-access.mjs.
param name string
param storageAccountName string
param vaultName string
param location string
param tags object

var containerName = 'agents'
var tableName = 'AgentUsage'

// Built-in roles.
var blobDataReaderRoleId = '2a2b9908-6ea1-4ae2-8e65-a410df84e7d1'
var tableDataContributorRoleId = '0a9a7e1f-b9d0-4cc4-a60d-0319b160aaa3'
var vaultSecretsUserRoleId = '4633458b-17de-408a-b874-0445c86b69e6'

// Not the app's own identity, so its roles exist before the app does and it can start at the first try.
resource identity 'Microsoft.ManagedIdentity/userAssignedIdentities@2023-01-31' = {
  name: 'id-${name}'
  location: location
  tags: tags
}

resource account 'Microsoft.Storage/storageAccounts@2024-01-01' = {
  name: storageAccountName
  location: location
  tags: tags
  kind: 'StorageV2'
  sku: {
    name: 'Standard_LRS'
  }
  properties: {
    allowBlobPublicAccess: false
    // Only Entra identities get in, so there is no account key to leak.
    allowSharedKeyAccess: false
    minimumTlsVersion: 'TLS1_2'
    supportsHttpsTrafficOnly: true
  }

  resource blobService 'blobServices' = {
    name: 'default'

    // One folder per agent, with its configuration and information.
    resource agents 'containers' = {
      name: containerName
      properties: {
        publicAccess: 'None'
      }
    }
  }

  resource tableService 'tableServices' = {
    name: 'default'

    // Spend per day and messages per conversation, partitioned by agent; never conversation text.
    resource usage 'tables' = {
      name: tableName
    }
  }
}

resource vault 'Microsoft.KeyVault/vaults@2023-07-01' = {
  name: vaultName
  location: location
  tags: tags
  properties: {
    tenantId: tenant().tenantId
    sku: {
      family: 'A'
      name: 'standard'
    }
    enableRbacAuthorization: true
    enableSoftDelete: true
    softDeleteRetentionInDays: 90
    // Cannot be turned off again: a deleted vault or key can be recovered for 90 days, and not destroyed before.
    enablePurgeProtection: true
    publicNetworkAccess: 'Enabled'
  }
}

resource auditLog 'Microsoft.OperationalInsights/workspaces@2023-09-01' = {
  name: 'log-${name}'
  location: location
  tags: tags
  properties: {
    sku: {
      name: 'PerGB2018'
    }
    retentionInDays: 31
    workspaceCapping: {
      // About 3 GB a month at most, inside the 5 GB that Azure Monitor gives free to each billing account.
      dailyQuotaGb: json('0.1')
    }
  }
}

resource vaultAudit 'Microsoft.Insights/diagnosticSettings@2021-05-01-preview' = {
  name: 'audit'
  scope: vault
  properties: {
    workspaceId: auditLog.id
    logs: [
      {
        categoryGroup: 'audit'
        enabled: true
      }
    ]
  }
}

resource readAgents 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(account::blobService::agents.id, identity.id, blobDataReaderRoleId)
  scope: account::blobService::agents
  properties: {
    principalId: identity.properties.principalId
    principalType: 'ServicePrincipal'
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', blobDataReaderRoleId)
  }
}

resource writeUsage 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(account::tableService::usage.id, identity.id, tableDataContributorRoleId)
  scope: account::tableService::usage
  properties: {
    principalId: identity.properties.principalId
    principalType: 'ServicePrincipal'
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', tableDataContributorRoleId)
  }
}

resource readSecrets 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(vault.id, identity.id, vaultSecretsUserRoleId)
  scope: vault
  properties: {
    principalId: identity.properties.principalId
    principalType: 'ServicePrincipal'
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', vaultSecretsUserRoleId)
  }
}

output identityId string = identity.id
output identityClientId string = identity.properties.clientId
output blobServiceUri string = account.properties.primaryEndpoints.blob
output tableServiceUri string = account.properties.primaryEndpoints.table
output vaultUri string = vault.properties.vaultUri
output containerName string = containerName
output tableName string = tableName
