import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRouteSnapshot, RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { SITE_CONTENT } from '../../content/site-content';

/** Sets the title and the description of each page from its route. */
@Injectable({ providedIn: 'root' })
export class PageMetadataStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const fullTitle = `${this.buildTitle(snapshot) ?? ''} | ${SITE_CONTENT.brandName}`;
    const description = this.findDescription(snapshot.root);

    this.title.setTitle(fullTitle);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:title', content: fullTitle });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
  }

  private findDescription(root: ActivatedRouteSnapshot): string {
    let route = root;
    while (route.firstChild) {
      route = route.firstChild;
    }
    const description: unknown = route.data['description'];
    return typeof description === 'string' ? description : '';
  }
}
