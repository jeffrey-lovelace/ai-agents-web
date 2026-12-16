// Infraestructura de un entorno (dev o prod) de la web de agentes de IA.
// Se despliega a nivel de grupo de recursos: un grupo por entorno.
targetScope = 'resourceGroup'

@description('Nombre corto del entorno.')
@allowed(['dev', 'prod'])
param environmentName string

@description('Prefijo de los nombres de recursos (minúsculas, sin guiones).')
@minLength(3)
@maxLength(10)
param appName string = 'agentesia'

@description('Región de la API, el almacenamiento y la observabilidad.')
param location string = resourceGroup().location

@description('Región de Static Web Apps (solo algunas regiones están disponibles).')
@allowed(['centralus', 'eastus2', 'westus2', 'westeurope', 'eastasia'])
param staticWebAppLocation string = 'eastus2'

@description('SKU del plan de App Service de la API.')
param appServiceSku string = 'B1'

@description('SKU de Static Web Apps. Free admite entornos de vista previa.')
@allowed(['Free', 'Standard'])
param staticWebAppSku string = 'Free'

@description('Dominios propios de la web (por ejemplo https://www.midominio.com) que pueden llamar a la API.')
param extraAllowedOrigins string[] = []

@description('Permite llamar a la API desde los entornos de vista previa de los pull requests.')
param allowPreviewOrigins bool = false

var suffix = uniqueString(resourceGroup().id)
var tags = {
  app: appName
  environment: environmentName
  managedBy: 'bicep'
}

module monitoring 'modules/monitoring.bicep' = {
  name: 'monitoring'
  params: {
    name: '${appName}-${environmentName}'
    location: location
    tags: tags
  }
}

module web 'modules/static-web-app.bicep' = {
  name: 'static-web-app'
  params: {
    name: 'swa-${appName}-${environmentName}-${suffix}'
    location: staticWebAppLocation
    sku: staticWebAppSku
    tags: tags
  }
}

module storage 'modules/storage.bicep' = {
  name: 'storage'
  params: {
    name: take('st${appName}${environmentName}${suffix}', 24)
    location: location
    tags: tags
  }
}

module keyVault 'modules/key-vault.bicep' = {
  name: 'key-vault'
  params: {
    name: take('kv-${appName}-${environmentName}-${suffix}', 24)
    location: location
    tags: tags
  }
}

// Orígenes de la web que la API acepta (CORS).
var webOrigin = 'https://${web.outputs.defaultHostname}'
var hostnameParts = split(web.outputs.defaultHostname, '.')
// Los entornos de vista previa usan <nombre>-<entorno>.<región>.<resto del dominio>.
var previewOriginPattern = 'https://${hostnameParts[0]}-*.${staticWebAppLocation}.${join(skip(hostnameParts, 1), '.')}'

module api 'modules/api.bicep' = {
  name: 'api'
  params: {
    name: 'app-${appName}-${environmentName}-${suffix}'
    planName: 'plan-${appName}-${environmentName}'
    location: location
    sku: appServiceSku
    tags: tags
    allowedOrigins: concat([webOrigin], extraAllowedOrigins)
    allowedOriginPatterns: allowPreviewOrigins ? [previewOriginPattern] : []
    tableEndpoint: storage.outputs.tableEndpoint
    keyVaultUri: keyVault.outputs.uri
    appInsightsConnectionString: monitoring.outputs.appInsightsConnectionString
    logAnalyticsWorkspaceId: monitoring.outputs.workspaceId
  }
}

// Permisos de la identidad administrada de la API (sin claves).
module apiRoles 'modules/api-roles.bicep' = {
  name: 'api-roles'
  params: {
    principalId: api.outputs.principalId
    storageAccountName: storage.outputs.name
    keyVaultName: keyVault.outputs.name
  }
}

output apiName string = api.outputs.name
output apiUrl string = 'https://${api.outputs.defaultHostname}'
output staticWebAppName string = web.outputs.name
output webUrl string = webOrigin
output keyVaultName string = keyVault.outputs.name
