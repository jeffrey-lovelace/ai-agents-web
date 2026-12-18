import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { SITE_CONTENT } from '../../content/site-content';
import { deepestRoute, pageOf } from '../routing/current-page';
import { SearchLinks } from './search-links';
import { SocialCard } from './social-card';

/** Sets the title, the description and the links for search engines of each page from its route. */
@Injectable({ providedIn: 'root' })
export class PageMetadataStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly searchLinks = inject(SearchLinks);
  private readonly socialCard = inject(SocialCard);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const fullTitle = `${this.buildTitle(snapshot) ?? ''} | ${SITE_CONTENT.brandName}`;
    const description: unknown = deepestRoute(snapshot.root).data['description'];
    const content = typeof description === 'string' ? description : '';

    this.title.setTitle(fullTitle);
    this.meta.updateTag({ name: 'description', content });
    const page = pageOf(snapshot.root);
    this.socialCard.update({ title: fullTitle, description: content, page });
    this.searchLinks.update(page);
  }
}
