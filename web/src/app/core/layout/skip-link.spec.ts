import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from '../../app';
import { buildRoutes } from '../../app.routes';
import { LANGUAGE } from '../i18n/language';
import { MAIN_CONTENT_ID } from './skip-link';

async function renderSiteAt(url: string): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    providers: [provideRouter(buildRoutes('es')), { provide: LANGUAGE, useValue: 'es' }],
  });
  const fixture = TestBed.createComponent(App);
  document.body.appendChild(fixture.nativeElement);
  await TestBed.inject(Router).navigateByUrl(url);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('Skip link', () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  it('is the first focusable item and points at the main content of this page', async () => {
    const site = await renderSiteAt('/precios');

    const first = site.querySelector<HTMLAnchorElement>('a[href], button, input, select, textarea');
    expect(first?.textContent?.trim()).toBe('Saltar al contenido');
    expect(first?.getAttribute('href')).toBe(`/precios#${MAIN_CONTENT_ID}`);
    expect(site.querySelector('main')?.id).toBe(MAIN_CONTENT_ID);
  });

  it('moves the focus to the main content', async () => {
    const site = await renderSiteAt('/precios');

    site.querySelector<HTMLAnchorElement>('app-skip-link a')?.click();

    expect(document.activeElement).toBe(site.querySelector('main'));
  });
});
