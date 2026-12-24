import { EXCHANGE_RATES } from './exchange-rates';
import { MarketFigure, PriceRange } from './market-figure';
import { MONTHLY_SUPPORT } from './package-catalog';

/** The terms, in months, at which the price guide compares what a customer pays in all. */
export const COMPARED_MONTHS = [3, 12, 24] as const;

/*
 * One method for every provider: the lowest amount paid at the start plus the lowest published monthly price
 * for each month it is due. Meta's charges are left out for everybody. AI usage that is paid apart is left out
 * too; where a fee includes it, it cannot be taken out.
 */

/** What a package costs in all after some months, with our monthly support. */
export function ownTotal(price: number, months: number): number {
  const paid = Math.max(0, months - MONTHLY_SUPPORT.includedMonths);
  return price + paid * MONTHLY_SUPPORT.priceMonthly;
}

function billedMonths(offer: MarketFigure, months: number): number {
  if (offer.monthlyOptional) {
    return 0;
  }
  const billed = Math.min(months, offer.monthlyTermMonths ?? months) - (offer.freeMonths ?? 0);
  return Math.max(0, billed);
}

/** What an offer costs in all after some months, in USD, or null when its page does not allow computing it. */
export function offerTotal(offer: MarketFigure, months: number): number | null {
  if ((!offer.monthly && !offer.monthlyOptional) || offer.totalUnclear) {
    return null;
  }
  const atStart = offer.paidUpFront ?? offer.setup.min;
  const fees = billedMonths(offer, months) * (offer.monthly?.min ?? 0);
  const rate = offer.currency ? EXCHANGE_RATES[offer.currency] : 1;
  return Math.round((atStart + fees) / rate);
}

function isStartingPrice(range: PriceRange): boolean {
  return range.orMore === true || range.max !== undefined;
}

/** Whether the total rests on a "from" price or on the low end of a range, so the offer may cost more. */
export function isStartingTotal(offer: MarketFigure, months: number): boolean {
  const feesStart =
    offer.monthly !== undefined &&
    billedMonths(offer, months) > 0 &&
    isStartingPrice(offer.monthly);
  return isStartingPrice(offer.setup) || feesStart;
}

export interface TotalComparison {
  readonly providers: number;
  /** Cost less on a fixed price. */
  readonly cheaper: number;
  /** Only known to start below our total. */
  readonly startingCheaper: number;
  readonly dearer: number;
}

type Standing = 'cheaper' | 'startingCheaper' | 'same' | 'dearer';

/** From the standing that says most against our total to the one that says least. */
const STANDINGS: readonly Standing[] = ['cheaper', 'startingCheaper', 'same', 'dearer'];

function standingOf(offer: MarketFigure, total: number, ours: number, months: number): Standing {
  if (total < ours) {
    return isStartingTotal(offer, months) ? 'startingCheaper' : 'cheaper';
  }
  return total === ours ? 'same' : 'dearer';
}

/** Counts providers, each once, by the offer that compares best with our total at that term. */
export function compareTotals(
  offers: readonly MarketFigure[],
  ours: number,
  months: number,
): TotalComparison {
  const best = new Map<string, Standing>();
  for (const offer of offers) {
    const total = offerTotal(offer, months);
    if (total === null) {
      continue;
    }
    const provider = offer.provider ?? offer.source.publisher;
    const standing = standingOf(offer, total, ours, months);
    const known = best.get(provider) ?? standing;
    best.set(provider, STANDINGS[Math.min(STANDINGS.indexOf(known), STANDINGS.indexOf(standing))]);
  }
  const count = (standing: Standing) => [...best.values()].filter((s) => s === standing).length;
  return {
    providers: best.size,
    cheaper: count('cheaper'),
    startingCheaper: count('startingCheaper'),
    dearer: count('dearer'),
  };
}
