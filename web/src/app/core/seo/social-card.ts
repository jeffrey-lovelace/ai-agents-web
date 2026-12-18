import { inject, Injectable } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { SITE_CONTENT } from '../../content/site-content';
import { SOCIAL_CONTENT } from '../../content/social-content';
import { LANGUAGE } from '../i18n/language';
import { addressOf, PageKey } from '../i18n/site-addresses';
import { SiteOrigin } from './site-origin';

const OPEN_GRAPH_LOCALES = { es: 'es_ES', en: 'en_US', pt: 'pt_BR' } as const;

/** The image that Open Graph and Twitter cards show, one per language: the picture has words in it. */
export function socialImagePath(language: string): string {
  return `/brand/social-share-${language}.png`;
}

/** Writes the tags that make a shared link a card, with the title and description of the page. */
@Injectable({ providedIn: 'root' })
export class SocialCard {
  private readonly meta = inject(Meta);
  private readonly language = inject(LANGUAGE);
  private readonly origin = inject(SiteOrigin).value;

  update(card: { title: string; description: string; page: PageKey | undefined }): void {
    const tags: Record<string, string> = {
      'og:type': 'website',
      'og:site_name': SITE_CONTENT.brandName,
      'og:locale': OPEN_GRAPH_LOCALES[this.language],
      'og:title': card.title,
      'og:description': card.description,
      'og:image': `${this.origin}${socialImagePath(this.language)}`,
      'og:image:width': '1200',
      'og:image:height': '630',
      'og:image:alt': SOCIAL_CONTENT.imageAlt,
      'twitter:card': 'summary_large_image',
      'twitter:title': card.title,
      'twitter:description': card.description,
      'twitter:image': `${this.origin}${socialImagePath(this.language)}`,
    };
    for (const [key, content] of Object.entries(tags)) {
      this.meta.updateTag(
        key.startsWith('og:') ? { property: key, content } : { name: key, content },
      );
    }
    if (card.page) {
      this.meta.updateTag({
        property: 'og:url',
        content: `${this.origin}${addressOf(card.page, this.language)}`,
      });
    } else {
      this.meta.removeTag('property="og:url"');
    }
  }
}
