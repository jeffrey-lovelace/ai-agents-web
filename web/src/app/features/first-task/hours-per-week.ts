import { AbstractControl, ValidationErrors } from '@angular/forms';

const MINIMUM = 0.1;
const MAXIMUM = 168;
// A comma or a point, whatever the language of the browser. No thousands separators.
const DECIMAL = /^\d+(?:[.,]\d+)?$|^[.,]\d+$/;

/** Reads the hours a visitor typed, or null when they are not a number between 0.1 and 168. */
export function parseHoursPerWeek(text: string): number | null {
  const trimmed = text.trim();
  if (!DECIMAL.test(trimmed)) {
    return null;
  }
  const hours = Number(trimmed.replace(',', '.'));
  return hours >= MINIMUM && hours <= MAXIMUM ? hours : null;
}

export function hoursPerWeekValidator(control: AbstractControl<string>): ValidationErrors | null {
  return parseHoursPerWeek(control.value) === null ? { hoursPerWeek: true } : null;
}
