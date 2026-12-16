#!/usr/bin/env bash
# Configura la seguridad del repositorio en GitHub: ajustes de merge, escaneo de
# secretos, Dependabot, reporte privado de vulnerabilidades, environments y la
# protección de la rama main.
#
# Requisitos: GitHub CLI (gh) con sesión iniciada como administrador del repo
#   gh auth login
# Uso (Linux, macOS o Git Bash en Windows):
#   ./scripts/configure-github.sh [owner/repo]
#
# Es idempotente: se puede volver a ejecutar sin problema.
set -euo pipefail

REPO="${1:-jeffrey-lovelace/ai-agents-web}"
R="repos/${REPO}"
OWNER="${REPO%%/*}"

echo "==> Ajustes del repositorio (solo squash merge, borrar ramas unidas)"
gh api -X PATCH "$R" --silent --input - <<'JSON'
{
  "allow_squash_merge": true,
  "allow_merge_commit": false,
  "allow_rebase_merge": false,
  "allow_auto_merge": true,
  "delete_branch_on_merge": true,
  "squash_merge_commit_title": "PR_TITLE",
  "squash_merge_commit_message": "PR_BODY"
}
JSON

echo "==> Escaneo de secretos, push protection y actualizaciones de seguridad"
gh api -X PATCH "$R" --silent --input - <<'JSON'
{
  "security_and_analysis": {
    "secret_scanning": { "status": "enabled" },
    "secret_scanning_push_protection": { "status": "enabled" },
    "dependabot_security_updates": { "status": "enabled" }
  }
}
JSON
# Opcionales: pueden no estar disponibles en todos los planes.
gh api -X PATCH "$R" --silent --input - <<'JSON' || echo "   (patrones genéricos / validez de secretos no disponibles: se omite)"
{
  "security_and_analysis": {
    "secret_scanning_non_provider_patterns": { "status": "enabled" },
    "secret_scanning_validity_checks": { "status": "enabled" }
  }
}
JSON

echo "==> Alertas de Dependabot y reporte privado de vulnerabilidades"
gh api -X PUT "$R/vulnerability-alerts" --silent
gh api -X PUT "$R/automated-security-fixes" --silent
gh api -X PUT "$R/private-vulnerability-reporting" --silent

echo "==> Environments: preview, dev y prod"
REVIEWER_ID=$(gh api "users/${OWNER}" --jq .id)

gh api -X PUT "$R/environments/preview" --silent

for ENV in dev prod; do
  if [[ "$ENV" == "prod" ]]; then
    REVIEWERS="[{\"type\": \"User\", \"id\": ${REVIEWER_ID}}]"
  else
    REVIEWERS="[]"
  fi
  gh api -X PUT "$R/environments/${ENV}" --silent --input - <<JSON
{
  "reviewers": ${REVIEWERS},
  "prevent_self_review": false,
  "deployment_branch_policy": { "protected_branches": false, "custom_branch_policies": true }
}
JSON
  # Solo se despliega desde main.
  if ! gh api "$R/environments/${ENV}/deployment-branch-policies" --jq '.branch_policies[].name' | grep -qx main; then
    gh api -X POST "$R/environments/${ENV}/deployment-branch-policies" --silent -f name=main -f type=branch
  fi
done

echo "==> Protección de la rama main"
gh api -X PUT "$R/branches/main/protection" --silent --input - <<'JSON'
{
  "required_status_checks": {
    "strict": true,
    "checks": [
      { "context": "Web (lint, pruebas, build)" },
      { "context": "API (formato, build, pruebas)" },
      { "context": "Infra (Bicep)" },
      { "context": "Revisión de dependencias" },
      { "context": "Analizar (csharp)" },
      { "context": "Analizar (javascript-typescript)" },
      { "context": "Analizar (actions)" },
      { "context": "Título en formato Conventional Commits" }
    ]
  },
  "enforce_admins": false,
  "required_pull_request_reviews": {
    "required_approving_review_count": 1,
    "dismiss_stale_reviews": true,
    "require_code_owner_reviews": true,
    "require_last_push_approval": false
  },
  "restrictions": null,
  "required_linear_history": true,
  "allow_force_pushes": false,
  "allow_deletions": false,
  "required_conversation_resolution": true
}
JSON
gh api -X POST "$R/branches/main/protection/required_signatures" --silent

echo
echo "Listo. Verifica en https://github.com/${REPO}/settings/branches y /settings/security_analysis"
