import { Component, PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, Route } from '@angular/router';
import { PageKey } from '../i18n/site-addresses';
import { FunnelCounter } from './funnel-counter';
import { PageViewCounter } from './page-view-counter';

@Component({ template: '' })
class EmptyPage {}

function route(page: PageKey): Route {
  return { path: page, component: EmptyPage, data: { page } };
}

describe('PageViewCounter', () => {
  async function visit(addresses: readonly string[], platform = 'browser'): Promise<unknown[]> {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          route('home'),
          route('services'),
          route('pricing'),
          route('firstTask'),
          route('contact'),
          { path: '**', component: EmptyPage },
        ]),
        { provide: PLATFORM_ID, useValue: platform },
      ],
    });
    const count = vi
      .spyOn(TestBed.inject(FunnelCounter), 'count')
      .mockImplementation(() => undefined);
    TestBed.inject(PageViewCounter).start();
    for (const address of addresses) {
      await TestBed.inject(Router).navigateByUrl(address);
    }
    return count.mock.calls.map(([event]) => event);
  }

  it('counts each view of a page of the funnel', async () => {
    const counted = await visit(['/home', '/pricing', '/firstTask', '/contact', '/home']);

    expect(counted).toEqual([
      'homeViewed',
      'packagesViewed',
      'guideViewed',
      'contactViewed',
      'homeViewed',
    ]);
  });

  it('does not count a section of the same page again, nor other pages', async () => {
    const counted = await visit(['/pricing', '/pricing#refund', '/services', '/unknown']);

    expect(counted).toEqual(['packagesViewed']);
  });

  it('counts nothing while the build prerenders the pages', async () => {
    expect(await visit(['/home'], 'server')).toEqual([]);
  });
});
