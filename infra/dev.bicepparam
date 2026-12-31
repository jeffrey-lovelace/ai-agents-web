using 'main.bicep'

param environmentName = 'dev'
// Storage was first created in brazilsouth, and a storage account cannot move regions.
param location = 'brazilsouth'
// App Service Total Regional VMs is 0 in brazilsouth and eastus2 for this subscription and cannot be raised.
// chilecentral has 30 and is the closest region to Bolivia.
param apiLocation = 'chilecentral'
param apiSku = 'F1'
// docs/context/business.md: 1 USD a day in prod, a quarter of it in dev.
param demoDailyLimitUsd = '0.25'
param contactNoticeEmail = readEnvironmentVariable('CONTACT_NOTICE_EMAIL', '')
// Creates nothing. Read the price and the steps in docs/manual-steps.md before changing it.
param agentsStage = 'off'
