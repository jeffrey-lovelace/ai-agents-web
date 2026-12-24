import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DEMO_CHAT_CONTENT } from '../../content/demo-chat-content';
import { HOME_CONTENT } from '../../content/home-content';
import { SITE_CONTENT } from '../../content/site-content';
import { DemoQuestionStore } from '../../core/demo-question/demo-question-store';
import { PackageTerms } from '../../core/pricing/package-catalog';
import { PACKAGE_TERMS, PRODUCTION_BUILD } from '../../core/pricing/package-tokens';
import { HomePage } from './home-page';

describe('HomePage packages', () => {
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

  it('lists each published package with its price and a link to its details', () => {
    const page = render([
      { id: 'enquiry', price: 690, deliveryBusinessDays: 10 },
      { id: 'documents', price: 550, deliveryBusinessDays: 7 },
    ]);

    const cards = page.querySelectorAll('ul.packages > li');
    expect(cards).toHaveLength(2);
    expect(cards[0].textContent).toContain('690');
    expect(cards[0].querySelector('a')?.getAttribute('href')).toContain('package-enquiry');
  });

  it('states the lowest price under the hero buttons', () => {
    const page = render([
      { id: 'enquiry', price: 690, deliveryBusinessDays: 10 },
      { id: 'documents', price: 550, deliveryBusinessDays: 7 },
    ]);

    expect(page.querySelector('.facts')?.textContent).toContain('550');
  });

  it('shows no package section and no price line when no package is published', () => {
    const page = render([{ id: 'enquiry', price: null, deliveryBusinessDays: 10 }]);

    expect(page.querySelector('ul.packages')).toBeNull();
    expect(page.querySelector('.facts')?.textContent).not.toContain('USD');
  });

  it('leads to the live demo from a recorded example that says it is not live', () => {
    const page = render([{ id: 'enquiry', price: 690, deliveryBusinessDays: 10 }]);

    const preview = page.querySelector('app-demo-preview') as HTMLElement;
    expect(preview.querySelector('a[appbutton]')?.getAttribute('href')).toContain('demos');
    expect(preview.textContent).toContain(DEMO_CHAT_CONTENT.recordedLabel);
    expect(preview.querySelectorAll('.booked')).toHaveLength(1);
  });

  it('keeps the question that the visitor chooses, for the demo to write', () => {
    const page = render([{ id: 'enquiry', price: 690, deliveryBusinessDays: 10 }]);

    page.querySelectorAll<HTMLAnchorElement>('app-demo-preview .question')[1].click();

    expect(TestBed.inject(DemoQuestionStore).take()).toBe(DEMO_CHAT_CONTENT.suggestions[0]);
  });

  it('asks about prices, free times and booking, and not about medicine', () => {
    const page = render([{ id: 'enquiry', price: 690, deliveryBusinessDays: 10 }]);

    const questions = [...page.querySelectorAll('app-demo-preview .question')].map((link) =>
      link.textContent?.trim(),
    );
    expect(questions).toEqual([
      DEMO_CHAT_CONTENT.suggestions[1],
      DEMO_CHAT_CONTENT.suggestions[0],
      HOME_CONTENT.preview.bookingQuestion,
    ]);
  });

  it('draws one example for each package, under the service it belongs to', () => {
    const page = render([{ id: 'enquiry', price: 690, deliveryBusinessDays: 10 }]);

    const groups = [...page.querySelectorAll('app-work-examples .works > li')];
    expect(groups.map((group) => group.querySelector('h3')?.textContent)).toEqual([
      SITE_CONTENT.services[0].name,
      SITE_CONTENT.services[2].name,
    ]);
    expect(groups.map((group) => group.querySelectorAll('figure').length)).toEqual([2, 1]);
    expect(page.querySelectorAll('app-work-examples figcaption')).toHaveLength(3);
  });

  it('describes automation and integrations without an example', () => {
    const page = render([{ id: 'enquiry', price: 690, deliveryBusinessDays: 10 }]);

    const lines = [...page.querySelectorAll('app-work-examples .others > li')];
    expect(lines.map((line) => line.querySelector('p')?.textContent)).toEqual([
      SITE_CONTENT.services[1].summary,
      SITE_CONTENT.services[3].summary,
    ]);
    expect(page.querySelector('app-work-examples .others figure')).toBeNull();
  });

  it('says beside the home prices that payments are not refundable', () => {
    const page = render([{ id: 'enquiry', price: 690, deliveryBusinessDays: 10 }]);

    expect(page.querySelector('.monthly')?.textContent).toContain(
      SITE_CONTENT.pricing.packages.nonRefundable,
    );
  });

  it('offers the live demo from the first screen with a link, not a third button', () => {
    const page = render([{ id: 'enquiry', price: 690, deliveryBusinessDays: 10 }]);

    const link = page.querySelector('.hero-copy .try-live');
    expect(link?.getAttribute('href')).toContain('demos');
    expect(page.querySelectorAll('.hero-copy a[appbutton]')).toHaveLength(2);
  });

  it('says beside the packages that there are monthly costs, with a link to them', () => {
    const page = render([{ id: 'enquiry', price: 690, deliveryBusinessDays: 10 }]);

    const note = page.querySelector('.monthly');
    expect(note?.textContent).toContain(HOME_CONTENT.packages.monthlyNote);
    expect(note?.querySelector('a')?.getAttribute('href')).toContain('#monthly-costs');
  });
});
