import { LegalSection } from '../../content/site-content.model';
import { SITE_CONTENT } from '../../content/site-content';
import { TERMS_TEXTS } from '../../content/terms-content';
import { PackageView } from '../../shared/ui/price-card/package-view';

/** The terms of sale, made of the same texts and numbers as the pages that sell, so they cannot disagree. */
export function termsSections(packages: readonly PackageView[]): LegalSection[] {
  const { packages: texts, monthlyCosts, supportReport } = SITE_CONTENT.pricing;
  const scope = [texts.labels.includes, texts.labels.excludes, texts.labels.provides];
  return [
    { heading: TERMS_TEXTS.seller.heading, paragraphs: [TERMS_TEXTS.seller.text] },
    ...packages.map((view) => ({
      heading: view.name,
      paragraphs: [
        view.summary,
        [view.price, view.priceNote].join(' '),
        ...(view.halves ? [view.halves] : []),
        view.monthlyNote,
        ...view.delivery.values,
      ],
      lists: [...view.facts, ...view.details]
        .filter(({ label }) => scope.includes(label))
        .map(({ label, values }) => ({ label, items: values })),
    })),
    {
      heading: texts.terms.paymentsLabel,
      paragraphs: [texts.payment],
      lists: [{ items: [...texts.terms.payments, TERMS_TEXTS.unpaid, TERMS_TEXTS.reminder] }],
    },
    {
      heading: TERMS_TEXTS.testing,
      paragraphs: [SITE_CONTENT.process.steps[3].detail],
      lists: [{ items: texts.terms.changes }],
    },
    {
      heading: monthlyCosts.work.name,
      paragraphs: [
        texts.pay.monthly.what,
        ...supportReport.cancel.steps,
        supportReport.cancel.notice,
      ],
    },
    {
      heading: texts.pay.usage.title,
      paragraphs: [texts.pay.usage.what, monthlyCosts.work.setup],
    },
    { heading: texts.outsideScope.heading, paragraphs: [texts.outsideScope.text] },
    { heading: TERMS_TEXTS.pending.heading, paragraphs: [TERMS_TEXTS.pending.text] },
  ];
}
