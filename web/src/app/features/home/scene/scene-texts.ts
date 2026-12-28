import { DEMO_CHAT_CONTENT } from '../../../content/demo-chat-content';
import { HOME_CONTENT } from '../../../content/home-content';
import { DEMO_DAYS, DEMO_SLOTS } from '../../../core/demo/demo-week';
import { SceneLabels, ScenePalette } from './scene-contract';

const DAYS_IN_ROW = 3;

/** The free times of the demo week as the calendar shows them: two times of three days, then the rest. */
function calendarSlots(): SceneLabels['slots'] {
  const rows = [0, DAYS_IN_ROW].flatMap((from) =>
    [0, 1].map((turn) =>
      DEMO_DAYS.slice(from, from + DAYS_IN_ROW).map((day) => {
        const id = DEMO_SLOTS.filter((slot) => slot.startsWith(`${day}-`))[turn];
        return { day: DEMO_CHAT_CONTENT.calendar.days[day], time: id.slice(day.length + 1) };
      }),
    ),
  );
  return rows.flat();
}

/** A `|` in a text breaks its line. */
export function sceneLabels(): SceneLabels {
  const { scene, invoice } = HOME_CONTENT;
  return {
    chat: scene.chat.map((message) => message.split('|')),
    slots: calendarSlots(),
    invoiceTitle: scene.invoiceTitle,
    invoiceTotal: invoice.total,
    cells: [
      { label: invoice.supplierLabel, value: invoice.supplier },
      { label: invoice.dateLabel, value: invoice.date },
      { label: invoice.totalLabel, value: invoice.total },
    ],
  };
}

export function scenePalette(styles: CSSStyleDeclaration): ScenePalette {
  const color = (name: string) => styles.getPropertyValue(`--color-${name}`).trim();
  return {
    pine: color('pine-900'),
    bubble: color('pine-400'),
    glow: color('mint-300'),
    tape: color('tape-400'),
    ink: color('ink'),
    slate: color('slate'),
    line: color('line'),
    chalk: color('chalk'),
    white: color('white'),
  };
}
