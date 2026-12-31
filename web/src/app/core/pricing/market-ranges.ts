/**
 * What other providers publish for a WhatsApp AI agent, in USD, as ranges by type of provider. Only the ranges
 * ship: who was read, with links and dates, is in `docs/business/pricing-study.md`. Read the sources again each
 * quarter, then update these figures, the study and `MARKET_READ_ON` together.
 */

export type MarketSegmentId = 'freelancers' | 'latam' | 'agencies';

export interface PriceRange {
  readonly min: number;
  readonly max: number;
  /** A source gives a starting price, so it can go higher than `max`. */
  readonly orMore?: boolean;
}

export interface MarketRange {
  readonly id: MarketSegmentId;
  readonly installation: PriceRange;
  readonly monthly: PriceRange;
  /** Published offers that the two ranges come from. */
  readonly offers: number;
  /** How many of them are a company's estimate of the market, not a price it offers. */
  readonly estimates?: number;
}

/** The day the offers were read. */
export const MARKET_READ_ON = '2026-12-30';
/** The day of the exchange rates that converted local currencies. */
export const EXCHANGE_RATES_ON = '2026-12-21';

export const MARKET_RANGES: readonly MarketRange[] = [
  {
    id: 'freelancers',
    installation: { min: 195, max: 195 },
    monthly: { min: 50, max: 50, orMore: true },
    offers: 1,
  },
  {
    id: 'latam',
    installation: { min: 0, max: 8957, orMore: true },
    monthly: { min: 0, max: 448, orMore: true },
    offers: 38,
  },
  {
    id: 'agencies',
    installation: { min: 1000, max: 15000 },
    monthly: { min: 200, max: 5000 },
    offers: 3,
    estimates: 2,
  },
];
