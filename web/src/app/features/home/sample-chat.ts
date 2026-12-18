import { Component } from '@angular/core';
import { HOME_CONTENT } from '../../content/home-content';

/** An invented chat, built in HTML so it costs no image and is read as a list of messages. */
@Component({
  selector: 'app-sample-chat',
  template: `
    <figure [attr.aria-label]="chat.label">
      <div class="head" aria-hidden="true">
        <span class="avatar"></span>
        <span class="business">{{ chat.business }}</span>
        <span class="badge">{{ chat.badge }}</span>
      </div>
      <ol>
        <li class="customer">
          <span class="visually-hidden">{{ chat.customerLabel }}: </span>{{ chat.customerAsks }}
        </li>
        <li class="agent">
          <span class="visually-hidden">{{ chat.agentLabel }}: </span>{{ chat.agentOffers }}
          <ul class="slots">
            <li>{{ chat.firstSlot }}</li>
            <li>{{ chat.secondSlot }}</li>
          </ul>
        </li>
        <li class="customer">
          <span class="visually-hidden">{{ chat.customerLabel }}: </span>{{ chat.customerChooses }}
        </li>
        <li class="agent">
          <span class="visually-hidden">{{ chat.agentLabel }}: </span>{{ chat.agentConfirms }}
        </li>
      </ol>
    </figure>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      max-width: 24rem;
      justify-self: center;
    }

    figure {
      margin: 0;
      overflow: hidden;
      border: 1px solid var(--color-pine-500);
      border-radius: var(--radius-bubble);
      background: var(--surface-muted);
      color: var(--text);
      font-size: var(--text-sm);
      line-height: 1.45;
    }

    .head {
      display: flex;
      gap: var(--space-3);
      align-items: center;
      padding: var(--space-3) var(--space-4);
      background: var(--color-pine-700);
      color: var(--color-white);
      font-weight: 620;
    }

    .avatar {
      width: 2rem;
      height: 2rem;
      border-radius: 50%;
      background: var(--color-tape-400);
    }

    .badge {
      margin-left: auto;
      padding: 0 var(--space-2);
      border-radius: var(--radius);
      background: var(--color-tape-400);
      color: var(--color-ink);
      font-size: var(--text-xs);
    }

    ol {
      display: grid;
      gap: var(--space-3);
      padding: var(--space-4);
    }

    ol > li {
      display: grid;
      gap: var(--space-2);
      max-width: 85%;
      padding: var(--space-2) var(--space-3);
      border: 1px solid var(--color-line);
      border-radius: var(--radius-bubble);
      background: var(--surface);
    }

    ol > .customer {
      justify-self: end;
      border-color: var(--color-pine-100);
      border-bottom-right-radius: var(--radius);
      background: var(--color-pine-100);
    }

    ol > .agent {
      justify-self: start;
      border-bottom-left-radius: var(--radius);
    }

    /* Slots look like the quick replies of a chat, but are text: the example takes no clicks. */
    .slots {
      display: flex;
      gap: var(--space-2);
    }

    .slots li {
      padding: 0 var(--space-3);
      border: 1px solid var(--color-pine-700);
      border-radius: 999px;
      color: var(--color-pine-700);
      font-weight: 620;
    }
  `,
})
export class SampleChat {
  protected readonly chat = HOME_CONTENT.chat;
}
