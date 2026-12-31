import { MarketBandId } from '../core/pricing/market-bands';
import { TotalComparison as TotalCounts } from '../core/pricing/total-cost';
import { FrequentQuestion } from './site-content.model';

/** The prices that the text of the price guide quotes, already formatted for the language of the page. */
export interface GuidePrices {
  readonly enquiry: string;
  readonly appointment: string;
  readonly support: string;
}

/** The page "how much a WhatsApp AI agent costs". The amounts it compares are in `core/pricing/`. */
export interface PriceGuideContent {
  readonly updatedLabel: (date: string) => string;
  readonly ours: {
    readonly heading: string;
    readonly intro: string;
    /** What happens without the monthly payment. */
    readonly stopNote: (support: string, noticeDays: number) => string;
    readonly pricingLabel: string;
  };
  readonly market: {
    readonly heading: string;
    readonly intro: string;
    readonly bands: Readonly<
      Record<MarketBandId, { readonly name: string; readonly summary: string }>
    >;
    /** Said under each band: how many offers of how many providers its figures come from. */
    readonly count: {
      readonly range: (offers: number, providers: number) => string;
      /** For a band with too few providers to stand for the market. */
      readonly few: (offers: number, providers: number) => string;
    };
    readonly exchangeNote: (date: string) => string;
    /** What a figure of `MARKET_BANDS` describes, by its id. One without a text shows its provider. */
    readonly figures: Readonly<Record<string, string>>;
    readonly labels: {
      readonly setup: string;
      readonly monthly: string;
      readonly source: string;
      readonly offers: (count: number) => string;
    };
    readonly range: {
      readonly between: (from: string, to: string) => string;
      readonly orMore: (from: string) => string;
      readonly betweenOrMore: (from: string, to: string) => string;
    };
    readonly dateText: {
      readonly published: (date: string) => string;
      readonly consulted: (date: string) => string;
      readonly updated: (date: string) => string;
    };
    /** The amounts of an offer as its provider publishes them, in another currency. */
    readonly published: (amounts: string) => string;
    readonly notes: {
      readonly optional: string;
      readonly freeMonths: (months: number) => string;
      readonly term: (months: number) => string;
      readonly totalUnclear: string;
    };
  };
  /** What a customer pays in all, with us and with each provider of Latin America. */
  readonly totals: {
    readonly heading: string;
    readonly method: (supportFromMonth: number) => string;
    /** A total that rests on a starting price. */
    readonly from: (amount: string) => string;
    readonly us: string;
    readonly provider: string;
    readonly caption: (packageName: string) => string;
    readonly months: (months: number) => string;
    readonly ai: Readonly<Record<'included' | 'separate' | 'unstated', string>>;
    /** When most providers start below our price. */
    readonly installDearer: (providers: number, below: number, price: string) => string;
    readonly installOther: (providers: number, below: number, price: string) => string;
    readonly summary: (months: number, ours: string, counts: TotalCounts) => string;
  };
  readonly faq: {
    readonly heading: string;
    /** Quotes the prices of both chat packages, so it only shows when both have one. */
    readonly price: (prices: GuidePrices) => FrequentQuestion;
    readonly others: readonly FrequentQuestion[];
  };
  readonly next: {
    readonly heading: string;
    readonly text: string;
    readonly packagesLabel: string;
  };
}
