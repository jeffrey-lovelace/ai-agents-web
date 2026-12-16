using 'main.bicep'

param environmentName = 'dev'
param apiSku = 'F1'
param contactNoticeEmail = readEnvironmentVariable('CONTACT_NOTICE_EMAIL', '')
