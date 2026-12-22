import { Component, inject, LOCALE_ID } from '@angular/core';
import { SITE_CONTENT } from '../../content/site-content';
import {
  MARKET_BANDS,
  MarketBand,
  MarketSource,
  monthlyBounds,
  setupBounds,
} from '../../core/pricing/market-bands';
import { formatDay, formatRange } from './price-guide-format';

interface FigureView {
  readonly id: string;
  readonly label: string;
  readonly setup: string;
  readonly monthly: string | null;
  readonly source: MarketSource;
  readonly sourceDate: string;
}

interface BandView {
  readonly id: string;
  readonly name: string;
  readonly summary: string;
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
          <dl class="range">
            <dt>{{ content.labels.setup }}</dt>
            <dd>{{ band.setup }}</dd>
            @if (band.monthly) {
              <dt>{{ content.labels.monthly }}</dt>
              <dd>{{ band.monthly }}</dd>
            }
          </dl>
          <ul class="figures">
            @for (figure of band.figures; track figure.id) {
              <li>
                <p class="label">{{ figure.label }}</p>
                <dl>
                  <dt>{{ content.labels.setup }}</dt>
                  <dd>{{ figure.setup }}</dd>
                  @if (figure.monthly) {
                    <dt>{{ content.labels.monthly }}</dt>
                    <dd>{{ figure.monthly }}</dd>
                  }
                  <dt>{{ content.labels.source }}</dt>
                  <dd>
                    <a [href]="figure.source.url">{{ figure.source.publisher }}</a>,
                    {{ figure.sourceDate }}
                  </dd>
                </dl>
              </li>
            }
          </ul>
        </article>
      }
    </div>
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
  protected readonly bands: readonly BandView[] = MARKET_BANDS.map((band) => this.viewOf(band));

  private viewOf(band: MarketBand): BandView {
    const words = this.content.range;
    const monthly = monthlyBounds(band);
    return {
      id: band.id,
      name: this.content.bands[band.id].name,
      summary: this.content.bands[band.id].summary,
      setup: formatRange(setupBounds(band), this.locale, words),
      monthly: monthly ? formatRange(monthly, this.locale, words) : null,
      figures: band.figures.map((figure) => ({
        id: figure.id,
        label: this.content.figures[figure.id],
        setup: formatRange(figure.setup, this.locale, words),
        monthly: figure.monthly ? formatRange(figure.monthly, this.locale, words) : null,
        source: figure.source,
        sourceDate: this.dateText(figure.source),
      })),
    };
  }

  private dateText({ date, dateKind, updated }: MarketSource): string {
    const words = this.content.dateText;
    const day = formatDay(date, this.locale);
    const first = dateKind === 'published' ? words.published(day) : words.consulted(day);
    return updated ? `${first}, ${words.updated(formatDay(updated, this.locale))}` : first;
  }
}
