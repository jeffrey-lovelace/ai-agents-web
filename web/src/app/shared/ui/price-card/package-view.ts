import {
  PackageId,
  PackageTerms,
  PRICE_CURRENCY,
  publishedPackages,
} from '../../../core/pricing/package-catalog';
import { PackageText, PackagesContent } from '../../../content/site-content.model';

/** A fact of a package: one line or a list, and optionally a link to the section that explains it. */
export interface PackageFact {
  readonly label: string;
  readonly values: readonly string[];
  readonly link?: { readonly text: string; readonly fragment: string };
}

/** What a package card shows. Every package gets the same facts in the same order. */
export interface PackageView {
  readonly id: PackageId;
  readonly name: string;
  readonly summary: string;
  readonly price: string;
  readonly priceNote: string;
  readonly facts: readonly PackageFact[];
  /** Folded in the card: what is not included and what the customer provides. */
  readonly details: readonly PackageFact[];
}

export const PAYMENTS_SECTION = 'payments-and-changes';
export const COSTS_SECTION = 'monthly-costs';

export function formatPrice(amount: number, locale: string): string {
  const number = new Intl.NumberFormat(locale, {
    maximumFractionDigits: 0,
    // Spanish skips the separator in four digits by default. The TypeScript lib types only know booleans.
    useGrouping: 'always' as unknown as boolean,
  }).format(amount);
  return `${PRICE_CURRENCY} ${number}`;
}

export function buildPackageView(
  terms: PackageTerms,
  text: PackageText,
  content: PackagesContent,
  locale: string,
): PackageView {
  const { labels } = content;
  return {
    id: terms.id,
    name: text.name,
    summary: text.summary,
    price: terms.price === null ? content.unavailable : formatPrice(terms.price, locale),
    priceNote: content.oneTime,
    facts: [
      { label: labels.includes, values: text.includes },
      { label: labels.delivery, values: [content.deliveryText(terms.deliveryBusinessDays)] },
      { label: labels.rounds, values: [content.roundsShort] },
      {
        label: labels.payments,
        values: [content.nonRefundable],
        link: { text: content.paymentTermsLink, fragment: PAYMENTS_SECTION },
      },
      {
        label: labels.monthly,
        values: [text.usesWhatsApp ? content.monthlyWithWhatsApp : content.monthlyWithoutWhatsApp],
        link: { text: content.monthlyLink, fragment: COSTS_SECTION },
      },
    ],
    details: [
      { label: labels.excludes, values: text.excludes },
      { label: labels.provides, values: text.provides },
    ],
  };
}

/** The cards of the packages that may be shown: every page that lists packages builds them the same way. */
export function publishedViews(
  catalog: readonly PackageTerms[],
  production: boolean,
  texts: Readonly<Record<PackageId, PackageText>>,
  content: PackagesContent,
  locale: string,
): PackageView[] {
  return publishedPackages(catalog, production).map((terms) =>
    buildPackageView(terms, texts[terms.id], content, locale),
  );
}
