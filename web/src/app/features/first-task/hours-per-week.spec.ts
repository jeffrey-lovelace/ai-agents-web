import { FormControl } from '@angular/forms';
import { hoursPerWeekValidator, parseHoursPerWeek } from './hours-per-week';

describe('parseHoursPerWeek', () => {
  it.each([
    ['0,5', 0.5],
    ['0.5', 0.5],
    ['1,5', 1.5],
    ['1.5', 1.5],
    ['6', 6],
    [' 6 ', 6],
    [',5', 0.5],
    ['0,1', 0.1],
    ['168', 168],
  ])('reads %s as %s', (text, hours) => {
    expect(parseHoursPerWeek(text)).toBe(hours);
  });

  it.each(['', 'abc', '5h', '1,5,5', '1.000,5', '1e2', '-3', '0', '0,09', '168,1', '169', '--'])(
    'rejects %j',
    (text) => {
      expect(parseHoursPerWeek(text)).toBeNull();
    },
  );

  it('validates through the form', () => {
    expect(hoursPerWeekValidator(new FormControl('0,5', { nonNullable: true }))).toBeNull();
    expect(hoursPerWeekValidator(new FormControl('mucho', { nonNullable: true }))).toEqual({
      hoursPerWeek: true,
    });
  });
});
