# Guía para contribuir

## Flujo de trabajo

1. Crea una rama desde `main`: `feat/formulario-whatsapp`, `fix/csp-fuentes`, etc.
2. Haz commits pequeños con [Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/).
3. Abre un pull request hacia `main`. Los checks de CI deben pasar y se necesita una revisión aprobada.
4. Une con **squash merge**; el título del PR será el mensaje del commit (también en formato Conventional Commits).

No se puede hacer push directo a `main`.

## Mensajes de commit

```
<tipo>(<ámbito opcional>): <descripción en minúsculas>
```

Tipos: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
Ámbitos sugeridos: `web`, `api`, `infra`, `ci`, `docs`.

Ejemplos:

- `feat(web): agregar sección de preguntas frecuentes`
- `fix(api): rechazar teléfonos con letras`
- `ci: cachear paquetes de NuGet`

El workflow **PR title** valida el título del pull request.

## Commits firmados

La spec pide commits firmados. Configura la firma una vez en tu PC (SSH es lo más simple):

```bash
git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519.pub
git config --global commit.gpgsign true
```

Luego agrega la misma clave en GitHub como **Signing key** (Settings → SSH and GPG keys).
Los squash merges hechos desde GitHub se firman automáticamente.

## Entorno local

Requisitos: Node.js 22 o superior, .NET SDK 10.

```bash
# API: http://localhost:5080
cd api
dotnet run --project src/AgentesIa.Api

# Web: http://localhost:4200 (llama a la API en http://localhost:5080)
cd web
npm ci
npm start
```

## Antes de abrir un pull request

```bash
# Web
cd web && npm run lint && npm run format:check && npm test -- --watch=false && npm run build

# API
cd api && dotnet format --verify-no-changes && dotnet test

# Infraestructura (requiere Azure CLI o Bicep CLI)
az bicep lint --file infra/main.bicep
```

## Secretos

Nunca subas secretos, aunque sea por un momento: el historial de git es permanente y
GitHub los bloqueará con push protection. Usa `dotnet user-secrets` en local, y GitHub
Environments o Azure Key Vault en los entornos desplegados.
