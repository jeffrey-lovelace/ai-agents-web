import { Component, inject, LOCALE_ID } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PACKAGE_TEXTS } from '../../content/packages-content';
import { SITE_CONTENT } from '../../content/site-content';
import { PageLinkPipe } from '../../core/i18n/page-link';
import { PACKAGE_CATALOG } from '../../core/pricing/package-catalog';
import { PACKAGE_TERMS, PRODUCTION_BUILD } from '../../core/pricing/package-tokens';
import { Button } from '../../shared/ui/button/button';
import { CallToAction } from '../../shared/ui/call-to-action/call-to-action';
import { GuideInvitation } from '../../shared/ui/guide-invitation/guide-invitation';
import { Icon } from '../../shared/ui/icon/icon';
import { PageHeader } from '../../shared/ui/page-header/page-header';
import { publishedViews } from '../../shared/ui/price-card/package-view';

@Component({
  selector: 'app-services-page',
  imports: [Button, CallToAction, GuideInvitation, Icon, PageHeader, PageLinkPipe, RouterLink],
  template: `
    <app-page-header [heading]="page.heading" [intro]="page.intro" />
    <ul>
      @for (service of services; track service.id) {
        <li class="field-row">
          <div class="container">
            <div class="about">
              <h2 class="display"><app-icon [name]="service.icon" />{{ service.name }}</h2>
              <p class="summary">{{ service.summary }}</p>
              <dl>
                <div>
                  <dt i18n>Un día normal</dt>
                  <dd>{{ service.day }}</dd>
                </div>
                <div>
                  <dt i18n>Para qué negocios</dt>
                  <dd>{{ service.suits }}</dd>
                </div>
              </dl>
            </div>
            <div class="facts">
              <dl>
                <div>
                  <dt i18n>Qué ves al final</dt>
                  <dd>{{ service.result }}</dd>
                </div>
                <div>
                  <dt>{{ labels.excludes }}</dt>
                  <dd>
                    <ul class="excluded">
                      @for (item of service.excludes; track item) {
                        <li><app-icon name="x" />{{ item }}</li>
                      }
                    </ul>
                  </dd>
                </div>
              </dl>
              @if (service.view; as view) {
                <div class="price">
                  <p>
                    <strong class="display">{{ view.price }}</strong> {{ view.priceNote }}
                  </p>
                  @if (view.halves) {
                    <p>{{ view.halves }}.</p>
                  }
                  <p>{{ view.monthlyNote }}. {{ nonRefundable }}.</p>
                  <p>{{ view.paysFor }}</p>
                  <a
                    appButton
                    [routerLink]="'pricing' | pageLink"
                    [fragment]="'package-' + service.id"
                    ><ng-container i18n>Ver el paquete y sus condiciones</ng-container
                    ><span class="visually-hidden">: {{ service.name }}</span></a
                  >
                </div>
              }
            </div>
          </div>
        </li>
      }
    </ul>
    <app-guide-invitation class="container invitation" />
    <app-call-to-action />
  `,
  styles: `
    /* Each package is its own field: what it does, what it does not, and its price. */
    .field-row {
      padding-block: var(--space-section);
      background: var(--color-tape-400);
      color: var(--color-ink);
    }

    .field-row:nth-child(3n + 2) {
      background: var(--color-pine-100);
    }

    .field-row:nth-child(3n) {
      background: var(--color-pine-700);
      color: var(--color-white);
    }

    .field-row > .container {
      display: grid;
      gap: var(--space-6) var(--space-12);
    }

    h2 {
      --icon-size: 3rem;

      display: grid;
      gap: var(--space-4);
      align-content: start;
      margin-bottom: var(--space-2);
      font-size: clamp(1.75rem, 1rem + 2.6vw, 3.25rem);
      hyphens: auto;
      overflow-wrap: anywhere;
    }

    .summary {
      font-size: var(--text-lg);
    }

    .about,
    .facts,
    dl {
      display: grid;
      gap: var(--space-4);
      align-content: start;
    }

    dl {
      margin: 0;
    }

    dt {
      font-weight: 750;
    }

    dd {
      margin: 0;
    }

    .excluded li {
      display: flex;
      gap: var(--space-2);
      align-items: baseline;
    }

    .excluded app-icon {
      flex: none;
    }

    /* The price is a white piece on each field. */
    .price {
      --focus: var(--color-pine-500);

      display: grid;
      gap: var(--space-2);
      justify-items: start;
      padding: var(--space-6);
      border-radius: var(--radius-piece);
      background: var(--surface);
      color: var(--text);
    }

    .price strong {
      font-size: var(--text-section);
    }

    .invitation {
      padding-block: var(--space-12);
    }

    @media (min-width: 52rem) {
      .field-row > .container {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
  `,
})
export class ServicesPage {
  protected readonly page = SITE_CONTENT.pages.services;
  protected readonly labels = SITE_CONTENT.pricing.packages.labels;
  protected readonly nonRefundable = SITE_CONTENT.pricing.packages.nonRefundable;
  protected readonly services = this.describe();

  private describe() {
    const views = publishedViews(
      inject(PACKAGE_TERMS),
      inject(PRODUCTION_BUILD),
      PACKAGE_TEXTS,
      SITE_CONTENT.pricing.packages,
      inject(LOCALE_ID),
    );
    return PACKAGE_CATALOG.map(({ id }) => ({
      id,
      ...SITE_CONTENT.services[id],
      ...PACKAGE_TEXTS[id],
      view: views.find((view) => view.id === id),
    }));
  }
}
