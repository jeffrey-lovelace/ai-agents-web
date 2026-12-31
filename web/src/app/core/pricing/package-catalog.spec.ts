import {
  lowestPrice,
  PACKAGE_CATALOG,
  PackageTerms,
  publishedPackages,
  firstYearTotal,
  paymentHalf,
} from './package-catalog';

describe('Package catalog', () => {
  const unpriced: PackageTerms = { id: 'documents', price: null, deliveryBusinessDays: 7 };
  const priced: PackageTerms = { id: 'enquiry', price: 690, deliveryBusinessDays: 10 };

  it('does not publish a package without a price in production', () => {
    expect(publishedPackages([priced, unpriced], true)).toEqual([priced]);
  });

  it('keeps a package without a price in development, to review it', () => {
    expect(publishedPackages([priced, unpriced], false)).toEqual([priced, unpriced]);
  });

  it('has a price and a delivery time for every package that the owner decided', () => {
    expect(publishedPackages(PACKAGE_CATALOG, true)).toHaveLength(PACKAGE_CATALOG.length);
    for (const terms of PACKAGE_CATALOG) {
      expect(terms.deliveryBusinessDays).toBeGreaterThan(0);
    }
  });

  it('offers at most three packages, each with its own id', () => {
    const ids = PACKAGE_CATALOG.map((terms) => terms.id);
    expect(ids.length).toBeLessThanOrEqual(3);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('finds the lowest price and ignores packages without one', () => {
    expect(lowestPrice([priced, unpriced, { ...priced, id: 'appointment', price: 550 }])).toBe(550);
  });

  it('has no lowest price when no package has one', () => {
    expect(lowestPrice([unpriced])).toBeNull();
    expect(lowestPrice([])).toBeNull();
  });
});

describe('firstYearTotal', () => {
  it('adds eleven months of support, since the first one comes with the package', () => {
    expect([690, 1090, 550].map(firstYearTotal)).toEqual([1779, 2179, 1639]);
  });
});

describe('paymentHalf', () => {
  it('splits every catalog price in two whole halves', () => {
    expect(PACKAGE_CATALOG.map(({ price }) => paymentHalf(price ?? 0))).toEqual([345, 545, 275]);
  });
});
