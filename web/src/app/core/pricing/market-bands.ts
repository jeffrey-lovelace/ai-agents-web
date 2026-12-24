import { EXCHANGE_RATES } from './exchange-rates';
import { LATAM_OFFERS } from './latam-offers';
import { MarketFigure, MarketSource, PriceRange } from './market-figure';

export type { MarketFigure, MarketSource, PriceRange } from './market-figure';

/**
 * What other providers publish for a WhatsApp AI agent, as figures with the source and the date of each one.
 * The price guide reads it, and its spec fails when a figure has no source or no date. It holds no text and no
 * framework code: the words are in `content/price-guide-content.ts`.
 *
 * Providers change their prices often. Read every source again and update `GUIDE_REVIEWED_ON` and the
 * exchange rates each quarter.
 */

export type MarketBandId = 'marketplaces' | 'latam' | 'agencies';

export interface MarketBand {
  readonly id: MarketBandId;
  readonly figures: readonly MarketFigure[];
}

/** With fewer providers than this, the figures of a band are what they publish, not a range of the market. */
export const PROVIDERS_FOR_A_RANGE = 3;

/** The day the figures below were read and checked against their sources. */
export const GUIDE_REVIEWED_ON = '2026-12-22';
export const GUIDE_PUBLISHED_ON = '2026-12-22';

const FIVERR_WHATSAPP_GIG: MarketSource = {
  publisher: 'Fiverr',
  url: 'https://fiverr.com/sashanclrp/build-your-whatsapp-ai-customer-support-agent',
  date: '2026-12-22',
  dateKind: 'consulted',
};

const FIVERR_BOOKING_GIG: MarketSource = {
  publisher: 'Fiverr',
  url: 'https://fiverr.com/hyperbuild/build-an-ai-appointment-booking-system-for-your-business',
  date: '2026-12-22',
  dateKind: 'consulted',
};

const HEEYA: MarketSource = {
  publisher: 'Heeya',
  url: 'https://heeya.fr/en/blog/how-much-does-an-ai-chatbot-cost-2026',
  date: '2026-05-08',
  updated: '2026-12-05',
  dateKind: 'published',
};

const SUPERDUPR: MarketSource = {
  publisher: 'SuperDupr',
  url: 'https://superdupr.com/blog/ai-automation-pricing',
  date: '2026-04-06',
  updated: '2026-11-20',
  dateKind: 'published',
};

export const MARKET_BANDS: readonly MarketBand[] = [
  {
    id: 'marketplaces',
    figures: [
      {
        id: 'fiverrSupport',
        provider: 'sashanclrp',
        setup: { min: 195 },
        monthly: { min: 50, orMore: true },
        source: FIVERR_WHATSAPP_GIG,
      },
      {
        id: 'fiverrBooking',
        provider: 'hyperbuild',
        setup: { min: 90 },
        source: FIVERR_BOOKING_GIG,
      },
    ],
  },
  { id: 'latam', figures: LATAM_OFFERS },
  {
    id: 'agencies',
    figures: [
      {
        id: 'heeyaAgency',
        setup: { min: 1500, max: 15000 },
        monthly: { min: 500, max: 5000 },
        source: HEEYA,
      },
      {
        id: 'superduprCustom',
        // Its 30 to 100 a month are API fees, not what a provider charges, so they are not a monthly price.
        setup: { min: 1000, max: 5000 },
        source: SUPERDUPR,
      },
      {
        id: 'superduprPackage',
        setup: { min: 5000, max: 10000 },
        monthly: { min: 200, max: 2000 },
        source: SUPERDUPR,
      },
    ],
  },
];

/** The amounts of a figure in USD, rounded, whatever currency the provider publishes. */
export function inUsd(figure: MarketFigure): Pick<MarketFigure, 'setup' | 'monthly'> {
  const rate = figure.currency ? EXCHANGE_RATES[figure.currency] : 1;
  const convert = ({ min, max, orMore }: PriceRange): PriceRange => ({
    min: Math.round(min / rate),
    max: max === undefined ? undefined : Math.round(max / rate),
    orMore,
  });
  return {
    setup: convert(figure.setup),
    monthly: figure.monthly && convert(figure.monthly),
  };
}

function providerOf(figure: MarketFigure): string {
  return figure.provider ?? figure.source.publisher;
}

export function providerCount(band: Pick<MarketBand, 'figures'>): number {
  return new Set(band.figures.map(providerOf)).size;
}

/** How many providers of a band publish an installation that starts below an amount. */
export function providersStartingBelow(band: Pick<MarketBand, 'figures'>, amount: number): number {
  const cheaper = band.figures.filter((figure) => inUsd(figure).setup.min < amount);
  return new Set(cheaper.map(providerOf)).size;
}

/** The lowest and highest known amounts. `orMore` says that a source goes higher without saying how much. */
function bounds(ranges: readonly PriceRange[]): PriceRange | null {
  if (ranges.length === 0) {
    return null;
  }
  const lows = ranges.map((range) => range.min);
  const highs = ranges.map((range) => range.max ?? range.min);
  return { min: Math.min(...lows), max: Math.max(...highs), orMore: ranges.some((r) => r.orMore) };
}

/** The lowest and the highest one-time price among the figures of a band. */
export function setupBounds(band: MarketBand): PriceRange {
  return bounds(band.figures.map((figure) => inUsd(figure).setup)) as PriceRange;
}

/** The lowest and the highest monthly price that the figures of a band ask for, or null. */
export function monthlyBounds(band: MarketBand): PriceRange | null {
  return bounds(
    band.figures.flatMap((figure) => {
      const { monthly } = figure.monthlyOptional ? {} : inUsd(figure);
      return monthly ? [monthly] : [];
    }),
  );
}

export function isWithin(amount: number, range: PriceRange): boolean {
  return amount >= range.min && amount <= (range.max ?? range.min);
}
