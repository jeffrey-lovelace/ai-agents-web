import { Component } from '@angular/core';
import { SITE_CONTENT } from '../../content/site-content';
import { PageHeader } from '../../shared/ui/page-header/page-header';
import { ContactForm } from './contact-form';

@Component({
  selector: 'app-contact-page',
  imports: [ContactForm, PageHeader],
  template: `
    <app-page-header [heading]="page.heading" [intro]="page.intro" />
    <div class="section container"><app-contact-form /></div>
  `,
})
export class ContactPage {
  protected readonly page = SITE_CONTENT.pages.contact;
}
