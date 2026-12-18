using 'main.bicep'

param environmentName = 'dev'
// App Service has no regional quota in eastus2 for this subscription; brazilsouth has it and is closest to Bolivia.
param location = 'brazilsouth'
param apiSku = 'F1'
param contactNoticeEmail = readEnvironmentVariable('CONTACT_NOTICE_EMAIL', '')
