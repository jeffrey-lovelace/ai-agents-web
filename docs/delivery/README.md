# Delivery base

How to deliver each package in the hours its price assumes. Prices and delivery days are in
`web/src/app/core/pricing/package-catalog.ts`, scope in `docs/context/business.md`, and what is not decided in
[open-decisions.md](open-decisions.md).

| Package          | Form                                                                  | Instructions, tests, handover                           |
| ---------------- | --------------------------------------------------------------------- | ------------------------------------------------------- |
| Enquiry agent    | [onboarding-form.md](onboarding-form.md)                              | The templates in the steps below                        |
| Appointment      | Also [onboarding-form-appointment.md](onboarding-form-appointment.md) | Also [delivery-appointment.md](delivery-appointment.md) |
| Document reading | [onboarding-form-documents.md](onboarding-form-documents.md)          | [delivery-documents.md](delivery-documents.md)          |

Every package is tried in [test mode](test-mode.md) before the second half.

Follow the steps in order. The time boxes below are the enquiry agent's, the 10 hours of
`docs/business/pricing-study.md` section 3 (18 the first time).

This repository is public. Never write customer data, filled forms, phone numbers, keys or conversations in
it. Keep each customer's folder outside the repository, named by order number only.

| Step                                   | Time box    | Template or checklist                                            | Done when                                                                |
| -------------------------------------- | ----------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------ |
| 1. Onboarding form                     | 0 (waiting) | [onboarding-form.md](onboarding-form.md)                         | The customer sent every required answer. Delivery days count from here   |
| 2. Accounts and Meta verification      | 3 h         | Section "Accounts" of the form                                   | WhatsApp number and AI provider accounts exist in the customer's name    |
| 3. Information intake and instructions | 2 h         | [agent-instructions-template.md](agent-instructions-template.md) | Every placeholder is filled from the customer's own information          |
| 4. Configuration in test mode          | 2 h         | [test-mode.md](test-mode.md), template section "Configuration"   | The agent answers on the test channel only                               |
| 5. Test set and fixes                  | 2 h         | [test-set.md](test-set.md)                                       | Pass rule met, results written outside the repository                    |
| 6. Customer test and second half       | 0 (waiting) | [test-mode.md](test-mode.md)                                     | Accepted, or 7 days with no defect, and the second half received         |
| 7. Activation and handover             | 1 h         | [handover-checklist.md](handover-checklist.md)                   | Real channel connected, every box checked, customer told how to reach us |

## Rules for every order

- Scope is the package, as its form says. What is outside it is not done: say so in writing and suggest another
  package if one fits; never quote a custom price.
- Two rounds of changes within the scope, then 7 days to report defects. With no report, the delivery is accepted.
- The customer pays the AI provider, and Meta for WhatsApp, directly. Accounts are in their name. We never hold their card.
- The first half is paid before the form is sent. The customer tries the agent in test mode, without their
  customers. The second half is paid when they accept, or after 7 days with no defect reported: only then
  activate the agent. The included month starts that day.
- The customer has 30 days to send the form. One reminder at day 3. At day 30 with no answer the order is
  closed and what was paid is not refunded (`ONBOARDING_FORM_DAYS`).
- Stop and tell the owner when a step passes twice its time box: the price assumes those hours. The first
  delivery (planned 18 h, not 10) is exempt, but its hours are logged.

## Samples and keys

_(Decided by the lead, 2026-12-31.)_

- Samples and documents go in a folder the customer shares with our business account, never as attachments:
  one place to control and remove access, at no cost.
- No customer key is received before the key page of #75 exists. After that, only through its one-time link.

## What to build, in order

_(Decided by the lead, 2026-12-31.)_ Aimed at the first sale.

1. The rest of #75, in its order: deployment, test set and cost, key page, website chat, states, records. The
   first sale cannot be delivered without them.
2. WhatsApp for the enquiry agent: the channel buyers ask about, and the appointment agent also uses it.
3. Appointments: the highest price, built on the two above.
4. Documents: independent of them, and the lowest price.
5. Owner panel (#64): saves our time once there are customers.
6. Checkout (#16): the first orders can be taken in writing.

Until a channel or package is built and tested, accept no order that needs it: today that leaves the enquiry
agent on web chat, so nothing is sold that cannot be delivered in time.

## Hours log

After each delivery, add one line to the "Hours log" in `docs/business/pricing-study.md` with planned and real
hours per step. After the first five lines, review the prices. The first delivery is the test of these
templates: fix them in the same pull request that records its hours.
