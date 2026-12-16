import { Directive, input } from '@angular/core';

export type ButtonVariant = 'primary' | 'secondary' | 'accent';

/** Button styles for a native link or button, which keep their own semantics. */
@Directive({
  selector: 'a[appButton], button[appButton]',
  host: {
    class: 'button',
    '[class.button--primary]': "variant() === 'primary'",
    '[class.button--secondary]': "variant() === 'secondary'",
    '[class.button--accent]': "variant() === 'accent'",
  },
})
export class Button {
  readonly variant = input<ButtonVariant>('primary');
}
