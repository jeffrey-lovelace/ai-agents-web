import { PRICE_GUIDE_CONTENT } from '../../content/price-guide-content';
import { FrequentQuestion } from '../../content/site-content.model';
import { formatPrice } from '../../shared/ui/price-card/package-view';
import { MONTHLY_SUPPORT, PackageId, PackageTerms } from './package-catalog';

/**
 * The questions of the price guide, shown on the page and repeated in its structured data. The price question
 * is left out while a chat package has no price, because it cannot be quoted.
 */
export function priceGuideQuestions(
  published: readonly PackageTerms[],
  locale: string,
): readonly FrequentQuestion[] {
  const { price, others } = PRICE_GUIDE_CONTENT.faq;
  const priceOf = (id: PackageId) => published.find((terms) => terms.id === id)?.price ?? null;
  const enquiry = priceOf('enquiry');
  const appointment = priceOf('appointment');
  if (enquiry === null || appointment === null) {
    return others;
  }
  const quoted = price({
    enquiry: formatPrice(enquiry, locale),
    appointment: formatPrice(appointment, locale),
    support: formatPrice(MONTHLY_SUPPORT.priceMonthly, locale),
  });
  return [quoted, ...others];
}
