import { FormControl, FormGroup } from '@angular/forms';
import { restoreTypedValues } from './restore-typed-values';

describe('restoreTypedValues', () => {
  let host: HTMLElement;
  let form: FormGroup;

  beforeEach(() => {
    host = document.createElement('div');
    host.innerHTML = `
      <input formcontrolname="name" value="" />
      <select formcontrolname="task"><option value="" disabled selected></option><option value="a">A</option></select>
      <textarea formcontrolname="message"></textarea>
      <input type="radio" formcontrolname="steps" value="same" />
      <input type="radio" formcontrolname="steps" value="varies" />`;
    form = new FormGroup({
      name: new FormControl(''),
      task: new FormControl(''),
      message: new FormControl('draft'),
      steps: new FormControl(''),
    });
  });

  function field<T extends HTMLElement>(selector: string): T {
    const found = host.querySelector<T>(selector);
    if (!found) {
      throw new Error(`Missing field: ${selector}`);
    }
    return found;
  }

  function type(name: string, value: string): void {
    field<HTMLInputElement>(`[formcontrolname="${name}"]`).value = value;
  }

  it('keeps what was typed in text fields, lists and text areas', () => {
    type('name', 'Ana');
    field<HTMLSelectElement>('select').value = 'a';
    type('message', 'Hola');

    restoreTypedValues(form, host);

    expect(form.value).toEqual({ name: 'Ana', task: 'a', message: 'Hola', steps: '' });
  });

  it('keeps the chosen option of a group', () => {
    host.querySelectorAll<HTMLInputElement>('input[type=radio]')[1].checked = true;

    restoreTypedValues(form, host);

    expect(form.controls['steps'].value).toBe('varies');
  });

  it('keeps the initial value of a field that stayed empty', () => {
    restoreTypedValues(form, host);

    expect(form.value).toEqual({ name: '', task: '', message: 'draft', steps: '' });
  });

  it('does nothing when there is no prerendered markup', () => {
    host.innerHTML = '';

    restoreTypedValues(form, host);

    expect(form.value).toEqual({ name: '', task: '', message: 'draft', steps: '' });
  });

  it('does not announce a change, so a result is not hidden', () => {
    type('name', 'Ana');
    const changes: unknown[] = [];
    form.valueChanges.subscribe((value) => changes.push(value));

    restoreTypedValues(form, host);

    expect(changes).toEqual([]);
  });
});
