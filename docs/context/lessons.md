# Lessons

What surprised us here and how to avoid it. Newest first. Rules in `.claude/rules/learning.md`.

## 2026-12: A test host that must fail to start fails with the wrong exception now and then

`WebApplicationFactory` runs `Program` on another thread, so a failure at start can surface as `ObjectDisposedException`.
Test the settings with `IStartupValidator.Validate()` over the same service registration.

## 2026-12: Below Node 24 a script check passes without running

`import.meta.main` is undefined before Node 24.2, so `check:languages` exits 0 and checks nothing. Run
`node -v` first: CI uses Node 24. `check:csp` does not depend on it.

## 2026-12: The router's anchor scrolling ignores `scroll-padding-top`

`ViewportScroller` scrolls with `window.scrollTo`, so a header that stays covers the section of a link. Set
`setOffset` too (`app.config.ts`); the CSS property only serves focus and native anchors.

## 2026-12: A `.class` selector for the host does nothing in a component stylesheet

Angular scopes `.day a` to elements of the template, and the host is not one: write `:host.day a`.
No test or build warns; only a screenshot showed dark links on pine.

## 2026-12: The Azure SDK repeats a conditional write that may already be committed

After a 503 or a lost answer its retry gets 412, which looks like another writer, and a read-and-add loop adds
twice. A client that adds to a row must not let the SDK retry `If-Match` requests (`UnrepeatedConditionalWritePolicy`).

## 2026-12: A new row in Table Storage can email the owner a false contact request

The contact notice counts every `InsertEntity` of the storage account. Other stores must not use
`AddEntityAsync`: create the row with a merge upsert of the keys, then update it with its ETag.

## 2026-12: Many local requests to the contact API hit the rate limit

Start it with `ASPNETCORE_ENVIRONMENT=Development ContactRateLimit__PermitLimit=100 dotnet run --project
src/AiAgentsWeb.Api`. `reason` takes the PascalCase enum names (`BeforeBuying`); any other value fails JSON
binding and gives a 400 that names no field.

## 2026-12: The router writes the home of /en as /en/, and a base without the slash does not help

`Location.prepareExternalUrl` turns the empty home path into `/`, so `APP_BASE_HREF = '/en'` still gives `/en/`.
`SiteLocationStrategy` removes the slash after the base is joined. Also: an error thrown in a template event
handler does not fail a test, because Angular hands it to the `ErrorHandler`. Assert on a spy `ErrorHandler`.

## 2026-12: Hydration empties what a visitor typed before it

The prerendered form is usable before scripts run, and hydration then writes the empty initial values over the
DOM. `restoreTypedValues(form, host)` in the component constructor reads them first. It relies on
`formControlName` showing in the markup, and on a `value` attribute for radios (`[attr.value]` next to
`[value]`, which the server does not write). It covers text, select, textarea and radio only: a future
checkbox needs its own handling (its value is "on" when unchecked). A type="number" field also gives a wrong value for `0,5` in an
English browser: parse text with `parseHoursPerWeek`.

## 2026-12: A hook that blocks commands also blocks innocent ones

It happened three times: text or flags of one command were taken for those of another. Use `splitCommands`,
`splitPipeline` and `withoutQuotes` from `.claude/hooks/shell-command.mjs`, and test a new pattern with
commands that agents really run: pipelines, chains, heredocs, commit messages and `gh api` writes.

## 2026-12: Angular 22 adds inline scripts to prerendered pages

Incremental hydration is on by default and brings event replay, whose inline scripts our CSP blocks. The
page still works, so only the browser console shows it. We use `withNoIncrementalHydration()`, and
`npm run check:csp` fails if inline scripts come back. Do not add `'unsafe-inline'` to `script-src`.

## 2026-12: Malformed JSON answered 500 in Development

Minimal APIs throw on a bad body in Development only, and the exception handler turned that into a 500.
`RouteHandlerOptions.ThrowOnBadRequest = false` gives 400 everywhere.

## 2026-12: This repository has immutable OIDC subjects

GitHub includes numeric IDs in the subject: `repo:jeffrey-lovelace@346672103/ai-agents-web@1499567420:...`.
Azure credentials in the usual `repo:owner/name:...` format are rejected. Check the prefix with
`gh api repos/jeffrey-lovelace/ai-agents-web/actions/oidc/customization/sub`.

## 2026-12: `dotnet test` on .NET 10 with xUnit v3

It needs `"test": { "runner": "Microsoft.Testing.Platform" }` in `api/global.json`. The old packages
`Microsoft.NET.Test.Sdk` and `xunit.runner.visualstudio` are not used.

## App Service quota is per region, and some regions have none

A deployment failed with `SubscriptionIsOverQuotaForSku` (F1 limit 0) although the Quotas page showed `0 of 30` for F1 in that
region. The limit that applies is "Total Regional VMs" under App Service in Quotas, which was `0 of 0` in `eastus2`, `eastus`
`centralus` and `brazilsouth`, and cannot be raised there. Check that row for the target region before choosing one. A failed
deployment can leave the storage account behind, and storage cannot change region: `apiLocation` moves only the App Service.
