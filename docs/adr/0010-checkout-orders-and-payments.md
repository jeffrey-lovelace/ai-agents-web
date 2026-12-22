# 10. Checkout, orders and payments

Status: proposed, 2026-12-22. The owner opens and answers for the payment accounts, so it is accepted when the
owner approves it.

## Context

[Issue 16](https://github.com/jeffrey-lovelace/ai-agents-web/issues/16) asks for a purchase without a person in
between: pay, get a private link, fill in the onboarding form. These decisions are already made:

- One USD price for everyone. Customers are in Bolivia and abroad, and may pay from any country.
- No refunds of any kind (pull request 53, legal review pending). A chargeback is decided by the customer's bank,
  not by our terms, so the design must handle it anyway.
- Customers pay Meta and the AI provider directly. No calls. Support is monthly, paid in advance.

Which providers are possible depends on the country where the seller is based, and on whether it is an individual or
a company. **Only the owner can answer that**, to each provider and not in this repository. The comparison below asks
what each provider says about a seller in Bolivia, individual or company.

The contact alert ([ADR 5](0005-contact-notice-with-azure-monitor.md)) fires on any successful `InsertEntity` in its
storage account. The metric has no table dimension
([Microsoft](https://learn.microsoft.com/en-us/azure/storage/tables/monitor-table-storage-reference)), so it cannot
tell orders from contact requests.

### Providers

All sources were read on 2026-12-22. The reading tool served some from stored copies, the oldest from October 2026,
and the copy of the BNB page has no date. "Not verified" means that no primary source answered, not that the answer
is no.

**Payoneer, payment request.** The seller sends a request and the customer pays on Payoneer's page.

- Verified: customers do not need an account ([Payoneer](https://www.payoneer.com/payment-request/)). It supports
  "Programming & tech support". Payers from any country can use a card, except for domestic payments in India and
  Turkey, but they must be professionals or businesses, not consumers. It does not support
  "checkout solutions for your online store". Some countries need 5,000 USD received first, and it does not say which
  ([help](https://payoneer.custhelp.com/app/answers/detail/a_id/12280/)).
- Fees: card up to 3.99% + 0.49 USD, US bank debit and EU or UK bank 1%, withdrawal 1.2 to 4%, and 29.95 USD a year
  below 6,000 USD received ([pricing](https://www.payoneer.com/pricing/)).
- Not verified: that a seller in Bolivia can use it. No Payoneer page that we could open says so; a partner lists
  Bolivia among the countries where Payoneer pays ([Smartcat](https://help.smartcat.com/payoneer/)). Also the fees for
  Bolivia, and any signed message to our API.

**Payoneer Checkout.** Ruled out: only for US and Hong Kong entities, with more than 20,000 USD a month
([Payoneer](https://www.payoneer.com/checkout/)).

**dLocal Go.** Hosted payments in Latin America.

- Verified: a company must be registered in a covered country, and Bolivia is one
  ([help](https://helpcenter.dlocalgo.com/en/articles/7240019-what-if-my-company-is-based-in-a-country-that-dlocal-go-does-not-cover)).
  It also registers individuals, without saying in which countries
  ([help](https://helpcenter.dlocalgo.com/en/articles/6960204-required-documentation)). It pays out in the currency of
  the seller's country, and buyers are in about 17 countries, not the US or Europe
  ([coverage](https://dlocalgo.com/en/coverage)). It offers webhooks ([API](https://dlocalgo.com/en/payment-api)).
- Fees in Bolivia, from a 2024 list: bank transfer 2.99% plus 13% tax on that fee, chargeback 5 USD, cards "coming
  soon" ([prices](https://dlocalgo.com/wp-content/uploads/2024/09/pricinglist.pdf)). The terms hold back 5% of sales as
  a deposit ([terms](https://dlocalgo.com/es/terms-and-conditions)).
- Not verified: whether that includes individuals in Bolivia, cards in Bolivia today, custom AI services
  (the terms do not name them), and how it signs its messages, because its API documentation could not be opened.

**Paddle.** Resells the product, and collects and files the sales tax ([pricing](https://www.paddle.com/pricing)).

- Verified: Bolivia is not on its
  [unsupported list](https://www.paddle.com/help/start/intro-to-paddle/which-countries-are-supported-by-paddle), and
  sole traders skip the
  [business check](https://www.paddle.com/help/start/account-verification/what-is-business-verification). Hosted
  checkout, and messages signed with HMAC-SHA256 and a timestamp
  ([docs](https://developer.paddle.com/webhooks/signature-verification)). 5% + 0.50 USD a sale
  ([pricing](https://www.paddle.com/pricing)), and 20 USD a chargeback, even when won
  ([help](https://www.paddle.com/help/manage/risk-prevention/understanding-chargebacks-with-paddle)). It pays out by
  Payoneer or bank wire ([help](https://www.paddle.com/help/manage/get-paid/is-there-a-fee-taken-for-payouts)).
- Doubtful: it says no to businesses whose main offer is human services
  ([rules](https://www.paddle.com/help/start/intro-to-paddle/what-am-i-not-allowed-to-sell-on-paddle)).
- Conflicts with "no refunds of any kind": its buyer terms give a refund or replacement when delivery fails, and EU and
  UK consumers 14 days to withdraw ([buyer terms](https://www.paddle.com/legal/buyer-terms)). Choosing it means that
  the owner accepts those exceptions.
- Not verified: whether a package configured for each customer counts as software, and payouts to Bolivia.

**Stripe.** Ruled out for a seller in Bolivia, which is not in its [country list](https://stripe.com/global). A US
company through [Atlas](https://docs.stripe.com/atlas) can be started "from anywhere in the world". Its cost and taxes
were not studied.

**PayPal.** Not usable until PayPal says otherwise. The only page found that names Bolivia says that it can send
but not receive
([PayPal](https://www.paypal.com/mx/legalhub/paypal/residence-full?locale.x=en_MX)), but it is dated 2015. The Bolivian
[fee page](https://www.paypal.com/bo/webapps/mpp/merchant-fees?locale.x=en_BO) lists sales fees for "all other
markets" (4.40% plus a fixed fee for international sales) and does not name Bolivia.

**BNB, QR.** For customers with a Bolivian bank only.

- Verified: the bank's API creates a QR, with examples in bolivianos, and answers whether it was used
  ([BNB](https://www.bnb.com.bo/PortalBNB/Api/Sandbox)).
- Not verified: whether an individual can have it, and the fee. A vendor of connectors says that it needs an agreement
  with the bank, and that BNB can notify payments ([Iterasoft](https://www.iterasoft.io/knowledge/article/306)); the
  bank's page does not mention notifications.

No provider is verified to give a seller in Bolivia, individual or company, card payments from any country with
an automatic, signed confirmation. Building for one now would be a guess.

## Decision

**Start with Payoneer payment requests that the owner sends and confirms by hand.** The rest of the system does not
know who confirmed a payment, so an automatic provider replaces that one step later. At the maximum card fee, before
withdrawal, 690 USD costs about 28, 1,090 about 44 and 550 about 22.

**Automatic provider, later.** Paddle if it accepts in writing and the owner accepts its refund terms, because its
signed messages are documented and it handles the sales tax. Otherwise dLocal Go for Bolivia and the region, next to
Payoneer. BNB if dLocal Go refuses. A US company with Stripe only if sales justify paying an accountant.

### Smallest version that takes real money: no code

1. The customer asks for a package in the contact form that exists.
2. The owner answers in writing with the package, price, terms and privacy text. The customer accepts by replying,
   and confirms that they buy as a business or professional, because Payoneer does not take consumers.
3. The owner sends one payment request, with an order number and the exact amount.
4. When the owner's Payoneer balance shows the money, the owner sends the
   [onboarding form](../delivery/onboarding-form.md). An email or a screenshot from the customer is not proof.

It needs Payoneer's answer, reviewed terms and a privacy text. The first sales can happen here while the rest is
built. Stages A to C below meet the acceptance criteria of the issue, except the signed confirmation, which arrives
with stage D.

### Orders

The site creates an order and does not embed Payoneer as a checkout. `POST /api/orders` takes `packageId`,
`shownPrice`, `language`, `name`, `email`, `businessName`, `country`, `isBusiness` and `termsVersion`.

- 201 returns `orderId` and a `statusToken`. 400 `invalid`; 409 `price_changed` or `terms_changed`, so the page
  shows the new one and asks again; 409 `orders_full` when the open orders reach the limit that the owner sets; 429
  `too_many`.
- `shownPrice` only detects a stale page. The amount to charge is always the server's: the terms of
  `package-catalog.ts` move to one JSON file that the web build imports and the API embeds. The order keeps a copy of
  price, currency, delivery days and terms version, so a later change does not alter it.
- `GET /api/orders/status`, with the token in a header, returns state, package and price, and no personal data.

| State             | Enters when                             | Leaves to                                                  |
| ----------------- | --------------------------------------- | ---------------------------------------------------------- |
| `AwaitingPayment` | The order is created                    | `Paid`, or `Closed` after 14 days (proposal)               |
| `Paid`            | A payment is confirmed                  | `FormSent`, or `Closed` at day 30 if no form was ever sent |
| `FormSent`        | The customer sends the form             | `InProgress`, or `NeedsInfo` if something is missing       |
| `NeedsInfo`       | The owner asks for what is missing      | `FormSent`. Never closed by date                           |
| `InProgress`      | The owner accepts the form. Work starts | `Delivered`                                                |
| `Delivered`       | The delivery is accepted                | -                                                          |

A chargeback is a mark on the order, not a state: work and links stop, and the previous state is kept. A payment for
a closed order, or whose amount is not the expected one, is stored as `NeedsReview` and never opens the form by itself.
Payoneer requests [do not expire](https://payoneer.custhelp.com/app/answers/detail/a_id/12280/), so the owner cancels
the request when an order closes.

**Pause when something is missing (proposal for the owner).** `docs/context/business.md` closes an order with "no
onboarding form after 30 days". It does not say what happens to a customer who sent one that was incomplete. The
proposal: the first sent form ends the 30 days for good.

- In `NeedsInfo` the customer gets an email that says what is missing, and the form opens again with their answers.
- There is one reminder after 3 days. After 30 days without an answer the owner gets a notice and decides; the order
  stays paid and open, and nothing closes it by date.
- Work and delivery days have not started, because they count from acceptance.
- A saved draft that was never sent does not count as a form. The day 3 reminder says so.

**Payment in bolivianos.** A customer who pays through BNB pays the same amount in Bs, at the official rate of the
Banco Central de Bolivia (BCB) of the payment day, as `business.md` says. The order stays in USD. The confirmation also
carries the amount in Bs, the rate and its date, and the API checks that the amount is the USD price at that rate,
rounded to the cent. The day is the one in Bolivia, and a QR expires at the end of it, because the rate can change.
The owner enters the rate while confirmations are by hand.

The customer sees an estimated delivery date on sending the form. The acceptance email has the final one, because the
days count from acceptance.

### Confirmations

One method owns the change: `OrderPaymentService.ConfirmAsync(PaymentConfirmation)`, with provider, provider payment
id, order, amount, currency, time and, for bolivianos, the rate and its date. It has two callers:

- **By hand (now).** `POST /api/owner/orders/{id}/payments`, open only to a Microsoft Entra role that the owner holds,
  called by a small script with the owner's Azure sign-in. There is no admin page and no password. Editing the table by
  hand would skip the amount check and the email.
- **Provider (later).** `POST /api/payments/{provider}/notifications`. It limits the body to 64 KB, checks the
  signature over the raw bytes in constant time, and the timestamp when there is one. A bad signature gets 401 and
  changes nothing. It then asks the provider's API for the payment and uses that answer, not the message. It answers
  200 only once the result is stored, and 500 otherwise, so that the provider retries. A provider that does not sign
  does not meet the issue: its message could only be a hint to ask its API.

Repeats are safe by construction in Table Storage:

1. Claim the payment: insert a row keyed by provider and payment id that names the order. If it exists for another
   order, refuse. If it exists for the same one, continue, which also repairs a crash between the two steps.
2. In one transaction in the order's partition: change the order with its ETag, insert the payment, insert the
   email to send. All or none
   ([Microsoft](https://learn.microsoft.com/en-us/rest/api/storageservices/performing-entity-group-transactions)).
   A repeat finds the payment row and answers as the first time.

The return of the browser never changes an order. The page shows the stored state and how to try again.

### Private link

- 32 random bytes from the system's cryptographic generator. Only its SHA-256 is stored, except in the pending
  email, whose text is deleted once sent.
- The token travels after `#`, so it stays out of server logs and the `Referer` header. The page removes it from the
  address bar and sends it in a header. The page has `noindex` and no third-party scripts.
- It opens one order's form and nothing else, until 30 days after payment. After the form is sent it is read-only.
  Asking for what is missing sends a new link, which lasts until the customer answers or the owner withdraws it.
- Unknown, expired and withdrawn links get the same 404, and a rate limit. The page offers the contact form.
- A lost link is replaced only by email to the address of the order, never on the page. The old one stops working.

### Onboarding form and files

`PUT` saves a draft (at most 200 KB, with an ETag so that two tabs do not overwrite each other) and a separate `POST`
sends it. The API checks the required answers of that package. The form says not to write passwords, keys or card
numbers, and to remove other people's data from sample documents.

- Files go through the API, not straight to storage: a shared access signature lets its holder upload something huge,
  and Microsoft's page names no way to cap the size ([Microsoft](https://learn.microsoft.com/en-us/azure/storage/common/storage-sas-overview)).
- Proposal: at most 25 files, 10 MB each and 50 MB in total. "Document reading" needs 20 samples.
- PDF, DOCX, XLSX, CSV, TXT, JPG and PNG, checked by extension and by content. No macros, archives, HTML or SVG.
- Random names in a private container; the original name is only data. The API never serves a file back.
- There is no malware scan at first: the owner opens files in a protected view, never on a server.

### Storage, notices and email

- **A second storage account** for orders, as ADR 5 asks, with Entra access only. The contact alert stays as it is.
  Orders do not get an alert of that kind, because each one writes several rows.
- **Email provider: Resend**, behind `IEmailSender`. Free up to 3,000 a month and 100 a day
  ([pricing](https://resend.com/pricing.md)). Azure Communication Services Email is closed to new customers since
  2026-10-23 (ADR 5) and stops on 2028-09-30 ([copy of the notice](https://mc.merill.net/message/AZ557117)). Resend
  needs a **custom domain**, which the site does not have yet, and one key, in Key Vault and read with the managed
  identity.
- **Pending emails are rows** written in the transaction above. A background service sends them with the idempotency
  key `order:kind`. Resend drops repeats for [24 hours](https://resend.com/docs/dashboard/emails/idempotency-keys),
  so after 23 hours without success it stops and logs an error instead of risking a second email.
- The same service sends the reminder at day 3, closes orders and deletes old data. Each kind of email has a fixed row
  key, so it is sent once. It needs an app that does not sleep: prod uses B1, dev does not.
- The owner's notices carry the order number and the event, nothing about the customer. So do the logs.

### Chargebacks

Payoneer holds the merchant responsible, and takes the amount plus a fee when nobody answers
([general guide](https://www.payoneer.com/resources/how-to-use-payoneer/credit-card-chargebacks-everything-merchants-need-to-know/),
which does not name payment requests). "No refunds" does not prevent this. The order keeps the evidence: terms version
and time of acceptance, what was bought, payment reference, when the form was sent and accepted, and the delivery.
When one arrives, the owner marks the order, stops work and answers with that evidence. A lost one closes the order.
A payment made twice by mistake is an open legal question, not something the code decides.

### Retention

Proposal, for the owner and the lawyer to approve before the first order:

| Data                                         | Kept until                                                                                                    |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Unpaid order                                 | 30 days after it closes                                                                                       |
| Form answers and files                       | 90 days after delivery, or 30 after the order closes                                                          |
| Paid order, acceptance and payment reference | As long as tax law requires; until the lawyer answers, nothing is deleted                                     |
| Data at Resend                               | 30 days on its free plan ([pricing](https://resend.com/pricing.md)). Emails have the link but no form answers |

A customer can ask in writing to delete earlier what the law does not require. The privacy text names Microsoft,
Resend and the payment provider.

## Order of work

Each numbered line is one ticket and one pull request. The API deploys before the web.

| Stage                 | Ticket                                                                           | Needs                     |
| --------------------- | -------------------------------------------------------------------------------- | ------------------------- |
| 0. Sell by hand       | 1. Terms and privacy pages, with a version, in three languages                   | Legal review              |
|                       | 2. Runbook: payment request, proof of payment, chargeback, order numbers         | Payoneer's answer         |
| A. Orders on the site | 3. Package terms in one JSON file for web and API                                | -                         |
|                       | 4. Infrastructure: orders storage account, Key Vault, roles                      | Wider deployment identity |
|                       | 5. API: create an order, server price, state query, in-memory store              | 3, 4                      |
|                       | 6. API: pending emails, `IEmailSender`, Resend                                   | 4, domain                 |
|                       | 7. API: `ConfirmAsync`, owner endpoint and script, chargeback mark               | 5, 6                      |
|                       | 8. Web: summary, terms, order and state pages, for the enquiry agent             | 1, 5                      |
| B. Onboarding form    | 9. API: private links, drafts, sending and owner acceptance                      | 7                         |
|                       | 10. API: files and their limits                                                  | 9                         |
|                       | 11. Web: the form, for the enquiry agent                                         | 9, 10                     |
| C. Care of orders     | 12. API: reminders, closing, pause and deletion by date                          | 9, retention approved     |
|                       | 13. The other two packages                                                       | 11                        |
| D. Automatic payment  | 14. `IPaymentProvider`, signed notifications and redirect to the provider's page | A provider's written yes  |

- Stage 0 does not wait for stage A. `IPaymentProvider` waits for stage D, when there is a second implementation.
- Orders on the site stay off in prod until tickets 1 to 12 are live, so that nobody pays and finds no form or reminder.
- Tickets 3 and 5 add the price file and the new API folders to the sensitive paths of `merge-bot.yml`.
- Tests cover each criterion of the issue: repeated and simultaneous confirmations, bad signature, wrong amount, a
  crash between the two steps, expired link, oversized or disguised file, and a
  form sent back that passes day 30 without closing.

Where each acceptance criterion of the issue is met:

| Criterion                                                                    | Tickets                                          |
| ---------------------------------------------------------------------------- | ------------------------------------------------ |
| 1. Total, currency, terms and refund rule before paying, and must accept     | 1, 5, 8                                          |
| 2. A price changed in the browser: the server's is charged                   | 3, 5                                             |
| 3. A valid confirmation, once or repeated: one paid order and one email      | 6, 7; signed by the provider in 14               |
| 4. An invalid signature is rejected and no order changes                     | 14                                               |
| 5. Failed, cancelled or pending payment: real state, and how to try again    | 5, 8; failures reported by the provider in 14    |
| 6. Private link: fill in, leave, continue; unknown or expired shows nothing  | 9, 10, 11                                        |
| 7. Form sent: delivery date, and a notice to the owner without customer data | 11 for the date; 6 and 9 for the notice          |
| 8. Paid and no form after three days: one reminder                           | 12                                               |
| 9. Keyboard, screen reader and 375px wide screen, in every step on our site  | 1, 8 and 11, each checked by hand and with tests |

## Alternatives

- **Integrate an automatic provider first.** Meets the issue at once, but no provider is confirmed, and the work is
  lost if it refuses.
- **Paddle first.** The best technical fit, but selling a possible human service there risks a closed account with
  money inside. A written yes removes that risk.
- **US company with Stripe.** Automatic card payments, but it is hard to undo and adds the duties of a US company.
- **SQL database for orders.** Easier queries, but more cost and upkeep. A transaction per order is enough.
- **Confirm by editing the table in the portal.** No endpoint to build, but no checks and no email.
- **Signed links with nothing stored.** One row less, but a key to protect and no way to withdraw one link.
- **Email through a Microsoft 365 mailbox.** No new processor, but a mailbox to pay for and wide permission over it.

## Consequences

- Real sales can start before any code, if Payoneer and the lawyer agree.
- Until stage D a customer waits for the owner twice: for the request and for the confirmation. The page must say so.
- Nobody buys as a consumer while Payoneer is the provider.
- New costs: the domain, a second storage account and Key Vault. Tickets 4 and 6 check their prices.
- Payoneer may limit or close an account, so the owner should not keep a large balance there.
- Changing provider later touches one endpoint and one adapter, not orders, links or forms.
- The deployment identities can grant only the roles listed in `docs/manual-steps.md`, so ticket 4 needs the owner.
- Monthly support stays by hand: one payment request a month, in advance.

## What only the owner can do, in order

1. Decide who sells, an individual or a company, and from which country. Tell the providers, not this repository.
2. **Payoneer.** Check that "Request a payment" is in the account, or open one, and send the enquiry in the pull
   request of this ADR: is this business accepted, can customers in Bolivia and abroad pay by card, is there a minimum
   received first, and what are the chargeback and withdrawal fees?
3. **A lawyer and an accountant.** Are the no-refund terms valid, also when we cannot deliver or a
   customer pays twice? Which invoice and taxes apply in each country where we sell? How long must orders be kept?
4. Approve this ADR and its proposals: 14 days to pay, the pause when a form is incomplete, file limits and retention.
   Set how many orders can be open at a time.
5. With 1 to 4 done, sell the first package by hand.
6. Buy the domain. Then create the Resend account and verify the domain.
7. **Paddle**, in writing: is a fixed-price AI agent, configured for each customer, a software product under its
   rules? Can the seller, given its country and legal form, sell and be paid?
8. **dLocal Go**, in writing: does it register the seller, accept this business, take cards and from which
   countries, sign its notifications, and pay out in which currency?
9. **BNB**, only if dLocal Go says no: can this seller use the QR API, at what fee, and does it notify payments?
