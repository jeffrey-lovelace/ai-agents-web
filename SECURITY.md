# Security policy

## Report a vulnerability

Please report it privately through
[GitHub private vulnerability reporting](https://github.com/jeffrey-lovelace/ai-agents-web/security/advisories/new).
Do not open a public issue. Include the steps to reproduce it and the impact you see.

Only the latest version, deployed from `main`, gets security fixes.

## How this repository is protected

- `develop` and `main` only change through pull requests with passing checks. Sensitive changes wait for the owner.
- CodeQL, dependency review, Dependabot and secret scanning with push protection are on.
- Deployments sign in to Azure with OIDC. There are no Azure passwords or keys in GitHub.
- The API reaches its storage with a managed identity, and the storage account has keys turned off.
- Secrets, if one is ever needed, go in GitHub Environments or Azure Key Vault. Never in code.
- Logs hold identifiers only, never names, emails or messages.
