# 13. Customer enquiry agents on one shared service

Status: accepted by the owner on 2026-12-31, with issue #75. Number 12 is taken by the owner panel proposal.

## Context

The enquiry agent is sold (`docs/context/business.md`) but cannot be delivered: nothing answers with a customer's
information. The delivery documents (`docs/delivery/`) set what it must do. The live demo
([ADR 8](0008-live-demo-agent-on-foundry.md)) already has a chat endpoint, limits and a daily spend ledger, for one
invented business, with our own model. A customer pays their own AI provider, so each agent needs its own key.
This decision covers web chat only.

## Options

| | A. One shared service | B. One deployment per customer |
| --- | --- | --- |
| Separation of customers | By code: every read is scoped to one agent | By Azure resources: app, identity, storage, vault |
| A bug or compromise | Can reach every customer | Reaches one |
| Adding a customer | A configuration file and a secret | A deployment, a pipeline target and monitoring |
| Updates and fixes | One release | One per customer |
| Compute per month, list price | 0 more: the production plan already exists | One B1 plan each, about 17.4 USD (0.0238 an hour, chilecentral) |

B1 price from the [Azure Retail Prices API](https://prices.azure.com/api/retail/prices), read 2026-12-31. Several B
apps could share one plan, which removes the compute cost but keeps the work per customer and the 10 hours the
price assumes.

## Decision

**A, as its own app.** One agent service serves every customer. It is a second app on the production App Service
plan, with its own managed identity from day one. Only that identity gets roles on the agents' storage account and
Key Vault, so a break in the website's public API exposes no customer data or key. Configuration makes an agent;
no code does. The chat client and the spend ledger of the demo move to a library that both apps use.

**Data, never in this repository.** A storage account used only by agents holds, per agent, a private
configuration file (name, language, never-promise list, handoff contact, hours, allowed domains, state, limits),
the information text, spend and records. A Key Vault used only by agents holds one provider key per agent. Our
working copy of what a customer sent stays in the folder outside the repository named by order number
(`docs/delivery/README.md`). The account must not be the contact one: the alert of
[ADR 5](0005-contact-notice-with-azure-monitor.md) counts every insert there.

**Isolation between customers**, the main condition of A, proved by tests that go over HTTP:

- A request names one agent by a random public identifier. The service loads one `AgentContext` from it, and
  configuration, information, key, ledger and records are reached only through that context.
- Table rows are partitioned by agent identifier, and the identifier is a type, not a free string.
- The provider client gets the key with each call. No shared default header, no cache of prompts or answers across
  agents.
- Limits and spend are per agent, and the daily limit is reserved before each model call. An invalid configuration
  or a failing key disables that agent only.
- HTTP tests run two agents side by side and fail if either sees the other's information, key, spend or records.
- No key reaches an error, a response or a log: a test plants a marker key and searches for it. The vault records
  every access in its audit log.
- The browser allows the chat frame only on that agent's domains (`frame-ancestors`). This stops copying the chat to
  another site, not scripted calls: rate and spend limits are the guard against those.

**Chat.** One script tag on the customer's site adds a button and a frame served by the agent app, so the
customer's page cannot read or restyle the conversation. The frame has a strict Content Security Policy and renders
every message as plain text. As in ADR 8, the browser sends the conversation each turn and the server keeps no
transcript. The server issues the conversation identifier and an expiry, and signs each agent turn over the agent,
that identifier, the expiry and the whole history up to the turn. It rejects anything unsigned, altered or expired,
so a visitor can neither invent an answer nor change the question before a real one.

**Test mode.** A page served by the agent app for one agent, behind a password generated per agent and stored hashed,
with `noindex`. In the test state the public frame does not answer.

**States.** `test`, `active`, `paused`, `stopped`, plus the date support ends. They are configuration, changed with
a script, and take effect within a minute.

**Provider.** An interface with one implementation at first. The one proposed is the OpenAI API: the demo client
already speaks its chat completions format, and API data is
[not used for training by default](https://developers.openai.com/api/docs/guides/your-data). The owner decides.

**Keys.** No customer key is received by message, and none before the key page exists, which is before the first
customer. The customer types it in a single-use page that expires after one hour. The key stays pending until the
customer confirms in writing, from the contact on the form, its last four characters; we then activate it, so a
stolen link cannot plant another key. Until that page, the app's identity only reads secrets. The page needs a custom
role that reads and writes secrets without delete, and a pending key never overwrites the active one. Keys are never logged or shown again.

**Provider limit.** Besides our reservation, the customer sets a project spend limit and an alert at the provider.
OpenAI documents a [hard limit](https://developers.openai.com/api/docs/guides/spend-limits) per organization,
project or key, which can be exceeded slightly because enforcement is not instantaneous.

**Records.** Counts per conversation and day, tokens, cost and errors, and the text of unanswered questions with
emails and phone numbers masked, deleted after 30 days. No transcripts. Logs carry no text, as today.

**In Azure (slice 2).** `infra/agents.bicep` is deployed apart, after the website is live, so it can never stop it. Its
parameter `agentsStage` decides what exists: `off`, `prepared` (identity, storage,
vault and audit log, so they can be filled before the app starts) and `on` (the app too). The identity is a user-assigned
one, because its roles must exist before the app. It reads the container `agents`, writes the table `AgentUsage` and reads the
vault; `scripts/check-agents-access.mjs` fails in CI if anyone else gets a role there. The table has one row per agent
and day with the spend, and one per conversation with its number of messages, so a visitor cannot return to an earlier signed
turn to get more. That second row is deleted a day after its last message. The limits per visitor and the password attempts stay in memory of each instance.

## Conditions

- The merge bot treats the agent project as sensitive, so a change to the isolation code always needs the owner.
- Before the first customer, the privacy text names OpenAI, and one B1 plan is measured running both apps.

## Consequences

- A customer costs under 1 USD a month to host (estimate from list prices, not measured). The second app adds no
  compute fee on the plan already paid; that one B1 holds both is not verified. The estimate leaves out our hours:
  the included hour of changes, monitoring, information updates and the report.
- One more app to deploy and watch. An outage or a scoping mistake in it affects every customer.
- Both apps share the plan's memory and processor, and whoever can deploy the agent app can reach its data.
- One instance keeps limits in memory, as ADR 8 does. A second instance needs a shared store first.
- Data is stored in chilecentral and processed by the AI provider outside Bolivia; the chat notice says so.
