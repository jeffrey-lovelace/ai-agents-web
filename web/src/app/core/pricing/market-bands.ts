/**
 * What other providers publish for a WhatsApp AI agent, as figures with the source and the date of each one.
 * The price guide reads it, and its spec fails when a figure has no source or no date. It holds no text and no
 * framework code: the words are in `content/price-guide-content.ts`. Amounts are USD.
 *
 * Providers change their prices often. Read every source again and update `GUIDE_REVIEWED_ON` each quarter.
 */

export type MarketBandId = 'marketplaces' | 'latam' | 'agencies';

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
  /** `published` is the date of the article. `consulted` is the day we read an offer that has no date. */
  readonly dateKind: 'published' | 'consulted';
}

export interface MarketFigure {
  readonly id: string;
  /** One-time price. */
  readonly setup: PriceRange;
  /** Price per month, when the source gives one. */
  readonly monthly?: PriceRange;
  readonly source: MarketSource;
}

export interface MarketBand {
  readonly id: MarketBandId;
  readonly figures: readonly MarketFigure[];
}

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

const FALC: MarketSource = {
  publisher: 'FALC Tecnologias',
  url: 'https://falctec.com/blog/cuanto-cuesta-agente-ia-whatsapp-2026',
  date: '2026-07-16',
  dateKind: 'published',
};

const AXTRA: MarketSource = {
  publisher: 'Axtra Technology',
  url: 'https://axtratechnology.com/es/blog/cuanto-cuesta-un-agente-de-ia-para-whatsapp/',
  date: '2026-11-21',
  dateKind: 'published',
};

const HEEYA: MarketSource = {
  publisher: 'Heeya',
  url: 'https://heeya.fr/en/blog/how-much-does-an-ai-chatbot-cost-2026',
  date: '2026-05-08',
  dateKind: 'published',
};

const SUPERDUPR: MarketSource = {
  publisher: 'SuperDupr',
  url: 'https://superdupr.com/blog/ai-automation-pricing',
  date: '2026-04-06',
  dateKind: 'published',
};

export const MARKET_BANDS: readonly MarketBand[] = [
  {
    id: 'marketplaces',
    figures: [
      {
        id: 'fiverrSupport',
        setup: { min: 195 },
        monthly: { min: 50, orMore: true },
        source: FIVERR_WHATSAPP_GIG,
      },
      {
        id: 'fiverrBooking',
        setup: { min: 90 },
        source: FIVERR_BOOKING_GIG,
      },
    ],
  },
  {
    id: 'latam',
    figures: [
      {
        id: 'falcBasic',
        setup: { min: 300, max: 700 },
        monthly: { min: 80, max: 200 },
        source: FALC,
      },
      {
        id: 'falcCalendar',
        setup: { min: 800, max: 2500 },
        monthly: { min: 250, max: 500 },
        source: FALC,
      },
      {
        id: 'axtraChatbot',
        setup: { min: 200, max: 1000 },
        monthly: { min: 130, max: 830 },
        source: AXTRA,
      },
    ],
  },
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
    ],
  },
];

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
  return bounds(band.figures.map((figure) => figure.setup)) as PriceRange;
}

/** The lowest and the highest monthly price among the figures of a band that state one, or null. */
export function monthlyBounds(band: MarketBand): PriceRange | null {
  return bounds(band.figures.flatMap((figure) => (figure.monthly ? [figure.monthly] : [])));
}

export function isWithin(amount: number, range: PriceRange): boolean {
  return amount >= range.min && amount <= (range.max ?? range.min);
}
