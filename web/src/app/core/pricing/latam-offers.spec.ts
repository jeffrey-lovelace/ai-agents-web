import { LATAM_OFFERS } from './latam-offers';
import { inUsd } from './market-bands';

/*
 * Every offer in USD, typed here and not computed, so that a change in an amount, a rate or a flag fails until
 * someone checks it against the page. Offers without a total appear nowhere else.
 */
const PUBLISHED: readonly (readonly [string, number, number | null, boolean, boolean])[] = [
  ['duotach', 0, 200, false, false],
  ['umanoAi', 0, 80, false, false],
  ['devsArg', 1200, null, false, false],
  ['criaChat', 617, 157, false, false],
  ['assistenteSmart', 106, 105, false, false],
  ['wiiChat', 528, 67, false, false],
  ['midiaLagos', 264, 53, false, false],
  ['midiaLagosBooking', 528, 106, true, false],
  ['welister', 440, 211, false, false],
  ['sova', 384, 197, false, false],
  ['cercai', 1478, 296, true, false],
  ['hojaCero', 296, null, true, false],
  ['netGenius', 838, 148, true, false],
  ['latech', 4000, 300, true, false],
  ['lirotweb', 216, 129, true, false],
  ['falc', 490, 50, false, false],
  ['falcBooking', 1900, 150, true, false],
  ['asistChat', 149, 59, false, false],
  ['asistChatBooking', 249, 89, true, false],
  ['mentora', 1414, 84, false, false],
  ['orionManaged', 113, 101, false, false],
  ['orionOneTime', 431, 0, false, false],
  ['simphony', 1500, 299, false, false],
  ['tecnoWeb', 572, 104, false, true],
  ['tecnoWebBooking', 925, 197, true, true],
  ['ventiva', 121, 113, false, false],
  ['ventivaBooking', 202, 199, true, false],
  ['cimaverso', 275, 26, false, false],
  ['cimaversoBooking', 434, 43, true, false],
  ['semillas', 231, 43, false, false],
  ['semillasBooking', 434, null, true, false],
  ['dinolabs', 700, 300, false, false],
  ['ingeniak', 497, null, false, false],
  ['kosmo', 0, 224, true, false],
  ['sinergProject', 995, 0, true, false],
  ['sinergPartner', 3483, 261, true, false],
  ['wizardAi', 1717, null, true, false],
  ['neosolutions', 8957, 448, false, false],
];

describe('Latin America offers', () => {
  it('keeps the published amounts and flags of every offer', () => {
    const offers = LATAM_OFFERS.map((offer) => {
      const { setup, monthly } = inUsd(offer);
      const flags = [!!offer.booking, !!offer.totalUnclear] as const;
      return [offer.id, setup.min, monthly?.min ?? null, ...flags];
    });

    expect(offers).toEqual(PUBLISHED);
  });
});
