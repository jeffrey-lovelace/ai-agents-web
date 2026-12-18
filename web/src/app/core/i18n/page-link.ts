import { inject, Pipe, PipeTransform } from '@angular/core';
import { LANGUAGE } from './language';
import { PageKey, routePathOf } from './site-addresses';

/** The router link of a page in the language of this site: `'contact' | pageLink` is `/contacto` in Spanish. */
@Pipe({ name: 'pageLink' })
export class PageLinkPipe implements PipeTransform {
  private readonly language = inject(LANGUAGE);

  transform(page: PageKey): string {
    return `/${routePathOf(page, this.language)}`;
  }
}
