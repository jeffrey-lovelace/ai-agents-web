using '../main.bicep'

param environmentName = 'prod'
param appServiceSku = 'B1'
param staticWebAppSku = 'Free'
param allowPreviewOrigins = false
// Agrega aquí el dominio propio cuando exista, por ejemplo:
// param extraAllowedOrigins = ['https://www.midominio.com']
