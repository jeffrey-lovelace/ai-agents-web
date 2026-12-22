# 5. Contact notice with Azure Monitor

Status: accepted, 2026-12-16

## Context

Requests are stored, but nobody hears about them ([issue 8](https://github.com/jeffrey-lovelace/ai-agents-web/issues/8)).
The notice must arrive within minutes, carry no customer data, and never slow down or break the form.

## Decision

An Azure Monitor alert counts the inserts of the last five minutes, every minute, and sends an email when there are
any. The API does not change: it does not know that the notice exists. The address is a secret of each GitHub environment.

## Alternatives

- Email provider called by the API: one email per request with our own text, but an account, a key to protect,
  retries and a queue. Worth it when the visitor should get an answer too.
- Azure Communication Services Email: closed to new customers since 2026-10-23.
- Log search alert: can tell requests apart, but needs a log workspace and arrives later.

## Consequences

- No key, no new dependency. Azure includes 10 metric series and 1,000 emails a month for free, and this uses one
  series for each environment with an address.
- An email means "look at the table", not "one request". One request can send a few emails, and requests that arrive
  close together can share them.
- The window is wider than the frequency because Azure can miss the first value after a quiet day. That makes a
  missed notice unlikely, not impossible, so the table is still worth a look from time to time.
- The email has the format of an Azure alert, in English. Its description says where to read the request.
- Azure keeps the history of the alerts that fired. The log of the API says nothing about notices.
- Any other insert in that storage account would also send an email. Keep other data in another account, or
  write it without `InsertEntity` ([ADR 9](0009-anonymous-funnel-counters.md)).
