# Specification

Agreed scope of the project.

## Goal

Website of a business that sells three fixed packages of AI agents to small companies: answering customers,
booking appointments and putting invoices in a spreadsheet. It presents
the packages, shows demos, publishes prices and has a form for questions and support. There are no calls:
everything is in writing. Modernization of .NET systems may join later as a second offer.

The niche of the first package is not chosen yet (clinics, shops or real estate), so the texts are editable
content that fits any of them.

## Stack

- Web: latest stable Angular, prerendered, responsive.
- API: ASP.NET Core on .NET 10, for the contact form and later the demos.
- Azure: Static Web Apps for the web, App Service for the API, Bicep for both environments (dev and prod).
- Monorepo: `web/`, `api/`, `infra/` and `docs/`.

## Secure development

- Protected `develop` and `main`: pull request, one review and passing checks.
- Signed commits and Conventional Commits.
- Dependabot for npm, NuGet and GitHub Actions. CodeQL for C# and TypeScript.
- Secret scanning with push protection. Secrets only in GitHub Environments or Key Vault.
- OIDC to deploy to Azure. Security headers and spam protection in the form.

## Delivery

- Pull request: build, lint, tests, CodeQL, Bicep validation and web preview.
- Merge to `develop`: deploy to dev. Release from `develop` to `main`: deploy to prod with manual approval. Both apply
  the Bicep templates.

## Agents and identity

- Claude Code agents for leadership, requirements, architecture, UX/UI, development, review and QA.
- Object-oriented design, SOLID, code in English and no emojis.
- Documented visual identity: logo, palette, typography, icons and components.
- Project context that the agents read first and update as they learn.

## Out of scope for now

- Agent demos: WhatsApp with a calendar, and document reading.
- Payments: proposed in [ADR 10](adr/0010-checkout-orders-and-payments.md), waiting for the owner.
- Promotional video.
