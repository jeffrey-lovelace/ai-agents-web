import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SITE_CONTENT } from '../../content/site-content';
import { MonthlyCosts } from './monthly-costs';

describe('MonthlyCosts', () => {
  let fixture: ComponentFixture<MonthlyCosts>;
  let element: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    fixture = TestBed.createComponent(MonthlyCosts);
    fixture.componentRef.setInput('costs', SITE_CONTENT.pricing.monthlyCosts);
    fixture.detectChanges();
    element = fixture.nativeElement as HTMLElement;
  });

  function articleWithHeading(name: string): HTMLElement {
    const heading = Array.from(element.querySelectorAll('h3')).find(
      (item) => item.textContent?.trim() === name,
    );
    const article = heading?.closest('article');
    if (!article) {
      throw new Error(`Missing article: ${name}`);
    }
    return article;
  }

  it('shows the three costs, each with who is paid and what changes it', () => {
    const costs = SITE_CONTENT.pricing.monthlyCosts;
    for (const cost of [costs.work, costs.messages, costs.ai]) {
      const article = articleWithHeading(cost.name);
      const terms = Array.from(article.querySelectorAll('dt')).map((term) => term.textContent);
      expect(terms).toEqual([costs.labels.payee, costs.labels.changesWith]);
      expect(article.querySelector('dd')?.textContent).toContain(cost.payee);
    }
  });

  it('states the WhatsApp rules, the date checked and links to the official rates', () => {
    const article = articleWithHeading(SITE_CONTENT.pricing.monthlyCosts.messages.name);
    expect(article.textContent).toContain('Los mensajes que escribe tu cliente son gratis.');
    expect(article.textContent).toContain('Revisado el 16 de diciembre de 2026.');
    const link = article.querySelector<HTMLAnchorElement>('a');
    expect(link?.getAttribute('href')).toBe(
      'https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing',
    );
    expect(link?.getAttribute('rel')).toBe('noopener');
  });

  it('shows no amount for our work', () => {
    const work = articleWithHeading(SITE_CONTENT.pricing.monthlyCosts.work.name);
    expect(work.textContent).not.toMatch(/\d|[$€]/);
  });

  it('answers what happens without WhatsApp', () => {
    const answer = articleWithHeading(SITE_CONTENT.pricing.monthlyCosts.withoutWhatsApp.question);
    expect(answer.textContent).toContain('el costo de WhatsApp no aplica');
  });
});
