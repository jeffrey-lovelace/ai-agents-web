# Monthly support report: template

Sent in writing to each support plan customer in the first 5 days of the month, for the month that ended. It
takes under 15 minutes. Start manual: automate only after three customers have the plan.

Rules:

- Counts and topics only. Never copy the text of a conversation, a name, an email or a phone number of the
  customer's own customers. Group questions into short topics ("holiday opening hours").
- The hours of changes come from what was logged for that customer. The plan includes
  1 hour a month.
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

If you want the report to include something else or leave something out, reply to this email. You can cancel
any time with the contact form and the reason "Help with my agent". Support is paid monthly in advance and is
not refundable. The month already paid runs to its end, and then the agent stops. We confirm the date by email.

The included first month needs its own email, 15 days before it ends, because this report would come too late: "Your
included month ends on `<date>`. If you do not continue with support, the agent stops that day."

The 1 hour and the 15 days come from `MONTHLY_SUPPORT` in `web/src/app/core/pricing/package-catalog.ts`: change
this text with them.
