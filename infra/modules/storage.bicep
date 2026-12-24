param name string
param location string
param tags object

var contactTableName = 'ContactSubmissions'
var demoSpendTableName = 'DemoSpend'

resource account 'Microsoft.Storage/storageAccounts@2024-01-01' = {
  name: name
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

  resource tableService 'tableServices' = {
    name: 'default'

    resource contactTable 'tables' = {
      name: contactTableName
    }

    // Token counts and cost per day of the demo agent; never conversation text.
    resource demoSpendTable 'tables' = {
      name: demoSpendTableName
    }

    // Anonymous counters of the site. The API reads the name from FunnelStorage:TableName.
    resource funnelTable 'tables' = {
      name: 'FunnelCounts'
    }
  }
}

output name string = account.name
output tableServiceUri string = account.properties.primaryEndpoints.table
output tableName string = contactTableName
output demoSpendTableName string = demoSpendTableName
