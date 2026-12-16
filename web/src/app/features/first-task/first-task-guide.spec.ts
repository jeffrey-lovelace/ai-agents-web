import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ContactDraftStore } from '../../core/contact-draft/contact-draft-store';
import { FirstTaskGuide } from './first-task-guide';

describe('FirstTaskGuide', () => {
  let fixture: ComponentFixture<FirstTaskGuide>;
  let element: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([{ path: '**', children: [] }])] });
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
    control.dispatchEvent(new Event(control.tagName === 'SELECT' ? 'change' : 'input'));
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

  it('groups the options, so the arrow keys move inside each question', () => {
    const names = [...element.querySelectorAll<HTMLInputElement>('input[type=radio]')].map(
      (radio) => radio.name,
    );

    expect(names).toEqual([
      ...Array<string>(3).fill('steps'),
      ...Array<string>(3).fill('information'),
    ]);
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
    expect(find('.result').textContent).toContain('Buena primera candidata');
    expect(find('.result').textContent).toContain('312 horas');
    expect(find('.result').textContent).toContain('no de un ahorro');
  });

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
        'Quiero automatizar: Agendar citas',
        'Horas a la semana: 6',
        'Pasos: Cambian cada vez',
        'Información digital: No, está en papel',
        'Resultado de la guía: Todavía no conviene automatizarla',
      ].join('\n'),
    );
  });
});
