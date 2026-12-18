import { DOCUMENT } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SOCIAL_CONTENT } from '../../content/social-content';
import { LANGUAGE } from '../i18n/language';
import { ORIGIN_PLACEHOLDER } from '../i18n/site-addresses';
import { SocialCard } from './social-card';

describe('Social card', () => {
  function tag(name: string): string | null | undefined {
    return TestBed.inject(DOCUMENT)
      .head.querySelector(`meta[property="${name}"], meta[name="${name}"]`)
      ?.getAttribute('content');
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: PLATFORM_ID, useValue: 'server' },
        { provide: LANGUAGE, useValue: 'pt' },
      ],
    });
  });

  it('points the image and the address at the placeholder origin and at the language of the page', () => {
    TestBed.inject(SocialCard).update({ title: 'Título', description: 'Texto', page: 'pricing' });

    expect(tag('og:image')).toBe(`${ORIGIN_PLACEHOLDER}/brand/social-share-pt.png`);
    expect(tag('twitter:image')).toBe(`${ORIGIN_PLACEHOLDER}/brand/social-share-pt.png`);
    expect(tag('og:url')).toBe(`${ORIGIN_PLACEHOLDER}/pt/precos`);
    expect(tag('og:locale')).toBe('pt_BR');
    expect(tag('twitter:card')).toBe('summary_large_image');
  });

  it('describes the image with its own alt text, not with the page title', () => {
    TestBed.inject(SocialCard).update({ title: 'Título', description: 'Texto', page: 'home' });

    expect(tag('og:image:alt')).toBe(SOCIAL_CONTENT.imageAlt);
  });

  it('writes the title and description of the page for both networks', () => {
    TestBed.inject(SocialCard).update({ title: 'Título', description: 'Texto', page: 'home' });

    expect(tag('og:title')).toBe('Título');
    expect(tag('twitter:title')).toBe('Título');
    expect(tag('og:description')).toBe('Texto');
    expect(tag('twitter:description')).toBe('Texto');
  });

  it('leaves out the address of a page without one, and does not keep the one of the page before', () => {
    const card = TestBed.inject(SocialCard);

    card.update({ title: 'a', description: 'b', page: 'home' });
    card.update({ title: 'a', description: 'b', page: undefined });

    expect(tag('og:url')).toBeUndefined();
  });
});
