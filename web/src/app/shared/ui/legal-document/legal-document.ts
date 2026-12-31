import { Component, input } from '@angular/core';
import { LEGAL_CONTENT } from '../../../content/legal-content';
import { LegalSection } from '../../../content/site-content.model';
import { PageHeader } from '../page-header/page-header';

/** A page of legal text: its title, the draft notice while a lawyer has not approved it, and its sections. */
@Component({
  selector: 'app-legal-document',
  imports: [PageHeader],
  template: `
    <app-page-header [heading]="heading()" [intro]="intro()" [compact]="true" />
    <div class="container">
      @if (draft()) {
        <p class="draft" role="note">{{ draftNotice }}</p>
      }
      @for (section of sections(); track section.heading) {
        <section>
          <h2>{{ section.heading }}</h2>
          @for (paragraph of section.paragraphs; track paragraph) {
            <p>{{ paragraph }}</p>
          }
          @if (section.retention) {
            <p data-retention>{{ section.retention }}</p>
          }
          @for (list of section.lists; track list.items) {
            @if (list.label) {
              <h3>{{ list.label }}</h3>
            }
            <ul>
              @for (item of list.items; track item) {
                <li>{{ item }}</li>
              }
            </ul>
          }
        </section>
      }
    </div>
  `,
  styles: `
    .container {
      display: grid;
      grid-template-columns: minmax(0, 65ch);
      gap: var(--space-8);
      padding-block: var(--space-8) var(--space-12);
    }

    section {
      display: grid;
      gap: var(--space-3);
    }

    h2 {
      font-size: var(--text-xl);
    }

    h3 {
      font-size: var(--text-base);
    }

    p,
    li {
      overflow-wrap: anywhere;
    }

    ul {
      display: grid;
      gap: var(--space-2);
      padding-left: var(--space-6);
      list-style: disc;
    }

    .draft {
      padding: var(--space-4);
      border-radius: var(--radius);
      background: var(--color-danger-soft);
      color: var(--color-danger);
      font-weight: 620;
    }
  `,
})
export class LegalDocument {
  readonly heading = input.required<string>();
  readonly intro = input.required<string>();
  readonly sections = input.required<readonly LegalSection[]>();
  readonly draft = input.required<boolean>();

  protected readonly draftNotice = LEGAL_CONTENT.draftNotice;
}
