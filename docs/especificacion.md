# Especificación del proyecto: web de agentes de IA para pymes

> Copia de la especificación original (16/12/2026). Fuente: documento de Claude
> "Especificación del proyecto: web de agentes de IA para pymes".

## Objetivo

Crear el repositorio y la base del proyecto para la web del negocio de agentes de IA y
automatización a medida para pymes. La web presenta el servicio, muestra demos, publica
precios y tiene un formulario para agendar una llamada. Más adelante se agregará la
modernización de sistemas .NET como segunda oferta.

El nicho del primer paquete todavía no está elegido (clínicas, comercios o inmobiliarias).
Los textos deben quedar como contenido editable, sin atarse a un nicho.

## Stack

- **Frontend:** Angular (última versión estable), con SSR o prerender para SEO, y diseño responsive.
- **Backend:** API en .NET 10 (ASP.NET Core) para el formulario de contacto y, luego, los endpoints de las demos.
- **Infraestructura:** Azure. Frontend en Azure Static Web Apps; API en Azure App Service o
  Azure Functions. Infraestructura como código con Bicep.
- **Repositorio:** GitHub, monorepo con carpetas `web/`, `api/`, `infra/` y `docs/`.

## Estructura inicial

- `web/`: proyecto Angular con páginas Inicio, Servicios, Demos, Precios y Contacto.
- `api/`: proyecto ASP.NET Core con endpoint `POST /api/contact`, validación y pruebas con xUnit.
- `infra/`: plantillas Bicep para los recursos de Azure, por entorno (dev y prod).
- `docs/`: esta especificación, decisiones de arquitectura y guía para contribuir.
- Raíz: `README.md`, `.gitignore`, `.editorconfig`, `SECURITY.md`, `CODEOWNERS` y licencia.

## Flujo de desarrollo seguro

- Rama `main` protegida: sin push directo, pull request obligatorio, al menos una revisión
  aprobada y todos los checks en verde.
- Commits firmados y mensajes con formato Conventional Commits.
- Dependabot para dependencias de npm, NuGet y GitHub Actions.
- CodeQL para análisis de código en C# y TypeScript en cada pull request.
- Escaneo de secretos y push protection activados en GitHub.
- Secretos solo en GitHub Environments o Azure Key Vault, nunca en el código.
- Despliegue a Azure con OIDC (federated credentials), sin claves guardadas en el repositorio.
- Cabeceras de seguridad en la web (CSP, HSTS, X-Content-Type-Options) y protección anti-spam en el formulario.

## CI/CD con GitHub Actions

- **En cada pull request:** compilar web y API, correr lint y pruebas, correr CodeQL, y
  desplegar un entorno de vista previa en Static Web Apps.
- **Al unir a main:** desplegar automáticamente a dev; desplegar a prod con aprobación
  manual en el environment de producción.
- **Infraestructura:** validar las plantillas Bicep en cada pull request y aplicarlas en el despliegue.

## Primeros pasos

1. Crear la estructura del monorepo y los proyectos Angular y ASP.NET Core.
2. Inicializar git, crear el repositorio en GitHub y subir el primer commit.
3. Agregar los workflows de GitHub Actions, Dependabot y CodeQL.
4. Configurar la protección de la rama main y el escaneo de secretos.
5. Dejar en `docs/` la lista de pasos manuales pendientes, como crear los recursos de Azure y las credenciales OIDC.

## Fuera de alcance por ahora

- Las demos de los agentes (WhatsApp con agenda y lectura de documentos) van en una siguiente etapa.
- El cobro: BNB para clientes en Bolivia y Payoneer para clientes de afuera, por definir.
- El video promocional.
