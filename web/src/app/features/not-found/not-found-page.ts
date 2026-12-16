import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE_CONTENT } from '../../content/site-content';
import { Button } from '../../shared/ui/button/button';
import { PageHeader } from '../../shared/ui/page-header/page-header';

@Component({
  selector: 'app-not-found-page',
  imports: [Button, PageHeader, RouterLink],
  template: `
    <app-page-header [heading]="page.heading" [intro]="page.intro" />
    <div class="container section">
      <a appButton routerLink="/">Ir al inicio</a>
    </div>
  `,
})
export class NotFoundPage {
  protected readonly page = SITE_CONTENT.pages.notFound;
}
