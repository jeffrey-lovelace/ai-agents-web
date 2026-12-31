// The customer agents (ADR 13), deployed after the website and apart from it, so a problem here never stops the site.
targetScope = 'resourceGroup'

@description('Environment this resource group holds.')
@allowed(['dev', 'prod'])
param environmentName string

@description('Region of everything here: the one of the App Service plan of main.bicep.')
param location string

@description('off creates nothing, prepared creates the storage and the vault so they can be filled, and on adds the app. Going back does not delete anything: see docs/manual-steps.md.')
@allowed(['off', 'prepared', 'on'])
param agentsStage string = 'off'

@description('Address of the published privacy text by language, such as { es: https://www.example.com/privacidad }.')
param agentsPrivacyUrls object = {}

var workload = 'aiagents'
var suffix = uniqueString(resourceGroup().id)
var tags = {
  workload: workload
  environment: environmentName
}

module agentsData 'modules/agents-data.bicep' = if (agentsStage != 'off') {
  name: 'agents-data'
  params: {
    name: 'agents-${environmentName}-${suffix}'
    storageAccountName: 'stagents${environmentName}${take(suffix, 10)}'
    vaultName: 'kv-agents-${environmentName}-${take(suffix, 9)}'
    location: location
    tags: tags
  }
}

module agentsApp 'modules/agents-app.bicep' = if (agentsStage == 'on') {
  name: 'agents-app'
  params: {
    name: 'app-agents-${environmentName}-${suffix}'
    location: location
    tags: tags
    // The plan that main.bicep creates for the website API.
    planName: 'asp-${workload}-${environmentName}'
    identityId: agentsData!.outputs.identityId
    identityClientId: agentsData!.outputs.identityClientId
    blobServiceUri: agentsData!.outputs.blobServiceUri
    containerName: agentsData!.outputs.containerName
    tableServiceUri: agentsData!.outputs.tableServiceUri
    tableName: agentsData!.outputs.tableName
    vaultUri: agentsData!.outputs.vaultUri
    privacyUrls: agentsPrivacyUrls
  }
}

// Empty unless the stage is on: the workflow deploys the app only when they are not.
output agentsName string = agentsStage == 'on' ? agentsApp!.outputs.name : ''
output agentsOrigin string = agentsStage == 'on' ? agentsApp!.outputs.origin : ''
