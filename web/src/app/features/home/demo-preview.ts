import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DEMO_CHAT_CONTENT } from '../../content/demo-chat-content';
import { HOME_CONTENT } from '../../content/home-content';
import { DemoQuestionStore } from '../../core/demo-question/demo-question-store';
import { PageLinkPipe } from '../../core/i18n/page-link';
import { Button } from '../../shared/ui/button/button';
import { Icon } from '../../shared/ui/icon/icon';
import { demoCalendar } from '../demos/demo-week';

/** The slot that the recorded conversation ends up booking. */
const BOOKED_SLOT = 'wed-09:00';
/** The days that the agent offers in the recorded conversation. */
const OFFERED_DAYS = ['tue', 'wed', 'fri'];
/** The visitor's choice and the confirmation: the end of the recorded conversation. */
const SHOWN_MESSAGES = 2;

/**
 * The end of the recorded demo conversation beside the agenda it changed, and questions to try. It is
 * static: the live agent costs money for each message, so only the demo page calls it, when the visitor
 * sends a message there.
 */
@Component({
  selector: 'app-demo-preview',
  imports: [Button, Icon, PageLinkPipe, RouterLink],
  template: `
    <figure>
      <figcaption>
        <strong>{{ text.business }}</strong>
        <span>{{ demo.recordedLabel }}</span>
      </figcaption>
      <ol class="messages">
        @for (message of messages; track $index) {
          <li [class.visitor]="message.fromVisitor">
            <span class="visually-hidden"
              >{{ message.fromVisitor ? demo.visitorName : demo.agentName }}: </span
            >{{ message.text }}
          </li>
        }
      </ol>
      <ul class="agenda" [attr.aria-label]="demo.calendar.heading">
        @for (day of days; track day.day) {
          <li>
            <span class="day">{{ demo.calendar.days[day.day] }}</span>
            <ul>
              @for (slot of day.slots; track slot.id) {
                <li [class.booked]="slot.booked">
                  {{ slot.time }}
                  @if (slot.booked) {
                    <app-icon name="calendar-check" />
                    <span class="visually-hidden">{{ demo.calendar.booked }}</span>
                  } @else {
                    <span class="visually-hidden">{{ demo.calendar.free }}</span>
                  }
                </li>
              }
            </ul>
          </li>
        }
      </ul>
    </figure>
    <div class="try">
      <p>{{ text.tryHeading }}</p>
      <ul>
        @for (question of questions; track question) {
          <li>
            <a class="question" [routerLink]="'demos' | pageLink" (click)="choose(question)">{{
              question
            }}</a>
          </li>
        }
      </ul>
      <a appButton [routerLink]="'demos' | pageLink">{{ text.tryLink }}</a>
      <p class="note">{{ text.tryNote }}</p>
    </div>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      max-width: 30rem;
      justify-self: center;
      overflow: hidden;
      border-radius: var(--radius-bubble);
      background: var(--surface);
      color: var(--text);
      font-size: var(--text-sm);
      line-height: 1.45;
    }

    figure {
      margin: 0;
    }

    figcaption {
      display: grid;
      padding: var(--space-3) var(--space-4);
      background: var(--color-pine-700);
      color: var(--color-white);
    }

    figcaption span {
      color: var(--color-pine-100);
      font-size: var(--text-xs);
    }

    .messages {
      display: grid;
      gap: var(--space-2);
      padding: var(--space-3) var(--space-4);
    }

    .messages li {
      justify-self: start;
      max-width: 88%;
      padding: var(--space-2) var(--space-3);
      border: 1px solid var(--color-line);
      border-radius: var(--radius-bubble);
      border-bottom-left-radius: var(--radius);
    }

    .messages .visitor {
      justify-self: end;
      border-color: var(--color-pine-100);
      border-bottom-left-radius: var(--radius-bubble);
      border-bottom-right-radius: var(--radius);
      background: var(--color-pine-100);
    }

    .agenda {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: var(--space-2);
      padding: var(--space-3) var(--space-4);
      border-block: 1px solid var(--color-line);
      background: var(--surface-muted);
      font-variant-numeric: tabular-nums;
      text-align: center;
    }

    .day {
      display: block;
      margin-bottom: var(--space-1);
      font-weight: 680;
    }

    .agenda ul {
      display: grid;
      gap: var(--space-1);
    }

    .agenda li li {
      --icon-size: 1rem;

      display: flex;
      gap: var(--space-1);
      align-items: center;
      justify-content: center;
      min-height: 1.75rem;
      border: 1px solid var(--color-line);
      border-radius: var(--radius);
      background: var(--surface);
      color: var(--text-muted);
    }

    /* Yellow marks what the agent did. */
    .agenda li li.booked {
      border-color: var(--color-tape-400);
      background: var(--color-tape-400);
      color: var(--color-ink);
      font-weight: 680;
    }

    .try {
      display: grid;
      gap: var(--space-2);
      padding: var(--space-4);
    }

    .try > p:first-child {
      font-weight: 680;
    }

    .try ul {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
      margin-bottom: var(--space-2);
    }

    .question {
      display: inline-flex;
      align-items: center;
      min-height: 2.75rem;
      padding: var(--space-1) var(--space-3);
      line-height: 1.3;
      border: 1px solid var(--color-control);
      border-radius: var(--radius-bubble);
      text-decoration: none;
    }

    .question:hover {
      border-color: var(--action);
      background: var(--color-pine-100);
    }

    .question:active {
      transform: translateY(1px);
    }

    .note {
      color: var(--text-muted);
      text-align: center;
    }
  `,
})
export class DemoPreview {
  private readonly chosen = inject(DemoQuestionStore);
  protected readonly demo = DEMO_CHAT_CONTENT;
  protected readonly text = HOME_CONTENT.preview;
  protected readonly questions: readonly string[] = [
    DEMO_CHAT_CONTENT.suggestions[1],
    DEMO_CHAT_CONTENT.suggestions[0],
    HOME_CONTENT.preview.bookingQuestion,
  ];
  protected readonly messages = DEMO_CHAT_CONTENT.recorded.slice(-SHOWN_MESSAGES);
  protected readonly days = demoCalendar([BOOKED_SLOT]).filter((day) =>
    OFFERED_DAYS.includes(day.day),
  );

  protected choose(question: string): void {
    this.chosen.choose(question);
  }
}
