# 5. Contact notice with Azure Monitor

Status: accepted, 2026-12-16

## Context

Requests are stored, but nobody hears about them ([issue 8](https://github.com/jeffrey-lovelace/ai-agents-web/issues/8)).
The notice must arrive within minutes, carry no customer data, and never slow down or break the form.

## Decision

An Azure Monitor alert watches the table and sends an email for each minute in which a request was stored. The API
does not change: it does not know that the notice exists. The address is a secret of each GitHub environment.

## Alternatives

- Email provider called by the API: one email per request with our own text, but an account, a key to protect,
  retries and a queue. Worth it when the visitor should get an answer too.
- Azure Communication Services Email: closed to new customers since 2026-10-23.
- Log search alert: can tell requests apart, but needs a log workspace and arrives later.

## Consequences

- No key, no new dependency. Azure includes 10 metric series and 1,000 emails a month for free, and this uses one
  series for each environment with an address.
- Requests stored in the same minute share one email. All of them are in the table.
- The email has the format of an Azure alert, in English. Its description says where to read the request.
- Azure keeps the history of the alerts, so a failed notice shows there and not in the log of the API.
- Any other insert in that storage account would also send an email. Keep other data in another account.
