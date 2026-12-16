---
paths:
  - "api/**"
---

# API rules

- One folder per feature. Endpoints only translate HTTP; services hold the behavior.
- Constructor injection, `sealed` classes, `record` for data, `CancellationToken` on every async call.
- Take the time from `TimeProvider`, never from `DateTime.Now`.
- Errors are ProblemDetails. Validation uses data annotations through `AddValidation()`.
- Test endpoints through `WebApplicationFactory` and pure rules directly. No real Azure in tests.
- Keep `ContactRequest` and the validators in `web/src/app/features/contact/contact-form.ts` in step.
- Package versions go in `Directory.Packages.props`.
