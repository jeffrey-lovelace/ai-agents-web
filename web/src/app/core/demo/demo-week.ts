/** Days of the sample week, as the API writes them in a slot identifier such as `tue-10:30`. */
export const DEMO_DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;

export type DemoDay = (typeof DEMO_DAYS)[number];

/** The free times of the invented clinic at the start of every conversation, within its opening hours. */
export const DEMO_SLOTS: readonly string[] = [
  'mon-09:00',
  'mon-11:30',
  'tue-10:30',
  'tue-16:00',
  'wed-09:00',
  'wed-17:30',
  'thu-12:00',
  'thu-18:00',
  'fri-08:30',
  'fri-15:00',
  'sat-09:30',
  'sat-11:00',
];

export interface DemoSlot {
  readonly id: string;
  readonly time: string;
  readonly booked: boolean;
}

export interface DemoCalendarDay {
  readonly day: DemoDay;
  readonly slots: readonly DemoSlot[];
}

/** The sample week grouped by day, with the slots this conversation booked. */
export function demoCalendar(booked: readonly string[]): readonly DemoCalendarDay[] {
  return DEMO_DAYS.map((day) => ({
    day,
    slots: DEMO_SLOTS.filter((id) => id.startsWith(`${day}-`)).map((id) => ({
      id,
      time: id.slice(day.length + 1),
      booked: booked.includes(id),
    })),
  }));
}
