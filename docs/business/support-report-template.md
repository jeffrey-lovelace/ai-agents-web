# Monthly support report: template

Sent in writing to each support plan customer in the first 5 days of the month, for the month that ended. It
takes under 15 minutes. Start manual: automate only after three customers have the plan.

Rules:

- Counts and topics only. Never copy the text of a conversation, a name, an email or a phone number of the
  customer's own customers. Group questions into short topics ("holiday opening hours").
- The hours of changes come from what was logged for that customer. The plan includes
  `MONTHLY_SUPPORT.includedChangeHours` in `web/src/app/core/pricing/package-catalog.ts`.
- Do not store the finished report in this repository: it is customer data.

## Steps

1. Count the conversations the agent handled in the month, from the hosting dashboard.
2. List the questions it could not answer, as topics, with how many times each came up.
3. List the changes made, and the hours used out of the hours included.
4. Pick one improvement that would remove the most unanswered questions.
5. Send the text below by email.

## Text

Subject: Support report, `<month>`

Conversations handled: `<number>`

Questions the agent could not answer: `<topic (times)>, <topic (times)>`

Changes made: `<short list, or none>`

Change hours used: `<hours>` of `<included hours>`

Suggested improvement: `<one sentence>`

If you want the report to include something else or leave something out, reply to this email. To cancel, use the contact form
with the reason "Help with my agent" and say so: support and the agent continue until the end of the month already paid, and we tell
you `MONTHLY_SUPPORT.stopNoticeDays` days before the agent stops.
