# Decisiones de arquitectura

Registro breve de las decisiones tomadas al crear el proyecto. Cada una indica el
contexto, la decisión y sus consecuencias. Agrega una nueva sección cuando cambie algo
importante (no reescribas las anteriores: márcalas como reemplazadas).

```
Navegador ──► Azure Static Web Apps (HTML prerenderizado + JS)
   │
   └── fetch POST /api/contact ──► Azure App Service (ASP.NET Core .NET 10)
                                       │  identidad administrada
                                       ├──► Azure Table Storage (contactos)
                                       ├──► Azure Key Vault (secretos futuros)
                                       └──► Application Insights / Log Analytics
```

## ADR-001: Monorepo con `web/`, `api/`, `infra/` y `docs/`

- **Contexto:** un solo equipo pequeño, cambios que suelen tocar web y API a la vez.
- **Decisión:** un repositorio con una carpeta por componente y workflows que filtran por ruta.
- **Consecuencias:** un solo lugar para revisar y versionar; los workflows deben usar
  filtros de ruta para no compilar todo en cada cambio.

## ADR-002: Angular 22 con prerender (SSG) en Static Web Apps

- **Contexto:** el sitio es mayormente contenido estático y necesita buen SEO.
- **Decisión:** `outputMode: "static"`: todas las rutas se prerenderizan en el build y se
  sirven como HTML estático desde Static Web Apps (plan Free). No hay servidor Node.
- **Consecuencias:** costo mínimo y sin servidor que mantener. Si más adelante se necesita
  SSR dinámico, habrá que cambiar a `outputMode: "server"` y otro hosting (App Service).

## ADR-003: Contenido editable en un solo archivo

- **Contexto:** el nicho todavía no está elegido.
- **Decisión:** todos los textos están en `web/src/app/content/site-content.ts`
  (ver [contenido.md](contenido.md)).
- **Consecuencias:** cambiar de nicho es editar un archivo. Si los cambios se vuelven
  frecuentes o los hace alguien no técnico, conviene migrar a un CMS headless.

## ADR-004: API en App Service (no Functions)

- **Contexto:** la spec permite App Service o Functions. Las demos futuras necesitarán
  endpoints con más lógica y quizá conexiones de larga duración.
- **Decisión:** ASP.NET Core minimal API en App Service Linux (plan B1).
- **Consecuencias:** el código es una app ASP.NET Core estándar, fácil de probar con
  `WebApplicationFactory`. Costo fijo mensual del plan B1 por entorno.

## ADR-005: CORS en lugar de backend enlazado de Static Web Apps

- **Contexto:** enlazar la API a Static Web Apps (`/api` en el mismo dominio) requiere el plan Standard.
- **Decisión:** Static Web Apps Free + API en su propio dominio con CORS restringido al
  origen de la web. En dev también se aceptan los orígenes de las vistas previas de los
  pull requests (patrón con `*` de una sola etiqueta DNS).
- **Consecuencias:** la URL de la API se inyecta en el build (`--define API_BASE_URL`) y se
  agrega a `connect-src` de la CSP. Si se pasa al plan Standard, se puede cambiar a backend
  enlazado y simplificar CORS y CSP.

## ADR-006: CSP estricta con hashes calculados en el build

- **Contexto:** la hidratación de Angular agrega scripts en línea (event replay).
- **Decisión:** `web/scripts/apply-csp.mjs` calcula el SHA-256 de cada script en línea del
  HTML prerenderizado y escribe la cabecera `Content-Security-Policy` en
  `staticwebapp.config.json`. No se usa `'unsafe-inline'` para scripts ni estilos.
- **Consecuencias:** la CSP siempre coincide con el build. Si se agregan scripts de
  terceros (analítica, chat), hay que sumarlos en el script.

## ADR-007: Contactos en Azure Table Storage con identidad administrada

- **Contexto:** hay que guardar los contactos sin manejar claves.
- **Decisión:** la API escribe en Table Storage con `DefaultAzureCredential` (identidad
  administrada). La cuenta tiene deshabilitadas las claves compartidas. En local, si no hay
  `ContactStorage:TableEndpoint`, solo se registra el ID del contacto en el log.
- **Consecuencias:** cero secretos. Falta agregar una notificación (correo o mensajería)
  cuando llega un contacto: ver [pasos-manuales.md](pasos-manuales.md).

## ADR-008: Anti-spam sin servicios de terceros

- **Decisión:** honeypot (`website`), tiempo mínimo de llenado (3 s), validación del lado
  del servidor y límite de 5 envíos por minuto por IP. Los envíos sospechosos reciben la
  misma respuesta `202` que los válidos para no dar pistas.
- **Consecuencias:** sin cookies ni scripts externos. Si el spam crece, agregar
  Cloudflare Turnstile o similar (requiere ajustar la CSP).

## ADR-009: Despliegue con OIDC y token de Static Web Apps obtenido en el momento

- **Decisión:** GitHub Actions inicia sesión en Azure con credenciales federadas (OIDC).
  El token de despliegue de Static Web Apps no se guarda como secreto: se obtiene con
  `az staticwebapp secrets list` en cada ejecución y se enmascara en los logs.
- **Consecuencias:** no hay secretos de Azure en GitHub; solo identificadores (IDs de
  cliente, inquilino y suscripción) como variables de environment.
