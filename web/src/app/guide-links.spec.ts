import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { HomePage } from './features/home/home-page';
import { ServicesPage } from './features/services/services-page';

describe('Links to the guide', () => {
  it.each<[string, Type<unknown>]>([
    ['home', HomePage],
    ['services', ServicesPage],
  ])('leads from the %s page to the guide', async (_, page) => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const fixture = TestBed.createComponent(page);
    await fixture.whenStable();

    const link = (fixture.nativeElement as HTMLElement).querySelector('app-guide-invitation a');
    const path = link?.getAttribute('href')?.slice(1);
    expect(path).toBe('que-automatizar');
    expect(routes.some((route) => route.path === path)).toBe(true);
  });
});
