import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MONTHLY_SUPPORT } from '../../core/pricing/package-catalog';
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
      expect(terms.slice(0, 2)).toEqual([costs.labels.payee, costs.labels.changesWith]);
      expect(article.querySelector('dd')?.textContent).toContain(cost.payee);
    }
  });

  it('says our work includes setting up the accounts in the customer name', () => {
    const costs = SITE_CONTENT.pricing.monthlyCosts;
    const work = articleWithHeading(costs.work.name);
    expect(work.textContent).toContain(costs.work.setup);
  });

  it('shows the support price as the only amount of our work, and the packages as one-time', () => {
    const work = articleWithHeading(SITE_CONTENT.pricing.monthlyCosts.work.name);
    expect(work.textContent?.match(/\d+/g)).toEqual([
      `${MONTHLY_SUPPORT.priceMonthly}`,
      `${MONTHLY_SUPPORT.stopNoticeDays}`,
      `${MONTHLY_SUPPORT.includedChangeHours}`,
    ]);
    expect(work.textContent).toContain('en dos mitades');
  });

  it('says without unfolding anything that the agent stops without support', () => {
    const { support, name } = SITE_CONTENT.pricing.monthlyCosts.work;
    const without = articleWithHeading(name).querySelector('.without');
    expect(without?.textContent).toContain(support.without);
    expect(without?.closest('details')).toBeNull();
  });

  it('states the WhatsApp rules, the date checked and links to the official rates', () => {
    const costs = SITE_CONTENT.pricing.monthlyCosts;
    const article = articleWithHeading(costs.messages.name);
    for (const detail of costs.messages.details) {
      expect(article.textContent).toContain(detail);
    }
    expect(article.textContent).toContain(costs.messages.checkedOn);
    const link = article.querySelector<HTMLAnchorElement>('a');
    expect(link?.getAttribute('href')).toBe(costs.messages.source.url);
    expect(link?.hasAttribute('rel')).toBe(false);
  });

  it('shows the WhatsApp rules as a list with visible markers', () => {
    const article = articleWithHeading(SITE_CONTENT.pricing.monthlyCosts.messages.name);
    const list = article.querySelector('ul');
    const items = Array.from(article.querySelectorAll('li'));
    expect(items.length).toBe(SITE_CONTENT.pricing.monthlyCosts.messages.details.length);
    expect(getComputedStyle(list as HTMLElement).listStyleType).toBe('disc');
    expect(getComputedStyle(items[0]).display).toBe('list-item');
  });

  it('answers what happens without WhatsApp', () => {
    const costs = SITE_CONTENT.pricing.monthlyCosts;
    const note = element.querySelector('details.note');
    expect(note?.textContent).toContain(costs.withoutWhatsApp.question);
    expect(note?.textContent).toContain(costs.withoutWhatsApp.answer);
  });

  it('shows that answer as a note under the three costs, not as a fourth one', () => {
    expect(element.querySelectorAll('.costs > article')).toHaveLength(3);
    expect(element.querySelector('.costs .note')).toBeNull();
    expect(element.querySelector<HTMLDetailsElement>('.note')?.open).toBe(false);
  });
});
