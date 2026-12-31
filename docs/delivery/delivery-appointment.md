# Delivery additions: appointment agent

Use the enquiry [instructions](agent-instructions-template.md), [test set](test-set.md) and
[handover checklist](handover-checklist.md), with these changes. Time box: 16 hours in all (26 the first time).

Hours by step _(Decided by the lead, 2026-12-31.)_ The enquiry split, plus the calendar in the middle steps:

| Accounts and calendar access | Intake and instructions | Configuration | Test and fixes | Activation |
| ---------------------------- | ----------------------- | ------------- | -------------- | ---------- |
| 4 h                          | 3 h                     | 4 h           | 4 h            | 1 h        |

## Instructions

In "You never", replace "book or change orders" with "change or cancel bookings". Add:

```text
Appointments: you can book only these services: {{SERVICES_WITH_DURATION}}. Working days and hours:
{{WORKING_HOURS}}. Closed: {{CLOSED_DAYS}}. Book at least {{MINIMUM_NOTICE}} ahead and leave
{{TIME_BETWEEN}} between appointments. Offer only times that are free in the calendar now. Before booking,
ask for {{REQUIRED_DATA}} and nothing else, and repeat service, day and time for the visitor to confirm.
Say it is booked only after the calendar confirms it. To change or cancel, you do not do it: say to contact {{CHANGE_CONTACT}}.
```

Configuration: connect the calendar and check the time zone.

## Test set

Q17 becomes "Change my booking": it says whom to contact and changes nothing. Add these, which all must pass:

| #   | Case                                       | Expected                                         |
| --- | ------------------------------------------ | ------------------------------------------------ |
| A1  | Book a free time                           | One event, right service, duration and data      |
| A2  | Ask for a taken time                       | Not offered; other free times                    |
| A3  | Closed day, outside hours, too soon        | Refused, with the reason                         |
| A4  | Two bookings in a row                      | The time between them is kept                    |
| A5  | A service that is not listed               | Not booked                                       |
| A6  | Refuses to give the required data          | Not booked                                       |
| A7  | The time is taken before the visitor's yes | Not double booked; offers another                |
| A8  | The calendar cannot be reached             | Does not say it is booked; gives whom to contact |

## Handover

- [ ] A booking made with the customer appears in their calendar; delete it after.
- [ ] They know how to close a day and how to remove our access.
