import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  LOCALE_ID,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DEMO_CHAT_CONTENT } from '../../content/demo-chat-content';
import { HOME_CONTENT } from '../../content/home-content';
import { PACKAGE_TEXTS } from '../../content/packages-content';
import { SITE_CONTENT } from '../../content/site-content';
import { DemoQuestionStore } from '../../core/demo-question/demo-question-store';
import { PageLinkPipe } from '../../core/i18n/page-link';
import { PageKey } from '../../core/i18n/site-addresses';
import { HeaderState } from '../../core/layout/header-state';
import { PackageId, publishedPackages } from '../../core/pricing/package-catalog';
import { PACKAGE_TERMS, PRODUCTION_BUILD } from '../../core/pricing/package-tokens';
import { focusSection } from '../../core/routing/focus-section';
import { Button } from '../../shared/ui/button/button';
import { GuideInvitation } from '../../shared/ui/guide-invitation/guide-invitation';
import {
  lowestPriceOf,
  PackageView,
  publishedViews,
} from '../../shared/ui/price-card/package-view';
import { ExamplesLabel } from './examples-label';
import { HeroOffer } from './hero-offer';
import { HomePrices } from './home-prices';
import { HomeStage } from './home-stage';
import { HomeSteps } from './home-steps';
import { OpeningStill } from './opening-still';

const PRICES_SECTION = 'prices';

/** The menu entry that is about each section of the story. */
const MENU_ENTRY: Readonly<Record<string, PageKey>> = {
  enquiry: 'services',
  appointment: 'services',
  documents: 'services',
  [PRICES_SECTION]: 'pricing',
  contact: 'contact',
};

const QUESTIONS: Partial<Record<PackageId, string>> = {
  enquiry: DEMO_CHAT_CONTENT.suggestions[1],
  appointment: HOME_CONTENT.bookingQuestion,
};

@Component({
  selector: 'app-home-page',
  imports: [
    Button,
    ExamplesLabel,
    GuideInvitation,
    HeroOffer,
    HomePrices,
    HomeStage,
    HomeSteps,
    OpeningStill,
    PageLinkPipe,
    RouterLink,
  ],
  templateUrl: './home-page.html',
  styleUrls: ['./home-page.css', './home-short.css'],
})
export class HomePage {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly header = inject(HeaderState);
  private readonly questions = inject(DemoQuestionStore);
  private readonly route = inject(ActivatedRoute);

  protected readonly content = SITE_CONTENT;
  protected readonly home = HOME_CONTENT;
  protected readonly pricesSection = PRICES_SECTION;
  protected readonly views: readonly PackageView[] = publishedViews(
    inject(PACKAGE_TERMS),
    inject(PRODUCTION_BUILD),
    PACKAGE_TEXTS,
    SITE_CONTENT.pricing.packages,
    inject(LOCALE_ID),
  );
  /** The first screen says where the prices begin, from the catalog. */
  protected readonly lowestPrice = lowestPriceOf(
    publishedPackages(inject(PACKAGE_TERMS), inject(PRODUCTION_BUILD)),
    inject(LOCALE_ID),
  );
  protected readonly acts = (['enquiry', 'appointment', 'documents'] as const).map((id) => ({
    id,
    ...HOME_CONTENT.acts[id],
    name: PACKAGE_TEXTS[id].name,
    view: this.views.find((view) => view.id === id),
    question: QUESTIONS[id],
  }));

  constructor() {
    const injector = inject(Injector);
    const destroyRef = inject(DestroyRef);
    this.route.fragment.pipe(takeUntilDestroyed()).subscribe((fragment) => {
      if (fragment) {
        afterNextRender(() => focusSection(this.host.nativeElement, fragment), { injector });
      }
    });
    afterNextRender(() => this.followSections(destroyRef));
  }

  /** A press that opens the demo elsewhere leaves no question behind in this tab. */
  protected choose(question: string, press: MouseEvent): void {
    if (press.button || press.ctrlKey || press.metaKey || press.shiftKey || press.altKey) {
      return;
    }
    this.questions.choose(question);
  }

  /** A second press does not navigate, since the address is already that one: scroll all the same. */
  protected showPrices(): void {
    if (this.route.snapshot.fragment === PRICES_SECTION) {
      focusSection(this.host.nativeElement, PRICES_SECTION)?.scrollIntoView?.();
    }
  }

  /** Tells the header which section is across the middle of the screen. */
  private followSections(destroyRef: DestroyRef): void {
    if (!('IntersectionObserver' in window)) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries.filter((item) => item.isIntersecting)) {
          this.header.section.set(MENU_ENTRY[entry.target.id] ?? null);
        }
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    this.host.nativeElement
      .querySelectorAll('[data-scene]')
      .forEach((section) => observer.observe(section));
    destroyRef.onDestroy(() => {
      observer.disconnect();
      this.header.section.set(null);
    });
  }
}
