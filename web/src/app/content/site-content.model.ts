import { Language, PageKey } from '../core/i18n/site-addresses';
import { PackageId } from '../core/pricing/package-catalog';
import { IconName } from '../shared/ui/icon/icon-name';
import { PriceGuideContent } from './price-guide-content.model';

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

/** What the page of the services says of a package, beside its name, price and exclusions. */
export interface ServiceContent {
  readonly icon: IconName;
  /** A normal day with the agent. */
  readonly day: string;
  /** Kinds of business it suits, as examples and never as customers. */
  readonly suits: string;
  /** What the owner ends up seeing. */
  readonly result: string;
}

/** A page that the header or the footer links to by a short name of its own. */
export interface NamedPageContent extends PageContent {
  readonly name: string;
}

/** A headed part of a legal page. A text between "[[" and "]]" is still to be written. */
export interface LegalSection {
  readonly heading: string;
  readonly paragraphs?: readonly string[];
  /** How long contact requests are kept. The prod check compares it with what the API deletes. */
  readonly retention?: string;
  readonly lists?: readonly { readonly label?: string; readonly items: readonly string[] }[];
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
  /** Its first included line is the previous package: the others are what it adds. */
  readonly buildsOnPrevious?: boolean;
  /** Included lines that add nothing to the previous package: they are not marked as additions. */
  readonly restated?: readonly string[];
}

/** The three payments, in the order they come, and what they add up to in a year. */
export interface PayContent {
  readonly heading: string;
  readonly once: {
    readonly title: string;
    readonly what: string;
    readonly items: readonly string[];
  };
  readonly monthly: { readonly title: string; readonly what: string };
  readonly usage: { readonly title: string; readonly what: string };
  readonly short: readonly { readonly when: string; readonly what: string }[];
  readonly firstYear: {
    readonly label: string;
    readonly sum: (price: string, months: number, monthly: string) => string;
    readonly usage: string;
    readonly usageWithWhatsApp: string;
  };
}

export interface PackagesContent {
  /** One label per fact, in the order that every card shows them. */
  readonly labels: {
    readonly price: string;
    readonly includes: string;
    readonly delivery: string;
    readonly payments: string;
    readonly monthly: string;
    readonly excludes: string;
    readonly provides: string;
  };
  readonly oneTime: string;
  /** What each of the two payments of a package is. */
  readonly halves: (half: string) => string;
  readonly detailsSummary: string;
  readonly deliveryText: (days: number) => string;
  /** What the one-time price buys, said under every price. */
  readonly paysFor: string;
  /** The monthly price, written beside every one-time price. */
  readonly monthlyExtra: (monthly: string) => string;
  readonly pay: PayContent;
  readonly roundsShort: string;
  readonly nonRefundable: string;
  readonly paymentTermsLink: string;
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
    readonly paymentsLabel: string;
    readonly payments: readonly string[];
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
  /** The one-line summary of each cost: who charges, and the words that open its full text. */
  readonly summary: {
    readonly work: string;
    readonly messages: string;
    readonly ai: string;
    readonly more: string;
  };
  readonly work: WorkCost;
  readonly messages: MessagingCost;
  readonly ai: MonthlyCost;
  readonly withoutWhatsApp: { readonly question: string; readonly answer: string };
}

/** What the support plan customer receives each month, an example of it, how to ask for changes and how to cancel. */
export interface SupportReportContent {
  readonly heading: string;
  readonly intro: string;
  readonly sample: {
    readonly heading: string;
    /** Says that the report is an example with made-up numbers. */
    readonly notice: string;
    readonly items: readonly { readonly label: string; readonly value: string }[];
  };
  readonly privacy: string;
  readonly adjust: { readonly text: string; readonly label: string };
  readonly cancel: {
    readonly heading: string;
    readonly steps: readonly string[];
    readonly notice: string;
  };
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
  /** For a task that none of the packages does. */
  readonly noPackage: { readonly heading: string; readonly text: string };
  /** Before the name of the package that does the task. */
  readonly doneBy: string;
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

export interface SiteContent {
  readonly brandName: string;
  readonly navigation: readonly NavigationLink[];
  readonly callToAction: {
    readonly label: string;
    readonly heading: string;
    readonly text: string;
  };
  readonly footer: { readonly tagline: string; readonly privacy: string };
  readonly pages: Readonly<
    Record<PageKey, PageContent> &
      Record<'pricing' | 'contact' | 'priceGuide' | 'privacy' | 'terms', NamedPageContent>
  >;
  readonly languagePicker: { readonly label: string; readonly note: string };
  readonly services: Readonly<Record<PackageId, ServiceContent>>;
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
    readonly supportReport: SupportReportContent;
  };
  readonly contact: ContactContent;
  readonly priceGuide: PriceGuideContent;
}
