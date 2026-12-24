import { PriceGuideContent } from '../../content/price-guide-content.model';
import { MarketFigure } from '../../core/pricing/market-figure';

/** What a reader must know before comparing the amounts of an offer. */
export function offerNotes(
  offer: MarketFigure,
  words: PriceGuideContent['market']['notes'],
): readonly string[] {
  return [
    offer.monthlyOptional ? words.optional : null,
    offer.freeMonths ? words.freeMonths(offer.freeMonths) : null,
    offer.monthlyTermMonths ? words.term(offer.monthlyTermMonths) : null,
    offer.totalUnclear ? words.totalUnclear : null,
  ].filter((note): note is string => note !== null);
}
