---
paths:
  - "infra/**"
  - ".github/**"
---

# Infrastructure and pipeline rules

- Bicep is the only way to change Azure. Both environments share `main.bicep` and differ in parameters.
- Managed identities and OIDC, never keys or connection strings. No secrets in outputs.
- State the monthly cost effect of any new resource or larger size.
- Workflows start from `permissions: contents: read` and each job adds only what it needs.
- Code from a pull request never runs in a job that has an Azure identity.
- Pass event data to scripts through `env`, never inside `run`.
- Job names are required checks in the `develop` and `main` rulesets: renaming one blocks every pull request.
