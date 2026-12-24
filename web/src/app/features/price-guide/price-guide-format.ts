import { PriceGuideContent } from '../../content/price-guide-content.model';
import { PriceRange } from '../../core/pricing/market-bands';
import { formatPrice } from '../../shared/ui/price-card/package-view';

/** An amount or a range as words, such as "USD 300", "de USD 300 a USD 700" or "desde USD 50". */
export function formatRange(
  range: PriceRange,
  locale: string,
  words: PriceGuideContent['market']['range'],
  currency?: string,
): string {
  const format = (amount: number) =>
    currency ? formatAmount(amount, locale, currency) : formatPrice(amount, locale);
  const from = format(range.min);
  if (range.max === undefined || range.max === range.min) {
    return range.orMore ? words.orMore(from) : from;
  }
  const to = format(range.max);
  return range.orMore ? words.betweenOrMore(from, to) : words.between(from, to);
}

/** An amount in the currency that its provider publishes, such as "COP 4.890.000". */
export function formatAmount(amount: number, locale: string, currency: string): string {
  const grouping = { useGrouping: 'always' as unknown as boolean };
  return `${currency} ${new Intl.NumberFormat(locale, grouping).format(amount)}`;
}

/** A day written out in the language of the page, such as "18 de diciembre de 2026". */
export function formatDay(isoDate: string, locale: string): string {
  // Midnight UTC and a UTC formatter: the day never shifts with the time zone of the server or the visitor.
  return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(
    new Date(`${isoDate}T00:00:00Z`),
  );
}
