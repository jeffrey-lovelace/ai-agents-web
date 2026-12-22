import { EXCHANGE_RATES } from './exchange-rates';
import { MarketFigure } from './market-figure';
import { MONTHLY_SUPPORT } from './package-catalog';

/** The terms, in months, at which the price guide compares what a customer pays in all. */
export const COMPARED_MONTHS = [3, 12, 24] as const;

/*
 * One method for every provider: the lowest published one-time price plus the lowest published monthly price
 * for each month it is due. Meta's charges are left out for everybody. AI usage that is paid apart is left out
 * too; where a fee includes it, it cannot be taken out.
 */

/** What a package costs in all after some months, with our monthly support. */
export function ownTotal(price: number, months: number): number {
  const paid = Math.max(0, months - MONTHLY_SUPPORT.includedMonths);
  return price + paid * MONTHLY_SUPPORT.priceMonthly;
}

/** What an offer costs in all after some months, in USD, or null when its page does not allow computing it. */
export function offerTotal(offer: MarketFigure, months: number): number | null {
  if (!offer.monthly || offer.totalUnclear) {
    return null;
  }
  const billed = Math.min(months, offer.monthlyTermMonths ?? months) - (offer.freeMonths ?? 0);
  const paid = offer.monthlyOptional ? 0 : Math.max(0, billed);
  const rate = offer.currency ? EXCHANGE_RATES[offer.currency] : 1;
  return Math.round((offer.setup.min + paid * offer.monthly.min) / rate);
}

export interface TotalComparison {
  readonly providers: number;
  readonly cheaper: number;
  readonly dearer: number;
}

/** Counts providers, each by its cheapest offer at that term, against our total. */
export function compareTotals(
  offers: readonly MarketFigure[],
  ours: number,
  months: number,
): TotalComparison {
  const lowest = new Map<string, number>();
  for (const offer of offers) {
    const total = offerTotal(offer, months);
    if (total === null) {
      continue;
    }
    const provider = offer.provider ?? offer.source.publisher;
    lowest.set(provider, Math.min(total, lowest.get(provider) ?? total));
  }
  const totals = [...lowest.values()];
  return {
    providers: totals.length,
    cheaper: totals.filter((total) => total < ours).length,
    dearer: totals.filter((total) => total > ours).length,
  };
}
