import { LatamOffer } from './latam-offer';
import { NORTH_OFFERS } from './latam-offers-north';
import { SOUTH_OFFERS } from './latam-offers-south';

export type { LatamOffer } from './latam-offer';

/**
 * Providers in Latin America, found by web search, that publish what installing a WhatsApp agent costs, or that installing is free.
 * One rule for all of them: the cheapest plan with an AI agent that the provider installs, the cheapest one
 * that books appointments, and both ways of paying when it sells one with and without a monthly fee. A monthly
 * price of 0 means that the page sells a one-time payment. No `monthly` means that the page gives no amount.
 * What was left out, and why, is in `docs/business/pricing-study.md`.
 */
export const LATAM_OFFERS: readonly LatamOffer[] = [...SOUTH_OFFERS, ...NORTH_OFFERS];
