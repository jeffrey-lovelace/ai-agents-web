param name string
param planName string
param location string
param sku string
param tags object
param allowedOrigins string[]
param allowedOriginPatterns string[]
param tableEndpoint string
param keyVaultUri string
@secure()
param appInsightsConnectionString string
param logAnalyticsWorkspaceId string

resource plan 'Microsoft.Web/serverfarms@2025-03-01' = {
  name: planName
  location: location
  tags: tags
  kind: 'linux'
  sku: { name: sku }
  properties: {
    reserved: true
  }
}

var corsSettings = [
  for (origin, i) in allowedOrigins: { name: 'Cors__AllowedOrigins__${i}', value: origin }
]
var corsPatternSettings = [
  for (pattern, i) in allowedOriginPatterns: { name: 'Cors__AllowedOriginPatterns__${i}', value: pattern }
]

resource app 'Microsoft.Web/sites@2025-03-01' = {
  name: name
  location: location
  tags: tags
  kind: 'app,linux'
  identity: { type: 'SystemAssigned' }
  properties: {
    serverFarmId: plan.id
    httpsOnly: true
    clientAffinityEnabled: false
    siteConfig: {
      linuxFxVersion: 'DOTNETCORE|10.0'
      alwaysOn: sku != 'F1'
      ftpsState: 'Disabled'
      minTlsVersion: '1.2'
      scmMinTlsVersion: '1.2'
      http20Enabled: true
      healthCheckPath: '/health'
      appSettings: concat(
        [
          { name: 'ASPNETCORE_ENVIRONMENT', value: 'Production' }
          { name: 'ContactStorage__TableEndpoint', value: tableEndpoint }
          { name: 'KeyVault__Uri', value: keyVaultUri }
          { name: 'APPLICATIONINSIGHTS_CONNECTION_STRING', value: appInsightsConnectionString }
        ],
        corsSettings,
        corsPatternSettings
      )
    }
  }
}

// Sin credenciales básicas (FTP / SCM): el despliegue usa Entra ID (OIDC).
resource ftp 'Microsoft.Web/sites/basicPublishingCredentialsPolicies@2025-03-01' = {
  parent: app
  name: 'ftp'
  properties: { allow: false }
}

resource scm 'Microsoft.Web/sites/basicPublishingCredentialsPolicies@2025-03-01' = {
  parent: app
  name: 'scm'
  properties: { allow: false }
}

#disable-next-line use-recent-api-versions // la versión estable más reciente de diagnosticSettings es de 2021 (preview).
resource diagnostics 'Microsoft.Insights/diagnosticSettings@2021-05-01-preview' = {
  name: 'logs'
  scope: app
  properties: {
    workspaceId: logAnalyticsWorkspaceId
    logs: [
      { category: 'AppServiceHTTPLogs', enabled: true }
      { category: 'AppServiceConsoleLogs', enabled: true }
      { category: 'AppServiceAppLogs', enabled: true }
    ]
  }
}

output name string = app.name
output defaultHostname string = app.properties.defaultHostName
output principalId string = app.identity.principalId
