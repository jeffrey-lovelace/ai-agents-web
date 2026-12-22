import { SITE_CONTENT } from '../../content/site-content';
import { formatDay, formatRange } from './price-guide-format';

const words = SITE_CONTENT.priceGuide.market.range;

describe('Price guide formats', () => {
  it('writes an exact amount, a range and a starting point', () => {
    expect(formatRange({ min: 195 }, 'en', words)).toBe('USD 195');
    expect(formatRange({ min: 300, max: 300 }, 'en', words)).toBe('USD 300');
    expect(formatRange({ min: 300, max: 2500 }, 'en', words)).toBe(
      words.between('USD 300', 'USD 2,500'),
    );
    expect(formatRange({ min: 50, orMore: true }, 'en', words)).toBe(words.orMore('USD 50'));
    expect(formatRange({ min: 50, max: 90, orMore: true }, 'en', words)).toBe(
      words.betweenOrMore('USD 50', 'USD 90'),
    );
  });

  it('writes the day in the language of the page, whatever the time zone', () => {
    expect(formatDay('2026-12-18', 'es')).toBe('18 de diciembre de 2026');
    expect(formatDay('2026-12-18', 'en')).toBe('December 18, 2026');
    expect(formatDay('2026-12-18', 'pt')).toBe('18 de dezembro de 2026');
  });
});
