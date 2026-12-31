using 'main.bicep'

param environmentName = 'prod'
// App Service Total Regional VMs is 0 in brazilsouth and eastus2 for this subscription and cannot be raised.
// chilecentral has 30 and is the closest region to Bolivia.
param location = 'chilecentral'
param apiSku = 'B1'
// docs/context/business.md: 1 USD a day in prod, a quarter of it in dev.
param demoDailyLimitUsd = '1'
// The privacy page states the same period, and the prod check compares them. Deletion cannot be undone.
param contactRetentionMonths = 12
param contactNoticeEmail = readEnvironmentVariable('CONTACT_NOTICE_EMAIL', '')
