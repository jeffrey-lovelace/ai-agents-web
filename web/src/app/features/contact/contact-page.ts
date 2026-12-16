import { Component } from '@angular/core';
import { SITE_CONTENT } from '../../content/site-content';
import { PageHeader } from '../../shared/ui/page-header/page-header';
import { ContactForm } from './contact-form';
import { FrequentQuestions } from './frequent-questions';

@Component({
  selector: 'app-contact-page',
  imports: [ContactForm, FrequentQuestions, PageHeader],
  template: `
    <app-page-header [heading]="page.heading" [intro]="page.intro" />
    <div class="section container">
      <app-frequent-questions />
      <section aria-labelledby="form-heading">
        <h2 id="form-heading">{{ formHeading }}</h2>
        <app-contact-form />
      </section>
    </div>
  `,
  styles: `
    .section {
      display: grid;
      gap: var(--space-12);
    }

    h2 {
      margin-bottom: var(--space-6);
      font-size: var(--text-xl);
    }
  `,
})
export class ContactPage {
  protected readonly page = SITE_CONTENT.pages.contact;
  protected readonly formHeading = SITE_CONTENT.contact.formHeading;
}
