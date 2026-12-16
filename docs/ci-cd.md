# CI/CD con GitHub Actions

| Workflow | Cuándo corre | Qué hace |
| --- | --- | --- |
| [`ci.yml`](../.github/workflows/ci.yml) | Cada PR y push a `main` | Web: lint, formato, pruebas (Vitest) y build con prerender. API: `dotnet format`, build y pruebas (xUnit). Infra: lint y build de Bicep. Revisión de dependencias en PRs. |
| [`codeql.yml`](../.github/workflows/codeql.yml) | Cada PR, push a `main` y semanal | CodeQL (`security-extended`) para C#, TypeScript y los propios workflows. |
| [`pr-title.yml`](../.github/workflows/pr-title.yml) | Cada PR | Valida que el título siga Conventional Commits (es el mensaje del squash merge). |
| [`preview.yml`](../.github/workflows/preview.yml) | Cada PR (y al cerrarlo) | What-if de Bicep contra dev y publicación de la web en un entorno de vista previa de Static Web Apps (se borra al cerrar el PR). |
| [`deploy.yml`](../.github/workflows/deploy.yml) | Push a `main` o manual | Publica la API, despliega a **dev** y luego a **prod** con aprobación manual. Usa [`deploy-environment.yml`](../.github/workflows/deploy-environment.yml). |

`preview.yml` y `deploy.yml` se omiten (quedan en gris) hasta que la variable de
repositorio `AZURE_DEPLOY_ENABLED` valga `true`. Ver [pasos-manuales.md](pasos-manuales.md).

## Despliegue de un entorno

1. Inicia sesión en Azure con OIDC (`azure/login`), sin secretos.
2. `az deployment group create` con `infra/main.bicep` y `infra/env/<entorno>.bicepparam`
   (nombre de despliegue `main`). Las salidas dan los nombres y URLs.
3. Despliega el zip de la API con `az webapp deploy` y espera a que `/health` responda.
4. Compila la web con la URL de la API (`--define API_BASE_URL=...`); el script
   `apply-csp.mjs` agrega esa URL a la CSP.
5. Obtiene el token de Static Web Apps en el momento (`az staticwebapp secrets list`),
   lo enmascara y publica la web.

## Seguridad de los workflows

- Acciones fijadas por SHA de commit (Dependabot las actualiza).
- `permissions` mínimos por workflow y por job; `id-token: write` solo donde se usa OIDC.
- `persist-credentials: false` en los checkouts.
- Los PRs de forks no reciben credenciales: los jobs de Azure se omiten.
