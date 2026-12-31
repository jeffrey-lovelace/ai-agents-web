param name string
param planName string
param location string
param tags object
param sku string
param storageAccountName string
param tableServiceUri string
param tableName string
param allowedOrigins string[]

@description('Months a contact request is kept. 0 deletes nothing.')
param contactRetentionMonths int

@description('Where the demo agent model is, and how much it may spend a day.')
param demo {
  endpoint: string
  deployment: string
  spendTableName: string
  dailyLimitUsd: string
}

// Built-in role: Storage Table Data Contributor.
var tableDataContributorRoleId = '0a9a7e1f-b9d0-4cc4-a60d-0319b160aaa3'

var retentionSettings = contactRetentionMonths > 0
  ? [
      {
        name: 'ContactStorage__RetentionMonths'
        value: string(contactRetentionMonths)
      }
    ]
  : []

var corsSettings = [
  for (origin, index) in allowedOrigins: {
    name: 'Cors__AllowedOrigins__${index}'
    value: origin
  }
]

resource plan 'Microsoft.Web/serverfarms@2024-04-01' = {
  name: planName
  location: location
  tags: tags
  kind: 'linux'
  sku: {
    name: sku
  }
  properties: {
    reserved: true
  }
}

resource app 'Microsoft.Web/sites@2024-04-01' = {
  name: name
  location: location
  tags: tags
  kind: 'app,linux'
  identity: {
    type: 'SystemAssigned'
  }
  properties: {
    serverFarmId: plan.id
    httpsOnly: true
    clientAffinityEnabled: false
    siteConfig: {
      linuxFxVersion: 'DOTNETCORE|10.0'
      alwaysOn: sku != 'F1'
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
            // App Service ends TLS, so the visitor's address arrives in X-Forwarded-For.
            name: 'ASPNETCORE_FORWARDEDHEADERS_ENABLED'
            value: 'true'
          }
          {
            name: 'ContactStorage__TableServiceUri'
            value: tableServiceUri
          }
          {
            name: 'ContactStorage__TableName'
            value: tableName
          }
          {
            name: 'Demo__Endpoint'
            value: demo.endpoint
          }
          {
            name: 'Demo__Deployment'
            value: demo.deployment
          }
          {
            name: 'Demo__SpendTableName'
            value: demo.spendTableName
          }
          {
            name: 'Demo__DailyLimitUsd'
            value: demo.dailyLimitUsd
          }
        ],
        corsSettings,
        retentionSettings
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

resource storageAccount 'Microsoft.Storage/storageAccounts@2024-01-01' existing = {
  name: storageAccountName
}

resource tableAccess 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(storageAccount.id, app.id, tableDataContributorRoleId)
  scope: storageAccount
  properties: {
    principalId: app.identity.principalId
    principalType: 'ServicePrincipal'
    roleDefinitionId: subscriptionResourceId(
      'Microsoft.Authorization/roleDefinitions',
      tableDataContributorRoleId
    )
  }
}

output name string = app.name
output principalId string = app.identity.principalId
output origin string = 'https://${app.properties.defaultHostName}'
