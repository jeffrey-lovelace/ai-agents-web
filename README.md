# Agentes de IA para pymes · web

Web del negocio de agentes de IA y automatización a medida para pymes: presenta el
servicio, muestra demos, publica precios y tiene un formulario para agendar una llamada.

| Carpeta  | Contenido                                                                   |
| -------- | --------------------------------------------------------------------------- |
| `web/`   | Angular 22 con prerender (SSG) para Azure Static Web Apps                   |
| `api/`   | ASP.NET Core (.NET 10): `POST /api/contact`, validación, anti-spam, xUnit   |
| `infra/` | Bicep por entorno (`dev`, `prod`): Static Web Apps, App Service, Storage, Key Vault, Application Insights |
| `scripts/` | `configure-github.sh`: seguridad del repositorio en GitHub |
| `docs/`  | Especificación, decisiones de arquitectura, contenido, contribución y pasos manuales |

## Inicio rápido

Requisitos: Node.js 22+, .NET SDK 10.

```bash
# API en http://localhost:5080
cd api && dotnet run --project src/AgentesIa.Api

# Web en http://localhost:4200
cd web && npm ci && npm start
```

Configurar la seguridad del repositorio en GitHub (una vez): `./scripts/configure-github.sh`
(ver [pasos manuales](docs/pasos-manuales.md)).

Pruebas:

```bash
cd web && npm run lint && npm test -- --watch=false
cd api && dotnet test
```

## Documentación

- [Especificación](docs/especificacion.md)
- [Decisiones de arquitectura](docs/arquitectura.md)
- [Cómo editar el contenido](docs/contenido.md)
- [Guía para contribuir](docs/contribuir.md)
- [CI/CD](docs/ci-cd.md)
- [Pasos manuales pendientes (Azure, OIDC)](docs/pasos-manuales.md)
- [Política de seguridad](SECURITY.md)

## Licencia

[MIT](LICENSE)
