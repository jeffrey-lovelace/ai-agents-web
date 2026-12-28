import { Injectable, signal } from '@angular/core';
import { PageKey } from '../i18n/site-addresses';

/** What the page under a header that stays on screen tells it. */
@Injectable({ providedIn: 'root' })
export class HeaderState {
  /** The part of the home that is on screen, named as the menu entry about it, or null. */
  readonly section = signal<PageKey | null>(null);
  /** True over yellow, where the header needs ink. */
  readonly day = signal(false);
}
