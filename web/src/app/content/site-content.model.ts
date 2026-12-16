import { IconName } from '../shared/ui/icon/icon-name';

export interface NavigationLink {
  readonly label: string;
  readonly path: string;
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

export interface PricingPlan {
  readonly name: string;
  readonly summary: string;
  /** Null until the price is decided: the page then shows `priceFallback`. */
  readonly price: string | null;
  readonly includes: readonly string[];
}

export interface GuideOption<Value extends string = string> {
  readonly value: Value;
  readonly label: string;
}

/** The guide "first-task". The keys are the results and reasons that its rules return. */
export interface FirstTaskContent {
  readonly invitation: { readonly text: string; readonly label: string };
  readonly questions: {
    readonly task: { readonly label: string; readonly options: readonly GuideOption[] };
    readonly hoursPerWeek: { readonly label: string };
    readonly steps: {
      readonly label: string;
      readonly options: readonly GuideOption<'same' | 'mostly' | 'varies'>[];
    };
    readonly information: {
      readonly label: string;
      readonly options: readonly GuideOption<'digital' | 'partly' | 'paper'>[];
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

export interface SiteContent {
  readonly brandName: string;
  readonly navigation: readonly NavigationLink[];
  readonly callToAction: {
    readonly label: string;
    readonly heading: string;
    readonly text: string;
  };
  readonly footer: { readonly tagline: string };
  readonly pages: {
    readonly home: PageContent;
    readonly services: PageContent;
    readonly demos: PageContent;
    readonly pricing: PageContent;
    readonly contact: PageContent;
    readonly firstTask: PageContent;
    readonly notFound: PageContent;
  };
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
    readonly priceFallback: string;
    readonly note: string;
    readonly plans: readonly PricingPlan[];
  };
  readonly contact: {
    readonly privacyNote: string;
    readonly successHeading: string;
    readonly successText: string;
  };
}
