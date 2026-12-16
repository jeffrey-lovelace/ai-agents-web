import { Component, computed, input } from '@angular/core';
import { Icon } from '../icon/icon';
import { IconName } from '../icon/icon-name';

export type AlertTone = 'success' | 'error';

@Component({
  selector: 'app-alert',
  imports: [Icon],
  host: {
    '[attr.role]': "tone() === 'error' ? 'alert' : 'status'",
    '[class.error]': "tone() === 'error'",
  },
  template: `
    <app-icon [name]="icon()" />
    <div><ng-content /></div>
  `,
  styles: `
    :host {
      display: flex;
      gap: var(--space-3);
      padding: var(--space-4);
      border-radius: var(--radius);
      background: var(--color-pine-100);
      color: var(--color-pine-900);
    }

    :host(.error) {
      background: var(--color-danger-soft);
      color: var(--color-danger);
    }

    app-icon {
      margin-top: 0.2em;
    }
  `,
})
export class Alert {
  readonly tone = input.required<AlertTone>();

  protected readonly icon = computed<IconName>(() =>
    this.tone() === 'error' ? 'circle-alert' : 'circle-check',
  );
}
