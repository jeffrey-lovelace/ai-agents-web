import { Language, PageKey } from '../core/i18n/site-addresses';
import { TotalComparison as TotalCounts } from '../core/pricing/total-cost';
import { MarketBandId } from '../core/pricing/market-bands';
import { IconName } from '../shared/ui/icon/icon-name';

export interface NavigationLink {
  readonly label: string;
  readonly page: PageKey;
}

/** Title and description are for search engines; heading and intro are shown on the page. */
export interface PageContent {
  readonly title: string;
  readonly description: string;
  readonly heading: string;
  readonly intro: string;
}

export interface ServiceContent {
  readonly icon: IconName;
  readonly name: string;
  readonly summary: string;
  readonly examples: readonly string[];
}

export interface ProcessStep {
  readonly name: string;
  readonly detail: string;
}

export interface DemoContent {
  readonly icon: IconName;
  readonly name: string;
  readonly summary: string;
  readonly status: string;
}

/** The words of one package. Its price, currency and delivery time are in `core/pricing/package-catalog.ts`. */
export interface PackageText {
  readonly name: string;
  readonly summary: string;
  readonly includes: readonly string[];
  readonly excludes: readonly string[];
  readonly provides: readonly string[];
  /** Whether the package has the WhatsApp cost, paid to Meta, among its monthly costs. */
  readonly usesWhatsApp: boolean;
}

export interface PackagesContent {
  /** One label per fact, in the order that every card shows them. */
  readonly labels: {
    readonly price: string;
    readonly includes: string;
    readonly delivery: string;
    readonly rounds: string;
    readonly refund: string;
    readonly monthly: string;
    readonly excludes: string;
    readonly provides: string;
  };
  readonly oneTime: string;
  readonly detailsSummary: string;
  readonly deliveryText: (days: number) => string;
  readonly roundsShort: string;
  readonly refundShort: string;
  readonly refundLink: string;
  /** Who is paid each month, apart from the one-time price: the two variants of the monthly costs section. */
  readonly monthlyWithWhatsApp: string;
  readonly monthlyWithoutWhatsApp: string;
  readonly monthlyLink: string;
  readonly request: { readonly label: string; readonly message: (packageName: string) => string };
  readonly payment: string;
  /** Leads to the price guide, which compares these prices with the market. */
  readonly marketGuideLink: string;
  /** Shown instead of the price in development when the owner has not set it. */
  readonly unavailable: string;
  readonly terms: {
    readonly heading: string;
    readonly intro: string;
    readonly changesLabel: string;
    readonly changes: readonly string[];
    readonly refundLabel: string;
    readonly refund: readonly string[];
  };
  readonly outsideScope: {
    readonly heading: string;
    readonly text: string;
    readonly label: string;
  };
}

/** A running cost that the visitor pays to someone: who is paid and what changes the amount. */
export interface MonthlyCost {
  readonly name: string;
  readonly payee: string;
  readonly changesWith: string;
}

/** Our work is paid once for the package, and monthly for the support plan, which is a separate plan. */
export interface WorkCost extends MonthlyCost {
  readonly setup: string;
  readonly support: {
    readonly priceLabel: string;
    readonly price: string;
    readonly coversLabel: string;
    readonly covers: readonly string[];
    readonly withoutLabel: string;
    readonly without: string;
  };
}

export interface MessagingCost extends MonthlyCost {
  readonly details: readonly string[];
  readonly checkedOn: string;
  readonly source: { readonly label: string; readonly url: string };
}

export interface MonthlyCostsContent {
  readonly heading: string;
  readonly intro: string;
  readonly labels: { readonly payee: string; readonly changesWith: string };
  readonly work: WorkCost;
  readonly messages: MessagingCost;
  readonly ai: MonthlyCost;
  readonly withoutWhatsApp: { readonly question: string; readonly answer: string };
}

export interface ChoiceOption<Value extends string = string> {
  readonly value: Value;
  readonly label: string;
}

/** The guide "first-task". The keys are the results and reasons that its rules return. */
export interface FirstTaskContent {
  readonly invitation: { readonly text: string; readonly label: string };
  readonly questions: {
    readonly task: { readonly label: string; readonly options: readonly ChoiceOption[] };
    readonly hoursPerWeek: { readonly label: string };
    readonly steps: {
      readonly label: string;
      readonly options: readonly ChoiceOption<'same' | 'mostly' | 'varies'>[];
    };
    readonly information: {
      readonly label: string;
      readonly options: readonly ChoiceOption<'digital' | 'partly' | 'paper'>[];
    };
  };
  readonly results: Readonly<
    Record<
      'goodFirst' | 'needsPreparation' | 'notYet',
      { readonly heading: string; readonly text: string }
    >
  >;
  readonly reasons: Readonly<
    Record<
      'ready' | 'littleTime' | 'someStepsChange' | 'stepsChange' | 'partlyOnPaper' | 'onPaper',
      string
    >
  >;
  readonly hoursPerYear: { readonly label: string; readonly note: string };
  readonly nextSteps: {
    readonly pricing: string;
    readonly anotherTask: string;
    readonly writtenQuestion: string;
  };
  readonly contactNote: string;
  readonly rules: { readonly heading: string; readonly items: readonly string[] };
  /** Labels of the message that the contact form receives. */
  readonly message: {
    readonly task: string;
    readonly hoursPerWeek: string;
    readonly steps: string;
    readonly information: string;
    readonly result: string;
  };
}

/** Why someone writes. The values are the ones that the API accepts. */
export type ContactReason = 'BeforeBuying' | 'AgentHelp' | 'Billing';

export interface FrequentQuestion {
  readonly question: string;
  readonly answer: string;
}

export interface ContactContent {
  readonly privacyNote: string;
  readonly successHeading: string;
  readonly successText: string;
  readonly submitLabel: string;
  readonly sendingLabel: string;
  readonly reason: {
    readonly label: string;
    readonly placeholder: string;
    readonly error: string;
    readonly options: readonly ChoiceOption<ContactReason>[];
  };
  readonly formHeading: string;
  readonly questions: { readonly heading: string; readonly items: readonly FrequentQuestion[] };
}

/** The not-found page in one language. */
export interface NotFoundText {
  readonly heading: string;
  readonly intro: string;
  readonly homeLabel: string;
}

export interface NotFoundContent {
  readonly title: string;
  readonly description: string;
  readonly texts: Readonly<Record<Language, NotFoundText>>;
}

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
    readonly supportNote: (support: string) => string;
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

export interface SiteContent {
  readonly brandName: string;
  readonly navigation: readonly NavigationLink[];
  readonly callToAction: {
    readonly label: string;
    readonly heading: string;
    readonly text: string;
  };
  readonly footer: { readonly tagline: string };
  readonly pages: Readonly<Record<PageKey, PageContent>>;
  readonly languagePicker: { readonly label: string; readonly note: string };
  readonly fitDiagram: {
    readonly incomingLabel: string;
    readonly incoming: readonly string[];
    readonly agentLabel: string;
    readonly outcomeLabel: string;
    readonly outcomes: readonly string[];
  };
  readonly servicesHeading: string;
  readonly services: readonly ServiceContent[];
  readonly process: {
    readonly heading: string;
    readonly intro: string;
    readonly steps: readonly ProcessStep[];
  };
  readonly firstTask: FirstTaskContent;
  readonly demos: readonly DemoContent[];
  readonly pricing: {
    readonly packages: PackagesContent;
    readonly monthlyCosts: MonthlyCostsContent;
  };
  readonly contact: ContactContent;
  readonly priceGuide: PriceGuideContent;
}
