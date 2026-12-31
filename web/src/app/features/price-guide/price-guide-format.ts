import { PriceGuideContent } from '../../content/price-guide-content.model';
import { PriceRange } from '../../core/pricing/market-ranges';
import { formatPrice } from '../../shared/ui/price-card/package-view';

/** An amount or a range as words, such as "USD 195", "de USD 0 a USD 448" or "desde USD 50". */
export function formatRange(
  { min, max, orMore }: PriceRange,
  locale: string,
  words: PriceGuideContent['market']['range'],
): string {
  const from = formatPrice(min, locale);
  if (max === min) {
    return orMore ? words.orMore(from) : from;
  }
  const to = formatPrice(max, locale);
  return orMore ? words.betweenOrMore(from, to) : words.between(from, to);
}

/** A day written out in the language of the page, such as "18 de diciembre de 2026". */
export function formatDay(isoDate: string, locale: string): string {
  // Midnight UTC and a UTC formatter: the day never shifts with the time zone of the server or the visitor.
  return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(
    new Date(`${isoDate}T00:00:00Z`),
  );
}
