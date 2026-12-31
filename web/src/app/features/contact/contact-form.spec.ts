import { WritableSignal } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { provideRouter } from '@angular/router';
import { ContactDraftStore } from '../../core/contact-draft/contact-draft-store';
import { FunnelCounter } from '../../core/funnel/funnel-counter';
import { restoreTypedValues, TypedValuesRestorer } from '../../core/forms/restore-typed-values';
import { ContactForm } from './contact-form';

const PRERENDERED_MARKUP = `
  <input formcontrolname="name" value="Ana Rojas" />
  <input formcontrolname="email" value="ana@example.com" />
  <select formcontrolname="reason"><option value="" disabled></option>
    <option value="AgentHelp" selected></option></select>
  <textarea formcontrolname="message">Quiero automatizar las citas.</textarea>`;

const API_URL = 'https://api.example';

describe('ContactForm', () => {
  let fixture: ComponentFixture<ContactForm>;
  let element: HTMLElement;
  let http: HttpTestingController;
  let counted: unknown[];

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
    counted = [];
    vi.spyOn(TestBed.inject(FunnelCounter), 'count').mockImplementation((event) => {
      counted.push(event);
    });
    await showForm();
  });

  afterEach(() => {
    http.verify();
    element.remove();
  });

  async function showForm(): Promise<void> {
    fixture = TestBed.createComponent(ContactForm);
    element = fixture.nativeElement as HTMLElement;
    document.body.append(element);
    await fixture.whenStable();
  }

  function fill(id: string, value: string): void {
    const control = element.querySelector<HTMLInputElement | HTMLSelectElement>(`#${id}`);
    if (!control) {
      throw new Error(`Missing field: ${id}`);
    }
    control.value = value;
    const type = control instanceof HTMLSelectElement ? 'change' : 'input';
    control.dispatchEvent(new Event(type, { bubbles: true }));
  }

  async function submit(): Promise<void> {
    element.querySelector<HTMLButtonElement>('button[type=submit]')?.click();
    await fixture.whenStable();
  }

  async function submitValidForm(): Promise<void> {
    fill('name', 'Ana Rojas');
    fill('email', 'ana@example.com');
    fill('reason', 'AgentHelp');
    fill('message', 'Quiero automatizar las citas.');
    await submit();
    http.expectOne('/app-config.json').flush({ apiBaseUrl: API_URL });
  }

  it('counts a start at the first input and a send once the API accepts it', async () => {
    expect(counted).toEqual([]);
    await submitValidForm();
    expect(counted).toEqual(['formStarted']);

    http.expectOne(`${API_URL}/api/contact`).flush(null, { status: 202, statusText: 'Accepted' });

    expect(counted).toEqual(['formStarted', 'formSent']);
  });

  it('counts a start before anything is sent', () => {
    fill('name', 'A');

    expect(counted).toEqual(['formStarted']);
  });

  it('counts a send that fails', async () => {
    await submitValidForm();

    http.expectOne(`${API_URL}/api/contact`).flush(null, { status: 500, statusText: 'Error' });

    expect(counted).toEqual(['formStarted', 'formFailed']);
  });

  it('marks the invalid fields, focuses the first one and sends nothing', async () => {
    await submit();

    expect(element.querySelector('#name')?.getAttribute('aria-invalid')).toBe('true');
    expect(element.querySelector('#email-error')?.textContent).toContain('correo válido');
    expect(document.activeElement?.id).toBe('name');
  });

  it('sends the request to the configured API and confirms it', async () => {
    await submitValidForm();
    const call = http.expectOne(`${API_URL}/api/contact`);

    expect(call.request.method).toBe('POST');
    expect(call.request.body).toMatchObject({
      name: 'Ana Rojas',
      company: null,
      reason: 'AgentHelp',
      website: '',
      language: 'es',
    });

    call.flush(null, { status: 202, statusText: 'Accepted' });
    await fixture.whenStable();
    expect(element.querySelector('[role=status]')?.textContent).toContain('Recibimos tu mensaje');
    expect(element.querySelector('[role=status]')?.textContent).toContain('un día hábil');
    expect(element.querySelector('form')).toBeNull();
  });

  it('does not ask for a phone, a date or a time', () => {
    expect(element.querySelector('[type=tel], [type=date], [type=time]')).toBeNull();
  });

  it('asks for a reason before it sends the message', async () => {
    fill('name', 'Ana Rojas');
    fill('email', 'ana@example.com');
    fill('message', 'Quiero automatizar las citas.');
    await fixture.whenStable();
    await submit();

    expect(element.querySelector('#reason-error')?.textContent).toContain('Elige un motivo');
    expect(document.activeElement?.id).toBe('reason');
  });

  it('starts empty without a draft', () => {
    expect(element.querySelector<HTMLSelectElement>('#reason')?.value).toBe('');
    expect(element.querySelector<HTMLTextAreaElement>('#message')?.value).toBe('');
  });

  it('offers the draft to edit, counts the time spent on it and forgets it once sent', async () => {
    const store = TestBed.inject(ContactDraftStore);
    store.save({ message: 'Quiero automatizar: Agendar citas', startedAt: Date.now() - 60_000 });
    element.remove();
    await showForm();
    expect(element.querySelector<HTMLTextAreaElement>('#message')?.value).toContain('Agendar');
    expect(element.querySelector<HTMLSelectElement>('#reason')?.value).toBe('BeforeBuying');

    await submitValidForm();
    const call = http.expectOne(`${API_URL}/api/contact`);
    const { elapsedMilliseconds } = call.request.body as { elapsedMilliseconds: number };
    expect(elapsedMilliseconds).toBeGreaterThanOrEqual(60_000);
    expect(store.read()).not.toBeNull();

    call.flush(null, { status: 202, statusText: 'Accepted' });
    expect(store.read()).toBeNull();
  });

  it('keeps the changes to the draft when the visitor leaves and comes back', async () => {
    TestBed.inject(ContactDraftStore).save({ message: 'Agendar citas', startedAt: Date.now() });
    element.remove();
    await showForm();
    fill('message', 'Agendar citas y recordatorios');
    element.remove();
    await showForm();

    expect(element.querySelector<HTMLTextAreaElement>('#message')?.value).toBe(
      'Agendar citas y recordatorios',
    );
  });

  it.each([
    [400, 'no es válido'],
    [429, 'Espera unos minutos'],
    [500, 'No pudimos enviar'],
  ])('explains a %i response and keeps the data', async (status, message) => {
    await submitValidForm();
    http.expectOne(`${API_URL}/api/contact`).flush(null, { status, statusText: 'Error' });
    await fixture.whenStable();

    expect(element.querySelector('[role=alert]')?.textContent).toContain(message);
    expect(element.querySelector<HTMLInputElement>('#name')?.value).toBe('Ana Rojas');
  });

  it('keeps what was typed in the prerendered markup, read from the host before the form binds', async () => {
    let restoredHost: HTMLElement | undefined;
    const prerendered = document.createElement('div');
    prerendered.innerHTML = PRERENDERED_MARKUP;
    element.remove();
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        {
          provide: TypedValuesRestorer,
          useValue: {
            restore: (form: FormGroup, host: HTMLElement) => {
              restoredHost = host;
              restoreTypedValues(form, prerendered);
            },
          },
        },
      ],
    });

    await showForm();

    expect(restoredHost).toBe(element);
    expect(element.querySelector<HTMLInputElement>('#name')?.value).toBe('Ana Rojas');
    expect(element.querySelector<HTMLInputElement>('#email')?.value).toBe('ana@example.com');
    expect(element.querySelector<HTMLSelectElement>('#reason')?.value).toBe('AgentHelp');
    expect(element.querySelector<HTMLTextAreaElement>('#message')?.value).toBe(
      'Quiero automatizar las citas.',
    );
  });

  it('says why the button waits until the page is interactive, and stops saying it after', async () => {
    // The prerendered page is the one where the page is not ready yet.
    const ready = (fixture.componentInstance as unknown as { ready: WritableSignal<boolean> })
      .ready;
    ready.set(false);
    fixture.detectChanges();

    const submitButton = element.querySelector<HTMLButtonElement>('button[type=submit]');
    const status = element.querySelector('#form-loading');
    expect(submitButton?.disabled).toBe(true);
    expect(status?.getAttribute('role')).toBe('status');
    expect(status?.textContent).toContain('Cargando el formulario');
    expect(submitButton?.getAttribute('aria-describedby')).toBe('form-loading');

    ready.set(true);
    fixture.detectChanges();

    expect(element.querySelector('#form-loading')).toBeNull();
    expect(submitButton?.hasAttribute('aria-describedby')).toBe(false);
  });
});
