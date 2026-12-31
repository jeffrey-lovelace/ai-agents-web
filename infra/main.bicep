targetScope = 'resourceGroup'

@description('Environment this resource group holds.')
@allowed(['dev', 'prod'])
param environmentName string

@description('Region of the storage account.')
param location string = resourceGroup().location

@description('Region of the App Service plan and app. App Service quota differs by region, so it can differ from storage.')
param apiLocation string = location

@description('Static Web Apps exists in a few regions only. Its content is served globally.')
@allowed(['centralus', 'eastasia', 'eastus2', 'westeurope', 'westus2'])
param webLocation string = 'eastus2'

@description('App Service plan size. F1 is free and sleeps when idle; B1 is paid and stays on.')
@allowed(['F1', 'B1', 'P0v3'])
param apiSku string

@description('Region of the demo agent model. Model quota differs by region: gpt-5.4-mini has Data Zone quota in eastus2.')
param aiLocation string = 'eastus2'

@description('Most the demo agent may spend in a UTC day, in USD. The API stops calling the model beyond it.')
param demoDailyLimitUsd string

@description('Extra origins that may call the API, such as https://www.example.com.')
param customWebOrigins string[] = []

@description('Months a contact request is kept. 0 deletes nothing. The privacy page must state the same period.')
param contactRetentionMonths int = 0

@description('Address that hears about new contact requests. Empty turns the notice off.')
@secure()
param contactNoticeEmail string = ''

var workload = 'aiagents'
var suffix = uniqueString(resourceGroup().id)
var tags = {
  workload: workload
  environment: environmentName
}

module web 'modules/web.bicep' = {
  name: 'web'
  params: {
    name: 'swa-${workload}-${environmentName}-${suffix}'
    location: webLocation
    tags: tags
  }
}

module storage 'modules/storage.bicep' = {
  name: 'storage'
  params: {
    name: 'st${workload}${environmentName}${take(suffix, 10)}'
    location: location
    tags: tags
  }
}

var aiName = 'ai-${workload}-${environmentName}-${suffix}'

module api 'modules/api.bicep' = {
  name: 'api'
  params: {
    name: 'app-${workload}-${environmentName}-${suffix}'
    planName: 'asp-${workload}-${environmentName}'
    location: apiLocation
    tags: tags
    sku: apiSku
    storageAccountName: storage.outputs.name
    tableServiceUri: storage.outputs.tableServiceUri
    tableName: storage.outputs.tableName
    contactRetentionMonths: contactRetentionMonths
    allowedOrigins: concat([web.outputs.origin], customWebOrigins)
    demo: {
      // Known before the resource exists, because the resource needs the API's identity first.
      endpoint: 'https://${aiName}.openai.azure.com/'
      deployment: demoModel.deploymentName
      spendTableName: storage.outputs.demoSpendTableName
      dailyLimitUsd: demoDailyLimitUsd
    }
  }
}

var demoModel = {
  deploymentName: 'demo-agent'
  name: 'gpt-5.4-mini'
  version: '2026-03-17'
  sku: 'DataZoneStandard'
}

module demoAi 'modules/demo-ai.bicep' = {
  name: 'demo-ai'
  params: {
    name: aiName
    location: aiLocation
    tags: tags
    deploymentName: demoModel.deploymentName
    modelName: demoModel.name
    modelVersion: demoModel.version
    deploymentSku: demoModel.sku
    capacity: 30
    apiPrincipalId: api.outputs.principalId
  }
}

module contactNotice 'modules/contact-notice.bicep' = {
  name: 'contact-notice'
  params: {
    name: '${workload}-${environmentName}'
    tags: tags
    storageAccountName: storage.outputs.name
    tableName: storage.outputs.tableName
    email: contactNoticeEmail
  }
}

output webName string = web.outputs.name
output webOrigin string = web.outputs.origin
output apiName string = api.outputs.name
output apiOrigin string = api.outputs.origin
