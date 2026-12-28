import { Component } from '@angular/core';
import { SITE_CONTENT } from '../../content/site-content';
import { PageHeader } from '../../shared/ui/page-header/page-header';
import { ContactForm } from './contact-form';
import { FrequentQuestions } from './frequent-questions';

@Component({
  selector: 'app-contact-page',
  imports: [ContactForm, FrequentQuestions, PageHeader],
  template: `
    <app-page-header [heading]="page.heading" [intro]="page.intro" [measured]="true">
      <div class="pieces">
        <section class="piece" aria-labelledby="form-heading">
          <h2 id="form-heading" class="display">{{ formHeading }}</h2>
          <app-contact-form />
        </section>
        <app-frequent-questions class="piece" />
      </div>
    </app-page-header>
  `,
  styles: `
    .pieces {
      display: grid;
      gap: var(--space-4);
      align-items: start;
      margin-top: var(--space-6);
    }

    /* The form ends like the bubble of a message about to be sent. */
    section {
      border-bottom-right-radius: var(--radius);
    }

    h2 {
      margin-bottom: var(--space-6);
      font-size: clamp(1.625rem, 3vw, 2.5rem);
    }

    @media (min-width: 60rem) {
      .pieces {
        grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
      }
    }
  `,
})
export class ContactPage {
  protected readonly page = SITE_CONTENT.pages.contact;
  protected readonly formHeading = SITE_CONTENT.contact.formHeading;
}
