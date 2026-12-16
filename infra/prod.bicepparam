using 'main.bicep'

param environmentName = 'prod'
param apiSku = 'B1'
param contactNoticeEmail = readEnvironmentVariable('CONTACT_NOTICE_EMAIL', '')
