# Business decisions

For #14 (prices) and #15 (demo); sources and dates in `docs/business/pricing-study.md`.
Amounts in USD. The lead decides from this file. The owner keeps payment and AI accounts, and legal terms.

## Packages (#14)

One USD price for every customer. Through BNB it is paid in Bs at the official BCB rate of the payment day.
The site does not say this: it says one USD price, payable from any country, and no method until the checkout
(#16) exists. Market: marketplaces 30-330, LATAM 0-8,957 setup and 0-448 a month (19 of 29 providers install
below 690), US/EU agencies 1,000-15,000.

|                   | Enquiry agent                                                                             | Appointment agent                                                                                | Document reading                                                                                               |
| ----------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| Price, one time   | **690**                                                                                   | **1,090**                                                                                        | **550**                                                                                                        |
| For               | Answers frequent questions with the customer's own information                            | Enquiries plus proposing free times, booking and confirming                                      | PDFs or photos of one document type, saved in a shared folder, into a spreadsheet                              |
| Includes          | One channel (WhatsApp or web chat); information up to 20 pages; tells whom to contact     | One channel, one calendar (Google or Outlook), up to 5 services; everything in the enquiry agent | One document type (invoices or one form), up to 15 fields, Sheets or Excel online, up to 500 documents a month |
| Excludes          | Payments, sales systems, other channels, other languages                                  | Payments, reminders campaigns, several calendars or branches, moving or cancelling bookings      | Handwriting, several document types, accounting systems                                                        |
| Customer provides | Information, a phone number for WhatsApp, a payment method at Meta and at the AI provider | Same, plus calendar access by invitation                                                         | 20 samples, the target sheet, invitation to a Google Drive or OneDrive folder                                  |
| Delivery          | 10 business days                                                                          | 15 business days                                                                                 | 7 business days                                                                                                |
| Hours, estimate   | 10 (18 the first time)                                                                    | 16 (26 the first time)                                                                           | 8 (14 the first time)                                                                                          |

Delivery counts from a complete onboarding form, because Meta's business verification can take days. WhatsApp
needs (Meta docs, 2026-12-18) a number the business owns that gets codes by SMS or voice
([phone numbers](https://developers.facebook.com/documentation/business-messaging/whatsapp/business-phone-numbers/phone-numbers/));
one in the WhatsApp Business app can stay there (coexistence). We help create the Meta Business account. The
limits in the table are our proposal, not market data.

All packages: **2 rounds of changes** within the scope, then 7 days to report defects; with no report, the
delivery is accepted. The customer pays Meta and AI directly (#10). AI, estimate not measured: about 0.006 a
conversation on a small model, about 3 a month for 500.

## Decided 2026-12-31

- A package is paid in halves: the first when the order is confirmed, before the form; the second on delivery,
  when the customer accepts the test or 7 days pass with no defect reported. Then the agent is activated and the
  included month starts. Unpaid second half: not activated, first half kept.
- The customer shares calendar, folder and sheet with a business account (not a personal one), created with the
  domain.
- The appointment agent does not move or cancel bookings in this version: it says whom to contact.
- Build and test before promising: unreadable, repeated or handwritten documents are marked "Revisar" in the
  sheet; at 500 documents in a month the agent stops and tells the customer, with no extra charge.
- Contact form requests are deleted after 12 months (lawyer to check).
- Open: `docs/delivery/open-decisions.md`.

## Payment rule

- No refunds of any kind, for packages or monthly support (owner decision, 2026-12-18).
- Work starts when we accept the complete onboarding form. With none after 30 days (one reminder at day 3, per
  #16) the order is closed.
- Work outside the scope is a new package or "we do not do this", never a custom quote.

## Monthly support

Its own plan, **99 a month**, cancel any time, first month included in every package: hosting of the agent
(estimate 10), monitoring, updates of the customer's information and up to 1 hour of changes. Without it the
agent stops at the end of the included month, with 15 days notice. Paid monthly in advance: a paid month runs to
its end; with fewer than 15 days notice the cycle still ends on its date, or the end is agreed by email. The
site never promises extensions. LATAM maintenance plans cost 80-200 a month for similar work.

## Break-even (estimates)

- Reference rate: senior LATAM contractor 60-75/h (FullStack, 2026-08). Prices assume 60/h on repeat
  deliveries, after 5% payment fees; the first of each package earns about 36-40/h and builds the reusable base.
- Fixed costs (Azure, demo at most 30 a month): covered by one package a month.
- A full-time month at the reference rate (9,600): about 13 packages, or 10 plus 30 support customers.
- Revisit the prices after the first five sales, with the real hours.

## Live demo (#15)

| Model                             | Cost per full conversation, estimate |
| --------------------------------- | ------------------------------------ |
| Claude Haiku 5.5                  | about 0.006                          |
| OpenAI gpt-6-luna (no quota here) | about 0.006                          |
| gpt-5.4-mini, chosen in ADR 8     | about 0.02 to 0.05                   |
| Gemini 3.1 Flash-Lite             | about 0.016                          |
| Claude Sonnet 5.5, for comparison | about 0.12                           |

A full conversation: 2,500 tokens of instructions and sample data and 12 visitor messages, the history resent
each turn: about 50,000 input and 2,000 output tokens.

- **Daily limit: 1 USD**, 20 to 50 full conversations on gpt-5.4-mini; abuse costs at most about 30 a month.
  Add a monthly budget alert at the provider.
- **12 visitor messages per conversation**, 500 characters each, answers up to about 300 tokens.
- **3 conversations a day per visitor**, on top of the per-IP request limit.
- Use a small model and a paid tier: Google's free tier uses the text to improve its products.
- **Invented business: a dental clinic.** Appointments are its core task, no-shows near 20% make the value easy
  to explain (Chile, 2019-2021), and its data is fixed. Shops and real estate change prices and listings daily
  and have no demand data. The demo never gives medical advice.
