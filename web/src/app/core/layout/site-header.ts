import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { SITE_CONTENT } from '../../content/site-content';
import { Button } from '../../shared/ui/button/button';
import { Icon } from '../../shared/ui/icon/icon';
import { PageLinkPipe } from '../i18n/page-link';
import { LanguagePicker } from './language-picker';

@Component({
  selector: 'app-site-header',
  imports: [Button, Icon, LanguagePicker, PageLinkPipe, RouterLink, RouterLinkActive],
  templateUrl: './site-header.html',
  styleUrl: './site-header.css',
  host: { '(keydown.escape)': 'closeMenu()' },
})
export class SiteHeader {
  protected readonly content = SITE_CONTENT;
  protected readonly menuOpen = signal(false);

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }
}
