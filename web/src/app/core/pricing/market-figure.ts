import { Currency } from './exchange-rates';

/** An exact amount (no `max`), a range, or an amount that the source gives as a starting point (`orMore`). */
export interface PriceRange {
  readonly min: number;
  readonly max?: number;
  readonly orMore?: boolean;
}

export interface MarketSource {
  readonly publisher: string;
  readonly url: string;
  /** ISO date (YYYY-MM-DD). */
  readonly date: string;
  /** ISO date of the last update that the article states. */
  readonly updated?: string;
  /** `published` is the date of the article. `consulted` is the day we read an offer that has no date. */
  readonly dateKind: 'published' | 'consulted';
}

export interface MarketFigure {
  readonly id: string;
  /** Who sells it, when the publisher of the source is only the marketplace. */
  readonly provider?: string;
  /** ISO 3166 code of the country of the provider, when its page shows it. */
  readonly country?: string;
  /** Currency of the amounts as published. USD when absent. */
  readonly currency?: Currency;
  /** One-time price. */
  readonly setup: PriceRange;
  /** Price per month, when the source gives one. */
  readonly monthly?: PriceRange;
  /** The part of the one-time price paid at the start, when the monthly fees pay the rest. */
  readonly paidUpFront?: number;
  /** The agent keeps working without the monthly fee, so it is not part of what must be paid. */
  readonly monthlyOptional?: boolean;
  /** Months at the start without the monthly fee. */
  readonly freeMonths?: number;
  /** The monthly fee stops after this many months. */
  readonly monthlyTermMonths?: number;
  /** The page does not say that the one-time and the monthly price are both paid, so no total is computed. */
  readonly totalUnclear?: boolean;
  readonly source: MarketSource;
}
