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
