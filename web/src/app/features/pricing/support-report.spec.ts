import { readFileSync } from 'node:fs';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SITE_CONTENT } from '../../content/site-content';
import { MONTHLY_SUPPORT } from '../../core/pricing/package-catalog';
import { SupportReport } from './support-report';

const report = SITE_CONTENT.pricing.supportReport;

describe('SupportReport', () => {
  let element: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([{ path: '**', children: [] }])] });
    const fixture: ComponentFixture<SupportReport> = TestBed.createComponent(SupportReport);
    fixture.componentRef.setInput('report', report);
    fixture.detectChanges();
    element = fixture.nativeElement as HTMLElement;
  });

  it('shows a sample report labelled as an example with made-up numbers', () => {
    const terms = Array.from(element.querySelectorAll('dt')).map((term) => term.textContent);
    expect(terms).toEqual(report.sample.items.map((item) => item.label));
    expect(element.querySelector('.notice')?.textContent).toBe(report.sample.notice);
    expect(report.sample.notice).toContain('inventadas');
  });

  it('shows the hours used out of the hours the plan includes', () => {
    const hours = report.sample.items.find((item) => item.label === 'Horas de cambios usadas');
    expect(hours?.value).toContain(`${MONTHLY_SUPPORT.includedChangeHours}`);
  });

  it('says the report holds no conversation text or personal data', () => {
    expect(element.textContent).toContain(report.privacy);
  });

  it('links to the contact page to ask for an adjustment', () => {
    const link = element.querySelector<HTMLAnchorElement>('a');
    expect(link?.textContent?.trim()).toBe(report.adjust.label);
    expect(link?.getAttribute('href')).toContain('contact');
  });

  it('gives the cancellation steps and the notice from the catalog in the same place', () => {
    const cancel = element.querySelector('.cancel') as HTMLElement;
    const steps = Array.from(cancel.querySelectorAll('li')).map((step) => step.textContent);
    expect(steps).toEqual([...report.cancel.steps]);
    expect(cancel.textContent).toContain(`${MONTHLY_SUPPORT.stopNoticeDays} días`);
  });
});

describe('Support report translations', () => {
  const texts = [
    report.heading,
    report.sample.notice,
    ...report.sample.items.map((item) => item.label),
    report.privacy,
    report.adjust.label,
    report.cancel.heading,
  ];

  for (const language of ['en', 'pt']) {
    it(`has the sample report in ${language}, labelled as an example`, () => {
      const file = readFileSync(`src/locale/messages.${language}.xlf`, 'utf8');
      for (const text of texts) {
        const unit = file.split('<unit ').find((part) => part.includes(`<source>${text}</source>`));
        expect(unit, text).toBeDefined();
        expect(unit).toMatch(/<target>[^<]+<\/target>/);
      }
    });
  }
});
