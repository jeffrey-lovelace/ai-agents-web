param name string
param tags object
param storageAccountName string
param tableName string

@description('Empty turns the notice off.')
@secure()
param email string

var isOn = !empty(email)

resource storageAccount 'Microsoft.Storage/storageAccounts@2024-01-01' existing = {
  name: storageAccountName

  resource tableService 'tableServices' existing = {
    name: 'default'
  }
}

resource owner 'Microsoft.Insights/actionGroups@2023-01-01' = {
  name: 'ag-${name}'
  location: 'global'
  tags: tags
  properties: {
    groupShortName: 'contact'
    enabled: isOn
    emailReceivers: isOn
      ? [
          {
            name: 'owner'
            emailAddress: email
            useCommonAlertSchema: true
          }
        ]
      : []
  }
}

resource newRequest 'Microsoft.Insights/metricAlerts@2018-03-01' = {
  name: 'New contact request (${name})'
  location: 'global'
  tags: tags
  properties: {
    description: 'Someone sent a message from the site. Read it in the Azure portal: storage account ${storageAccountName}, Storage browser, Tables, ${tableName}.'
    severity: 3
    enabled: isOn
    scopes: [storageAccount::tableService.id]
    evaluationFrequency: 'PT1M'
    // Wider than the frequency, because Azure can miss the first value of a metric that was quiet for a day.
    // One request may send more than one email, which is better than none.
    windowSize: 'PT5M'
    // Each request is news. An alert that resolves would stay silent about the ones that follow.
    autoMitigate: false
    criteria: {
      'odata.type': 'Microsoft.Azure.Monitor.SingleResourceMultipleMetricCriteria'
      allOf: [
        {
          criterionType: 'StaticThresholdCriterion'
          name: 'StoredRequests'
          metricNamespace: 'Microsoft.Storage/storageAccounts/tableServices'
          metricName: 'Transactions'
          timeAggregation: 'Total'
          operator: 'GreaterThan'
          threshold: 0
          // The API inserts only contact requests, and spam is never stored. Other data of this account is
          // written without InsertEntity (ADR 9).
          dimensions: [
            {
              name: 'ApiName'
              operator: 'Include'
              values: ['InsertEntity']
            }
            {
              name: 'ResponseType'
              operator: 'Include'
              values: ['Success']
            }
          ]
          // A new account has no data yet, so Azure could not check the dimensions.
          skipMetricValidation: true
        }
      ]
    }
    actions: [
      {
        actionGroupId: owner.id
      }
    ]
  }
}
