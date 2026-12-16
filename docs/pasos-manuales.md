# Pasos manuales pendientes

Lo que no se puede (o no conviene) automatizar desde el repositorio. Marca cada casilla
al completarla.

## 0. Seguridad del repositorio en GitHub

Ya activo (verificado el 16/12/2026): **secret scanning** y **push protection**.

El resto no se pudo aplicar desde la sesión que creó el proyecto (su acceso a GitHub no
permite cambiar ajustes del repositorio). Ejecútalo una vez desde tu PC, con
[GitHub CLI](https://cli.github.com/) y sesión de administrador:

```bash
gh auth login
./scripts/configure-github.sh
```

El script es idempotente y configura:

- [ ] Rama `main` protegida: PR obligatorio, 1 aprobación (incluida la de CODEOWNERS),
      se descartan aprobaciones viejas con nuevos commits, checks obligatorios y al día con
      `main`, historial lineal, conversaciones resueltas, commits firmados, sin force-push
      ni borrado.
- [ ] Solo squash merge (título del PR como mensaje) y borrado automático de ramas unidas.
- [ ] Alertas y actualizaciones de seguridad de Dependabot.
- [ ] Reporte privado de vulnerabilidades (ver `SECURITY.md`).
- [ ] GitHub Environments `preview`, `dev` y `prod`; `prod` requiere tu aprobación y
      `dev`/`prod` solo aceptan despliegues desde `main`.

Los checks obligatorios usan los nombres de los jobs de `ci.yml`, `codeql.yml` y
`pr-title.yml`. Si cambias el nombre de un job, actualiza también la protección de `main`.

> **Si trabajas solo:** GitHub no permite aprobar tu propio PR. Como administrador puedes
> unirlo marcando "Merge without waiting for requirements to be met" (la protección no se
> aplica a administradores). Cuando sumes un colaborador, activa
> **Do not allow bypassing the above settings** en la regla de `main`.

## 1. Crear los recursos base en Azure

Requisitos: suscripción de Azure y [Azure CLI](https://learn.microsoft.com/cli/azure/install-azure-cli).

```bash
az login
az account set --subscription "<ID de la suscripción>"

# Un grupo de recursos por entorno
az group create --name rg-agentesia-dev  --location eastus2
az group create --name rg-agentesia-prod --location eastus2
```

- [ ] Grupo de recursos de dev creado
- [ ] Grupo de recursos de prod creado

Los recursos (Static Web Apps, App Service, Storage, Key Vault, Application Insights) los
crea el workflow `deploy.yml` con Bicep. Costo aproximado por entorno: plan App Service B1
más consumo de Log Analytics; Static Web Apps Free, Storage y Key Vault son de bajo costo.

## 2. Identidades para OIDC (una por entorno)

Usa una aplicación de Entra ID (o una identidad administrada asignada por el usuario) por
entorno, para que dev nunca pueda tocar prod.

```bash
REPO="jeffrey-lovelace/ai-agents-web"
SUB_ID=$(az account show --query id -o tsv)

for ENV in dev prod; do
  APP_ID=$(az ad app create --display-name "gh-ai-agents-web-$ENV" --query appId -o tsv)
  az ad sp create --id "$APP_ID"

  # Credencial federada: solo los jobs del environment de GitHub correspondiente
  az ad app federated-credential create --id "$APP_ID" --parameters "{
    \"name\": \"github-env-$ENV\",
    \"issuer\": \"https://token.actions.githubusercontent.com\",
    \"subject\": \"repo:$REPO:environment:$ENV\",
    \"audiences\": [\"api://AzureADTokenExchange\"]
  }"

  RG_ID="/subscriptions/$SUB_ID/resourceGroups/rg-agentesia-$ENV"
  # Crear y actualizar recursos del grupo
  az role assignment create --assignee "$APP_ID" --role "Contributor" --scope "$RG_ID"
  # Asignar roles a la identidad de la API (Bicep crea esas asignaciones)
  az role assignment create --assignee "$APP_ID" \
    --role "Role Based Access Control Administrator" --scope "$RG_ID"
  echo "$ENV: AZURE_CLIENT_ID=$APP_ID"
done
```

La identidad de **dev** también la usan las vistas previas de los PRs (environment
`preview`). Agrégale una segunda credencial federada:

```bash
az ad app federated-credential create --id "<APP_ID de dev>" --parameters "{
  \"name\": \"github-env-preview\",
  \"issuer\": \"https://token.actions.githubusercontent.com\",
  \"subject\": \"repo:jeffrey-lovelace/ai-agents-web:environment:preview\",
  \"audiences\": [\"api://AzureADTokenExchange\"]
}"
```

- [ ] App de dev creada con credenciales `environment:dev` y `environment:preview`
- [ ] App de prod creada con credencial `environment:prod`
- [ ] Roles asignados en cada grupo de recursos
- [ ] (Recomendado) Restringir el rol "Role Based Access Control Administrator" con una
      condición que solo permita asignar *Storage Table Data Contributor* y
      *Key Vault Secrets User*.

## 3. Variables en GitHub

Ninguno de estos valores es secreto (son identificadores), por eso van como **variables**
y no como secretos. Settings → Secrets and variables → Actions → Variables:

| Nivel | Variable | Valor |
| --- | --- | --- |
| Repositorio | `AZURE_TENANT_ID` | `az account show --query tenantId -o tsv` |
| Repositorio | `AZURE_SUBSCRIPTION_ID` | ID de la suscripción |
| Environment `preview` | `AZURE_CLIENT_ID` | appId de dev |
| Environment `preview` | `AZURE_RESOURCE_GROUP` | `rg-agentesia-dev` |
| Environment `dev` | `AZURE_CLIENT_ID` | appId de dev |
| Environment `dev` | `AZURE_RESOURCE_GROUP` | `rg-agentesia-dev` |
| Environment `prod` | `AZURE_CLIENT_ID` | appId de prod |
| Environment `prod` | `AZURE_RESOURCE_GROUP` | `rg-agentesia-prod` |
| Repositorio | `AZURE_DEPLOY_ENABLED` | `true` (al final, activa preview y deploy) |

- [ ] Variables de repositorio
- [ ] Variables de los environments `preview`, `dev` y `prod`
- [ ] `AZURE_DEPLOY_ENABLED=true` y ejecutar **Deploy** manualmente (Actions → Deploy → Run workflow)
- [ ] Aprobar el despliegue a prod en la ejecución

## 4. Después del primer despliegue

- [ ] Abrir la URL de dev (salida `webUrl`) y enviar el formulario de prueba; comprobar que
      el contacto aparece en la tabla `contacts` de la cuenta de Storage.
- [ ] Revisar las cabeceras con <https://securityheaders.com> y la CSP en la consola del
      navegador (no debe haber errores).
- [ ] Abrir un PR de prueba y verificar que la vista previa carga y que el formulario
      funciona desde ella (CORS de dev acepta `https://<nombre>-*.<región>.<dominio>`;
      si Azure usa otro formato de nombre, ajustar `previewOriginPattern` en `infra/main.bicep`).
- [ ] Plan Free de Static Web Apps: máximo 3 vistas previas a la vez. Cerrar PRs viejos o
      pasar a Standard.

## 5. Dominio propio (cuando exista)

- [ ] Agregar el dominio en Static Web Apps (prod) y crear los registros DNS.
- [ ] Agregar el origen en `extraAllowedOrigins` de `infra/env/prod.bicepparam`.
- [ ] Enviar el dominio a <https://hstspreload.org> si se quiere precarga de HSTS.

## 6. Pendientes de producto

- [ ] Aviso al recibir un contacto (correo o WhatsApp). Si necesita claves (por ejemplo
      de un servicio de correo), guardarlas en Key Vault y leerlas con la identidad
      administrada; nunca en `appsettings.json` ni en variables de GitHub.
- [ ] Integrar un calendario (por ejemplo, enlace de agenda) en la página de contacto.
- [ ] Contenido: ver [contenido.md](contenido.md).
- [ ] Política de privacidad (el formulario recoge datos personales).
- [ ] Fuera de alcance por ahora: demos de agentes, cobros y video.
