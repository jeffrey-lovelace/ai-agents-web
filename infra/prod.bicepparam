using 'main.bicep'

param environmentName = 'prod'
// App Service Total Regional VMs is 0 in brazilsouth and eastus2 for this subscription and cannot be raised.
// chilecentral has 30 and is the closest region to Bolivia.
param location = 'chilecentral'
param apiSku = 'B1'
// docs/context/business.md: 1 USD a day in prod, a quarter of it in dev.
param demoDailyLimitUsd = '1'
param contactNoticeEmail = readEnvironmentVariable('CONTACT_NOTICE_EMAIL', '')
// Creates nothing. Read the price and the steps in docs/manual-steps.md before changing it.
param agentsStage = 'off'
