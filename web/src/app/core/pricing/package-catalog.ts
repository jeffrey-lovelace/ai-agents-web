/**
 * The terms of every package that a number decides: the one source for prices, currency, delivery time and
 * rounds of changes. The pricing page reads it today. The checkout (#16) and the API must read it too, so a
 * price change edits this file and nothing else. It holds no text and no framework code on purpose.
 */

export type PackageId = 'enquiry' | 'appointment' | 'documents';

export interface PackageTerms {
  readonly id: PackageId;
  /** One-time price in `PRICE_CURRENCY`. Null until the owner sets it: such a package is not published in production. */
  readonly price: number | null;
  /** Counted from a complete onboarding form. */
  readonly deliveryBusinessDays: number;
}

/** Every customer sees the same amount, wherever they pay from. How payment works (including a bolivianos option) is in `docs/context/business.md`. */
export const PRICE_CURRENCY = 'USD';

/** Rounds of changes within the scope, the same for every package. */
export const CHANGE_ROUNDS = 2;
export const DEFECT_REPORT_DAYS = 7;
export const ONBOARDING_FORM_DAYS = 30;

/** A separate plan: it is not part of a package price. The first month is included in every package. */
export const MONTHLY_SUPPORT = {
  priceMonthly: 99,
  /** Months at the start that the package price already covers. */
  includedMonths: 1,
  includedChangeHours: 1,
  stopNoticeDays: 15,
} as const;

export const PACKAGE_CATALOG: readonly PackageTerms[] = [
  { id: 'enquiry', price: 690, deliveryBusinessDays: 10 },
  { id: 'appointment', price: 1090, deliveryBusinessDays: 15 },
  { id: 'documents', price: 550, deliveryBusinessDays: 7 },
];

/** Fields that the document package copies from each document. */
export const DOCUMENT_FIELDS_LIMIT = 15;

/** Months of support paid in the first year: the package covers the first ones. */
export const FIRST_YEAR_PAID_MONTHS = 12 - MONTHLY_SUPPORT.includedMonths;

/** A package and its support after some months, without the usage that other companies charge. */
export function totalAfter(price: number, months: number): number {
  const paid = Math.max(0, months - MONTHLY_SUPPORT.includedMonths);
  return price + paid * MONTHLY_SUPPORT.priceMonthly;
}

export function firstYearTotal(price: number): number {
  return totalAfter(price, 12);
}

/** A package without a price is unfinished: it only shows in development, where the owner can review it. */
export function publishedPackages(
  catalog: readonly PackageTerms[],
  production: boolean,
): readonly PackageTerms[] {
  return production ? catalog.filter((terms) => terms.price !== null) : catalog;
}

/** The lowest price among the packages that have one, or null when none does. */
export function lowestPrice(catalog: readonly PackageTerms[]): number | null {
  const prices = catalog.flatMap((terms) => (terms.price === null ? [] : [terms.price]));
  return prices.length === 0 ? null : Math.min(...prices);
}
