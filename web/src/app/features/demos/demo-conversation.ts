import { DEMO_SLOTS } from '../../core/demo/demo-week';

export type DemoRole = 'visitor' | 'agent';

export interface DemoMessage {
  readonly role: DemoRole;
  readonly text: string;
  /** Shown to the visitor, but not sent again. */
  readonly filtered?: boolean;
}

/** What the API answers to one turn. */
export interface DemoReply {
  readonly reply: string;
  readonly bookedSlot: string | null;
  readonly visitorMessagesLeft: number;
  /** The content filter blocked the turn: sending it again would block every later one. */
  readonly filtered?: boolean;
}

/** Why a turn got no answer: the API's codes, plus `unreachable` when the API could not be reached at all. */
export type DemoFailure =
  | 'invalid'
  | 'conversation_limit'
  | 'visitor_limit'
  | 'daily_limit'
  | 'provider_failed'
  | 'ledger_unavailable'
  | 'provider_timeout'
  | 'unreachable';

/** A failure after which the same turn can be sent again. An invalid turn would fail the same way. */
export function isRetryable(failure: DemoFailure): boolean {
  return ['provider_failed', 'ledger_unavailable', 'provider_timeout', 'unreachable'].includes(
    failure,
  );
}

export const MAX_VISITOR_MESSAGES = 12;
export const MAX_VISITOR_TEXT_LENGTH = 500;

/**
 * One conversation with the demo agent, kept only in the browser (ADR 8). Immutable: each step returns the next
 * state, so the component holds it in one signal.
 */
export class DemoConversation {
  private constructor(
    readonly messages: readonly DemoMessage[],
    readonly bookedSlots: readonly string[],
    readonly visitorMessagesLeft: number,
    readonly waiting: boolean,
    readonly failure: DemoFailure | null,
  ) {}

  static start(): DemoConversation {
    return new DemoConversation([], [], MAX_VISITOR_MESSAGES, false, null);
  }

  get freeSlots(): readonly string[] {
    return DEMO_SLOTS.filter((slot) => !this.bookedSlots.includes(slot));
  }

  /** What the next turn sends. */
  get history(): readonly DemoMessage[] {
    return this.messages.filter((message) => !message.filtered);
  }

  get started(): boolean {
    return this.messages.length > 0;
  }

  /** The visitor may write unless a turn is pending, failed or the conversation reached a limit. */
  get canSend(): boolean {
    return !this.waiting && this.failure === null && this.visitorMessagesLeft > 0;
  }

  /** The conversation cannot go on: a limit was reached or the API refused the turn for good. */
  get closed(): boolean {
    const refused = this.failure !== null && !isRetryable(this.failure);
    return refused || (this.started && this.visitorMessagesLeft === 0);
  }

  get canRetry(): boolean {
    return !this.waiting && this.failure !== null && isRetryable(this.failure);
  }

  send(text: string): DemoConversation {
    const trimmed = text.trim();
    if (!this.canSend || trimmed === '' || trimmed.length > MAX_VISITOR_TEXT_LENGTH) {
      return this;
    }
    const messages = [...this.messages, { role: 'visitor' as const, text: trimmed }];
    return new DemoConversation(messages, this.bookedSlots, this.visitorMessagesLeft, true, null);
  }

  /** The same turn again, after a failure that allows it. The history is unchanged. */
  retry(): DemoConversation {
    if (!this.canRetry) {
      return this;
    }
    return new DemoConversation(
      this.messages,
      this.bookedSlots,
      this.visitorMessagesLeft,
      true,
      null,
    );
  }

  answer(reply: DemoReply): DemoConversation {
    const exchange: DemoMessage[] = [
      ...this.messages.slice(-1),
      { role: 'agent', text: reply.reply },
    ];
    const messages = [
      ...this.messages.slice(0, -1),
      ...(reply.filtered ? exchange.map((message) => ({ ...message, filtered: true })) : exchange),
    ];
    // Only a slot that is still free can be booked, whatever the answer says.
    const booked =
      reply.bookedSlot !== null && this.freeSlots.includes(reply.bookedSlot)
        ? [...this.bookedSlots, reply.bookedSlot]
        : this.bookedSlots;
    // The API counts the messages it receives, so it reports too many after a filtered turn.
    const left = Math.max(0, Math.min(this.visitorMessagesLeft - 1, reply.visitorMessagesLeft));
    return new DemoConversation(messages, booked, left, false, null);
  }

  fail(failure: DemoFailure): DemoConversation {
    return new DemoConversation(
      this.messages,
      this.bookedSlots,
      this.visitorMessagesLeft,
      false,
      failure,
    );
  }
}
