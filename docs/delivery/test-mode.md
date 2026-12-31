# Test mode

The customer tries the agent before paying the second half, and their own customers cannot reach it. Test bookings
are invented, and the documents are the customer's samples. Their live channel, calendar, folder and sheet are
not touched.

## Where each package is tested

| Package                  | Test mode                                                                                     |
| ------------------------ | --------------------------------------------------------------------------------------------- |
| Enquiry agent, WhatsApp  | Meta's test number. Only the phones we register as recipients, the customer's and ours        |
| Enquiry agent, web chat  | A private chat page of ours: password, not linked anywhere, not indexed                       |
| Appointment agent        | As above for the channel, plus a new empty test calendar in the customer's account            |
| Document reading         | A test folder and a copy of the sheet, with the same columns. The samples are put in the folder |

## Steps

1. Create the test channel, calendar, or folder and sheet. The customer shares them with our business account.
2. Run [the test set](test-set.md) there, plus the additions of the package. Fix until it passes.
3. Send the customer the test number or page and password, or the folder. Say the date on which the 7 days end.
4. A defect is reported in writing: fix it, within the two rounds of changes.
5. They accept, or 7 days pass with no defect reported: ask for the second half.
6. Only when it is received: connect the real channel, calendar, folder and sheet, activate the agent and try
   one case on each. The included month starts that day.
7. Remove the test data, access and password.

If the second half is not paid, nothing real is ever connected and the agent is not activated. The first half is
not returned. Close the test channel and remove our access.

## Before the first sale

Check with Meta:

- [ ] A test number may be used for a customer's test: how many recipients it allows (we expect only a few),
      what limits and expiry it has, and in whose Meta account it is created.
- [ ] Moving from the test number to the customer's own number, including one in the WhatsApp Business app.

If Meta does not allow it, test the WhatsApp packages on the private chat page and say that WhatsApp itself is
tried at activation.

Build and test (the page with a password runs only on our computer: see `AGENTS.md`):

- [ ] The private chat page with a password.
- [ ] Changing an agent from the test channel, calendar, folder and sheet to the real ones by configuration only.
