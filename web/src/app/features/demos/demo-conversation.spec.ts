import { DEMO_SLOTS } from '../../core/demo/demo-week';
import { DemoConversation, isRetryable, MAX_VISITOR_MESSAGES } from './demo-conversation';

describe('DemoConversation', () => {
  const answer = { reply: 'Hola', bookedSlot: null, visitorMessagesLeft: 11 };

  it('starts empty with every slot free and all messages left', () => {
    const start = DemoConversation.start();

    expect(start.started).toBe(false);
    expect(start.freeSlots).toEqual(DEMO_SLOTS);
    expect(start.visitorMessagesLeft).toBe(MAX_VISITOR_MESSAGES);
  });

  it('waits for the answer after a visitor message and blocks another one', () => {
    const asked = DemoConversation.start().send('  Hola  ');

    expect(asked.messages).toEqual([{ role: 'visitor', text: 'Hola' }]);
    expect(asked.waiting).toBe(true);
    expect(asked.send('otra')).toBe(asked);
  });

  it('ignores empty and too long messages', () => {
    const start = DemoConversation.start();

    expect(start.send('   ')).toBe(start);
    expect(start.send('a'.repeat(501))).toBe(start);
  });

  it('adds the answer and counts the messages left from the API', () => {
    const next = DemoConversation.start().send('Hola').answer(answer);

    expect(next.messages.map((message) => message.role)).toEqual(['visitor', 'agent']);
    expect(next.waiting).toBe(false);
    expect(next.visitorMessagesLeft).toBe(11);
  });

  it('never trusts the API to give back messages already used', () => {
    const next = DemoConversation.start()
      .send('Hola')
      .answer({ ...answer, visitorMessagesLeft: 99 });

    expect(next.visitorMessagesLeft).toBe(11);
  });

  it('books a confirmed free slot and stops offering it', () => {
    const next = DemoConversation.start()
      .send('Quiero el martes')
      .answer({ ...answer, bookedSlot: 'tue-10:30' });

    expect(next.bookedSlots).toEqual(['tue-10:30']);
    expect(next.freeSlots).not.toContain('tue-10:30');
  });

  it('does not book a slot that is not in the sample week or is already booked', () => {
    const booked = DemoConversation.start()
      .send('uno')
      .answer({ ...answer, bookedSlot: 'tue-10:30' });
    const again = booked.send('dos').answer({ ...answer, bookedSlot: 'tue-10:30' });
    const unknown = again.send('tres').answer({ ...answer, bookedSlot: 'sun-03:00' });

    expect(unknown.bookedSlots).toEqual(['tue-10:30']);
  });

  it('keeps the history on a failure and sends the same turn again on retry', () => {
    const failed = DemoConversation.start().send('Hola').fail('provider_timeout');

    expect(failed.messages).toHaveLength(1);
    expect(failed.canRetry).toBe(true);
    expect(failed.send('otra')).toBe(failed);

    const retried = failed.retry();
    expect(retried.messages).toEqual(failed.messages);
    expect(retried.waiting).toBe(true);
    expect(retried.failure).toBeNull();
  });

  it('cannot retry or write after a limit', () => {
    const limited = DemoConversation.start().send('Hola').fail('conversation_limit');

    expect(limited.canRetry).toBe(false);
    expect(limited.retry()).toBe(limited);
    expect(limited.canSend).toBe(false);
  });

  it('is closed after an invalid turn or a limit, not after a failure that can be retried', () => {
    const asked = DemoConversation.start().send('Hola');

    expect(asked.fail('invalid').closed).toBe(true);
    expect(asked.fail('visitor_limit').closed).toBe(true);
    expect(asked.fail('provider_failed').closed).toBe(false);
  });

  it('closes the box when no messages are left', () => {
    const last = DemoConversation.start()
      .send('Hola')
      .answer({ ...answer, visitorMessagesLeft: 0 });

    expect(last.canSend).toBe(false);
  });

  it('retries provider and network failures only', () => {
    expect(isRetryable('provider_failed')).toBe(true);
    expect(isRetryable('unreachable')).toBe(true);
    expect(isRetryable('ledger_unavailable')).toBe(true);
    expect(isRetryable('provider_timeout')).toBe(true);
    expect(isRetryable('invalid')).toBe(false);
    expect(isRetryable('daily_limit')).toBe(false);
    expect(isRetryable('visitor_limit')).toBe(false);
  });
});
