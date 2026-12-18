import { DOCUMENT } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LANGUAGE } from '../i18n/language';
import { ORIGIN_PLACEHOLDER } from '../i18n/site-addresses';
import { SearchLinks } from './search-links';

describe('Links for search engines', () => {
  it('writes the placeholder origin when prerendering, for the deployment to replace', () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: PLATFORM_ID, useValue: 'server' },
        { provide: LANGUAGE, useValue: 'pt' },
      ],
    });

    TestBed.inject(SearchLinks).update('pricing');

    const head = TestBed.inject(DOCUMENT).head;
    expect(head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      `${ORIGIN_PLACEHOLDER}/pt/precos`,
    );
    expect(head.querySelector('link[hreflang="x-default"]')?.getAttribute('href')).toBe(
      `${ORIGIN_PLACEHOLDER}/precios`,
    );
  });

  it('keeps one set of links after several pages', () => {
    TestBed.configureTestingModule({});
    const searchLinks = TestBed.inject(SearchLinks);

    searchLinks.update('home');
    searchLinks.update('demos');

    const head = TestBed.inject(DOCUMENT).head;
    expect(head.querySelectorAll('link[rel="canonical"]').length).toBe(1);
    expect(head.querySelectorAll('link[hreflang]').length).toBe(4);
  });
});
