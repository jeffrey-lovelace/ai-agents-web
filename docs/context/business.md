# Business decisions

Recommendations for #14 (packages and prices) and #15 (live demo), from the market study in
`docs/business/pricing-study.md`, which has every source and date. Amounts in USD. Estimates are marked.
The lead decides from this file. The owner keeps payment and AI provider accounts, and legal terms.

## Packages (#14)

One USD price for every customer. Customers who pay through BNB pay the same amount in Bs at the official
BCB rate of the payment day. The site does not say this: it says one USD price, payable from any country, and
no method until the checkout (#16) exists. Market bands: marketplaces 30-330, LATAM small providers 300-2,500 setup and
80-500 a month, US/EU agencies 1,000-15,000.

|                   | Enquiry agent                                                                             | Appointment agent                                                                                | Document reading                                                                                                      |
| ----------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| Price, one time   | **690**                                                                                   | **1,090**                                                                                        | **550**                                                                                                               |
| For               | Answers frequent questions with the customer's own information                            | Enquiries plus proposing free times, booking and confirming                                      | Data from one document type into a spreadsheet                                                                        |
| Includes          | One channel (WhatsApp or web chat); information up to 20 pages; handoff to a person       | One channel, one calendar (Google or Outlook), up to 5 services; everything in the enquiry agent | One document type (invoices or one form), up to 15 fields, Google Sheets or Excel online, up to 500 documents a month |
| Excludes          | Payments, sales systems, other channels, other languages                                  | Payments, reminders campaigns, several calendars or branches                                     | Handwriting, several document types, accounting systems                                                               |
| Customer provides | Information, a phone number for WhatsApp, a payment method at Meta and at the AI provider | Same, plus calendar access by invitation                                                         | 20 sample documents and the target sheet                                                                              |
| Delivery          | 10 business days                                                                          | 15 business days                                                                                 | 7 business days                                                                                                       |
| Hours, estimate   | 10 (18 the first time)                                                                    | 16 (26 the first time)                                                                           | 8 (14 the first time)                                                                                                 |

Delivery time counts from a complete onboarding form, because Meta's business verification can take days.
WhatsApp needs (Meta docs, 2026-12-18): a number the business owns that gets codes by SMS or voice
([phone numbers](https://developers.facebook.com/documentation/business-messaging/whatsapp/business-phone-numbers/phone-numbers/));
a number in the WhatsApp Business app can stay there (coexistence). We help create the Meta Business account.
The limits in the table (pages, fields, documents, services) are our proposal, not market data.

All packages: **2 rounds of changes** within the scope, then 7 days to report defects; with no report, the
delivery is accepted. Running costs (Meta, AI) are paid by the customer directly (#10). AI estimate: about
0.006 per conversation on a small model, so about 3 a month for 500 conversations.

## Payment rule

- No refunds of any kind, for packages or for monthly support (owner decision, 2026-12-18). Payments are not
  refundable.
- Work starts when we accept the complete onboarding form.
- No onboarding form after 30 days (one reminder at day 3, per #16): the order is closed and the payment is not
  refunded.
- Work outside the scope is a new package or "we do not do this", never a custom quote.

Market reference (not followed on refunds): Webflow packages refund in full before work begins; Fiverr cancels
orders without requirements after 14 days and gives 3 days to review a delivery.

## Monthly support

Its own plan, **99 a month**, cancel any time, first month included in every package. It covers hosting
of the agent (estimate 10), monitoring, updates of the customer's information, and up to 1 hour of changes.
Without it, the agent stops at the end of the included month, with 15 days notice.
Support is paid monthly in advance and is not refundable. A month already paid runs to its end. If a customer
gives notice with fewer than 15 days left, the current paid cycle still ends on its date, or the end is agreed by
email. The site never promises extensions. LATAM maintenance plans
cost 80-200 a month for similar work.

## Break-even (estimates)

- Reference rate: senior LATAM contractor 60-75/h (FullStack, rates as of 2026-08). Prices assume 60/h on
  repeat deliveries, after 5% payment fees.
- The first delivery of each package earns about 36-40/h, because it builds the reusable base.
- Fixed costs (Azure, demo at most 30 a month): covered by one package a month.
- A full-time month at the reference rate (9,600): about 13 packages, or about 10 plus 30 support customers.
- Revisit the prices after the first five sales, with the real hours.

## Live demo (#15)

| Model                             | Cost per full conversation, estimate |
| --------------------------------- | ------------------------------------ |
| Claude Haiku 5.5                  | about 0.006                          |
| OpenAI gpt-6-luna                 | about 0.006                          |
| Gemini 3.1 Flash-Lite             | about 0.016                          |
| Claude Sonnet 5.5, for comparison | about 0.12                           |

Model of a full conversation: 2,500 tokens of instructions and sample data, 12 visitor messages, the history
resent each turn: about 50,000 input and 2,000 output tokens.

- **Daily spending limit: 1 USD**, about 160 conversations on a small model; abuse costs at most about 30 a
  month. Add a monthly budget alert at the provider.
- **Per conversation: 12 visitor messages**, 500 characters each, answers up to about 300 tokens.
- **Per visitor: 3 conversations a day**, on top of the per-IP request limit.
- Use a small model and a paid tier: Google's free tier uses the text to improve its products.
- **Invented business: a dental clinic.** Appointments are its core task, no-shows near 20% make the value easy
  to explain (Chilean data, 2019-2021), and its data is fixed. Shops and real estate change prices, stock and
  listings daily and have no demand data. The demo never gives medical advice.

## For the owner

- Maximum open orders at a time, so the delivery times hold. Only the owner knows the hours available.
- Terms of service, payment rule and taxes or invoices in Bolivia: professional advice.
- The no-refund terms await legal review: consumer law in Bolivia and the customers' countries may require
  returning money when contracted work is not delivered.
- Whether to accept clinic customers who handle patient data, after legal advice.
- AI provider account and key for the demo (ADR first).
