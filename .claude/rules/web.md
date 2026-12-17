---
paths:
  - "web/**"
---

# Web rules

- Standalone components, signals for state, `input()` and `inject()`. No NgModules.
- `core/` holds what exists once, `shared/ui/` holds reusable components without business logic, and
  `features/<page>/` holds pages. A feature never imports another feature.
- Colors, sizes and spacing come from `src/styles/tokens.css`. No raw hex values in components.
- All site text goes in `src/app/content/`, marked with `$localize`, except form labels and messages, which
  stay in the template with `i18n`. Lint fails on unmarked text. Never invent prices, customers, results or
  guarantees.
- Links to pages use `'contact' | pageLink`, never a written path: each language has its own addresses.
- Pages are prerendered: touch `window`, `document` or the current date only in `afterNextRender`.
- Every route has a title and a description.
- After changing `app.config.ts`, the build or `index.html`, run `npm run build && npm run check:csp`.
