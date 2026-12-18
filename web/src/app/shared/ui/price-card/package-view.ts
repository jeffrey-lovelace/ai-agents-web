import { PackageId, PackageTerms, PRICE_CURRENCY } from '../../../core/pricing/package-catalog';
import { PackageText, PackagesContent } from '../../../content/site-content.model';

/** One labelled fact of a package: a single line or a list. */
export interface PackageFact {
  readonly label: string;
  readonly values: readonly string[];
}

/** What a package card shows. Every package gets the same facts in the same order. */
export interface PackageView {
  readonly id: PackageId;
  readonly name: string;
  readonly summary: string;
  readonly price: string;
  readonly priceNote: string;
  readonly facts: readonly PackageFact[];
}

export function formatPrice(amount: number, locale: string): string {
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(amount);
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
    priceNote: labels.oneTime,
    facts: [
      { label: labels.includes, values: text.includes },
      { label: labels.excludes, values: text.excludes },
      { label: labels.provides, values: text.provides },
      { label: labels.delivery, values: [content.deliveryText(terms.deliveryBusinessDays)] },
      { label: labels.rounds, values: [content.roundsText] },
      { label: labels.monthly, values: text.monthlyCosts },
      { label: labels.refund, values: content.refund },
    ],
  };
}
