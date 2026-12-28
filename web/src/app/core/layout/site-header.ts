import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE_CONTENT } from '../../content/site-content';
import { Button } from '../../shared/ui/button/button';
import { Icon } from '../../shared/ui/icon/icon';
import { PageLinkPipe } from '../i18n/page-link';
import { PageKey } from '../i18n/site-addresses';
import { currentPage } from '../routing/current-page';
import { HeaderState } from './header-state';
import { LanguagePicker } from './language-picker';

@Component({
  selector: 'app-site-header',
  imports: [Button, Icon, LanguagePicker, PageLinkPipe, RouterLink],
  templateUrl: './site-header.html',
  styleUrl: './site-header.css',
  host: {
    '(keydown.escape)': 'closeMenu()',
    '[class.overlay]': "page() === 'home'",
    '[class.day]': 'state.day()',
  },
})
export class SiteHeader {
  protected readonly content = SITE_CONTENT;
  protected readonly menuOpen = signal(false);
  protected readonly page = currentPage();
  protected readonly state = inject(HeaderState);

  /** One answer for both: the page on screen, or else the part of the home about it. */
  protected current(page: PageKey): 'page' | 'location' | null {
    if (this.page() === page) {
      return 'page';
    }
    return this.state.section() === page ? 'location' : null;
  }

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }
}
