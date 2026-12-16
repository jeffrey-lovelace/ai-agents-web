# 1. Prerendered site and separate API

Status: accepted, 2026-12-16

## Context

The site needs good SEO, low cost and little maintenance. Its only dynamic part is the contact form.

## Decision

Prerender every page with Angular and host them on the Free plan of Azure Static Web Apps. Run the API on
App Service and call it from the browser with CORS.

## Alternatives

- Server-side rendering: needs a server for pages that are the same for everyone.
- API linked to Static Web Apps: same origin and no CORS, but requires the paid Standard plan.
- Azure Functions: cheaper when idle, but the planned demos fit a regular ASP.NET Core application better.

## Consequences

- The API origin must appear in the CSP and the site origin in CORS. The deployment sets both.
- A text change needs a deployment.
- The free App Service plan in dev sleeps when idle, so the first request is slow. Prod uses a paid plan.
