import {
  FIRST_YEAR_PAID_MONTHS,
  firstYearTotal,
  paymentHalf,
  MONTHLY_SUPPORT,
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
  /** Values that are no addition to the previous package. */
  readonly restated?: readonly string[];
  /** Draws the value as a dimension line: its length against the longest of the listed packages. */
  readonly share?: number;
  readonly link?: { readonly text: string; readonly fragment: string };
}

/** What a package card shows. Every package gets the same facts in the same order. */
export interface PackageView {
  readonly id: PackageId;
  readonly name: string;
  readonly summary: string;
  readonly price: string;
  readonly priceNote: string;
  /** The two payments, or undefined while there is no price. */
  readonly halves?: string;
  /** Never shown without the price: what is paid each month after the first. */
  readonly monthlyNote: string;
  readonly paysFor: string;
  readonly firstYear?: {
    readonly label: string;
    readonly total: string;
    readonly sum: string;
    readonly usage: string;
  };
  readonly delivery: PackageFact;
  readonly buildsOnPrevious: boolean;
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

/** The smallest published price, written out, or undefined where no price is published. */
export function lowestPriceOf(
  packages: readonly PackageTerms[],
  locale: string,
): string | undefined {
  const prices = packages.flatMap(({ price }) => (price === null ? [] : [price]));
  return prices.length ? formatPrice(Math.min(...prices), locale) : undefined;
}

function firstYearOf(
  price: number,
  text: PackageText,
  content: PackagesContent,
  locale: string,
): NonNullable<PackageView['firstYear']> {
  const { firstYear } = content.pay;
  return {
    label: firstYear.label,
    total: formatPrice(firstYearTotal(price), locale),
    sum: firstYear.sum(
      formatPrice(price, locale),
      FIRST_YEAR_PAID_MONTHS,
      formatPrice(MONTHLY_SUPPORT.priceMonthly, locale),
    ),
    usage: text.usesWhatsApp ? firstYear.usageWithWhatsApp : firstYear.usage,
  };
}

export function buildPackageView(
  terms: PackageTerms,
  text: PackageText,
  content: PackagesContent,
  locale: string,
  longestDeliveryDays = terms.deliveryBusinessDays,
): PackageView {
  const { labels } = content;
  const halves =
    terms.price === null
      ? undefined
      : content.halves(formatPrice(paymentHalf(terms.price), locale));
  const delivery: PackageFact = {
    label: labels.delivery,
    values: [content.deliveryText(terms.deliveryBusinessDays)],
    share: terms.deliveryBusinessDays / longestDeliveryDays,
  };
  return {
    id: terms.id,
    name: text.name,
    summary: text.summary,
    price: terms.price === null ? content.unavailable : formatPrice(terms.price, locale),
    priceNote: content.oneTime,
    halves,
    monthlyNote: content.monthlyExtra(formatPrice(MONTHLY_SUPPORT.priceMonthly, locale)),
    paysFor: content.paysFor,
    firstYear: terms.price === null ? undefined : firstYearOf(terms.price, text, content, locale),
    delivery,
    buildsOnPrevious: text.buildsOnPrevious ?? false,
    // Money first: what is paid once and each month decides before the scope does.
    facts: [
      { label: labels.payments, values: [content.nonRefundable] },
      delivery,
      { label: labels.includes, values: text.includes, restated: text.restated },
    ],
    details: [
      {
        label: labels.monthly,
        values: [text.usesWhatsApp ? content.monthlyWithWhatsApp : content.monthlyWithoutWhatsApp],
        link: { text: content.monthlyLink, fragment: COSTS_SECTION },
      },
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
  const published = publishedPackages(catalog, production);
  const longest = Math.max(...published.map((terms) => terms.deliveryBusinessDays));
  return published.map((terms) =>
    buildPackageView(terms, texts[terms.id], content, locale, longest),
  );
}
