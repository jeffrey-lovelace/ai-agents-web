import { LATAM_OFFERS } from './latam-offers';
import { MarketFigure } from './market-figure';
import { MONTHLY_SUPPORT, totalAfter } from './package-catalog';
import { compareTotals, isStartingTotal, offerTotal } from './total-cost';

const offer: MarketFigure = {
  id: 'a',
  setup: { min: 100, max: 900 },
  monthly: { min: 10 },
  source: { publisher: 'A', url: 'https://a.test', date: '2026-01-01', dateKind: 'consulted' },
};

const byId = (id: string) => LATAM_OFFERS.find((item) => item.id === id) as MarketFigure;

describe('Total cost', () => {
  it('adds our support from the month after the included ones', () => {
    const { priceMonthly, includedMonths } = MONTHLY_SUPPORT;

    expect(totalAfter(500, includedMonths)).toBe(500);
    expect(totalAfter(500, includedMonths + 2)).toBe(500 + 2 * priceMonthly);
  });

  it('adds the lowest one-time price and the lowest fee of every month', () => {
    expect(offerTotal(offer, 3)).toBe(130);
    expect(offerTotal(offer, 24)).toBe(340);
  });

  it('skips free months, stops at the end of the term and leaves out an optional fee', () => {
    expect(offerTotal({ ...offer, freeMonths: 3 }, 3)).toBe(100);
    expect(offerTotal({ ...offer, freeMonths: 3 }, 12)).toBe(190);
    expect(offerTotal({ ...offer, monthlyTermMonths: 12 }, 24)).toBe(220);
    expect(offerTotal({ ...offer, monthlyOptional: true }, 24)).toBe(100);
  });

  it('gives no total without a monthly price, or when both may not apply', () => {
    expect(offerTotal({ ...offer, monthly: undefined }, 3)).toBeNull();
    expect(offerTotal({ ...offer, totalUnclear: true }, 3)).toBeNull();
  });

  it('matches what the pages of two providers publish', () => {
    // Sinerg-IA Partner: from MXN 70,000, 10% down and 12 payments of 5,250.
    expect(byId('sinergPartner').setup.min).toBe(70000);
    expect(offerTotal(byId('sinergPartner'), 3)).toBe(Math.round(22750 / 20.096388));
    expect(offerTotal(byId('sinergPartner'), 12)).toBe(Math.round(70000 / 20.096388));
    // Simphony: USD 1,500 and no monthly fee for the first 90 days.
    expect(offerTotal(byId('simphony'), 12)).toBe(1500 + 9 * 299);
  });

  it('calls a total "from" when a price it uses is a starting price or a range', () => {
    const from = { ...offer, setup: { min: 100 }, monthly: { min: 10, orMore: true } };

    expect(isStartingTotal({ ...offer, setup: { min: 100 } }, 3)).toBe(false);
    expect(isStartingTotal(offer, 3)).toBe(true);
    expect(isStartingTotal(from, 3)).toBe(true);
    expect(isStartingTotal({ ...from, freeMonths: 3 }, 3)).toBe(false);
    expect(isStartingTotal({ ...from, monthlyOptional: true }, 3)).toBe(false);
  });

  it('counts each provider once, and apart those that only start below our total', () => {
    const fixed = { ...offer, setup: { min: 100 } };
    const dear = { ...offer, setup: { min: 1000 } };
    const counts = (cheaper: number, startingCheaper: number, dearer: number) => ({
      providers: 1,
      cheaper,
      startingCheaper,
      dearer,
    });

    expect(compareTotals([offer, dear], 200, 3)).toEqual(counts(0, 1, 0));
    expect(compareTotals([offer, fixed], 200, 3)).toEqual(counts(1, 0, 0));
    expect(compareTotals([dear, fixed], 200, 3)).toEqual(counts(1, 0, 0));
    expect(compareTotals([offer], 100, 3)).toEqual(counts(0, 0, 1));
    expect(compareTotals([offer], 130, 3)).toEqual(counts(0, 0, 0));
  });
});
