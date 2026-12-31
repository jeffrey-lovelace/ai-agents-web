import { LOCALE_ID, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { provideRouter } from '@angular/router';
import { ContactDraftStore } from '../../core/contact-draft/contact-draft-store';
import { FunnelCounter } from '../../core/funnel/funnel-counter';
import { restoreTypedValues, TypedValuesRestorer } from '../../core/forms/restore-typed-values';
import { FirstTaskGuide } from './first-task-guide';

const PRERENDERED_MARKUP = `
  <select formcontrolname="task"><option value="" disabled></option>
    <option value="appointments" selected></option></select>
  <input formcontrolname="hoursPerWeek" value="1,5" />
  <input type="radio" formcontrolname="steps" value="same" />
  <input type="radio" formcontrolname="steps" value="mostly" checked />`;

describe('FirstTaskGuide', () => {
  let fixture: ComponentFixture<FirstTaskGuide>;
  let element: HTMLElement;
  let counted: unknown[];

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([{ path: '**', children: [] }])] });
    counted = [];
    vi.spyOn(TestBed.inject(FunnelCounter), 'count').mockImplementation((event) => {
      counted.push(event);
    });
    fixture = TestBed.createComponent(FirstTaskGuide);
    element = fixture.nativeElement as HTMLElement;
    document.body.append(element);
    await fixture.whenStable();
  });

  afterEach(() => {
    element.remove();
  });

  function find<T extends HTMLElement>(selector: string): T {
    const found = element.querySelector<T>(selector);
    if (!found) {
      throw new Error(`Missing element: ${selector}`);
    }
    return found;
  }

  function fill(selector: string, value: string): void {
    const control = find<HTMLInputElement>(selector);
    control.value = value;
    const type = control.tagName === 'SELECT' ? 'change' : 'input';
    control.dispatchEvent(new Event(type, { bubbles: true }));
  }

  async function choose(steps: number, information: number): Promise<void> {
    const radios = element.querySelectorAll<HTMLInputElement>('input[type=radio]');
    radios[steps].click();
    radios[3 + information].click();
    await fixture.whenStable();
  }

  async function submit(): Promise<void> {
    find<HTMLButtonElement>('button[type=submit]').click();
    await fixture.whenStable();
  }

  it('counts one start and one finish, however often the answers change', async () => {
    await submit();
    expect(counted).toEqual([]);

    for (const hours of ['2', '3']) {
      fill('#task', 'appointments');
      fill('#hours', hours);
      await choose(0, 0);
      await submit();
    }

    expect(counted).toEqual(['guideStarted', 'guideFinished']);
  });

  it('counts a start before the result is asked for', () => {
    fill('#hours', '2');

    expect(counted).toEqual(['guideStarted']);
  });

  it('groups the options, so the arrow keys move inside each question', () => {
    const names = [...element.querySelectorAll<HTMLInputElement>('input[type=radio]')].map(
      (radio) => radio.name,
    );

    expect(names).toEqual([
      ...Array<string>(3).fill('steps'),
      ...Array<string>(3).fill('information'),
    ]);
  });

  it('writes the value of each option in the markup, so the prerendered page can be read back', () => {
    const values = [...element.querySelectorAll<HTMLInputElement>('input[type=radio]')].map(
      (radio) => radio.getAttribute('value'),
    );

    expect(values).toEqual(['same', 'mostly', 'varies', 'digital', 'partly', 'paper']);
  });

  it('marks the missing answers and focuses the first one', async () => {
    fill('#task', 'appointments');
    await submit();

    expect(element.querySelector('#task-error')?.textContent.trim()).toBe('');
    expect(element.querySelector('#hours-error')?.textContent).toContain('Escribe las horas');
    expect(element.querySelector('#steps-error')?.textContent).toContain('Elige una');
    expect(element.querySelector('#information-error')?.textContent).toContain('Elige una');
    expect(document.activeElement?.id).toBe('hours');
    expect(element.querySelector('.result')).toBeNull();
  });

  it('focuses a group of options when it is the first one without an answer', async () => {
    fill('#task', 'appointments');
    fill('#hours', '6');
    await submit();

    expect(document.activeElement).toBe(element.querySelector('input[type=radio]'));
  });

  it('shows the result, the hours a year and moves the focus there', async () => {
    fill('#task', 'appointments');
    fill('#hours', '6');
    await choose(0, 0);
    await submit();

    expect(document.activeElement?.id).toBe('result-heading');
    expect(find('.result').textContent).toContain('Buena tarea para empezar');
    expect(find('.result').textContent).toContain('312 horas');
    expect(find('.result').textContent).toContain('no de un ahorro');
  });

  it.each([
    ['enquiries', 'Agente de consultas'],
    ['appointments', 'Agente de citas'],
    ['invoices', 'Lectura de documentos'],
  ])('says which package does the task of %s', async (task, name) => {
    fill('#task', task);
    fill('#hours', '6');
    await choose(0, 0);
    await submit();

    expect(find('.result').textContent).toContain(name);
  });

  it.each(['spreadsheets', 'other'])('says that no package does the task of %s', async (task) => {
    fill('#task', task);
    fill('#hours', '6');
    await choose(0, 0);
    await submit();

    expect(find('.result').textContent).toContain('Hoy no tenemos un paquete para esto');
    expect(element.querySelector('.result a[href="/precios"]')).toBeNull();
  });

  it.each([
    ['0,5', 'Todavía no conviene', '26 horas'],
    ['0.5', 'Todavía no conviene', '26 horas'],
    ['1,5', 'Buena tarea para empezar', '78 horas'],
    ['1.5', 'Buena tarea para empezar', '78 horas'],
  ])('reads %s hours with a comma or a point', async (hours, heading, perYear) => {
    fill('#task', 'appointments');
    fill('#hours', hours);
    await choose(0, 0);
    await submit();

    expect(find('.result').textContent).toContain(heading);
    expect(find('.result').textContent).toContain(perYear);
  });

  it('offers a decimal keyboard on a text field, so the browser language does not matter', () => {
    const hours = find<HTMLInputElement>('#hours');

    expect(hours.type).toBe('text');
    expect(hours.inputMode).toBe('decimal');
  });

  it.each(['mucho', '0', '169', '1,5,5'])(
    'shows the error of the hours and focuses them for %j',
    async (hours) => {
      fill('#task', 'appointments');
      fill('#hours', hours);
      await choose(0, 0);
      await submit();

      expect(find('#hours-error').textContent).toContain('Escribe las horas');
      expect(find('#hours').getAttribute('aria-invalid')).toBe('true');
      expect(document.activeElement?.id).toBe('hours');
      expect(element.querySelector('.result')).toBeNull();
    },
  );

  it('hides the result when an answer changes', async () => {
    fill('#task', 'appointments');
    fill('#hours', '6');
    await choose(0, 0);
    await submit();
    fill('#hours', '8');
    await fixture.whenStable();

    expect(element.querySelector('.result')).toBeNull();
  });

  it.each([
    ['a good first task', 0, 0],
    ['a task that needs preparation', 1, 1],
  ])('leads from %s to the prices, without offering a call', async (_, steps, information) => {
    fill('#task', 'appointments');
    fill('#hours', '6');
    await choose(steps, information);
    await submit();

    expect(find('.next-steps .button--primary').getAttribute('href')).toBe('/precios');
    expect(element.textContent).not.toMatch(/llamada/i);
  });

  it('starts again empty from a task that is not worth automating yet', async () => {
    fill('#task', 'appointments');
    fill('#hours', '0.5');
    await choose(0, 0);
    await submit();
    expect(element.querySelector('.result a[href="/precios"]')).toBeNull();
    expect(element.textContent).not.toMatch(/llamada/i);

    find<HTMLButtonElement>('.next-steps button').click();
    await fixture.whenStable();

    expect(element.querySelector('.result')).toBeNull();
    expect(find<HTMLSelectElement>('#task').value).toBe('');
    expect(find<HTMLInputElement>('#hours').value).toBe('');
    expect(element.querySelector('input[type=radio]:checked')).toBeNull();
    expect(element.querySelector('#task-error')?.textContent.trim()).toBe('');
    expect(document.activeElement?.id).toBe('task');
  });

  it('leaves a message for the contact form only when the visitor asks in writing', async () => {
    const store = TestBed.inject(ContactDraftStore);
    fill('#task', 'appointments');
    fill('#hours', '6');
    await choose(2, 2);
    await submit();
    expect(store.read()).toBeNull();

    find<HTMLAnchorElement>('.result a[href="/contacto"]').click();

    expect(store.read()?.message).toBe(
      [
        'Mi tarea: Agendar citas',
        'Horas a la semana: 6',
        'Pasos: Cambian cada vez',
        'Información digital: No, está en papel',
        'Resultado de la guía: Todavía no conviene',
      ].join('\n'),
    );
  });

  it('writes in the message that there is no package, when none does the task', async () => {
    fill('#task', 'spreadsheets');
    fill('#hours', '6');
    await choose(0, 0);
    await submit();

    find<HTMLAnchorElement>('.result a[href="/contacto"]').click();

    expect(TestBed.inject(ContactDraftStore).read()?.message).toContain(
      'Resultado de la guía: Hoy no tenemos un paquete para esto',
    );
  });

  it.each([
    ['es', '0,5'],
    ['pt', '0,5'],
    ['en', '0.5'],
  ])('writes the hours in the message with the decimal mark of %s', async (locale, hours) => {
    element.remove();
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', children: [] }]),
        { provide: LOCALE_ID, useValue: locale },
      ],
    });
    fixture = TestBed.createComponent(FirstTaskGuide);
    element = fixture.nativeElement as HTMLElement;
    document.body.append(element);
    await fixture.whenStable();
    fill('#task', 'appointments');
    fill('#hours', '0.5');
    await choose(0, 0);
    await submit();

    // The address of the contact page is in the language of the locale: /contacto, /contato, /contact.
    find<HTMLAnchorElement>('.result a[href^="/conta"]').click();

    expect(TestBed.inject(ContactDraftStore).read()?.message).toContain(`: ${hours}\n`);
  });

  it('keeps what was typed in the prerendered markup, read from the host before the form binds', async () => {
    let restoredHost: HTMLElement | undefined;
    const prerendered = document.createElement('div');
    prerendered.innerHTML = PRERENDERED_MARKUP;
    element.remove();
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', children: [] }]),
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

    fixture = TestBed.createComponent(FirstTaskGuide);
    element = fixture.nativeElement as HTMLElement;
    document.body.append(element);
    await fixture.whenStable();

    expect(restoredHost).toBe(element);
    expect(find<HTMLSelectElement>('#task').value).toBe('appointments');
    expect(find<HTMLInputElement>('#hours').value).toBe('1,5');
    expect(find<HTMLInputElement>('input[type=radio]:checked').value).toBe('mostly');
  });

  it('says why the button waits until the page is interactive, and stops saying it after', async () => {
    // The prerendered page is the one where the page is not ready yet.
    const ready = (fixture.componentInstance as unknown as { ready: WritableSignal<boolean> })
      .ready;
    ready.set(false);
    fixture.detectChanges();

    const submitButton = find<HTMLButtonElement>('button[type=submit]');
    const status = find('#guide-loading');
    expect(submitButton.disabled).toBe(true);
    expect(status.getAttribute('role')).toBe('status');
    expect(status.textContent).toContain('Cargando el formulario');
    expect(submitButton.getAttribute('aria-describedby')).toBe('guide-loading');

    ready.set(true);
    fixture.detectChanges();

    expect(element.querySelector('#guide-loading')).toBeNull();
    expect(submitButton.disabled).toBe(false);
    expect(submitButton.hasAttribute('aria-describedby')).toBe(false);
  });
});
