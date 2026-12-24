import { MarketFigure, MarketSource } from './market-figure';

export interface LatamOffer extends MarketFigure {
  /** Whether the AI usage is part of the fees, paid apart, or the page does not say. */
  readonly ai: 'included' | 'separate' | 'unstated';
  /** The page lists appointment booking in this plan. */
  readonly booking?: boolean;
}

/** The provider's own page, read on the day of the last review. */
export function page(publisher: string, url: string): MarketSource {
  return { publisher, url, date: '2026-12-22', dateKind: 'consulted' };
}
