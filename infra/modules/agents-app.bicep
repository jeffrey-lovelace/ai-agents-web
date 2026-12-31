// The agent service (ADR 13): a second app on the plan of the website API, with an identity of its own.
param name string
param location string
param tags object
param planName string
param identityId string
param identityClientId string
param blobServiceUri string
param containerName string
param tableServiceUri string
param tableName string
param vaultUri string

@description('Address of the published privacy text by language. An agent whose language has none is not served.')
param privacyUrls object

// The private ranges that App Service documents for its front ends, and link-local, which nobody reaches from
// outside: https://learn.microsoft.com/azure/app-service/configure-language-dotnetcore
var frontEndNetworks = ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16', '169.254.0.0/16']

var proxySettings = [
  for (network, index) in frontEndNetworks: {
    name: 'Agents__TrustedProxies__${index}'
    value: network
  }
]

var privacySettings = [
  for item in items(privacyUrls): {
    name: 'Agents__PrivacyUrls__${item.key}'
    value: string(item.value)
  }
]

resource plan 'Microsoft.Web/serverfarms@2024-04-01' existing = {
  name: planName
}

resource app 'Microsoft.Web/sites@2024-04-01' = {
  name: name
  location: location
  tags: tags
  kind: 'app,linux'
  identity: {
    type: 'UserAssigned'
    userAssignedIdentities: {
      '${identityId}': {}
    }
  }
  properties: {
    serverFarmId: plan.id
    httpsOnly: true
    clientAffinityEnabled: false
    siteConfig: {
      linuxFxVersion: 'DOTNETCORE|10.0'
      alwaysOn: plan.sku.name != 'F1'
      ftpsState: 'Disabled'
      http20Enabled: true
      minTlsVersion: '1.2'
      healthCheckPath: '/health'
      appSettings: concat(
        [
          {
            name: 'ASPNETCORE_ENVIRONMENT'
            value: 'Production'
          }
          {
            // App Service routes only the app's own host names, and its probes use others.
            name: 'AllowedHosts'
            value: '*'
          }
          {
            // Tells the Azure SDK which identity to use.
            name: 'AZURE_CLIENT_ID'
            value: identityClientId
          }
          {
            name: 'AgentStorage__BlobServiceUri'
            value: blobServiceUri
          }
          {
            name: 'AgentStorage__ContainerName'
            value: containerName
          }
          {
            name: 'AgentStorage__TableServiceUri'
            value: tableServiceUri
          }
          {
            name: 'AgentStorage__TableName'
            value: tableName
          }
          {
            name: 'AgentStorage__VaultUri'
            value: vaultUri
          }
        ],
        proxySettings,
        privacySettings
      )
    }
  }

  // Deployments use OIDC, so publishing passwords stay off.
  resource ftpCredentials 'basicPublishingCredentialsPolicies' = {
    name: 'ftp'
    properties: {
      allow: false
    }
  }

  resource scmCredentials 'basicPublishingCredentialsPolicies' = {
    name: 'scm'
    properties: {
      allow: false
    }
  }
}

output name string = app.name
output origin string = 'https://${app.properties.defaultHostName}'
