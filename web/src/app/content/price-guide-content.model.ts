import { MarketSegmentId } from '../core/pricing/market-ranges';
import { FrequentQuestion } from './site-content.model';

/** The prices that the text of the price guide quotes, already formatted for the language of the page. */
export interface GuidePrices {
  readonly enquiry: string;
  readonly appointment: string;
  readonly support: string;
}

export interface TitledList {
  readonly heading: string;
  readonly items: readonly string[];
}

/** The page "how much a WhatsApp AI agent costs". Its figures are in `core/pricing/`. */
export interface PriceGuideContent {
  readonly updatedLabel: (date: string) => string;
  readonly ours: {
    readonly heading: string;
    /** Said next to the price of a package. */
    readonly priceNote: string;
  };
  readonly market: {
    readonly heading: string;
    readonly intro: (date: string) => string;
    readonly segments: Readonly<Record<MarketSegmentId, string>>;
    readonly installation: string;
    readonly monthly: string;
    /** How many published offers a segment comes from. One offer is not a range, and the text says so. */
    readonly offers: (count: number) => string;
    /** Added when some figures are not offers. */
    readonly estimates: (count: number) => string;
    readonly range: {
      readonly between: (from: string, to: string) => string;
      readonly orMore: (from: string) => string;
      readonly betweenOrMore: (from: string, to: string) => string;
    };
    readonly caveats: readonly string[];
    readonly exchangeNote: (date: string) => string;
  };
  readonly why: TitledList;
  readonly ask: TitledList;
  readonly scope: {
    readonly heading: string;
    readonly included: TitledList;
    readonly excluded: TitledList;
    readonly stopNote: (support: string, noticeDays: number) => string;
  };
  readonly faq: {
    readonly heading: string;
    /** Quotes the prices of both chat packages, so it only shows when both have one. */
    readonly price: (prices: GuidePrices) => FrequentQuestion;
    readonly others: readonly FrequentQuestion[];
  };
  readonly next: {
    readonly packagesLabel: string;
    readonly contactLabel: string;
  };
}
