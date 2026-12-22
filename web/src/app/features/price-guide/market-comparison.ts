import { Component, inject, LOCALE_ID } from '@angular/core';
import { SITE_CONTENT } from '../../content/site-content';
import {
  inUsd,
  MARKET_BANDS,
  MarketBand,
  MarketFigure,
  MarketSource,
  monthlyBounds,
  PriceRange,
  providerCount,
  PROVIDERS_FOR_A_RANGE,
  setupBounds,
} from '../../core/pricing/market-bands';
import { EXCHANGE_RATE_SOURCE } from '../../core/pricing/exchange-rates';
import { offerNotes } from './offer-notes';
import { formatDay, formatRange } from './price-guide-format';

interface FigureView {
  readonly id: string;
  readonly label: string;
  readonly setup: string;
  readonly monthly: string | null;
  /** The amounts as published, for an offer converted from another currency. */
  readonly publishedSetup: string | null;
  readonly publishedMonthly: string | null;
  readonly notes: readonly string[];
  readonly source: MarketSource;
  readonly sourceDate: string;
}

interface BandView {
  readonly id: string;
  readonly name: string;
  readonly summary: string;
  readonly count: string;
  readonly offers: string;
  readonly setup: string;
  readonly monthly: string | null;
  readonly figures: readonly FigureView[];
}

/** The three bands of the market. Every figure shows the link to its source and the date of that source. */
@Component({
  selector: 'app-market-comparison',
  template: `
    <div class="bands">
      @for (band of bands; track band.id) {
        <article class="card">
          <h3>{{ band.name }}</h3>
          <p class="summary">{{ band.summary }}</p>
          <p class="count">{{ band.count }}</p>
          <dl class="range">
            <dt>{{ content.labels.setup }}</dt>
            <dd>{{ band.setup }}</dd>
            @if (band.monthly) {
              <dt>{{ content.labels.monthly }}</dt>
              <dd>{{ band.monthly }}</dd>
            }
          </dl>
          <details>
            <summary>{{ band.offers }}</summary>
            <ul class="figures">
              @for (figure of band.figures; track figure.id) {
                <li>
                  <p class="label">{{ figure.label }}</p>
                  <dl>
                    <dt>{{ content.labels.setup }}</dt>
                    <dd>
                      {{ figure.setup }}
                      @if (figure.publishedSetup) {
                        <span class="published">{{ figure.publishedSetup }}</span>
                      }
                    </dd>
                    @if (figure.monthly) {
                      <dt>{{ content.labels.monthly }}</dt>
                      <dd>
                        {{ figure.monthly }}
                        @if (figure.publishedMonthly) {
                          <span class="published">{{ figure.publishedMonthly }}</span>
                        }
                      </dd>
                    }
                    <dt>{{ content.labels.source }}</dt>
                    <dd>
                      <a [href]="figure.source.url">{{ figure.source.publisher }}</a>,
                      {{ figure.sourceDate }}
                    </dd>
                  </dl>
                  @for (note of figure.notes; track note) {
                    <p class="notes">{{ note }}</p>
                  }
                </li>
              }
            </ul>
          </details>
        </article>
      }
    </div>
    <p class="exchange">
      {{ exchangeNote }}
      <a [href]="exchange.url">{{ exchange.publisher }}</a>
    </p>
  `,
  styles: `
    .bands {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
      gap: var(--space-6);
      overflow-wrap: anywhere;
    }

    h3 {
      font-size: var(--text-xl);
    }

    .summary {
      color: var(--text-muted);
    }

    dl {
      display: grid;
      grid-template-columns: auto 1fr;
      gap: var(--space-1) var(--space-3);
    }

    dt {
      font-weight: 680;
    }

    dd {
      margin: 0;
      color: var(--text-muted);
    }

    /* The summary of the band is the one thing to compare, so it stands out from the figures below it. */
    .range {
      padding: var(--space-3) var(--space-4);
      background: var(--surface-muted);
    }

    .range dd {
      color: var(--color-ink);
      font-weight: 680;
    }

    summary {
      min-height: 2.75rem;
      align-content: center;
      cursor: pointer;
      font-weight: 620;
    }

    .published {
      display: block;
    }

    .count,
    .notes,
    .exchange {
      color: var(--text-muted);
    }

    .exchange {
      margin-top: var(--space-4);
    }

    .figures {
      display: grid;
      gap: var(--space-4);
    }

    li {
      display: grid;
      gap: var(--space-2);
      padding-top: var(--space-4);
      border-top: 1px solid var(--color-line);
    }

    .label {
      font-weight: 620;
    }
  `,
})
export class MarketComparison {
  private readonly locale = inject(LOCALE_ID);
  protected readonly content = SITE_CONTENT.priceGuide.market;
  protected readonly exchange = EXCHANGE_RATE_SOURCE;
  protected readonly exchangeNote = this.content.exchangeNote(
    formatDay(EXCHANGE_RATE_SOURCE.date, this.locale),
  );
  protected readonly bands: readonly BandView[] = MARKET_BANDS.map((band) => this.viewOf(band));

  private viewOf(band: MarketBand): BandView {
    const monthly = monthlyBounds(band);
    const providers = providerCount(band);
    const count =
      providers < PROVIDERS_FOR_A_RANGE ? this.content.count.few : this.content.count.range;
    return {
      id: band.id,
      name: this.content.bands[band.id].name,
      summary: this.content.bands[band.id].summary,
      count: count(band.figures.length, providers),
      offers: this.content.labels.offers(band.figures.length),
      setup: formatRange(setupBounds(band), this.locale, this.content.range),
      monthly: monthly ? formatRange(monthly, this.locale, this.content.range) : null,
      figures: band.figures.map((figure) => this.figureView(figure)),
    };
  }

  private figureView(figure: MarketFigure): FigureView {
    const words = this.content.range;
    const { setup, monthly } = inUsd(figure);
    const published = (range: PriceRange | undefined) =>
      figure.currency && range
        ? this.content.published(formatRange(range, this.locale, words, figure.currency))
        : null;
    return {
      id: figure.id,
      label: this.content.figures[figure.id] ?? this.providerLabel(figure),
      setup: formatRange(setup, this.locale, words),
      monthly: monthly ? formatRange(monthly, this.locale, words) : null,
      publishedSetup: published(figure.setup),
      publishedMonthly: published(figure.monthly),
      notes: offerNotes(figure, this.content.notes),
      source: figure.source,
      sourceDate: this.dateText(figure.source),
    };
  }

  /** The provider and its country, which need no translation of ours. */
  private providerLabel({ source, country }: MarketFigure): string {
    if (!country) {
      return source.publisher;
    }
    const countries = new Intl.DisplayNames(this.locale, { type: 'region' });
    return `${source.publisher} (${countries.of(country)})`;
  }

  private dateText({ date, dateKind, updated }: MarketSource): string {
    const words = this.content.dateText;
    const day = formatDay(date, this.locale);
    const first = dateKind === 'published' ? words.published(day) : words.consulted(day);
    return updated ? `${first}, ${words.updated(formatDay(updated, this.locale))}` : first;
  }
}
