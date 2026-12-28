import { PACKAGE_TEXTS, PACKAGES_CONTENT } from '../../../content/packages-content';
import { buildPackageView } from './package-view';

describe('buildPackageView', () => {
  it('shows a message instead of a price while the owner has not set it', () => {
    const view = buildPackageView(
      { id: 'documents', price: null, deliveryBusinessDays: 7 },
      PACKAGE_TEXTS.documents,
      PACKAGES_CONTENT,
      'es',
    );
    expect(view.price).toBe(PACKAGES_CONTENT.unavailable);
  });
});
