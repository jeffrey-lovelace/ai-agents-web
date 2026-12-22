import { PACKAGE_CATALOG, MONTHLY_SUPPORT } from './package-catalog';
import {
  GUIDE_REVIEWED_ON,
  isWithin,
  MARKET_BANDS,
  monthlyBounds,
  setupBounds,
} from './market-bands';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

describe('Market bands', () => {
  const figures = MARKET_BANDS.flatMap((band) => band.figures);

  it('gives every figure a source with a link and a valid date', () => {
    expect(figures.length).toBeGreaterThan(0);
    for (const { id, source } of figures) {
      expect(source.url, id).toMatch(/^https:\/\//);
      expect(source.date, id).toMatch(ISO_DATE);
      expect(Number.isNaN(Date.parse(source.date)), id).toBe(false);
      if (source.updated) {
        expect(source.updated, id).toMatch(ISO_DATE);
        expect(source.updated >= source.date, id).toBe(true);
      }
      expect(source.publisher.length, id).toBeGreaterThan(0);
    }
  });

  it('does not date a source after the review of the guide', () => {
    for (const { id, source } of figures) {
      expect((source.updated ?? source.date) <= GUIDE_REVIEWED_ON, id).toBe(true);
    }
  });

  it('uses each figure id once and orders every range', () => {
    expect(new Set(figures.map((figure) => figure.id)).size).toBe(figures.length);
    for (const { id, setup, monthly } of figures) {
      for (const range of [setup, monthly ?? setup]) {
        expect(range.min, id).toBeGreaterThan(0);
        expect(range.max ?? range.min, id).toBeGreaterThanOrEqual(range.min);
      }
    }
  });

  // The ranges of "Reading" in docs/business/pricing-study.md.
  it.each([
    ['latam', { min: 300, max: 2500 }, { min: 80, max: 500 }],
    ['agencies', { min: 1000, max: 15000 }, { min: 200, max: 5000 }],
  ])('sums up the %s band from its figures', (id, setup, monthly) => {
    const band = MARKET_BANDS.find((item) => item.id === id);
    if (!band) {
      throw new Error('Missing band');
    }
    expect(setupBounds(band)).toMatchObject(setup);
    expect(monthlyBounds(band)).toMatchObject(monthly);
  });

  it('still holds the claim of the guide: our prices sit inside the LATAM band', () => {
    const latam = MARKET_BANDS.find((band) => band.id === 'latam');
    const monthly = latam ? monthlyBounds(latam) : null;
    if (!latam || !monthly) {
      throw new Error('Missing band');
    }
    for (const terms of PACKAGE_CATALOG.filter(({ id }) => id !== 'documents')) {
      expect(terms.price).not.toBeNull();
      expect(isWithin(terms.price ?? 0, setupBounds(latam)), terms.id).toBe(true);
    }
    expect(isWithin(MONTHLY_SUPPORT.priceMonthly, monthly)).toBe(true);
  });

  it('checks a price against an exact amount and a range', () => {
    expect(isWithin(5, { min: 5 })).toBe(true);
    expect(isWithin(6, { min: 5 })).toBe(false);
    expect(isWithin(5, { min: 5, max: 9 })).toBe(true);
    expect(isWithin(10, { min: 5, max: 9 })).toBe(false);
  });
});
