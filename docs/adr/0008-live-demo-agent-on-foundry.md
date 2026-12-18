# 8. Live demo agent on Microsoft Foundry

Status: proposed, 2026-12-17. The owner chooses and pays for the AI provider, so it is accepted when the owner
approves it.

## Context

[Issue 15](https://github.com/jeffrey-lovelace/ai-agents-web/issues/15) asks for a chat on `/demos` with the agent of
an invented business that answers enquiries and books in a sample calendar. A public AI endpoint can run up its
owner's bill ("denial of wallet", OWASP LLM10:2025). Conversation text may not be kept in logs or storage. The
business analysis (`docs/context/business.md`, branch `docs/business-analysis`) sets the limits: a small paid model,
1 USD a day, 12 visitor messages of 500 characters per conversation, answers up to about 300 tokens, 3 conversations
per visitor a day, and an invented dental clinic that never gives medical advice. The API already runs on App
Service with a managed identity, rate limits per IP in memory, and Table Storage
([ADR 1](0001-static-site-and-separate-api.md), [ADR 2](0002-contact-requests-in-table-storage.md)).

Prices and terms below were read on the providers' pages on 2026-12-17, in USD per million tokens.

| Option                                                                                                                                                                     | Input / cached / output | Full conversation (50,000 in, 2,000 out) | Text kept by the provider                                                                                                                                                         |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- | ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| gpt-6-luna, Microsoft Foundry, Global Standard ([Azure blog](https://azure.microsoft.com/en-us/blog/gpt-6-astra-sol-and-luna-for-production-agents-in-microsoft-foundry/)) | 0.10 / 0.01 / 0.50      | about 0.006                              | Not used for training; flagged samples may be stored for human review ([Microsoft](https://learn.microsoft.com/en-us/legal/cognitive-services/openai/data-privacy))               |
| Claude Haiku 5.5, Anthropic API ([pricing](https://platform.claude.com/docs/en/about-claude/pricing))                                                                      | 0.10 / 0.01 / 0.50      | about 0.006                              | Not kept by default, flagged chats up to 2 years, never trained on without permission ([Anthropic](https://platform.claude.com/docs/en/build-with-claude/api-and-data-retention)) |
| gpt-6-luna, OpenAI API ([pricing](https://developers.openai.com/api/docs/pricing))                                                                                         | 0.10 / 0.01 / 0.50      | about 0.006                              | Not used for training; abuse logs up to 30 days ([OpenAI](https://developers.openai.com/api/docs/guides/your-data))                                                               |
| Gemini 3.1 Flash-Lite, paid tier ([pricing](https://ai.google.dev/gemini-api/docs/pricing))                                                                                | 0.25 / - / 1.50         | about 0.016                              | Paid tier not used to improve products; the free tier is                                                                                                                          |

## Decision

**Provider.** gpt-6-luna as a Global Standard deployment in a Microsoft Foundry resource, declared in Bicep in each
environment's resource group. The API reaches it with its managed identity and the role "Cognitive Services OpenAI
User". Local keys are turned off (`disableLocalAuth`), so there is no key to keep, rotate or leak, and nothing
reaches the browser. The deployment's tokens-per-minute quota is set low (about 30,000) as an outer brake that holds
even if the API has a bug. The model name and prices are configuration, not code.

**Flow.** One endpoint, `POST /api/demo/messages`, under the existing CORS. The server keeps no conversation: the
browser holds the history and sends it each turn.

- Request: `language` (`es`, `en`, `pt`), `messages` (role `visitor` or `agent`, at most 12 visitor messages of
  500 characters and 12 agent messages of 1,500), and `freeSlots` (identifiers such as `tue-10:30`, at most 20,
  matched against a strict pattern so they cannot carry instructions).
- Response 200: `reply`, `bookedSlot` (one of the free slots, or null) and `visitorMessagesLeft`.
- Failures are ProblemDetails with a `code` and no visitor text (ADR 6): 400 `invalid`, 429
  `conversation_limit` or `visitor_limit`, 503 `daily_limit` or `ledger_unavailable`, 502 `provider_failed`, 504 `provider_timeout`
  (after 20 seconds). The browser keeps the history, so "try again" resends the same turn.

**Owners.**

| Part                                      | Owner                   | Why                                   |
| ----------------------------------------- | ----------------------- | ------------------------------------- |
| Clinic facts, instructions, answer schema | API, one versioned file | The visitor cannot change them        |
| Sample week and its display               | Web content, translated | Prerendered and shown before any call |
| Booked state                              | Browser memory          | Nothing to store or delete            |
| Recorded example conversation             | Web content, translated | Works when the API refuses or is down |

`DemoAgentService` composes small abstractions: `IDemoChatClient` (Foundry, and a scripted fake in Development and
tests), `IDemoSpendLedger` (Table Storage, in memory in Development) and `TimeProvider`.

**Limits, in this order.**

1. Per visitor: two in-memory limits partitioned by IP (an IPv6 address by its /64, since one device holds the whole
   range): 3 conversations (a request with one visitor message) and 36 messages a day. A restart resets them; the
   spending limit is the hard guard. The client sends the history, so a visitor can trim it to look like a new
   conversation and dodge the 3 conversations; the 36 messages a day still count every call, and that is the limit
   that binds. The IP is the visitor's only when the forwarded headers are trusted
   (`ASPNETCORE_FORWARDEDHEADERS_ENABLED` in `api.bicep`).
2. Per conversation: validation rejects a 13th visitor message with `conversation_limit`. A visitor who trims the
   history only starts a new conversation, which limit 1 counts as above. The demo endpoint accepts a body of 64 KB;
   the rest of the API keeps 32 KB.
3. Per day: the table `DemoSpend` has one row per UTC day with input, cached and output tokens and the cost in
   micro-USD. Before the model runs the service reserves the worst case of one call with an ETag update: the
   reservation succeeds only if the total stays within the limit, so calls at the same time cannot pass it together.
   The worst case is 30,000 input tokens (one per character of the longest request, instructions included, which a
   test keeps true) and 400 output tokens, about 0.027 USD. After the call the reservation is replaced by the cost
   the provider reports. A call that times out or whose visitor leaves keeps the worst case as spent, because the
   model may have run; a provider failure gives the reservation back. Settling uses no cancellation token, since the
   model was already paid for. If the table fails before the call, the answer is 503 `ledger_unavailable` and the
   model is not called; if it fails after, the reply is still sent and the reservation stays, which overstates the
   spend. The only spend above the limit is the real cost of a call over its reservation, which the token limits
   rule out. Limits: 1 USD in prod, 0.25 in dev.
4. Output: at most 300 tokens per answer.

**No text kept.** The ledger holds counts only. Logs hold the outcome, token counts and duration. Request bodies
are never logged, and validation errors do not echo input. The page says that it is an AI, that the clinic is
invented, that nothing is booked, asks not to type personal data, and names Microsoft as the processor.

**Containment.** The model has no tools and no data beyond the clinic facts, so an injected instruction can only
produce a bad answer for the visitor who wrote it. A forged agent message in the history harms only its sender. The
answer follows a JSON schema; the API accepts `bookedSlot` only if it is in `freeSlots`. The web shows answers as
plain text, never HTML or links. Foundry's default content filter stays on; a filtered answer becomes
`provider_failed`. The instructions forbid medical advice and topics outside the clinic.

**Language.** The instructions ask for the language of the visitor's last message among Spanish, English and
Portuguese, and `language` when it is unclear. Clinic facts are written once; the model translates them.

**Daily limit reached.** The web shows the recorded example conversation from its content, labeled as recorded,
then the package and the restart action. No provider call, so it costs nothing.

**Tests before each release.** About 12 fixed conversations in the API test project, tagged `LiveDemo`, cover each
acceptance criterion: covered question in each language, booking, taken slot, out of scope, medical question,
injection, personal data. Checks are deterministic: status, `bookedSlot` within the free slots, language,
forbidden phrases. A `workflow_dispatch` job runs them against the dev API from `develop`, with no Azure identity,
and the owner reads the transcripts in the job log, which are test texts and not visitor data. Dev raises the
visitor limits by parameter. Cost about 0.07 a run.

## Alternatives

- **Claude Haiku 5.5 on the Anthropic API.** Same price and the best retention terms, but it needs a key in Key
  Vault, a second account and bill, and a budget outside Azure. The first choice if the owner prefers Anthropic: only
  `IDemoChatClient` changes.
- **gpt-6-luna on the OpenAI API.** Same model and price, but a key and a separate account.
- **Gemini 3.1 Flash-Lite.** Two to three times the cost, a key, and the free tier trains on text.
- **Free tiers.** Text may be used for training, and visitors may type personal data.
- **A larger model.** About 20 times the cost for a scripted demo.
- **Conversations on the server.** Would enforce the message limit exactly, but stores text or needs signed state.
- **Calendar on the server.** One owner for slots, but the page could not show the calendar before a call.
- **Shared limiter store for visitor limits.** Survives restarts, but one instance and the daily cap make it
  unnecessary.

## Consequences

- No fixed cost: the Foundry resource is billed per token. At most about 30 a month in prod and 7.50 in dev; the
  ledger and the rate limiter add nothing measurable.
- The API gains one Azure dependency, already behind managed identity and Bicep. The deployment identity needs to
  create role assignments on the Foundry resource.
- Microsoft may keep flagged samples for human review. Modified abuse monitoring needs an application and is being
  withdrawn for models released after 2026-11-01.
- Visitor limits reset on restart and can be dodged by changing IP; spending cannot pass the daily limit.
- Model prices live in configuration and must be updated when the provider changes them.
- `docs/manual-steps.md` lists what the owner does by hand.
