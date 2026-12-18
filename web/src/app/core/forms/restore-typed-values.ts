import { Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';

/**
 * Keeps what a visitor typed into the prerendered form before Angular took it over.
 *
 * Hydration reuses the server markup, and the form directives then write the empty initial values
 * over it. Call this in the constructor of the component: its host already holds the markup, and
 * the directives have not run yet. Outside hydration the host is empty and nothing changes.
 */
export function restoreTypedValues(form: FormGroup, host: HTMLElement): void {
  const typed: Record<string, string> = {};
  for (const name of Object.keys(form.controls)) {
    const value = typedValue(host, name);
    if (value) {
      typed[name] = value;
    }
  }
  form.patchValue(typed, { emitEvent: false });
}

function typedValue(host: HTMLElement, controlName: string): string {
  const fields = host.querySelectorAll<HTMLInputElement>(`[formcontrolname="${controlName}"]`);
  const field = [...fields].find((candidate) => !isRadio(candidate) || candidate.checked);
  return field?.value ?? '';
}

function isRadio(field: HTMLInputElement): boolean {
  return field.type === 'radio';
}

/** Lets a component ask for the restore through injection, so a test can give it prerendered markup. */
@Injectable({ providedIn: 'root' })
export class TypedValuesRestorer {
  restore(form: FormGroup, host: HTMLElement): void {
    restoreTypedValues(form, host);
  }
}
