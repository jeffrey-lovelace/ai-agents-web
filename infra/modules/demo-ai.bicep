// Foundry resource and model of the live demo agent (ADR 8). Billed per token only.
param name string
param location string
param tags object
param deploymentName string
param modelName string
param modelVersion string
param deploymentSku string

@description('Thousands of tokens per minute: an outer brake that holds even if the API has a bug.')
param capacity int

@description('Principal of the API, which calls the model with its managed identity.')
param apiPrincipalId string

// Built-in role: Cognitive Services OpenAI User.
var openAiUserRoleId = '5e0bd9bd-7b93-4f28-af87-19fc36ad61bd'

resource account 'Microsoft.CognitiveServices/accounts@2025-06-01' = {
  name: name
  location: location
  tags: tags
  kind: 'AIServices'
  sku: {
    name: 'S0'
  }
  properties: {
    // Entra ID tokens need a custom subdomain.
    customSubDomainName: name
    // Only Entra identities get in, so there is no key to keep, rotate or leak.
    disableLocalAuth: true
    publicNetworkAccess: 'Enabled'
  }

  resource deployment 'deployments' = {
    name: deploymentName
    sku: {
      name: deploymentSku
      capacity: capacity
    }
    properties: {
      model: {
        format: 'OpenAI'
        name: modelName
        version: modelVersion
      }
      // A new version could change the answers that the release tests check, so upgrades are by hand.
      versionUpgradeOption: 'NoAutoUpgrade'
      raiPolicyName: 'Microsoft.DefaultV2'
    }
  }
}

resource apiAccess 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(account.id, apiPrincipalId, openAiUserRoleId)
  scope: account
  properties: {
    principalId: apiPrincipalId
    principalType: 'ServicePrincipal'
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', openAiUserRoleId)
  }
}

