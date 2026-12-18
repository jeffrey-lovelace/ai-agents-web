import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { LANGUAGE } from '../i18n/language';
import { addressOf, Language, LANGUAGES, PageKey, SOURCE_LANGUAGE } from '../i18n/site-addresses';
import { SiteOrigin } from './site-origin';

/** Tells search engines the address of a page and of the same page in the other languages. */
@Injectable({ providedIn: 'root' })
export class SearchLinks {
  private readonly document = inject(DOCUMENT);
  private readonly language = inject(LANGUAGE);
  private readonly origin = inject(SiteOrigin).value;

  /** Without a page, such as the not-found one, there is nothing to point at. */
  update(page: PageKey | undefined): void {
    this.removeAll();
    if (!page) {
      return;
    }
    this.add({ rel: 'canonical', href: this.urlOf(page, this.language) });
    for (const language of LANGUAGES) {
      this.add({ rel: 'alternate', hreflang: language, href: this.urlOf(page, language) });
    }
    this.add({ rel: 'alternate', hreflang: 'x-default', href: this.urlOf(page, SOURCE_LANGUAGE) });
  }

  private urlOf(page: PageKey, language: Language): string {
    return `${this.origin}${addressOf(page, language)}`;
  }

  private add(attributes: Readonly<Record<string, string>>): void {
    const link = this.document.createElement('link');
    for (const [name, value] of Object.entries(attributes)) {
      link.setAttribute(name, value);
    }
    this.document.head.appendChild(link);
  }

  private removeAll(): void {
    this.document.head
      .querySelectorAll('link[rel="canonical"], link[rel="alternate"][hreflang]')
      .forEach((link) => link.remove());
  }
}
