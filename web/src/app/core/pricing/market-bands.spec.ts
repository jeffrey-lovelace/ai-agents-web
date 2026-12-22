import { PACKAGE_CATALOG, MONTHLY_SUPPORT } from './package-catalog';
import {
  GUIDE_REVIEWED_ON,
  inUsd,
  isWithin,
  MarketBand,
  MARKET_BANDS,
  monthlyBounds,
  providerCount,
  providersStartingBelow,
  setupBounds,
} from './market-bands';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

describe('Market bands', () => {
  const figures = MARKET_BANDS.flatMap((band) => band.figures);
  const bandOf = (id: string): MarketBand => {
    const found = MARKET_BANDS.find((band) => band.id === id);
    if (!found) {
      throw new Error('Missing band');
    }
    return found;
  };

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
        expect(range.min, id).toBeGreaterThanOrEqual(0);
        expect(range.max ?? range.min, id).toBeGreaterThanOrEqual(range.min);
      }
    }
  });

  // The ranges of "Reading" in docs/business/pricing-study.md.
  it.each([
    ['latam', { min: 0, max: 4000 }, { min: 55, max: 300 }],
    ['agencies', { min: 1000, max: 15000 }, { min: 200, max: 5000 }],
  ])('sums up the %s band from its figures', (id, setup, monthly) => {
    const band = bandOf(id);
    expect(setupBounds(band)).toMatchObject(setup);
    expect(monthlyBounds(band)).toMatchObject(monthly);
  });

  it('keeps the known ceiling of a band when a figure is a starting point', () => {
    const band = bandOf('latam');
    const figures = [
      { ...band.figures[0], setup: { min: 300, max: 700 } },
      { ...band.figures[0], setup: { min: 100, orMore: true } },
    ];

    expect(setupBounds({ ...band, figures })).toEqual({ min: 100, max: 700, orMore: true });
  });

  it('converts a price published in local currency', () => {
    const figure = { ...bandOf('latam').figures[0], currency: 'MXN' as const };

    expect(inUsd({ ...figure, setup: { min: 20096 } }).setup.min).toBe(1000);
  });

  it('counts providers, not offers', () => {
    const band = bandOf('latam');
    const twice = { ...band, figures: [band.figures[0], band.figures[0]] };

    expect(providerCount(twice)).toBe(1);
    expect(providersStartingBelow(twice, 301)).toBe(1);
    expect(providersStartingBelow(twice, 300)).toBe(0);
    expect(providerCount(bandOf('marketplaces'))).toBe(2);
  });

  it('holds our prices inside what Latin American providers publish', () => {
    const latam = bandOf('latam');
    const monthly = monthlyBounds(latam);
    if (!monthly) {
      throw new Error('Missing monthly prices');
    }
    for (const terms of PACKAGE_CATALOG.filter(({ id }) => id !== 'documents')) {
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
