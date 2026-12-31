import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DEMO_CHAT_CONTENT } from '../../content/demo-chat-content';
import { HOME_CONTENT } from '../../content/home-content';
import { SITE_CONTENT } from '../../content/site-content';
import { DemoQuestionStore } from '../../core/demo-question/demo-question-store';
import { PackageTerms } from '../../core/pricing/package-catalog';
import { PACKAGE_TERMS, PRODUCTION_BUILD } from '../../core/pricing/package-tokens';
import { HomePage } from './home-page';

describe('HomePage', () => {
  function render(terms: readonly PackageTerms[], production = true): HTMLElement {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', children: [] }]),
        { provide: PACKAGE_TERMS, useValue: terms },
        { provide: PRODUCTION_BUILD, useValue: production },
      ],
    });
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  const ALL: readonly PackageTerms[] = [
    { id: 'enquiry', price: 690, deliveryBusinessDays: 10 },
    { id: 'appointment', price: 1090, deliveryBusinessDays: 15 },
    { id: 'documents', price: 550, deliveryBusinessDays: 7 },
  ];

  it('lists each published package with its price and a link to its details', () => {
    const page = render([ALL[0], ALL[2]]);

    const rows = page.querySelectorAll('ul.packages > li');
    expect(rows).toHaveLength(2);
    expect(rows[0].textContent).toContain('690');
    expect(rows[0].querySelector('a')?.getAttribute('href')).toContain('package-enquiry');
  });

  it('tells the three acts with their prices and that payments are not refundable', () => {
    const page = render(ALL);

    for (const id of ['enquiry', 'appointment', 'documents'] as const) {
      const act = page.querySelector(`#${id}`);
      expect(act?.querySelector('h2')?.textContent).toContain(HOME_CONTENT.acts[id].heading);
      expect(act?.querySelector('.cost')).not.toBeNull();
      expect(act?.textContent).toContain(SITE_CONTENT.pricing.packages.nonRefundable);
    }
  });

  it('says in each act and price row what is paid monthly, and what the first year adds up to', () => {
    const page = render(ALL);
    const totals = { enquiry: 'USD 1.779', appointment: 'USD 2.179', documents: 'USD 1.639' };
    const rows = page.querySelectorAll('ul.packages > li');

    Object.entries(totals).forEach(([id, total], index) => {
      expect(page.querySelector(`#${id}`)?.textContent).toContain('más USD 99 al mes');
      expect(rows[index].querySelector('.monthly')?.textContent).toContain('más USD 99 al mes');
      expect(rows[index].querySelector('.year')?.textContent).toContain(`Primer año: ${total}`);
    });
  });

  it('shows each half beside its price, and when the agent is activated', () => {
    const page = render(ALL);
    const rows = page.querySelectorAll('ul.packages > li');

    ['USD 345', 'USD 545', 'USD 275'].forEach((half, index) => {
      expect(rows[index].querySelector('.halves')?.textContent).toContain(
        `${half} al empezar y ${half} en la entrega`,
      );
    });
    expect(page.querySelector('#prices .terms')?.textContent).toContain(
      'el agente se activa con la segunda',
    );
  });

  it('states no price where no package is published', () => {
    const page = render([{ id: 'enquiry', price: null, deliveryBusinessDays: 10 }]);

    expect(page.querySelector('ul.packages')).toBeNull();
    expect(page.querySelector('.cost')).toBeNull();
  });

  it('says beside the prices what is paid once, each month and from the own account', () => {
    const page = render(ALL);

    const prices = page.querySelector('#prices');
    expect(prices?.querySelectorAll('.terms p')).toHaveLength(3);
    const links = [...(prices?.querySelectorAll('.more a') ?? [])].map((a) =>
      a.getAttribute('href'),
    );
    expect(links.join(' ')).toContain('#monthly-costs');
    expect(links.join(' ')).toContain('#payments-and-changes');
  });

  it('keeps the question that the visitor chooses, for the demo to write', () => {
    const page = render(ALL);

    page.querySelector<HTMLAnchorElement>('#appointment .question')?.click();

    expect(TestBed.inject(DemoQuestionStore).take()).toBe(HOME_CONTENT.bookingQuestion);
  });

  it('keeps no question for a press that opens the demo elsewhere', () => {
    const page = render(ALL);
    const question = page.querySelector('#appointment .question') as HTMLAnchorElement;

    for (const modifier of ['ctrlKey', 'metaKey', 'shiftKey']) {
      question.addEventListener('click', (event) => event.preventDefault(), { once: true });
      question.dispatchEvent(
        new MouseEvent('click', { bubbles: true, cancelable: true, [modifier]: true }),
      );
    }

    expect(TestBed.inject(DemoQuestionStore).take()).toBeFalsy();
  });

  it('asks about a price in the act that answers messages', () => {
    const page = render(ALL);

    expect(page.querySelector('#enquiry .question')?.textContent?.trim()).toBe(
      DEMO_CHAT_CONTENT.suggestions[1],
    );
  });

  it('offers the demo, the prices and the contact page as links', () => {
    const page = render(ALL);

    const hero = [...page.querySelectorAll('.hero a')].map((a) => a.getAttribute('href'));
    expect(hero).toHaveLength(2);
    expect(hero[0]).toContain('demos');
    expect(hero[1]).toContain('#prices');
    expect(page.querySelector('#contact a[appbutton]')?.getAttribute('href')).toContain('contact');
  });

  it('says in the first heading what is sold and where the prices begin, from the catalog', () => {
    const page = render(ALL);

    const heading = page.querySelector('h1')?.textContent ?? '';
    expect(heading).toContain(HOME_CONTENT.hero.kicker);
    expect(heading).toContain(SITE_CONTENT.pages.home.heading);
    const from = page.querySelector('.hero app-hero-offer')?.textContent ?? '';
    expect(from).toContain('USD 550');
    expect(from).toContain(SITE_CONTENT.pricing.packages.nonRefundable);
    expect(page.querySelector('.hero app-examples-label')?.textContent).toContain(
      HOME_CONTENT.hero.examples,
    );
  });

  it('has one first heading and reads in order', () => {
    const page = render(ALL);

    expect(page.querySelectorAll('h1')).toHaveLength(1);
    expect(page.querySelectorAll('[data-scene]')).toHaveLength(6);
  });

  it('explains how the work goes after the conditions, in five steps', () => {
    const page = render(ALL);

    const prices = page.querySelector('#prices');
    expect(prices?.textContent).toContain(SITE_CONTENT.process.intro);
    expect(prices?.querySelectorAll('app-home-steps li')).toHaveLength(5);
  });

  it('never gives the price of the first screen without what is paid each month', () => {
    const offer = render(ALL).querySelector('.hero app-hero-offer')?.textContent;

    expect(offer).toContain('USD 550');
    expect(offer).toContain('USD 99 al mes');
  });

  it('shows our own picture of the opening scene until the scene is drawn', () => {
    const page = render(ALL);

    const image = page.querySelector('.hero app-opening-still img');
    expect(image?.getAttribute('src')).toBe('/scene/opening-phone-es.webp');
    expect(image?.getAttribute('alt')).toBe('');
    expect(image?.getAttribute('width')).toBe('585');
  });
});
