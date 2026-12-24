import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DEMO_CHAT_CONTENT } from '../../content/demo-chat-content';
import { DemoChat } from './demo-chat';
import { MAX_VISITOR_MESSAGES } from './demo-conversation';

const API_URL = 'https://api.example';
const MESSAGES_URL = `${API_URL}/api/demo/messages`;

describe('DemoChat', () => {
  let fixture: ComponentFixture<DemoChat>;
  let element: HTMLElement;
  let http: HttpTestingController;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(DemoChat);
    element = fixture.nativeElement as HTMLElement;
    document.body.append(element);
    await fixture.whenStable();
  });

  afterEach(() => {
    http.verify();
    element.remove();
  });

  async function write(text: string): Promise<void> {
    const field = element.querySelector<HTMLTextAreaElement>('#demo-message');
    if (!field) {
      throw new Error('Missing message field');
    }
    field.value = text;
    field.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    element.querySelector<HTMLButtonElement>('button[type=submit]')?.click();
    await fixture.whenStable();
  }

  async function reach(body: object, status = 200): Promise<void> {
    flushConfig();
    http
      .expectOne(MESSAGES_URL)
      .flush(body, status === 200 ? { status, statusText: 'OK' } : { status, statusText: 'Error' });
    await fixture.whenStable();
  }

  /** The address of the API is read once; later turns find it cached. */
  function flushConfig(): void {
    http.match('/app-config.json').forEach((request) => request.flush({ apiBaseUrl: API_URL }));
  }

  const text = (): string => element.textContent ?? '';

  /** Sends one message, answers it and returns the messages the request carried. */
  async function turn(message: string, answer: object): Promise<unknown> {
    await write(message);
    flushConfig();
    const request = http.expectOne(MESSAGES_URL);
    request.flush({ bookedSlot: null, visitorMessagesLeft: 11, ...answer });
    await fixture.whenStable();
    return (request.request.body as { messages: unknown }).messages;
  }

  it('warns that it is an AI, an invented business and nothing is booked', () => {
    expect(text()).toContain('inteligencia artificial');
    expect(text()).toContain('no existe');
    expect(text()).toContain('no se reserva nada');
  });

  it('shows the answer in a live log and sends the history and the free slots', async () => {
    await write('¿Cuánto cuesta una limpieza?');
    flushConfig();
    const request = http.expectOne(MESSAGES_URL);
    const body = request.request.body as {
      language: string;
      messages: unknown[];
      freeSlots: string[];
    };
    request.flush({ reply: 'Cuesta 35 dólares.', bookedSlot: null, visitorMessagesLeft: 11 });
    await fixture.whenStable();

    expect(body.messages).toEqual([{ role: 'visitor', text: '¿Cuánto cuesta una limpieza?' }]);
    expect(body.freeSlots).toHaveLength(12);
    expect(element.querySelector('[role=log]')?.textContent).toContain('Cuesta 35 dólares.');
    expect(text()).toContain('Mensajes que te quedan en esta conversación: 11');
  });

  it('starts from a suggested question', async () => {
    element.querySelector<HTMLButtonElement>('.suggestions button')?.click();
    await fixture.whenStable();
    await reach({ reply: 'Hola', bookedSlot: null, visitorMessagesLeft: 11 });

    expect(element.querySelector('.suggestions')).toBeNull();
    expect(element.querySelector('[role=log]')?.textContent).toContain(
      DEMO_CHAT_CONTENT.suggestions[0],
    );
  });

  it('marks a confirmed slot as booked and sends it no more as free', async () => {
    await write('El martes a las 10:30');
    await reach({ reply: 'Listo.', bookedSlot: 'tue-10:30', visitorMessagesLeft: 11 });

    expect(element.querySelector('[data-slot="tue-10:30"]')?.textContent).toContain('Reservada');

    await write('Gracias');
    flushConfig();
    const request = http.expectOne(MESSAGES_URL);
    expect((request.request.body as { freeSlots: string[] }).freeSlots).not.toContain('tue-10:30');
    request.flush({ reply: 'De nada.', bookedSlot: null, visitorMessagesLeft: 10 });
  });

  it('keeps the conversation on a provider failure and retries the same turn', async () => {
    await write('Hola');
    await reach({ code: 'provider_failed' }, 502);

    expect(text()).toContain('Tu conversación sigue aquí');
    expect(element.querySelector('[role=log]')?.textContent).toContain('Hola');

    element.querySelector<HTMLButtonElement>('app-alert button')?.click();
    await fixture.whenStable();
    flushConfig();
    http
      .expectOne(MESSAGES_URL)
      .flush({ reply: 'Ya estoy', bookedSlot: null, visitorMessagesLeft: 11 });
    await fixture.whenStable();

    expect(element.querySelector('[role=log]')?.textContent).toContain('Ya estoy');
    expect(element.querySelector('app-alert')).toBeNull();
  });

  it('says that the agent was slow on a timeout', async () => {
    await write('Hola');
    await reach({ code: 'provider_timeout' }, 504);

    expect(text()).toContain('tardó demasiado');
    expect(element.querySelector('app-alert button')).not.toBeNull();
  });

  it('offers a retry when the API cannot be reached', async () => {
    await write('Hola');
    flushConfig();
    http.expectOne(MESSAGES_URL).error(new ProgressEvent('error'));
    await fixture.whenStable();

    expect(text()).toContain('Tu conversación sigue aquí');
    expect(element.querySelector('app-alert button')).not.toBeNull();
  });

  it('tells the visitor about the conversation limit, keeps the next step and offers a restart', async () => {
    await write('Hola');
    await reach({ code: 'conversation_limit' }, 429);

    expect(text()).toContain('12 mensajes');
    expect(element.querySelector('app-alert button')).toBeNull();
    expect(element.querySelector<HTMLTextAreaElement>('#demo-message')?.disabled).toBe(true);
    expect(element.querySelector('.next-step a')).not.toBeNull();
    expect(text()).toContain(DEMO_CHAT_CONTENT.form.restart);
  });

  it('tells the visitor about the daily visitor limit and the next step', async () => {
    await write('Hola');
    await reach({ code: 'visitor_limit' }, 429);

    expect(text()).toContain('conversaciones de prueba de hoy');
    expect(element.querySelector('.next-step a')).not.toBeNull();
  });

  it('shows the recorded example, labeled as such, at the daily spending limit', async () => {
    await write('Hola');
    await reach({ code: 'daily_limit' }, 503);

    expect(element.querySelector('.recorded h3')?.textContent).toContain('grabada');
    expect(element.querySelectorAll('.recorded .bubble')).toHaveLength(
      DEMO_CHAT_CONTENT.recorded.length,
    );
    expect(element.querySelector('.next-step a')).not.toBeNull();
  });

  it('starts again with an empty conversation and a free calendar', async () => {
    await write('Hola');
    await reach({ reply: 'Listo.', bookedSlot: 'tue-10:30', visitorMessagesLeft: 11 });

    const restart = [...element.querySelectorAll<HTMLButtonElement>('.next-step button')].at(0);
    restart?.click();
    await fixture.whenStable();

    expect(element.querySelector('.log__empty')).not.toBeNull();
    expect(element.querySelector('[data-slot="tue-10:30"]')?.textContent).not.toContain(
      'Reservada',
    );
  });

  it('shows the closed box when the last allowed answer arrives', async () => {
    await write('Hola');
    await reach({ reply: 'Fin', bookedSlot: null, visitorMessagesLeft: 0 });

    expect(text()).toContain('12 mensajes');
    expect(element.querySelector<HTMLTextAreaElement>('#demo-message')?.disabled).toBe(true);
  });

  it('keeps the keyboard in the field while the agent answers and after the answer', async () => {
    await write('Hola');
    const field = element.querySelector<HTMLTextAreaElement>('#demo-message');

    expect(field?.readOnly).toBe(true);
    expect(document.activeElement).toBe(field);

    await reach({ reply: 'Hola', bookedSlot: null, visitorMessagesLeft: 11 });

    expect(field?.readOnly).toBe(false);
    expect(document.activeElement).toBe(field);
  });

  it('moves the keyboard to the field after a suggestion', async () => {
    element.querySelector<HTMLButtonElement>('.suggestions button')?.click();
    await fixture.whenStable();
    await reach({ reply: 'Hola', bookedSlot: null, visitorMessagesLeft: 11 });

    expect(document.activeElement).toBe(element.querySelector('#demo-message'));
  });

  it('moves the keyboard to the field after Retry removes its button', async () => {
    await write('Hola');
    await reach({ code: 'provider_failed' }, 502);
    element.querySelector<HTMLButtonElement>('app-alert button')?.click();
    await fixture.whenStable();
    flushConfig();
    http.expectOne(MESSAGES_URL).flush({ reply: 'Ya', bookedSlot: null, visitorMessagesLeft: 11 });
    await fixture.whenStable();

    expect(document.activeElement).toBe(element.querySelector('#demo-message'));
  });

  it.each([
    ['conversation_limit', 429],
    ['invalid', 400],
  ])('moves the keyboard to the field after a restart from %s', async (code, status) => {
    await write('Hola');
    await reach({ code }, status);

    element.querySelector<HTMLButtonElement>('.next-step button')?.click();
    await fixture.whenStable();

    expect(document.activeElement).toBe(element.querySelector('#demo-message'));
  });

  it('does not offer a retry for an invalid turn and offers a new conversation', async () => {
    await write('Hola');
    await reach({ code: 'invalid' }, 400);

    expect(text()).toContain(DEMO_CHAT_CONTENT.failures.invalid);
    expect(element.querySelector('app-alert button')).toBeNull();
    expect(text()).toContain(DEMO_CHAT_CONTENT.form.restart);
  });

  it('offers no restart at the daily spending limit', async () => {
    await write('Hola');
    await reach({ code: 'daily_limit' }, 503);

    expect(element.querySelector('.next-step button')).toBeNull();
  });

  it('announces a booking politely and puts the calendar before the next step', async () => {
    await write('El martes a las 10:30');
    await reach({ reply: 'Listo.', bookedSlot: 'tue-10:30', visitorMessagesLeft: 11 });

    expect(element.querySelector('.calendar [role=status]')?.textContent).toContain(
      'Reservado: Martes 10:30',
    );
    const order = Array.from(element.querySelector('.demo')?.children ?? []).map(
      (child) => child.className,
    );
    expect(order.indexOf('calendar')).toBeLessThan(order.indexOf('next-step'));
  });

  it('does not claim a slot the API sends that is not free', async () => {
    await write('uno');
    await reach({ reply: 'Listo.', bookedSlot: 'tue-10:30', visitorMessagesLeft: 11 });
    await write('dos');
    flushConfig();
    http
      .expectOne(MESSAGES_URL)
      .flush({ reply: 'Otra vez.', bookedSlot: 'tue-10:30', visitorMessagesLeft: 10 });
    await fixture.whenStable();

    expect(element.querySelectorAll('.slot--booked')).toHaveLength(1);
  });

  describe('a turn blocked by the content filter', () => {
    const blocked = { reply: 'No puedo responder a eso.', filtered: true };

    it('stays on screen and is left out of what is sent afterwards', async () => {
      await turn('bloqueado', blocked);

      const sent = await turn('Hola', { reply: 'Hola.' });

      expect(sent).toEqual([{ role: 'visitor', text: 'Hola' }]);
      const log = element.querySelector('[role=log]')?.textContent;
      expect(log).toContain('bloqueado');
      expect(log).toContain('No puedo responder a eso.');
    });

    it('is left out every time, while the answered turns are kept', async () => {
      await turn('uno', { reply: 'Uno.' });
      await turn('bloqueado', blocked);
      await turn('otro bloqueado', blocked);

      const sent = await turn('dos', { reply: 'Dos.' });

      expect(sent).toEqual([
        { role: 'visitor', text: 'uno' },
        { role: 'agent', text: 'Uno.' },
        { role: 'visitor', text: 'dos' },
      ]);
      expect(element.querySelectorAll('[role=log] .bubble')).toHaveLength(8);
    });

    it('still counts, although the API no longer receives it', async () => {
      await turn('bloqueado', { ...blocked, visitorMessagesLeft: 11 });
      await turn('Hola', { reply: 'Hola.', visitorMessagesLeft: 11 });

      expect(text()).toContain('Mensajes que te quedan en esta conversación: 10');
    });

    it('does not let the visitor write more than the limit', async () => {
      for (let number = 1; number <= MAX_VISITOR_MESSAGES; number++) {
        // What the API answers when it never receives an earlier turn.
        await turn(`mensaje ${number}`, blocked);
      }

      expect(text()).toContain('Mensajes que te quedan en esta conversación: 0');
      expect(element.querySelector<HTMLTextAreaElement>('#demo-message')?.disabled).toBe(true);
    });

    it('stays left out when a later turn is retried', async () => {
      await turn('bloqueado', blocked);
      await write('Hola');
      await reach({ code: 'provider_failed' }, 502);
      element.querySelector<HTMLButtonElement>('app-alert button')?.click();
      await fixture.whenStable();
      flushConfig();
      const retry = http.expectOne(MESSAGES_URL);

      expect((retry.request.body as { messages: unknown }).messages).toEqual([
        { role: 'visitor', text: 'Hola' },
      ]);
      retry.flush({ reply: 'Ya', bookedSlot: null, visitorMessagesLeft: 11 });
    });
  });

  describe('keyboard focus after a failure that closes the conversation', () => {
    it.each([
      ['conversation_limit', 429, true],
      ['invalid', 400, true],
      ['visitor_limit', 429, false],
      ['daily_limit', 503, false],
    ])('%s moves it to the way forward', async (code, status, hasRestart) => {
      await write('Hola');
      await reach({ code }, status);

      const target = hasRestart
        ? element.querySelector('.next-step button')
        : element.querySelector('.outcome');
      expect(target).not.toBeNull();
      expect(document.activeElement).toBe(target);
    });

    it('moves it to the restart button when the last allowed answer arrives', async () => {
      await write('Hola');
      await reach({ reply: 'Fin', bookedSlot: null, visitorMessagesLeft: 0 });

      expect(document.activeElement).toBe(element.querySelector('.next-step button'));
    });
  });
});
