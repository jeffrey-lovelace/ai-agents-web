import { DemoQuestionStore } from '../../core/demo-question/demo-question-store';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { DEMO_CHAT_CONTENT } from '../../content/demo-chat-content';
import { DemoDay, demoCalendar } from '../../core/demo/demo-week';
import { FORM_LOADING_TEXT } from '../../content/form-loading';
import { PageLinkPipe } from '../../core/i18n/page-link';
import { Alert } from '../../shared/ui/alert/alert';
import { Button } from '../../shared/ui/button/button';
import { Icon } from '../../shared/ui/icon/icon';
import { DemoApi } from './demo-api';
import {
  DemoConversation,
  DemoFailure,
  MAX_VISITOR_MESSAGES,
  MAX_VISITOR_TEXT_LENGTH,
} from './demo-conversation';
import { PrivacyLink } from '../../shared/ui/privacy-link/privacy-link';

/** The live demo agent: a chat with an invented dental clinic and its sample week (issue 15). */

@Component({
  selector: 'app-demo-chat',
  imports: [PrivacyLink, Alert, Button, Icon, PageLinkPipe, RouterLink],
  templateUrl: './demo-chat.html',
  styleUrl: './demo-chat.css',
})
export class DemoChat {
  private readonly api = inject(DemoApi);
  private readonly injector = inject(Injector);
  private readonly log = viewChild<ElementRef<HTMLElement>>('log');
  private readonly outcome = viewChild<ElementRef<HTMLElement>>('outcome');
  private readonly restartButton = viewChild<ElementRef<HTMLElement>>('restartButton');
  private readonly notice = viewChild<ElementRef<HTMLElement>>('notice');
  private readonly field = viewChild<ElementRef<HTMLTextAreaElement>>('field');
  private pending?: Subscription;
  private landing?: ReturnType<typeof setTimeout>;

  protected readonly content = DEMO_CHAT_CONTENT;
  protected readonly loadingText = FORM_LOADING_TEXT;
  protected readonly maxLength = MAX_VISITOR_TEXT_LENGTH;
  protected readonly conversation = signal(DemoConversation.start());
  /** A question chosen on the home page waits in the field: only the visitor sends it. */
  protected readonly draft = signal(inject(DemoQuestionStore).take());
  /** The visitor already chose a question, so the suggestions would only push the field away. */
  protected readonly carried = signal(this.draft() !== '');
  protected readonly calendar = computed(() => demoCalendar(this.conversation().bookedSlots));

  /** False in the prerendered page: the chat needs JavaScript. */
  protected readonly ready = signal(false);

  protected readonly failureText = computed(() => {
    const { failure, started, visitorMessagesLeft } = this.conversation();
    // The last allowed answer arrives without a failure; the visitor still has to hear why the box is closed.
    return this.textOf(
      failure ?? (started && visitorMessagesLeft === 0 ? 'conversation_limit' : null),
    );
  });

  /** Names the last booking for screen readers, since the calendar changes away from the chat. */
  protected readonly bookedStatus = computed(() => {
    const id = this.conversation().bookedSlots.at(-1);
    if (id === undefined) {
      return '';
    }
    const [day, time] = id.split('-');
    return this.content.calendar.bookedStatus(this.content.calendar.days[day as DemoDay], time);
  });

  constructor() {
    afterNextRender(() => {
      this.ready.set(true);
      if (this.carried()) {
        // In the next task: the router scrolls a new page to the top after it renders.
        this.landing = setTimeout(() => this.landOnNotice());
      }
    });
    inject(DestroyRef).onDestroy(() => {
      this.pending?.unsubscribe();
      clearTimeout(this.landing);
    });
  }

  /**
   * A visitor who arrives with a question lands on what they must read before sending it, with the field
   * below. The keyboard starts there too, so a screen reader does not skip it.
   */
  private landOnNotice(): void {
    const notice = this.notice()?.nativeElement;
    notice?.scrollIntoView?.({ block: 'start' });
    notice?.focus({ preventScroll: true });
  }

  protected send(text: string): void {
    const next = this.conversation().send(text);
    if (next === this.conversation()) {
      return;
    }
    this.draft.set('');
    this.ask(next);
    this.keepFocus();
  }

  protected retry(): void {
    this.ask(this.conversation().retry());
    this.keepFocus();
  }

  protected restart(): void {
    this.pending?.unsubscribe();
    this.conversation.set(DemoConversation.start());
    this.draft.set('');
    this.carried.set(false);
    this.keepFocus();
  }

  protected updateDraft(event: Event): void {
    this.draft.set((event.target as HTMLTextAreaElement).value);
  }

  private ask(conversation: DemoConversation): void {
    this.conversation.set(conversation);
    this.scrollToLatest();
    this.pending = this.api.send(conversation).subscribe({
      next: (reply) => {
        this.conversation.update((current) => current.answer(reply));
        this.scrollToLatest();
        this.moveFocusWhenClosed();
      },
      error: (failure: DemoFailure) => {
        this.conversation.update((current) => current.fail(failure));
        this.moveFocusWhenClosed();
      },
    });
  }

  /** The button or suggestion that was pressed goes away or is disabled: the keyboard stays where it was typing. */
  private keepFocus(): void {
    afterNextRender(() => this.field()?.nativeElement.focus(), { injector: this.injector });
  }

  /** The field is disabled once the conversation is closed: the keyboard goes to the way forward or to the reason. */
  private moveFocusWhenClosed(): void {
    if (!this.conversation().closed) {
      return;
    }
    afterNextRender(() => (this.restartButton() ?? this.outcome())?.nativeElement.focus(), {
      injector: this.injector,
    });
  }

  private scrollToLatest(): void {
    afterNextRender(
      () => {
        const log = this.log()?.nativeElement;
        if (log) {
          log.scrollTop = log.scrollHeight;
        }
      },
      { injector: this.injector },
    );
  }

  private textOf(failure: DemoFailure | null): string | null {
    const failures = this.content.failures;
    switch (failure) {
      case null:
        return null;
      case 'provider_timeout':
        return failures.timeout;
      case 'conversation_limit':
        return failures.conversationLimit(MAX_VISITOR_MESSAGES);
      case 'invalid':
        return failures.invalid;
      case 'visitor_limit':
        return failures.visitorLimit;
      case 'daily_limit':
        return failures.dailyLimit;
      default:
        return failures.retryable;
    }
  }
}
